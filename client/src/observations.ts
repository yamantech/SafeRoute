import type {Category, Observation} from '../../shared/contracts.ts';
export type Freshness = 'recent' | 'stale' | 'historical' | 'unknown';
export const categories: Category[] = ['landslide', 'flood', 'closure', 'accident', 'other'];
export const freshnessOptions: Freshness[] = ['recent', 'stale', 'historical', 'unknown'];
export const symbols: Record<Category, string> = {landslide: 'L', flood: 'F', closure: 'C', accident: 'A', other: 'O'};
export const observationKey = (o: Observation) => `${o.source}:${o.sourceId}`;
export const canMap = (o: Observation) => {
  const point = o.location.point;
  return o.location.reviewRequired === false && (o.location.precision === 'approximate' || o.location.precision === 'exact') && point?.type === 'Point' && Array.isArray(point.coordinates) && point.coordinates.length === 2 && point.coordinates.every(Number.isFinite) && Math.abs(point.coordinates[0]) <= 180 && Math.abs(point.coordinates[1]) <= 90;
};
export const safeSourceUrl = (value: string) => {
  try {const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;} catch {return null;}
};
export const formatDate = (value: string | null | undefined) => {
  if (!value) return 'Unknown';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value} (date only)`;
  const parsed = new Date(value);
  return Number.isFinite(parsed.valueOf()) ? parsed.toLocaleString('en-GB', {timeZone: 'Asia/Kathmandu', dateStyle: 'medium', timeStyle: 'short'}) + ' NPT' : 'Unknown';
};
