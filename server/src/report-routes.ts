import express from 'express';
import {createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import mongoose from 'mongoose';
import {UserModel, SessionModel, ReportModel} from './report-models.ts';
import {validateReport, InputError} from './report-validation.ts';
const scrypt = promisify(scryptCallback);
const hash = (s:string) => createHash('sha256').update(s).digest('hex');
const router=express.Router();
const attempts=new Map<string,{count:number,until:number}>();
router.use((req,res,next)=>{
  if (!/^\/(?:auth(?:\/|$)|reports(?:\/|$))/i.test(req.path)) {next(); return;}
  if (req.method !== 'GET' && req.get('x-saferoute-request') !== '1') {res.status(403).json({error:'Request rejected.'}); return;}
  const now=Date.now(); for(const [key,entry] of attempts) if(entry.until<now) attempts.delete(key);
  const key=req.ip || 'unknown'; const entry=attempts.get(key) ?? {count:0,until:now+600000};
  if (++entry.count>100) {res.status(429).json({error:'Too many requests. Try again later.'}); return;}
  if(attempts.size>=10000&&!attempts.has(key)) {res.status(429).json({error:'Too many requests. Try again later.'}); return;}
  attempts.set(key,entry); next();
});
router.use(express.json({limit:'16kb'}));
function credentials(body:unknown) {
  if(!body||typeof body!=='object'||Array.isArray(body)) throw new InputError('Enter a username and password.');
  const {username,password}=body as Record<string,unknown>;
  if(typeof username!=='string'||!/^[a-zA-Z0-9_]{3,32}$/.test(username)||typeof password!=='string'||password.length<10||password.length>128) throw new InputError('Username must be 3–32 letters, numbers or underscores; password must be 10–128 characters.');
  return {username:username.toLowerCase(),password};
}
async function createSession(user:mongoose.Types.ObjectId,res:express.Response) {
  const token=randomBytes(32).toString('hex'); const expiresAt=new Date(Date.now()+7*86400000);
  await SessionModel.create({tokenHash:hash(token),user,expiresAt});
  res.cookie('saferoute_session',token,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',expires:expiresAt});
}
async function current(req:express.Request) {
  const match=/(?:^|;\s*)saferoute_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'');
  if(!match)return null;
  const session=await SessionModel.findOne({tokenHash:hash(match[1]),expiresAt:{$gt:new Date()}}).lean();
  if(!session)return null;
  return UserModel.findById(session.user).select('_id username role').lean();
}
router.post('/auth/register',async(req,res)=>{try{
  if(mongoose.connection.readyState!==1){res.status(503).json({error:'Account service unavailable.'});return;}
  const {username,password}=credentials(req.body);const salt=randomBytes(16).toString('hex');const digest=(await scrypt(password,salt,64) as Buffer).toString('hex');
  const user=await UserModel.create({username,passwordHash:`${salt}:${digest}`,role:'user'});await createSession(user._id,res);res.status(201).json({username:user.username});
}catch(e){if(e instanceof InputError){res.status(400).json({error:e.message});return;} if((e as {code?:number}).code===11000){res.status(409).json({error:'Username unavailable.'});return;}res.status(503).json({error:'Account service unavailable.'});}});
router.post('/auth/login',async(req,res)=>{try{
  if(mongoose.connection.readyState!==1){res.status(503).json({error:'Account service unavailable.'});return;}
  const {username,password}=credentials(req.body);const user=await UserModel.findOne({username});
  const [salt,stored]=user?.passwordHash.split(':') ?? ['00000000000000000000000000000000','0'.repeat(128)];const digest=await scrypt(password,salt,64) as Buffer;const expected=Buffer.from(stored,'hex');
  if(!user||expected.length!==digest.length||!timingSafeEqual(expected,digest)){res.status(401).json({error:'Invalid username or password.'});return;}
  await createSession(user._id,res);res.json({username:user.username});
}catch(e){if(e instanceof InputError){res.status(400).json({error:e.message});return;}res.status(503).json({error:'Account service unavailable.'});}});
router.get('/auth/session',async(req,res)=>{try{if(mongoose.connection.readyState!==1){res.status(503).json({error:'Account service unavailable.'});return;}const user=await current(req);res.json({username:user?.username ?? null});}catch{res.status(503).json({error:'Account service unavailable.'});}});
router.post('/auth/logout',async(req,res)=>{try{const match=/(?:^|;\s*)saferoute_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'');if(match)await SessionModel.deleteOne({tokenHash:hash(match[1])});res.clearCookie('saferoute_session',{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/'});res.json({ok:true});}catch{res.status(503).json({error:'Account service unavailable.'});}});
router.post('/reports',async(req,res)=>{try{
  if(mongoose.connection.readyState!==1){res.status(503).json({error:'Report service unavailable.'});return;}
  const user=await current(req);if(!user||!['user','moderator','admin'].includes(user.role)){res.status(401).json({error:'Sign in to submit a report.'});return;}
  const value=validateReport(req.body);const fingerprint=hash(JSON.stringify(value));
  const filter={user:user._id,clientSubmissionId:value.clientSubmissionId};
  let inserted=false;
  try {const result=await ReportModel.updateOne(filter,{$setOnInsert:{...value,user:user._id,fingerprint,audit:[{action:'submitted',at:new Date(),actor:user._id}]}},{upsert:true,setDefaultsOnInsert:true});inserted=result.upsertedCount===1;}catch(e){if((e as {code?:number}).code!==11000)throw e;}
  const report=await ReportModel.findOne(filter).lean();if(!report)throw new Error('Report unavailable');
  if(report.fingerprint!==fingerprint){res.status(409).json({error:'Submission ID already used for a different report.'});return;}
  res.status(inserted?201:200).json({id:String(report._id),submission:'received',moderation:'pending-review',verification:'unverified',locationConfidence:'unreviewed',roadCondition:'unknown',duplicate:!inserted});
}catch(e){if(e instanceof InputError){res.status(400).json({error:e.message});return;}res.status(503).json({error:'Report service unavailable.'});}});
router.use((err:unknown,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{const e=err as {type?:string};res.status(e.type==='entity.too.large'?413:400).json({error:e.type==='entity.too.large'?'Request too large.':'Invalid request.'});});
export const reportRouter=router;
