# Dependency update validation — 2026-11-01

Scope: existing Phase 2 only. Inspected manifests, lockfile, installed dependency
tree, client map/list implementation, shared contracts and server code. Existing
uncommitted work was preserved; no manifest or lockfile change was necessary.

## Resolved versions

MapLibre GL JS 6.16.0; Vite 7.3.7; esbuild 0.27.2 (through Vite);
React/react-dom 19.2.4; TypeScript 5.9.3; Tailwind and its Vite plugin 4.2.1;
React Vite plugin 5.1.4; Express 5.2.1; Mongoose 8.24.7.
`npm ls --depth=0` reports no invalid peer dependencies. Manifest ranges and
lockfile resolutions agree with the installed MapLibre/Vite versions.

## Compatibility correction

MapLibre 6 requires bundlers to configure its separately shipped worker. The first
successful build emitted no worker, so type/build success alone was insufficient.
Updated client/src/MapCanvas.tsx with a Vite `?worker&url` import and setWorkerUrl
before creating maps, following the [official migration guide](https://github.com/maplibre/maplibre-gl-js/blob/main/docs/guides/v5-to-v6-migration-guide.md).
The corrected production build emits maplibre-gl-worker-Dro7GA4u.js (517.23 kB).
Existing named imports, React lifecycle, markers and navigation APIs type-check.
No feature, map style, framework or database behavior was changed.

## Executed checks

- `npm run build`: server/client TypeScript checks and Vite production build pass
  before and after the worker fix. Nonfatal chunk-size warning remains: main JS
  1,278.24 kB, 358.83 kB gzip. This is not an audit finding.
- `npm test`: passes the test file; `node server/test/domain.test.ts`: all six
  individually reported cases pass. These are domain tests, not browser/DB proof.
- `npm ls --depth=0` and `npm ls esbuild`: versions verified.
- `git diff --check`: passes.
- Hallmark app-scope static lint on MapCanvas.tsx: zero failures/warnings.
  Render attempted with `--render --url http://127.0.0.1:5173`, but skipped because
  puppeteer-core is unavailable. Playwright is also unavailable. Pilot tiles,
  markers, and map/list interactions have NOT been browser-validated.
- `npm audit --json --fetch-timeout=15000 --fetch-retries=0`: exit 1;
  `getaddrinfo EAI_AGAIN registry.npmjs.org` for the advisories/bulk endpoint.
  Audit counts are unknown, not zero. No force-fix or speculative override applied.

The upstream [low-severity esbuild advisory](https://github.com/evanw/esbuild/security/advisories/GHSA-g7r4-m6w7-qqqr)
lists 0.27.3 as affected and >=0.28.1 as patched, for its Windows development server.
The installed version is 0.27.2; this limited upstream check does not establish
what the user's earlier npm audit flagged or replace a complete fresh audit.

## Remaining gates

Rerun npm audit with working registry DNS and reconcile the exact esbuild finding
if present. Run browser tests with Chrome plus Puppeteer/Playwright and working
basemap access. Real permitted collection, MongoDB persistence and map display
still require the Phase 2 setup described in README.md. No Phase 3 work was begun.
