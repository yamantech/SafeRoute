import express from 'express';
import {createServer} from 'node:http';
import {backendPort, listenWithFallback} from './listen.ts';
import {devInstance, publishBackend} from './dev-discovery.ts';
import mongoose from 'mongoose';
import {freshness} from './manual.ts';
import {reportRouter} from './report-routes.ts';
import {sourceHealth} from './source-health.ts';
import {connectDatabase, ObservationModel} from './db.ts';
const app = express();
app.disable('x-powered-by');
if (devInstance) {
  const instance = devInstance;
  app.use((_req, res, next) => {res.setHeader('x-saferoute-dev-instance', instance); next();});
  app.get('/__saferoute_dev_identity', (_req, res) => res.sendStatus(204));
}
app.use('/api/v1', reportRouter);
app.get('/api/v1/health', (_req, res) => res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({database: mongoose.connection.readyState === 1 ? 'connected' : 'unavailable', bipad: 'not-connected', collection: sourceHealth()}));
app.get('/api/v1/incidents', async (_req, res) => {
  if (mongoose.connection.readyState !== 1) {res.status(503).json({error: 'Incident database unavailable'}); return;}
  try {
    const observations = await ObservationModel.find({corridor: 'narayangadh-muglin'}).sort({publishedAt: -1}).limit(100).select('-_id -location.reviewedBy -review').lean();
    res.json({observations: observations.map(o => ({...o, freshness: freshness(o.incidentAt)})), sourceStatus: 'Manual and single-report collection; coverage incomplete', bipadStatus: 'not-connected'});
  } catch {res.status(503).json({error: 'Incident query failed'});}
});
const server = createServer(app);
let removeDiscovery: (() => Promise<void>) | undefined;
let stopping = false;
async function shutdown(code: number) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  const deadline = setTimeout(() => process.exit(code), 5000);
  deadline.unref();
  server.close();
  server.closeAllConnections();
  try {await removeDiscovery?.();} catch {console.error('Could not remove backend development discovery file.');}
  await mongoose.disconnect();
}
process.on('SIGINT', () => {void shutdown(0);});
process.on('SIGTERM', () => {void shutdown(0);});
try {
  const requestedPort = backendPort();
  try {await connectDatabase();} catch {console.error('MongoDB unavailable; incident requests will return 503. Configure MONGODB_URI and restart.');}
  if (!stopping) {
    const port = await listenWithFallback(server, requestedPort);
    server.on('error', (error: NodeJS.ErrnoException) => {
      console.error(`Backend listen error: ${error.code ?? 'unknown'}`);
      void shutdown(1);
    });
    if (devInstance) removeDiscovery = await publishBackend(port, devInstance);
    console.log(`SafeRoute backend listening at http://127.0.0.1:${port}`);
  }
} catch (error) {
  console.error(`Backend startup failed: ${error instanceof Error ? error.message : 'unknown error'}`);
  await shutdown(1);
}
