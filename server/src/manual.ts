import {createHash} from 'node:crypto';
import {reviewedLocation} from './domain.ts';
import type {Category, Observation} from '../../shared/contracts.ts';

function field(value: unknown, label: string, max = 300): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) throw new Error(`Invalid ${label}`);
  return value.trim();
}
function sourceUrl(value: unknown): string {
  const url = new URL(field(value, 'source URL', 2048));
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Source URL must be a public HTTP(S) link without credentials');
  url.hash = '';
  return url.href;
}
function sourceId(url: string) {return createHash('sha256').update(url).digest('hex');}
function sourceTime(value: unknown, label: string): string | null {
  if (value === null || value === undefined || value === '') return null;
  const time = field(value, label, 40);
  if (!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/.test(time) || !Number.isFinite(Date.parse(time)) || new Date(time.slice(0, 10)).toISOString().slice(0, 10) !== time.slice(0, 10)) throw new Error(`Invalid ${label}; use a date or ISO time with timezone`);
  return time;
}
export type ReviewedManualObservation = Observation & {review: {useBasis: string; factualBasis: string; reviewer: string}};
export function normalizeManual(input: unknown, now = new Date().toISOString()): ReviewedManualObservation {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected a review object');
  const v = input as Record<string, unknown>;
  if (v.useReviewed !== true || v.factsReviewed !== true || v.corridorRelevant !== true) throw new Error('Use, facts and corridor relevance require review');
  const publisher = field(v.sourceName, 'source name', 120);
  const url = sourceUrl(v.sourceUrl);
  const roadSection = field(v.roadSection, 'road section', 160);
  const category = field(v.category, 'category') as Category;
  if (!['landslide', 'flood', 'closure', 'accident', 'other'].includes(category)) throw new Error('Invalid category');
  const updateType = field(v.updateType, 'update type');
  if (updateType !== 'disruption' && updateType !== 'reopening' && updateType !== 'update') throw new Error('Invalid update type');
  const related = v.relatedSourceUrl ? sourceUrl(v.relatedSourceUrl) : null;
  if (related === url) throw new Error('An update cannot refer to itself');
  const reviewer = field(v.reviewer, 'reviewer', 120);
  return {source: 'manual', sourceId: sourceId(url), sourceUrl: url, publisher,
    title: `${category}: ${roadSection}`, roadSection, category, updateType,
    relatedSourceId: related ? sourceId(related) : null,
    publishedAt: sourceTime(v.publishedAt, 'publication time'), incidentAt: sourceTime(v.incidentAt, 'incident time'),
    detectedAt: now, lastConfirmedAt: null, verification: 'unverified', corridor: 'narayangadh-muglin',
    location: reviewedLocation(v.location), review: {reviewer, useBasis: field(v.useBasis, 'use basis', 500), factualBasis: field(v.factualBasis, 'factual basis', 500)}};
}

// Freshness describes evidence age, never the physical state of a road.
export function freshness(incidentAt: string | null | undefined, now = Date.now()): 'recent' | 'stale' | 'historical' | 'unknown' {
  if (!incidentAt || !Number.isFinite(Date.parse(incidentAt))) return 'unknown';
  const elapsed = now - Date.parse(incidentAt);
  if (elapsed < 0) return 'unknown';
  if (elapsed >= 8 * 86400000) return 'historical';
  if (incidentAt.length === 10) return 'unknown';
  return elapsed <= 86400000 ? 'recent' : 'stale';
}
