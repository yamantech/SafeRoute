import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer as httpServer} from 'node:http';
import {mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createServer} from 'vite';
import {backendProxy} from '../dev-proxy.ts';

test('proxy follows discovery and rejects a mismatched instance', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'saferoute-proxy-'));
  const file = pathToFileURL(join(dir, 'backend.json'));
  const token = '12345678-1234-1234-1234-123456789abc';
  const upstream = httpServer((req, res) => {res.setHeader('x-saferoute-dev-instance', token); if (req.url === '/__saferoute_dev_identity') {res.writeHead(204); res.end();} else res.end('backend');});
  await new Promise<void>(resolve => upstream.listen(0, '127.0.0.1', resolve));
  const port = (upstream.address() as import('node:net').AddressInfo).port;
  const vite = await createServer({configFile: false, plugins: [backendProxy(file)], server: {host: '127.0.0.1', port: 0}});
  try {
    await vite.listen();
    const url = `http://127.0.0.1:${(vite.httpServer!.address() as import('node:net').AddressInfo).port}/api/v1/health`;
    assert.equal((await fetch(url)).status, 503);
    await writeFile(file, JSON.stringify({port, instance: token}));
    assert.equal(await (await fetch(url)).text(), 'backend');
    await writeFile(file, JSON.stringify({port, instance: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'}));
    assert.equal((await fetch(url)).status, 503);
  } finally {await vite.close(); await new Promise<void>(resolve => upstream.close(() => resolve())); await rm(dir, {recursive: true, force: true});}
});
