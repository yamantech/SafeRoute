import {mkdir, readFile, rename, rm, writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

export const discoveryFile = new URL('../.runtime/backend.json', import.meta.url);
export const devInstance = process.env.SAFEROUTE_DEV === '1' && process.env.NODE_ENV !== 'production' ? randomUUID() : undefined;

export async function publishBackend(port: number, instance: string, file = discoveryFile) {
  await mkdir(new URL('./', file), {recursive: true});
  const temporary = new URL(`./backend-${instance}.tmp`, file);
  try {
    await writeFile(temporary, JSON.stringify({port, instance}), {mode: 0o600});
    await rename(temporary, file);
  } finally {await rm(temporary, {force: true});}
  return async () => {
    try {
      const current = JSON.parse(await readFile(file, 'utf8'));
      if (current.instance === instance) await rm(file, {force: true});
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  };
}
