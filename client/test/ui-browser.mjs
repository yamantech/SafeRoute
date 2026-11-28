// Synthetic observations are intercepted only in this isolated browser test.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {createServer} from 'vite';
import {createServer as netServer} from 'node:net';
const require = createRequire(import.meta.url);
const puppeteer = require(process.env.HALLMARK_PUPPETEER ? resolve(process.env.HALLMARK_PUPPETEER, 'node_modules/puppeteer-core') : 'puppeteer-core');
const common = {source:'manual',publisher:'SYNTHETIC TEST',sourceUrl:'https://example.com/test',publishedAt:'2020-01-01',incidentAt:'2020-01-01',detectedAt:'2020-01-02T00:00:00Z',lastConfirmedAt:null,verification:'unverified',freshness:'historical',corridor:'narayangadh-muglin',updateType:'disruption'};
const rows = [{...common,sourceId:'a',title:'Synthetic landslide',category:'landslide',location:{label:'Synthetic mapped location',precision:'approximate',reviewRequired:false,point:{type:'Point',coordinates:[84.4210181,27.6968476]}}},{...common,sourceId:'b',title:'Synthetic flood',category:'flood',location:{label:'Synthetic unknown location',precision:'unresolved',reviewRequired:true}}];
const response = {observations:rows,sourceStatus:'Synthetic test data',bipadStatus:'not-connected'};
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
test('desktop and mobile selection, filtering, focus and data states', {timeout: 90000}, async () => {
  const probe = netServer();
  await new Promise((ok, fail) => {probe.once('error', fail); probe.listen(0, '127.0.0.1', ok);});
  const freePort = probe.address().port; await new Promise(ok => probe.close(ok));
  const vite = await createServer({root:resolve('client'), server:{host:'127.0.0.1',port:freePort,strictPort:true}});
  await vite.listen();
  const port = vite.httpServer.address().port;
  const browser = await puppeteer.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  try {
    for (const [label,width] of [['desktop',1280],['mobile',375]]) {
      const page = await browser.newPage(); await page.setViewport({width,height:812});
      const errors = []; page.on('pageerror', e => {errors.push(e.message); console.error('Browser error:', e.message);}); page.on('console', message => {if (message.type() === 'error') errors.push(message.text());});
      await page.setRequestInterception(true);
      page.on('request', req => req.url().includes('/api/v1/incidents') ? req.respond({status:200,contentType:'application/json',body:JSON.stringify(response)}) : req.continue());
      await page.goto(`http://127.0.0.1:${port}/#list`,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('.observation-row'); try {await page.waitForSelector('.incident-marker', {timeout:10000});} catch (error) {console.error(label, 'map content:', await page.$eval('#pilot-map', e => e.innerText).catch(() => 'missing map'));  throw error;}
      assert.equal((await page.$$('.incident-marker')).length,1, `${label}: only reviewed point mapped`);
      if (label === 'desktop') {await page.waitForSelector('.pilot-start',{timeout:20000}); await page.waitForSelector('.pilot-end'); const separated = await page.evaluate(() => {const a=document.querySelector('.pilot-start').getBoundingClientRect(); const b=document.querySelector('.incident-marker').getBoundingClientRect(); return a.bottom <= b.top || b.bottom <= a.top || a.right <= b.left || b.right <= a.left;}); assert.ok(separated, 'endpoint and incident marker must not overlap');}
      await page.focus('.observation-row'); await page.keyboard.press('Enter');
      await page.waitForSelector('#detail-title');
      assert.equal(await page.evaluate(() => document.activeElement?.id),'detail-title');
      assert.equal(await page.$eval('.incident-marker', e=>e.getAttribute('aria-pressed')),'true');
      await page.focus('button[aria-label="Close observation details"]'); await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('.observation-row') === document.activeElement);
      const rowButtons = await page.$$('.observation-row'); await rowButtons[1].click();
      assert.match(await page.$eval('#detail-title', e=>e.textContent), /Synthetic flood/);
      assert.match(await page.$eval('.observation-detail',e=>e.textContent),/not mapped/);
      await page.select('select','landslide');
      await page.waitForFunction(()=>!document.querySelector('#detail-title'));
      assert.equal((await page.$$('.observation-row')).length,1);
      await page.select('select','accident');
      await page.waitForFunction(()=>document.body.innerText.includes('No observations match these filters'));
      await page.click('.filter-reset');
      assert.equal((await page.$$('.observation-row')).length,2);
      assert.equal(await page.$('#detail-title'),null, 'reset must not resurrect a filtered selection');
      assert.equal(new URL(page.url()).search,'');
      if (label === 'mobile') {await page.click('a[aria-controls="pilot-map"]'); await page.waitForSelector('.pilot-start',{visible:true,timeout:20000}); await page.waitForSelector('.pilot-end',{visible:true});}
      await page.waitForSelector('.incident-marker',{visible:true});
      await page.focus('.incident-marker'); await page.keyboard.press('Enter');
      await page.waitForFunction(()=>document.querySelector('#detail-title')?.textContent.includes('Synthetic landslide'));
      assert.equal(await page.$eval('.incident-marker',e=>e.getAttribute('aria-pressed')),'true');
      assert.equal(await page.evaluate(()=>document.activeElement?.id),'detail-title');
      await page.focus('button[aria-label="Close observation details"]'); await page.keyboard.press('Enter');
      if (label === 'desktop') await page.waitForFunction(() => document.querySelector('.incident-marker') === document.activeElement);
      else await page.waitForFunction(() => document.querySelector('.observation-row') === document.activeElement);
      assert.deepEqual(errors,[]); await page.close();
    }
    for (const scenario of ['loading','empty','error']) {
      const page = await browser.newPage(); await page.setRequestInterception(true);
      page.on('request', async req => {
        if (!req.url().includes('/api/v1/incidents')) {await req.continue(); return;}
        if (scenario === 'loading') await delay(700);
        await req.respond({status:scenario === 'error' ? 503 : 200,contentType:'application/json',body:JSON.stringify({...response,observations:[]})});
      });
      await page.goto(`http://127.0.0.1:${port}/#list`,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(text=>document.body.innerText.includes(text),{}, scenario === 'loading' ? 'Loading stored observations' : scenario === 'empty' ? 'No observations are stored' : 'Incident service unavailable');
      await page.close();
    }
  } finally {await browser.close(); await vite.close();}
});
