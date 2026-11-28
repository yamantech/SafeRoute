# SafeRoute Nepal: limited Phase 2

TypeScript React/Vite/Tailwind client, Express/Mongoose backend, and MapLibre pilot
map. This is an unfinished development proof, not a live road-information service.
No fixture records are loaded into the application. All ten eventual features
remain in AGENTS.md; only the first observation slice is implemented here.

## Local setup

Requires Node 24+, npm, outbound DNS/HTTPS, and a development MongoDB instance.
Run `npm ci` at the project root to install both workspaces from the existing
`package-lock.json`.

If the root `.env` does not exist, copy `.env.example` to `.env` locally; preserve
any existing configuration. The example contains a nonfunctional MongoDB Atlas
`MONGODB_URI` template. Replace its `REPLACE_*` placeholders locally with your
development database details and URL-encode username/password components. Use a
least-privilege database user and restricted network access. Alternatively, for
an installed local MongoDB server, use
`MONGODB_URI=mongodb://127.0.0.1:27017/saferoute_nepal`.

The backend explicitly selects `saferoute_nepal` by default using Mongoose's
`dbName` option, even when the URI omits a database or names `test`.
`MONGODB_DB_NAME` optionally overrides that default. Existing URI credentials and
options remain unchanged; no data is migrated from `test`.
Run `npm run db:ping` to verify the selected name and ping without printing the URI.
It uses normal backend initialization (collection/index creation if permitted),
but inserts no observations. Environment variables in the shell take precedence
over Node's `.env` loading.

Keep `.env` at the project root: `dev:server` and `collect` load it there using
Node's `--env-file-if-exists=.env` option. Git ignores `.env`; `.env.example` is
the shareable placeholder template. Never put credentials in client variables
or version control. See `docs/atlas-verification.md` for verified Atlas results.
Do not expose this development server publicly.

Run `npm run dev:server` and `npm run dev:client` in separate terminals. Vite proxies
`/api` to the actual backend address using the ignored `server/.runtime/backend.json`
file and a per-start response identity. Start either process first; Vite follows
backend restarts without restarting itself. Missing, stale, or mismatched discovery
returns 503 instead of using an unrelated service. This coordination is enabled
only by `dev:server` and disabled in production; production API routing must be
configured by the deployment.

The backend defaults to port 3001; `PORT` overrides it (integer 1–65535). If busy,
it tries consecutive ports, up to ten total candidates, and logs the actual URL.
Exhaustion or another listen error exits with an error. Near 65535 only valid ports
are tried. Normal shutdown removes its discovery file; stale files after a forced
kill are rejected by the response identity check.
`GET /api/v1/health` reports database availability. Missing MongoDB produces 503,
not a successful empty incident response. Restart after configuring the database.

MapLibre uses OpenFreeMap's documented Liberty style and built-in attribution.
Override `VITE_MAP_STYLE_URL` in `client/.env` if required. Only public values belong
in Vite variables. The initial center is a viewport, never an incident location.
Style, tiles, fonts and WebGL must work in the browser independently of API access.

## Project layout

```text
client/
  src/                 React application, map component, and styles
  index.html           Vite application entry
  package.json         Frontend dependencies and scripts
  vite.config.ts
  tsconfig.json
server/
  src/
    index.ts           Express startup and /api/v1 routes
    db.ts              MongoDB connection, observation model, and persistence
    adapters.ts        Source adapters
    domain.ts          Normalization, location validation, and ingestion logic
    collect.ts         Collection command entry
  test/                Backend tests (synthetic fixtures)
  package.json
  tsconfig.json
shared/
  contracts.ts         TypeScript contracts used by both applications
docs/                  Architecture, research findings, and phase evidence
.env                   Private local server configuration (ignored)
.env.example           Safe environment template
package.json           Workspace scripts
package-lock.json      Workspace dependency lockfile
tsconfig.json          Shared TypeScript configuration
```

Root Markdown/PDF/PowerPoint files are project documentation; `.agents/` and
`skills-lock.json` are development tooling. Generated `node_modules/` and
`client/dist/` are ignored. Application code belongs in the two application
workspaces; `shared/` contains contracts, not server implementation or secrets.
The current Phase 2 backend is intentionally small; no empty controller,
middleware, or service directories are needed before those modules exist.

## One approved report

