import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshness, normalizeManual} from '../src/manual.ts';
// Synthetic test data: never used by the production importer or collection.
const fixture = {sourceName: 'Synthetic source', sourceUrl: 'https://example.com/test-closure', roadSection: 'Synthetic corridor section', category: 'closure', updateType: 'disruption', publishedAt: '2020-01-02', incidentAt: '2020-01-01T12:00:00+05:45', useReviewed: true, factsReviewed: true, corridorRelevant: true, useBasis: 'Synthetic test only', factualBasis: 'Synthetic test only', reviewer: 'test', location: {label: 'Synthetic uncertain location', precision: 'unresolved', reviewNote: 'Test uncertainty', reviewedBy: 'test'}};
test('manual review preserves times and leaves unresolved locations unlocated', () => {
  const o = normalizeManual(fixture, '2020-01-03T00:00:00Z');
  assert.equal(o.publishedAt, '2020-01-02'); assert.equal(o.incidentAt, fixture.incidentAt); assert.equal(o.detectedAt, '2020-01-03T00:00:00Z'); assert.equal(o.location.point, undefined);
  assert.equal(o.lastConfirmedAt, null); assert.equal(o.verification, 'unverified');
});
test('requires review, safe source URL and valid dates', () => {
  for (const change of [{useReviewed: false}, {factsReviewed: false}, {sourceUrl: 'javascript:alert(1)'}, {incidentAt: '2020-02-30'}, {publishedAt: '2020-01-01T12:00:00'}]) assert.throws(() => normalizeManual({...fixture, ...change}));
});
test('linked reopening retains its separate source and points to the original', () => {
  const original = normalizeManual(fixture);
  const update = normalizeManual({...fixture, sourceUrl: 'https://example.com/test-reopening', updateType: 'reopening', relatedSourceUrl: fixture.sourceUrl});
  assert.notEqual(update.sourceId, original.sourceId); assert.equal(update.relatedSourceId, original.sourceId); assert.equal(update.updateType, 'reopening');
});
test('freshness uses event age, preserves unknowns and never relies on collection time', () => {
  const now = Date.parse('2020-01-10T12:00:00Z');
  assert.equal(freshness('2020-01-10T01:00:00Z', now), 'recent'); assert.equal(freshness('2020-01-08T00:00:00Z', now), 'stale');
  assert.equal(freshness('2020-01-01', now), 'historical'); assert.equal(freshness('2020-01-10', now), 'unknown');
  assert.equal(freshness(null, now), 'unknown'); assert.equal(freshness('2021-01-01T00:00:00Z', now), 'unknown');
});
