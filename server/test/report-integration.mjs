// Opt-in test: only synthetic users/reports in a separate test database.
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {randomBytes,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
if(process.env.SAFEROUTE_REPORT_TEST !== '1'||!process.env.MONGODB_URI) {console.error('Set SAFEROUTE_REPORT_TEST=1 and a test-capable MONGODB_URI.');process.exit(1);}
const dbName='saferoute_phase2_synthetic_check';if(process.env.MONGODB_DB_NAME===dbName){console.error('Refusing configured application database.');process.exit(1);}
const username='syntest_'+randomBytes(8).toString('hex');const password='synthetic-only-password';let child;let userId;
const probe=createServer();await new Promise((ok,fail)=>{probe.once('error',fail);probe.listen(0,'127.0.0.1',ok)});const port=probe.address().port;await new Promise(ok=>probe.close(ok));
const base=`http://127.0.0.1:${port}/api/v1`;const headers={'content-type':'application/json','x-saferoute-request':'1'};
async function post(path,body,cookie,custom=headers){return fetch(base+path,{method:'POST',headers:{...custom,...(cookie?{cookie}:{})},body:JSON.stringify(body)});}
try{
 await mongoose.connect(process.env.MONGODB_URI,{dbName,serverSelectionTimeoutMS:5000});assert.equal(mongoose.connection.name,dbName);
 child=spawn(process.execPath,['server/src/index.ts'],{env:{...process.env,MONGODB_DB_NAME:dbName,PORT:String(port),SAFEROUTE_DEV:'0'},stdio:'ignore'});
 let ready=false;for(let i=0;i<100;i++){try{const r=await fetch(base+'/health');if(r.ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready,'test backend did not start');
 const body={clientSubmissionId:randomUUID(),category:'closure',locationDescription:'Synthetic test section',incidentDate:'2020-01-01',incidentTime:null,description:'Synthetic test observation only.'};
 assert.equal((await post('/reports',body)).status,401);
 assert.equal((await post('/reports/',body,undefined,{'content-type':'application/json'})).status,403);
 const reg=await post('/auth/register',{username,password});assert.equal(reg.status,201);const cookie=reg.headers.get('set-cookie')?.split(';')[0];assert.ok(cookie);
 assert.equal((await post('/reports',{...body,description:'bad'},cookie)).status,400);
 assert.equal((await post('/reports',{...body,coordinates:[27,84]},cookie)).status,400);
 assert.equal((await post('/reports',{...body,description:'x'.repeat(20000)},cookie)).status,413);
 const pointBody={...body,clientSubmissionId:randomUUID(),coordinates:[84.5,27.8],incidentTime:'12:30'};const pointResponse=await post('/reports',pointBody,cookie);assert.equal(pointResponse.status,201);const pointData=await pointResponse.json();assert.equal(pointData.locationConfidence,'unreviewed');
 const first=await post('/reports',body,cookie);assert.equal(first.status,201);const result=await first.json();assert.equal(result.moderation,'pending-review');assert.equal(result.verification,'unverified');assert.equal(result.locationConfidence,'unreviewed');assert.equal(result.roadCondition,'unknown');
 const again=await post('/reports',body,cookie);assert.equal(again.status,200);assert.equal((await again.json()).duplicate,true);
 assert.equal((await post('/reports',{...body,description:'A different synthetic test report.'},cookie)).status,409);
 const user=await mongoose.connection.db.collection('users').findOne({username});assert.ok(user);userId=user._id;
 const saved=await mongoose.connection.db.collection('roadreports').findOne({_id:new mongoose.Types.ObjectId(result.id),user:userId});assert.ok(saved);assert.equal(saved.moderation,'pending-review');assert.equal(saved.incidentTime,null);assert.equal(saved.coordinates,undefined);assert.equal(saved.audit[0].action,'submitted');const pointSaved=await mongoose.connection.db.collection('roadreports').findOne({_id:new mongoose.Types.ObjectId(pointData.id),user:userId});assert.deepEqual(pointSaved.coordinates,[84.5,27.8]);assert.equal(pointSaved.locationConfidence,'unreviewed');assert.equal(pointSaved.incidentTime,'12:30');
 const incidents=await (await fetch(base+'/incidents')).json();assert.ok(!JSON.stringify(incidents).includes(body.description));
 console.log('PASS: authenticated API, validation, pending persistence, idempotency and exclusion from public incidents');
}catch(e){console.error('Report integration failed:',e instanceof Error?e.message:'unknown error');process.exitCode=1;}
finally{
 if(child&&child.exitCode===null){child.kill('SIGTERM');await new Promise(ok=>child.once('exit',ok));}
 try{if(mongoose.connection.readyState===1){const db=mongoose.connection.db;if(db.databaseName!==dbName||!/^syntest_[a-f0-9]{16}$/.test(username))throw Error('Unsafe cleanup');const user=await db.collection('users').findOne({username});if(user){await db.collection('roadreports').deleteMany({user:user._id});await db.collection('sessions').deleteMany({user:user._id});await db.collection('users').deleteOne({_id:user._id,username});}console.log('Synthetic account and reports removed from test database.');}}catch{console.error('Synthetic cleanup failed; inspect test database for user',username);process.exitCode=1;}
 await mongoose.disconnect();
}
