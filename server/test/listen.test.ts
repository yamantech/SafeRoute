import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer, type Server} from 'node:http';
import {backendPort, listenWithFallback} from '../src/listen.ts';

async function occupy(port: number): Promise<Server> {
  const server = createServer();
  await new Promise<void>((resolve, reject) => {server.once('error', reject); server.listen(port, '127.0.0.1', resolve);});
  return server;
}
async function close(server: Server) {await new Promise<void>(resolve => server.close(() => resolve()));}

test('default and PORT validation', () => {
  assert.equal(backendPort(undefined), Number(process.env.PORT ?? 3001));
  assert.equal(backendPort('4500'), 4500);
  for (const port of ['', '0', '65536', '3001x']) assert.throws(() => backendPort(port));
});
test('falls back after occupied ports', async () => {
  const first = await occupy(0);
  const port = (first.address() as import('node:net').AddressInfo).port;
  const server = createServer();
  try {assert.ok((await listenWithFallback(server, port)) > port);} finally {await close(server); await close(first);}
});
test('reports exhaustion after ten occupied ports', async () => {
  const occupied: Server[] = [];
  let start = 0;
  // Find ten consecutive available ports without relying on a fixed machine state.
  for (let base = 31000; base < 60000; base += 10) {
    try {for (let i = 0; i < 10; i++) occupied.push(await occupy(base + i)); start = base; break;}
    catch {await Promise.all(occupied.splice(0).map(close));}
  }
  assert.ok(start);
  const server = createServer();
  try {await assert.rejects(listenWithFallback(server, start), /maximum 10 ports/);} finally {await Promise.all(occupied.map(close));}
});
