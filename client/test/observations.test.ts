import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canMap, formatDate, observationKey, safeSourceUrl} from '../src/observations.ts';
import type {Observation} from '../../shared/contracts.ts';
// Synthetic unit fixture, never inserted into the application database.
const row: Observation = {source:'manual',sourceId:'same',sourceUrl:'https://example.com/test',publisher:'Synthetic',title:'Synthetic',publishedAt:null,detectedAt:'2020-01-01T00:00:00Z',lastConfirmedAt:null,category:'landslide',verification:'unverified',corridor:'narayangadh-muglin',location:{label:'test',precision:'approximate',reviewRequired:false,reviewNote:'test',point:{type:'Point',coordinates:[84.5,27.8]}}};
test('only reviewed, finite point locations are mappable', () => {
  assert.equal(canMap(row), true);
  assert.equal(canMap({...row,location:{...row.location,reviewRequired:true}}), false);
  assert.equal(canMap({...row,location:{...row.location,precision:'unresolved'}}), false);
  assert.equal(canMap({...row,location:{...row.location,point:{type:'Point',coordinates:[NaN,27.8]}}}), false);
  assert.equal(canMap({...row,location:{...row.location,point:{type:'Point',coordinates:[200,27.8]}}}), false);
});
test('source identity, links and unknown dates remain unambiguous', () => {
  assert.notEqual(observationKey(row), observationKey({...row,source:'reliefweb'}));
  assert.equal(safeSourceUrl('javascript:alert(1)'), null);
  assert.equal(safeSourceUrl('https://user:secret@example.com/'), null);
  assert.equal(formatDate('invalid'), 'Unknown');
  assert.equal(formatDate('2020-01-01'), '2020-01-01 (date only)');
});
