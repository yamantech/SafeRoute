import {test} from 'node:test';
import assert from 'node:assert/strict';
import {collectionInterval, sourceHealth} from '../src/source-health.ts';
test('dormant source reports no collection and validates interval bounds', () => {
  assert.equal(sourceHealth().status, 'not-configured');
  assert.equal(sourceHealth().lastSuccessAt, null);
  assert.equal(collectionInterval(undefined), 1800000);
  assert.equal(collectionInterval('60000'), 60000);
  for (const input of ['', '59999', '86400001', 'NaN']) assert.throws(() => collectionInterval(input));
});

test('scheduler never overlaps a slow task and stops after completion', async () => {
  const {startSchedule} = await import('../src/schedule.ts');
  let active = 0; let maxActive = 0; let runs = 0;
  let finish!: () => void;
  const done = new Promise<void>(resolve => {finish = resolve;});
  const stop = startSchedule(async () => {
    active++; maxActive = Math.max(maxActive, active); runs++;
    await new Promise(resolve => setTimeout(resolve, 20));
    active--; finish();
  }, 2, () => assert.fail('unexpected scheduler failure'));
  await done; stop(); await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(maxActive, 1); assert.equal(runs, 1);
});
