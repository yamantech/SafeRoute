import {useEffect, useRef, useState} from 'react';
import {Map, Marker, NavigationControl, LngLatBounds, setWorkerUrl} from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import corridorText from './data/pilot-corridor.geojson?raw';
import 'maplibre-gl/dist/maplibre-gl.css';
import type {Observation} from '../../shared/contracts.ts';
import type {Feature, LineString} from 'geojson';
import {canMap, observationKey, symbols} from './observations.ts';

// Snapshot of OSM NH44, between its NH01 and NH17 junctions; see docs/pilot-map-geometry.md.
const corridor = JSON.parse(corridorText) as Feature<LineString>;
const coordinates = corridor.geometry.coordinates as [number, number][];
const bounds = coordinates.reduce((box, point) => box.extend(point), new LngLatBounds(coordinates[0], coordinates[0]));
setWorkerUrl(workerUrl);
export function MapCanvas({observations, selected, onSelect, onPickLocation, pendingPoint}: {observations: Observation[]; selected: string | null; onSelect: (id: string) => void; onPickLocation?: (coordinates: [number, number]) => void; pendingPoint?: [number, number]}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<Map | null>(null);
  const markers = useRef(new globalThis.Map<string, {marker: Marker; element: HTMLButtonElement}>());
  const [status, setStatus] = useState('Loading basemap…');
  const [ready, setReady] = useState(false);
  const fitCorridor = () => map.current?.fitBounds(bounds, {padding: {top: 140, right: 35, bottom: 230, left: 35}, maxZoom: 11, duration: 0});
  useEffect(() => {
    let instance: Map;
    try {
      instance = new Map({container: container.current!, style: import.meta.env.VITE_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/liberty', center: coordinates[0], zoom: 9});
      map.current = instance;
      instance.addControl(new NavigationControl(), 'top-right');
      instance.on('load', () => {
        const tokens = getComputedStyle(document.documentElement);
        instance.addSource('pilot-corridor', {type: 'geojson', data: corridor});
        instance.addLayer({id: 'pilot-corridor-outline', type: 'line', source: 'pilot-corridor', paint: {'line-color': tokens.getPropertyValue('--color-paper').trim(), 'line-width': 9, 'line-opacity': 0.95}});
        instance.addLayer({id: 'pilot-corridor-line', type: 'line', source: 'pilot-corridor', paint: {'line-color': tokens.getPropertyValue('--color-pilot-road').trim(), 'line-width': 5}, layout: {'line-join': 'round', 'line-cap': 'round'}});
        for (const [point, css, text] of [[coordinates[0], 'pilot-start', 'Start'], [coordinates[coordinates.length - 1], 'pilot-end', 'End']] as const) {
          const element = document.createElement('span');
          element.className = `pilot-endpoint ${css}`; element.textContent = text; element.setAttribute('aria-hidden', 'true');
          new Marker({element, anchor: 'bottom', offset: [0, -28]}).setLngLat(point).addTo(instance);
        }
        instance.fitBounds(bounds, {padding: {top: 140, right: 35, bottom: 230, left: 35}, maxZoom: 11, duration: 0});
        setReady(true); setStatus('');
      });
      instance.on('error', () => setStatus('Basemap could not fully load. The evidence list remains available.'));
    } catch {setStatus('Map unavailable. Use the evidence list.'); return;}
    const resize = new ResizeObserver(() => instance.resize());
    resize.observe(container.current!);
    return () => {resize.disconnect(); for (const item of markers.current.values()) item.marker.remove(); markers.current.clear(); instance.remove(); map.current = null;};
  }, []);
  useEffect(() => {
    const instance = map.current;
    if (!instance || !onPickLocation) return;
    const pick = (event: {lngLat: {lng: number; lat: number}}) => onPickLocation([Number(event.lngLat.lng.toFixed(6)), Number(event.lngLat.lat.toFixed(6))]);
    instance.on('click', pick);
    return () => {instance.off('click', pick);};
  }, [onPickLocation]);
  useEffect(() => {
    if (!map.current || !pendingPoint || !pendingPoint.every(Number.isFinite)) return;
    const element = document.createElement('span'); element.className = 'report-pin'; element.textContent = 'Selected'; element.setAttribute('aria-hidden', 'true');
    const marker = new Marker({element, anchor: 'bottom'}).setLngLat(pendingPoint).addTo(map.current);
    return () => {marker.remove();};
  }, [pendingPoint?.[0], pendingPoint?.[1]]);
  useEffect(() => {
    if (!map.current) return;
    const current = markers.current;
    const visibleKeys = new Set(observations.filter(canMap).map(observationKey));
    for (const [key, value] of current) if (!visibleKeys.has(key)) {value.marker.remove(); current.delete(key);}
    for (const o of observations.filter(canMap)) {
      const key = observationKey(o);
      let item = current.get(key);
      if (!item) {
        const element = document.createElement('button');
        element.type = 'button';
        element.onclick = () => onSelect(key);
        item = {element, marker: new Marker({element}).setLngLat(o.location.point!.coordinates).addTo(map.current)};
        current.set(key, item);
      }
      item.element.className = `incident-marker incident-${o.category}`;
      item.element.textContent = symbols[o.category] ?? '?';
      item.element.title = `${o.category}: ${o.location.label}`;
      item.element.setAttribute('aria-label', `${o.category}, ${o.freshness ?? 'unknown'} evidence: ${o.location.label}; current road condition unknown`);
      item.marker.setLngLat(o.location.point!.coordinates);
    }
  }, [observations, onSelect]);
  useEffect(() => {
    for (const [key, item] of markers.current) item.element.setAttribute('aria-pressed', String(selected === key));
    const point = observations.find(o => observationKey(o) === selected && canMap(o))?.location.point;
    if (point) map.current?.jumpTo({center: point.coordinates});
  }, [selected, observations]);
  return <section aria-label="Pilot corridor map" className="relative h-full min-h-96">
    <div ref={container} className="map-container" />
    <div className="pilot-map-heading"><h2 className="font-semibold">Narayangadh → Mugling (NH44)</h2><button type="button" className="control bg-paper" onClick={fitCorridor} disabled={!ready}>Fit to pilot corridor</button></div>
    <div className="pilot-map-legend" aria-label="Map legend"><p className="font-semibold">Map legend</p><ul><li><span className="legend-dot legend-start" aria-hidden="true">S</span> Start: Narayangadh</li><li><span className="legend-dot legend-end" aria-hidden="true">E</span> End: Mugling</li><li><span className="legend-road" aria-hidden="true" /> Pilot road</li><li><span className="legend-observation" aria-hidden="true">L</span> Reports use type letters</li></ul><p>The line does not show road conditions.</p><a className="text-action underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></div>
    {status && <p role="status" className="pilot-map-status">{status}</p>}
  </section>;
}
