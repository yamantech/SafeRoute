import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeReport, reviewedLocation, ingest} from '../src/domain.ts';
import type {Observation} from '../../shared/contracts.ts';
// Synthetic fixtures only; never loaded by the collector or application.
const location = {label: 'Synthetic ambiguous place', precision: 'unresolved', reviewNote: 'Synthetic test: location unknown', reviewedBy: 'test'};
const payload = {data: [{id: '123', fields: {title: 'Synthetic test report', url: 'https://reliefweb.int/report/test', date: {original: '2020-01-01T00:00:00Z'}, source: [{name: 'Synthetic publisher'}]}}]};
const review = {sourceId: '123', rightsReviewed: true, corridorRelevant: true, category: 'closure', location};
test('ambiguous locations remain unlocated and unverified', () => {
  const o = normalizeReport(payload, review);
  assert.equal(o.location.point, undefined); assert.equal(o.location.reviewRequired, true); assert.equal(o.verification, 'unverified');
});
test('unresolved coordinates and unreviewed road matches are rejected', () => {
  assert.throws(() => reviewedLocation({...location, coordinates: [84.5, 27.8]}));
  assert.throws(() => reviewedLocation({...location, precision: 'exact', coordinates: [84.5, 27.8]}));
});
test('swapped and outside-pilot coordinates are rejected', () => {
  for (const coordinates of [[27.8, 84.5], [85.3, 27.8], [NaN, 27.8]]) assert.throws(() => reviewedLocation({...location, precision: 'exact', roadMatchReviewed: true, coordinates}));
});
test('reviewed location never confirms the hazard', () => {
  const o = normalizeReport(payload, {...review, location: {...location, precision: 'approximate', roadMatchReviewed: true, coordinates: [84.5, 27.8]}});
  assert.deepEqual(o.location.point?.coordinates, [84.5, 27.8]); assert.equal(o.verification, 'unverified'); assert.equal(o.lastConfirmedAt, null);
});
test('duplicate ingestion preserves original evidence times (unit store)', async () => {
  const rows = new Map<string, Observation>();
  const store = {async insertOnce(o: Observation) {const key = `${o.source}:${o.sourceId}`; if (rows.has(key)) return false; rows.set(key, o); return true;}};
  assert.equal((await ingest(store, normalizeReport(payload, review, '2020-01-02T00:00:00Z'))).inserted, true);
  assert.equal((await ingest(store, normalizeReport(payload, review, '2020-01-03T00:00:00Z'))).inserted, false);
  assert.equal(rows.size, 1); assert.equal(rows.get('reliefweb:123')?.detectedAt, '2020-01-02T00:00:00Z');
});
test('rights review, source identity and valid dates are required', () => {
  assert.throws(() => normalizeReport(payload, {...review, rightsReviewed: false}));
  assert.throws(() => normalizeReport(payload, {...review, sourceId: '456'}));
  assert.throws(() => normalizeReport({data: [{...payload.data[0], fields: {...payload.data[0].fields, date: {original: 'invalid'}}}]}, review));
});
