import {lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {Category, IncidentResponse, Observation} from '../../shared/contracts.ts';
const ReportForm = lazy(() => import('./ReportForm.tsx').then(module => ({default: module.ReportForm})));
const MapCanvas = lazy(() => import('./MapCanvas.tsx').then(module => ({default: module.MapCanvas})));
import {canMap, categories, formatDate, freshnessOptions, observationKey, safeSourceUrl, symbols} from './observations.ts';
import type {Freshness} from './observations.ts';

type Filter<T> = T | 'all';
function readFilters() {
  const params = new URLSearchParams(location.search);
  const category = params.get('type'); const age = params.get('freshness');
  return {category: categories.includes(category as Category) ? category as Category : 'all' as const,
    age: freshnessOptions.includes(age as Freshness) ? age as Freshness : 'all' as const};
}
function Detail({observation: o, related, onClose, onLocate}: {observation: Observation; related?: Observation; onClose: () => void; onLocate: () => void}) {
  const link = safeSourceUrl(o.sourceUrl);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {titleRef.current?.focus();}, [o.source, o.sourceId]);
  return <section className="observation-detail" aria-labelledby="detail-title" aria-live="polite">
    <div className="flex items-start justify-between gap-3"><div><p className="text-muted">Selected observation</p><h2 id="detail-title" ref={titleRef} tabIndex={-1} className="text-lg font-semibold">{o.title}</h2></div><button className="control" onClick={onClose} aria-label="Close observation details">Close</button></div>
    <p className="detail-notice">{o.freshness ?? 'unknown'} evidence. Current road condition unknown.</p>
    <dl className="details-grid"><div><dt>Type</dt><dd>{o.category}</dd></div><div><dt>Verification</dt><dd>{o.verification ?? 'Unknown'}</dd></div><div><dt>Reported update</dt><dd>{o.updateType === 'reopening' ? 'Reported reopening' : o.updateType === 'update' ? 'Reported update' : o.updateType === 'disruption' ? 'Reported disruption' : 'Not specified'}</dd></div><div><dt>Description</dt><dd>{o.description?.trim() || 'No description supplied'}</dd></div><div><dt>Location</dt><dd>{o.location.label || 'Unknown'}; {o.location.precision}{!canMap(o) && '; not mapped'}</dd></div><div><dt>Event time</dt><dd>{formatDate(o.incidentAt)}</dd></div><div><dt>Published</dt><dd>{formatDate(o.publishedAt)}</dd></div><div><dt>Detected</dt><dd>{formatDate(o.detectedAt)}</dd></div><div><dt>Last confirmed</dt><dd>{formatDate(o.lastConfirmedAt)}</dd></div><div><dt>Source</dt><dd>{o.publisher || 'Unknown'}{o.source === 'reliefweb' && ' via ReliefWeb'}</dd></div></dl>
    {o.relatedSourceId && <p className="mt-3 text-muted">This claim is linked to another observation; it does not establish current road status. {related && safeSourceUrl(related.sourceUrl) && <a className="text-action underline" href={safeSourceUrl(related.sourceUrl)!} target="_blank" rel="noreferrer">View related source</a>}</p>}
    <p className="mt-3 text-muted">{o.source === 'manual' && 'Manually prepared factual summary. '}A location review is not a physical inspection.</p>
    <div className="flex flex-wrap gap-2 mt-3">{link ? <a className="control" href={link} target="_blank" rel="noreferrer">Open original source</a> : <span>Source link unavailable</span>}{canMap(o) && <button className="control" onClick={onLocate}>Show on map</button>}</div>
  </section>;
}
export function App() {
  const [data, setData] = useState<IncidentResponse | null>(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true); const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<string | null>(null); const [view, setView] = useState<'map' | 'list' | 'report'>(location.hash === '#report' ? 'report' : location.hash === '#list' ? 'list' : 'map');
  const [filters, setFilters] = useState(readFilters);
  const opener = useRef<HTMLElement | null>(null);
  const select = useCallback((id: string) => {opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setSelected(id); setView('list'); location.hash = 'list';}, []);
  useEffect(() => {const changed = () => {setView(location.hash === '#report' ? 'report' : location.hash === '#list' ? 'list' : 'map'); setFilters(readFilters());}; window.addEventListener('hashchange', changed); window.addEventListener('popstate', changed); return () => {window.removeEventListener('hashchange', changed); window.removeEventListener('popstate', changed);};}, []);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    fetch('/api/v1/incidents', {signal: controller.signal}).then(async response => {
      if (!response.ok) throw new Error('Incident service unavailable. Check the backend and database connection.');
      const result = await response.json() as IncidentResponse;
      if (!Array.isArray(result.observations)) throw new Error('Unexpected incident response.');
      setData(result);
    }).catch(e => {if (!controller.signal.aborted) {setData(null); setError(e.message);}}).finally(() => {if (!controller.signal.aborted) setLoading(false);});
    return () => controller.abort();
  }, [attempt]);
  const updateFilters = (next: {category: Filter<Category>; age: Filter<Freshness>}) => {
    setFilters(next);
    if (selected && !(data?.observations ?? []).some(o => observationKey(o) === selected && (next.category === 'all' || o.category === next.category) && (next.age === 'all' || (o.freshness ?? 'unknown') === next.age))) setSelected(null);
    const url = new URL(location.href);
    for (const [param, val] of [['type', next.category], ['freshness', next.age]]) {if (val === 'all') url.searchParams.delete(param); else url.searchParams.set(param, val);}
    history.replaceState(null, '', url);
  };
  const visible = useMemo(() => (data?.observations ?? []).filter(o => (filters.category === 'all' || o.category === filters.category) && (filters.age === 'all' || (o.freshness ?? 'unknown') === filters.age)), [data, filters]);
  useEffect(() => {if (selected && !visible.some(o => observationKey(o) === selected)) setSelected(null);}, [selected, visible]);
  const closeDetail = () => {
    const previous = opener.current; const key = selected; setSelected(null);
    requestAnimationFrame(() => {
      if (previous?.isConnected && previous.getClientRects().length) previous.focus();
      else Array.from(document.querySelectorAll<HTMLButtonElement>('.observation-row')).find(row => row.dataset.observationKey === key)?.focus();
    });
  };
  const chosen = visible.find(o => observationKey(o) === selected);
  return <div className="flex min-h-dvh flex-col">
    <header className="workspace-header"><a href="#map" className="font-semibold text-ink">SafeRoute Nepal</a><div className="flex flex-wrap items-center gap-3"><span>Narayangadh → Mugling (NH44)</span><a href="#report" className="control">Report a disruption</a></div></header>
    <div className="coverage-banner">Development proof of concept. Coverage is incomplete; current road conditions are not confirmed.</div>
    {view === 'report' ? <Suspense fallback={<p role="status">Loading reporting form…</p>}><ReportForm /></Suspense> : <><nav aria-label="Workspace view" className="mobile-switch"><a href="#map" aria-controls="pilot-map" aria-current={view === 'map' ? 'page' : undefined} className="control">Map</a><a href="#list" aria-controls="evidence-list" aria-current={view === 'list' ? 'page' : undefined} className="control">Evidence list</a></nav>
    <main className="workspace-main">
      <aside id="evidence-list" aria-label="Incident evidence" className={`${view === 'list' ? 'block' : 'hidden'} evidence-panel md:block`}>
        <div className="flex items-center justify-between gap-3"><div><p className="text-muted">Pilot corridor</p><h1 className="text-xl font-semibold">Road observations</h1></div><button className="control" disabled={loading} onClick={() => setAttempt(n => n + 1)}>{loading ? 'Loading…' : 'Refresh'}</button></div>
        <p className="mt-3 text-muted">Source claims are not confirmed road conditions.</p>
        <div className="filter-grid"><label>Incident type<select value={filters.category} onChange={e => updateFilters({...filters, category: e.target.value as Filter<Category>})}><option value="all">All types</option>{categories.map(c => <option value={c} key={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}</select></label><label>Evidence age<select value={filters.age} onChange={e => updateFilters({...filters, age: e.target.value as Filter<Freshness>})}><option value="all">All ages</option>{freshnessOptions.map(c => <option value={c} key={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}</select></label></div><button className="control filter-reset" type="button" disabled={filters.category === 'all' && filters.age === 'all'} onClick={() => updateFilters({category: 'all', age: 'all'})}>Reset filters</button>
        {loading && <p role="status" className="state-message">Loading stored observations…</p>}
        {error && <p role="alert" className="state-message">{error} Source coverage is unknown.</p>}
        {!loading && data && <><p className="source-note">{data.sourceStatus}. BIPAD: {data.bipadStatus === 'not-connected' ? 'not connected' : data.bipadStatus}.</p>
          {!data.observations.some(o => o.freshness === 'recent') && <p className="state-message"><strong>No recent incident information found</strong><br />This does not mean the road is safe. Coverage is incomplete.</p>}
          {data.observations.length === 0 ? <p className="text-muted">No observations are stored.</p> : visible.length === 0 ? <p role="status" className="state-message">No observations match these filters. This does not mean the road is safe. Change the filters to see other reports.</p> : <><p className="list-count">{visible.length} {visible.length === 1 ? 'observation' : 'observations'}</p><ul className="observation-list">{visible.map(o => <li key={observationKey(o)}><button className="observation-row" data-observation-key={observationKey(o)} onClick={e => {opener.current = e.currentTarget; setSelected(observationKey(o));}} aria-pressed={chosen ? observationKey(chosen) === observationKey(o) : false}><span className={`type-icon incident-${o.category}`} aria-hidden="true">{symbols[o.category] ?? '?'}</span><span className="row-copy"><strong>{o.title}</strong><span>{o.category} · {o.freshness ?? 'unknown'} evidence</span><span>{o.location.label || 'Unknown location'}{!canMap(o) && ' · not mapped'}</span></span></button></li>)}</ul></>}
          {chosen && <Detail observation={chosen} related={data.observations.find(o => o.source === 'manual' && o.sourceId === chosen.relatedSourceId)} onClose={closeDetail} onLocate={() => {setView('map'); location.hash = 'map';}} />}
        </>}
      </aside>
      <div id="pilot-map" className={`${view === 'map' ? 'block' : 'hidden'} min-h-[65dvh] md:block`}><Suspense fallback={<p role="status" className="map-loading">Loading map…</p>}><MapCanvas observations={visible} selected={chosen ? observationKey(chosen) : null} onSelect={select} /></Suspense></div>
    </main></>}
  </div>;
}
