import {collectionInterval, sourceHealth} from './source-health.ts';
import {startSchedule} from './schedule.ts';

// Infrastructure only: there is intentionally no enabled source adapter here.
// A future implementation must validate source-specific access, storage rights,
// review and rate limits before connecting a collection task.
try {
  const interval = collectionInterval(process.env.COLLECTION_INTERVAL_MS);
  console.log(`${sourceHealth().message} Worker checks every ${interval} ms.`);
  const stop = startSchedule(async () => {console.log(sourceHealth().message);}, interval, () => console.error('Worker check failed.'));
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, stop);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Worker configuration error');
  process.exitCode = 1;
}
