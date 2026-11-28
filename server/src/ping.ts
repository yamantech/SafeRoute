import mongoose from 'mongoose';
import {connectDatabase} from './db.ts';

try {
  await connectDatabase();
  const result = await mongoose.connection.db!.command({ping: 1});
  if (result.ok !== 1) throw new Error('Ping failed');
  console.log(JSON.stringify({database: mongoose.connection.name, ping: 'ok'}));
} catch {
  // Driver errors can contain connection details; never print the raw error.
  console.error('MongoDB connection/ping failed. Check credentials, Atlas network access, DNS and database permissions.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
