import {readFile} from 'node:fs/promises';
import mongoose from 'mongoose';
import {connectDatabase, store} from './db.ts';
import {normalizeManual} from './manual.ts';

try {
  const path = process.argv[2];
  if (!path) throw new Error('Provide a local reviewed JSON file');
  const observation = normalizeManual(JSON.parse(await readFile(path, 'utf8')));
  await connectDatabase();
  console.log(JSON.stringify({...(await store.insertOnce(observation) ? {inserted: true} : {inserted: false}), sourceId: observation.sourceId}));
} catch (error) {
  console.error(`Manual import failed: ${error instanceof Error ? error.message : 'unknown error'}`);
  process.exitCode = 1;
} finally {await mongoose.disconnect();}
