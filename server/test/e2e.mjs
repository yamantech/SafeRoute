// Explicitly synthetic integration exercise. Never targets the application database.
import {mkdtemp, cp, symlink, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

if (process.env.SAFEROUTE_E2E !== '1' || !process.env.MONGODB_URI) {
  console.error('Set SAFEROUTE_E2E=1 and a test-capable MONGODB_URI to run this isolated test.'); process.exit(1);
}
const require = createRequire(import.meta.url);
const puppeteerPath = process.env.HALLMARK_PUPPETEER ? resolve(process.env.HALLMARK_PUPPETEER, 'node_modules/puppeteer-core') : 'puppeteer-core';
let puppeteer;
try {puppeteer = require(puppeteerPath);} catch {console.error('puppeteer-core is required; set HALLMARK_PUPPETEER to its installation directory.'); process.exit(1);}
const root = process.cwd();
const dbName = 'saferoute_phase2_synthetic_check';
if (process.env.MONGODB_DB_NAME === dbName) {console.error('Refusing to use the configured application database as a test database.'); process.exit(1);}
const fixtureUrl = `https://example.com/synthetic-e2e-${randomUUID()}`;
const temp = await mkdtemp(join(tmpdir(), 'saferoute-e2e-'));
const children = new Set();
let browser;
let connected = false;
const env = {...process.env, NODE_ENV: 'development', MONGODB_DB_NAME: dbName, SAFEROUTE_DEV: '1'};
async function freePort() {const s = createServer(); await new Promise((ok, fail) => {s.once('error', fail); s.listen(0, '127.0.0.1', ok);}); const p = s.address().port; await new Promise(ok => s.close(ok)); return p;}
function start(args, extra = {}) {
  const child = spawn(process.execPath, args, {cwd: temp, env: {...env, ...extra}, stdio: ['ignore', 'pipe', 'pipe']});
  if (args[0].includes('vite.js')) {child.stdout.on('data', chunk => process.stderr.write(chunk)); child.stderr.on('data', chunk => process.stderr.write(chunk));}
  children.add(child); child.once('exit', () => children.delete(child));
  return child;
}
async function stop(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  child.kill('SIGTERM');
  await Promise.race([new Promise(ok => child.once('exit', ok)), new Promise(ok => setTimeout(ok, 6000))]);
  if (child.exitCode === null && child.signalCode === null) {child.kill('SIGKILL'); await new Promise(ok => child.once('exit', ok));}
}
async function ready(url, child) {
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null || child.signalCode !== null) throw new Error('Test process exited before readiness');
    try {const r = await fetch(url, {signal: AbortSignal.timeout(500)}); if (r.ok) return;} catch {}
    await new Promise(ok => setTimeout(ok, 100));
  }
  throw new Error('Test process did not become ready');
}
async function runImport() {
  const child = start(['server/src/manual-import.ts', 'fixture.json']);
  const status = await new Promise((ok, fail) => {child.once('error', fail); child.once('exit', code => ok(code));});
  assert.equal(status, 0, 'import command failed');
}
try {
  // Separate copy isolates Vite's discovery file from any user's running dev server.
  await cp(join(root, 'server/src'), join(temp, 'server/src'), {recursive: true});
  await cp(join(root, 'client'), join(temp, 'client'), {recursive: true, filter: source => !/\/(node_modules|dist)(\/|$)/.test(source)});
  await cp(join(root, 'shared'), join(temp, 'shared'), {recursive: true});
  await cp(join(root, 'tsconfig.json'), join(temp, 'tsconfig.json'));
  await cp(join(root, 'server/package.json'), join(temp, 'server/package.json'));
  await writeFile(join(temp, 'package.json'), JSON.stringify({type:'module',workspaces:['client','server']}));
  await symlink(join(root, 'node_modules'), join(temp, 'node_modules'), 'dir');
  await writeFile(join(temp, 'fixture.json'), JSON.stringify({sourceName:'SYNTHETIC TEST ONLY',sourceUrl:fixtureUrl,roadSection:'Synthetic test section',category:'closure',updateType:'disruption',publishedAt:'2020-01-01',incidentAt:'2020-01-01',useReviewed:true,factsReviewed:true,corridorRelevant:true,useBasis:'Synthetic integration fixture',factualBasis:'Synthetic integration fixture',reviewer:'test',location:{label:'Synthetic unresolved location',precision:'unresolved',reviewNote:'Synthetic test only',reviewedBy:'test'}}));
  await mongoose.connect(env.MONGODB_URI, {dbName, serverSelectionTimeoutMS: 5000}); connected = true;
  assert.equal(mongoose.connection.name, dbName);
  await runImport(); await runImport();
  const rows = await mongoose.connection.db.collection('sourceobservations').find({source:'manual',sourceUrl:fixtureUrl}).toArray();
  assert.equal(rows.length, 1, 'duplicate import must retain one record');
  const original = rows[0];
  const port = await freePort(), vitePort = await freePort();
  let backend = start(['server/src/index.ts'], {PORT:String(port)});
  await ready(`http://127.0.0.1:${port}/api/v1/health`, backend);
  const vite = start([join(root,'node_modules/vite/bin/vite.js'), '--config',join(temp,'client/vite.config.ts'), join(temp,'client'), '--host','127.0.0.1','--port',String(vitePort),'--strictPort']);
  await ready(`http://127.0.0.1:${vitePort}/api/v1/incidents`, vite);
  const endpoint = `http://127.0.0.1:${vitePort}/api/v1/incidents`;
  const before = await (await fetch(endpoint)).json();
  assert.equal(before.observations.length, 1); assert.equal(before.observations[0].sourceId, original.sourceId);
  await stop(backend);
  backend = start(['server/src/index.ts'], {PORT:String(port)});
  await ready(`http://127.0.0.1:${port}/api/v1/health`, backend);
  await ready(endpoint, vite);
  const after = await (await fetch(endpoint)).json();
  assert.equal(after.observations.length, 1); assert.equal(after.observations[0].sourceId, original.sourceId);
  assert.equal(after.observations[0].detectedAt, original.detectedAt);
  assert.equal(after.observations[0].freshness, 'historical');
  browser = await puppeteer.launch({executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', headless:true, args:['--no-sandbox']});
  for (const [width,height] of [[1280,800],[375,812]]) {
    const page = await browser.newPage(); await page.setViewport({width,height});
    page.on('pageerror', error => console.error('Browser page error:', error.message));
    page.on('response', async response => {if (response.status() === 500) {const body = await response.text(); console.error('Vite transform error:', body.slice(0, 1200));}});
    await page.goto(`http://127.0.0.1:${vitePort}/#list`, {waitUntil:'domcontentloaded'});
    try {await page.waitForFunction(() => document.body.innerText.includes('SYNTHETIC TEST ONLY'), {timeout:10000});} catch (error) {console.error('Browser text:', (await page.evaluate(() => document.body.innerText)).slice(0,500)); throw error;}
    const info = await page.evaluate(() => ({historical:document.body.innerText.includes('historical evidence'), unknown:document.body.innerText.includes('Current road condition unknown'), unresolved:document.body.innerText.includes('not mapped'), markers:document.querySelectorAll('.incident-marker').length}));
    assert.deepEqual(info, {historical:true, unknown:true, unresolved:true, markers:0});
    await page.close();
  }
  console.log('PASS: synthetic Atlas duplicate, backend restart, real Vite proxy, desktop/mobile browser, historical and unlocated evidence');
} catch (error) {
  console.error('E2E failed:', error instanceof Error ? error.message : 'unknown error'); process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  await Promise.all([...children].map(stop));
  if (connected) {
    try {
      // Delete only this run's uniquely identified synthetic fixture.
      if (dbName !== 'saferoute_phase2_synthetic_check' || mongoose.connection.name !== dbName || !/^https:\/\/example\.com\/synthetic-e2e-[0-9a-f-]{36}$/.test(fixtureUrl)) throw new Error('Refusing unsafe cleanup');
      await mongoose.connection.db.collection('sourceobservations').deleteOne({source:'manual', sourceUrl:fixtureUrl, publisher:'SYNTHETIC TEST ONLY'});
      console.log('Synthetic test record removed from the separate test database.');
    } catch {console.error('Could not remove synthetic fixture; inspect test database:', dbName, 'fixture:', fixtureUrl); process.exitCode = 1;}
    await mongoose.disconnect();
  }
  await rm(temp, {recursive:true, force:true});
}