ReliefWeb is a conditional proof source, not assured corridor coverage. Its
[documented API](https://apidoc.reliefweb.int/) permits programmatic reading but
requires an approved appname; original publishers retain content rights. Obtain
your own approval. No third-party or demo appname is supplied. Select one genuinely
relevant report and establish rights to retain/display its title and metadata.
No full article, image, or report attachment is collected.

Set RELIEFWEB_APPNAME and RELIEFWEB_REPORT_ID in `.env`. Create an ignored
`review.local.json`, set SOURCE_REVIEW_FILE to its absolute path, and supply:

- `sourceId`: the same numeric report ID as a string.
- `rightsReviewed`: true only after documenting permission in your project records.
- `corridorRelevant`: true only after checking that this report affects the pilot.
- `category`: landslide, flood, closure, accident, or other.
- `location`: label, precision, reviewNote (reference/evidence and review date),
  reviewedBy (local operator identity).
- For uncertain locations: precision `unresolved`, no coordinates. These remain
  in the list for review and never become map pins.
- For manually supported locations: precision `approximate` or `exact`, coordinates
  `[longitude, latitude]`, and roadMatchReviewed true inside location. Record the
  actual road-matching evidence in reviewNote. A bounding box is only an input
  guard, not a road match or an automatic safety assessment.

Run `npm run collect` once, then again to check idempotency. The collector contacts
only the fixed ReliefWeb host, bounds request time/body size, and requires the
rights review before making a request. All claims stay unverified, including those
with reviewed locations. Existing observations are insert-only: repeat collection
does not renew timestamps or overwrite evidence. Corrections/retractions and
cross-source incident association require later moderation work.

Inspect `/api/v1/incidents`, restart the server and confirm the same record remains,
then select it in both map and list. Historical observations retain their absolute
publication date; they must not be presented as current road conditions. This
manual command is not unattended periodic monitoring. BIPAD fallback/synchronization
is an architectural requirement with an unconnected adapter in this slice.

## Verification

- `npm run check`: TypeScript checks for both applications and shared contracts.
- `npm test`: domain tests with explicitly synthetic fixtures, isolated from UI.
- `node server/test/domain.test.ts`: direct execution showing individual cases.
- `npm run build`: both TypeScript checks and Vite production build.
- `node .agents/skills/hallmark/scripts/sloplint.mjs client/src/styles.css client/src/App.tsx client/src/MapCanvas.tsx --scope app --render --url http://127.0.0.1:5173`: UI checks after Vite starts; render needs Puppeteer and Chrome.

Current evidence and limitations: [Phase 2 status](docs/phase-2-status.md).

## Manually reviewed factual observation

A local operator may import a source-linked factual observation when the intended
use is permitted and the facts and pilot relevance have been independently
reviewed. This does not require a publisher permission request in every case; the
operator must record the actual basis for the particular use. The command never
fetches the URL. Do not copy article text, images, or sensitive information.

Create a private local JSON file outside version control. This example is
**synthetic test data**, not a real incident; do not import it into the real
observation database:

```json
{
  "sourceName": "SYNTHETIC TEST ONLY",
  "sourceUrl": "https://example.com/synthetic-closure",
  "roadSection": "Synthetic pilot section",
  "category": "closure",
  "updateType": "disruption",
  "publishedAt": "2020-01-01",
  "incidentAt": null,
  "useReviewed": true,
  "factsReviewed": true,
  "corridorRelevant": true,
  "useBasis": "Synthetic test only",
  "factualBasis": "Synthetic test only",
  "reviewer": "test",
  "location": {"label": "Synthetic unresolved location", "precision": "unresolved", "reviewNote": "Synthetic test", "reviewedBy": "test"}
}
```

For a genuine reviewed item, supply `useBasis` and `factualBasis` that explain
its permitted use and verification. Use a date `YYYY-MM-DD`, an ISO timestamp
with timezone, or null for each unknown publication/incident time. `detectedAt`
is set at import. Categories are `landslide`, `flood`, `closure`, `accident`,
`other`; update types are `disruption`, `reopening`, `update`. A separate update
can set `relatedSourceUrl` to the original manual observation's exact URL. Each
URL identifies one manual observation; multiple events in one article and
cross-source deduplication need later review. A repeated URL is insert-only and
does not modify the existing record. A correction needs a separate reviewed source
or a future correction workflow.

Unresolved locations have no coordinates. A mapped location additionally needs
`precision` of `approximate` or `exact`, `[longitude, latitude]` in `coordinates`,
`roadMatchReviewed: true`, and an evidence-based `reviewNote`. The pilot bounding
box is a guard, not proof of location or a physical inspection. After review:

```sh
npm run import:manual -- /absolute/path/to/reviewed-observation.json
```

The importer uses the same `.env` and database as the backend. It accepts only a
local file; it does not request a source page. The API labels evidence as recent
(up to 24 hours), stale (over 24 hours), historical (at least eight days), or
unknown based on incident time; date-only recent times are unknown. These are
prototype evidence-age thresholds, not road-condition or source-health assessments.
All claims remain unverified; even a reported reopening does not establish present
conditions. Related updates are shown as separate linked claims, not independent
active disruptions. The API currently returns at most 100 observations, so a
related source may not be in the current result.


## Dormant collection worker

`npm run worker` starts a separate process with a configurable check interval
(`COLLECTION_INTERVAL_MS`, default 1800000, allowed 60000–86400000). It reports
that scheduled collection is disabled and does not fetch from any source. The
health endpoint reports `not-configured`; null attempt/success times mean history
is unavailable, not that a source is healthy. This is scheduling groundwork,
not a working collector, scheduler deployment, or collection-run history. An
approved source-specific configuration, permissions, persistence, backoff, and
actual worker hosting must be implemented and verified before activation.

The opt-in synthetic end-to-end test uses the separate Atlas database
`saferoute_phase2_synthetic_check`, a unique synthetic source URL, isolated Vite
discovery, and removes only its own record. Configure test-capable MongoDB access
in `.env` and install `puppeteer-core` separately; then run:

```sh
SAFEROUTE_E2E=1 HALLMARK_PUPPETEER=/path/to/puppeteer-install npm run test:e2e
```

The test overrides the database name for every child process and refuses to run
if `MONGODB_DB_NAME` identifies the test database as the application database.
Interrupted runs may leave a synthetic record; cleanup failure reports the test
database. The test does not represent a real-source proof.
