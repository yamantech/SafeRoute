import {readFile} from 'node:fs/promises';
import {request} from 'node:http';
import type {Plugin} from 'vite';

// Read for every request so either startup order and backend restarts work.
export function backendProxy(file = new URL('../server/.runtime/backend.json', import.meta.url)): Plugin {
  return {
    name: 'saferoute-development-api',
    apply: 'serve',
    configureServer(vite) {
      vite.middlewares.use((req, res, next) => {
        if (!/^\/api(?:\/|\?|$)/.test(req.url ?? '')) {next(); return;}
        const unavailable = () => {
          if (res.headersSent) {res.destroy(); return;}
          res.writeHead(503, {'content-type': 'application/json'});
          res.end(JSON.stringify({error: 'SafeRoute backend unavailable. Start npm run dev:server.'}));
        };
        void (async () => {
          const {port, instance} = JSON.parse(await readFile(file, 'utf8'));
          if (!Number.isInteger(port) || port < 1 || port > 65535 || typeof instance !== 'string' || !/^[a-f0-9-]{36}$/.test(instance)) {
            throw new Error('Invalid development discovery');
          }
          const identity = await fetch(`http://127.0.0.1:${port}/__saferoute_dev_identity`, {signal: AbortSignal.timeout(3000)});
          if (identity.status !== 204 || identity.headers.get('x-saferoute-dev-instance') !== instance) throw new Error('Backend identity mismatch');
          const upstream = request({hostname: '127.0.0.1', port, path: req.url, method: req.method,
            headers: {...req.headers, host: `127.0.0.1:${port}`}}, response => {
            // Stale files cannot silently route the UI to another service.
            if (response.headers['x-saferoute-dev-instance'] !== instance) {
              response.destroy(); unavailable(); return;
            }
            const headers = {...response.headers};
            delete headers['x-saferoute-dev-instance'];
            res.writeHead(response.statusCode ?? 502, headers);
            response.on('error', () => res.destroy());
            response.pipe(res);
          });
          upstream.setTimeout(5000, () => upstream.destroy(new Error('Backend timeout')));
          upstream.on('error', unavailable);
          req.on('aborted', () => upstream.destroy());
          res.on('close', () => upstream.destroy());
          req.pipe(upstream);
        })().catch(unavailable);
      });
    },
  };
}
