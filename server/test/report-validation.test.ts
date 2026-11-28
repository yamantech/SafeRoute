import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateReport} from '../src/report-validation.ts';
// Synthetic values used only in unit tests.
const valid = {clientSubmissionId:'bd915e86-01e3-4d4d-b87b-3e2e12b38037',category:'landslide',locationDescription:'Synthetic road section',incidentDate:'2020-01-01',description:'Synthetic observation for testing.'};
test('accepts descriptive locations and unknown exact time',()=>{const r=validateReport(valid);assert.equal(r.coordinates,undefined);assert.equal(r.incidentTime,null);});
test('accepts optional coordinates and evidence with separate local time',()=>{const r=validateReport({...valid,coordinates:[84.5,27.8],incidentTime:'12:45',evidenceUrl:'https://example.com/evidence'});assert.deepEqual(r.coordinates,[84.5,27.8]);assert.equal(r.incidentTime,'12:45');});
test('rejects malformed, unsafe or excessive reports',()=>{for(const patch of [{category:'wrong'},{description:'short'},{locationDescription:''},{incidentDate:'2020-02-30'},{incidentTime:'25:00'},{incidentDate:'2999-01-01'},{coordinates:[27.8,84.5]},{coordinates:[NaN,27.8]},{evidenceUrl:'javascript:alert(1)'},{evidenceUrl:'https://user:password@example.com'},{clientSubmissionId:'bad'}])assert.throws(()=>validateReport({...valid,...patch}));});
