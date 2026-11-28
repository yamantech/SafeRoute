import type {Server} from 'node:http';

export function backendPort(value = process.env.PORT): number {
  if (value === undefined) return 3001;
  if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535');
  }
  return Number(value);
}

// Ten candidate ports total, including the requested port.
export async function listenWithFallback(server: Server, port: number): Promise<number> {
  for (let attempt = 0; attempt < 10 && port + attempt <= 65535; attempt++) {
    const candidate = port + attempt;
    try {
      await new Promise<void>((resolve, reject) => {
        const cleanup = () => {server.off('error', failed); server.off('listening', ready);};
        const failed = (error: Error) => {cleanup(); reject(error);};
        const ready = () => {cleanup(); resolve();};
        server.once('error', failed);
        server.once('listening', ready);
        try {server.listen(candidate, '127.0.0.1');} catch (error) {cleanup(); reject(error);}
      });
      return candidate;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw error;
    }
  }
  throw new Error(`No backend port available: ports ${port}–${Math.min(port + 9, 65535)} are occupied (maximum 10 ports).`);
}
