// Synthetic browser responses only; never sent to Atlas.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {createServer} from 'vite';
import {createServer as netServer} from 'node:net';
const require=createRequire(import.meta.url);const puppeteer=require(process.env.HALLMARK_PUPPETEER?resolve(process.env.HALLMARK_PUPPETEER,'node_modules/puppeteer-core'):'puppeteer-core');
test('reporting form account, validation, retry and map selection', {timeout:90000}, async()=>{
 const probe=netServer();await new Promise((ok,fail)=>{probe.once('error',fail);probe.listen(0,'127.0.0.1',ok)});const port=probe.address().port;await new Promise(ok=>probe.close(ok));
 const vite=await createServer({root:resolve('client'),server:{host:'127.0.0.1',port,strictPort:true}});await vite.listen();let browser;
 try{browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 for(const [name,width] of [['desktop',1280],['mobile',375]]){
  const page=await browser.newPage();await page.setViewport({width,height:812});const posted=[];const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
  await page.setRequestInterception(true);page.on('request',async req=>{
   const path=new URL(req.url()).pathname;
   if(path==='/api/v1/auth/session'){await req.respond({status:200,contentType:'application/json',body:JSON.stringify({username:null})});return;}
   if(path==='/api/v1/auth/register'){await req.respond({status:201,contentType:'application/json',body:JSON.stringify({username:'synthetic'})});return;}
   if(path==='/api/v1/reports'){posted.push(JSON.parse(req.postData()));await new Promise(ok=>setTimeout(ok,200));await req.respond({status:posted.length===1?503:201,contentType:'application/json',body:JSON.stringify(posted.length===1?{error:'Report service unavailable.'}:{id:'synthetic-id',submission:'received',moderation:'pending-review',verification:'unverified',locationConfidence:'unreviewed',roadCondition:'unknown',duplicate:false})});return;}
   if(path==='/api/v1/incidents'){await req.respond({status:200,contentType:'application/json',body:JSON.stringify({observations:[],sourceStatus:'Synthetic test',bipadStatus:'not-connected'})});return;}
   await req.continue();
  });
  await page.goto(`http://127.0.0.1:${port}/#report`,{waitUntil:'domcontentloaded'});await page.waitForSelector('input[autocomplete="username"]');
  await page.type('input[autocomplete="username"]','synthetic');await page.type('input[autocomplete="current-password"]','synthetic-password');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent==='Create account').click());await page.waitForSelector('textarea');
  assert.equal(await page.$eval('form',f=>f.checkValidity()),false,'required validation');
  await page.type('input[minlength="3"]','Synthetic location');await page.type('input[type="date"]','01012020');await page.type('textarea','Synthetic test observation only.');
  assert.equal(await page.$eval('input[type="checkbox"]',e=>e.checked),true);
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent==='Choose on map').click());await page.waitForSelector('.maplibregl-canvas');
  const canvas=await page.$('.maplibregl-canvas');await canvas.click({offset:{x:180,y:250}});await page.waitForFunction(()=>[...document.querySelectorAll('input[type="number"]')].every(e=>e.value!==''));await page.waitForSelector('.report-pin');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent==='Clear coordinates').click());
  await page.focus('button[type="submit"]');await page.keyboard.press('Enter');await page.waitForFunction(()=>document.body.innerText.includes('Report service unavailable.'));
  await page.evaluate(()=>{const form=document.querySelector('.report-fields textarea').form;form.requestSubmit();form.requestSubmit();});await page.waitForSelector('.report-receipt');
  assert.equal(posted.length,2,'double submission suppressed');assert.equal(posted[0].clientSubmissionId,posted[1].clientSubmissionId,'retry uses same ID');assert.equal(posted[1].incidentTime,null);assert.equal(posted[1].coordinates,undefined);
  assert.match(await page.$eval('.report-receipt',e=>e.textContent),/awaiting review/);assert.deepEqual(pageErrors,[]);console.log(name,'synthetic reporting flow passed');await page.close();
 }
 }finally{if(browser)await browser.close();await vite.close();}
});
