# Limited Phase 2 status — 2026-11-01

Update 2026-11-03: [Atlas and browser verification](atlas-verification.md)
supersedes the database/browser blockers below. Atlas ping, empty incident API,
and desktop/mobile basemap rendering now pass. Real permitted ingestion and
incident-marker end-to-end proof remain blocked; Phase 2 is not complete.

Later dependency validation supersedes the installation/build blocker below:
dependencies are now installed and TypeScript/production build pass. See
[dependency-validation.md](dependency-validation.md) for versions, the MapLibre 6
worker fix, successful tests, and still-blocked audit/browser validation.

This supersedes Phase 1's historical statements that scaffolding was unauthorized.
Phase 1 documents remain the research baseline, not a claim of current execution.

## Existing work resumed

Read AGENTS.md, all six Phase 1 documents, shared contracts, and backend files.
`git status --short` initially returned no changes; root/server configuration and
collector code existed. Client, tests and node_modules were absent. Existing files
were retained. The current checkpoint now records the user's limited authorization.

## Delivered code

- client/package.json, tsconfig.json, vite.config.ts, index.html, src/main.tsx,
  App.tsx, MapCanvas.tsx, styles.css: map-first mobile Map/List interface, attributed
  evidence, timestamps, loading/error/empty states, configurable basemap, no fixtures.
- server/test/domain.test.ts: six synthetic unit cases covering duplicates,
  uncertainty, road-review requirements, bounds, permissions/IDs and invalid dates.
- server/src/db.ts: optional GeoJSON subdocument avoids an empty geometry for
  unresolved locations; unique source identity and 2dsphere indexes retained.
- shared/contracts.ts: reviewer identity optional in public responses because the
  API excludes it. Internal review evidence remains persisted.
- README.md, this status, AGENTS.md checkpoint: reproducible setup and limitations.

The original backend has bounded ReliefWeb fetch, normalization, insert-once
MongoDB storage, a loopback-only read API, and a deliberately unconnected BIPAD
interface. `/incidents` currently returns observations, not merged verified events.
No scheduled job, routing, account/reporting/moderation dashboard, risk engine or
offline outbox was added. Those features are deferred, not removed.

## Source review

[ReliefWeb API documentation](https://apidoc.reliefweb.int/) was inspected during
the preceding session: reading is supported with a pre-approved appname, and
original-source content rights still apply. Thus this is a **conditional adapter**,
not a fully validated permitted live source: appname approval, report-specific
rights, a relevant report and raw runtime schema still need validation. No automated
collection was executed. No arbitrary news scraping is enabled.
[OpenFreeMap quick start](https://openfreemap.org/quick_start/) documents the
MapLibre/style integration; browser access is still unverified.

## Commands and observed results

- `git status --short`, `git rev-parse --show-toplevel`, file inventory and reads:
  successful; project root confirmed.
- `curl -I --max-time 8 https://registry.npmjs.org`: exit 6,
  `curl: (6) Could not resolve host: registry.npmjs.org`.
  This is runtime DNS failure, not evidence of a registry/API outage.
- `npm install --offline --ignore-scripts --cache /tmp/saferoute-npm-cache`:
  ENOTCACHED for `https://registry.npmjs.org/@types%2fnode`. Retrying with the default
  cache also returned ENOTCACHED and could not write its log outside the workspace.
- `npm run build`: blocked at TypeScript, `sh: 1: tsc: not found` (exit 127).
- `npm test` and explicit TAP test runner: passed one file-level test; direct
  `node server/test/domain.test.ts` reported all six named tests passing.
  These use an in-memory unit store, **not MongoDB integration evidence**.
- Hallmark static lint first found two copy-format failures; corrected both.
  Final app-scope command with `--render --url http://127.0.0.1:5173` reported
  0 FAIL, 0 REFLEX, 0 WARN across three files. Render tier explicitly did not run:
  `no puppeteer-core found locally, globally or via HALLMARK_PUPPETEER`.
- `git diff --check`: passed. In-thread Hallmark review preserved the approved
  map/evidence layout and explicit uncertainty; visual review remains blocked.

## Open acceptance gates

Install dependencies, generate lockfile, resolve any type/build issues; supply a
real development MongoDB; obtain an approved appname and permitted relevant report;
validate the live API shape and geolocation evidence. Then run duplicate ingestion
against MongoDB, verify persistence across restart, and check the same record in
Express and MapLibre on desktop/mobile with attribution and keyboard access.

No end-to-end success, current corridor coverage, numerical geolocation accuracy,
or BIPAD connectivity has been demonstrated. Browser rendering and MongoDB indexes
remain untested. No credentials were read or committed; no sample was presented as
live information. Scope remains limited Phase 2 until these gates pass and the
user approves expansion.

## Ingestion proof reassessment — 2026-11-03

The proof remains blocked, not completed. A read-only connection using the normal
backend configuration selected `saferoute_nepal`; `sourceobservations` contained
zero documents, including zero in the pilot corridor. Through Vite on port 5173,
`/api/v1/health` returned 200 with database connected and BIPAD not connected;
`/api/v1/incidents` returned 200 with an empty observations array and manual
single-report source status. The health endpoint does not expose the database
name, so the running process's exact database name was not independently exposed
by that response. The normal backend code selects the same configured name used
by the direct check.

The environment had no `RELIEFWEB_APPNAME`, `RELIEFWEB_REPORT_ID`, or
`SOURCE_REVIEW_FILE`. The existing source register does not establish approval
for an alternative automated collector. ReliefWeb's [API documentation](https://apidoc.reliefweb.int/)
requires a pre-approved appname and respect for original content rights. The
[historical Kathmandu Post example](https://kathmandupost.com/national/2025/09/23/another-landslide-hits-narayangadh-muglin-road-near-tuiun-khola)
in the pilot research is a candidate for research, not permission to collect or
redisplay it; the implemented collector only accepts ReliefWeb. No source report
was fetched by the collector, and no Atlas record was inserted.

Code inspection shows publication and detection times are stored separately,
last confirmation remains null, and unresolved locations are excluded from map
markers. The interface shows dates and warns that publication age does not establish
current road conditions; no populated live observation or browser marker was
verified. The current observation contract and collector do **not** capture a
separate incident/observation time, or implement an explicit freshness classification;
these must be addressed for a real report when event-time evidence is available,
without deriving it from publication or collection time. No physical clearance
or current conditions may be inferred from historical publication.

`npm run check`, `npm test` (10 tests), and `npm run build` passed. The build
reported a large-chunk warning. Unit tests use synthetic in-memory fixtures, not
Atlas evidence. Remaining gates include an approved source/appname, a relevant
report with documented storage/display rights and reviewed location, runtime
source retrieval, incident-time handling, Atlas persistence and duplicate/restart
verification, and browser verification of list and supported marker behavior.
Periodic collection, source health and BIPAD synchronization remain unimplemented;
manual collection does not satisfy the broader monitoring acceptance criterion.


## Source approval next step — 2026-11-03

[Source comparison and proof plan](phase-2-source-review.md) identifies a
historical Nepal News corridor report and reopening update, and recommends
requesting item-specific reuse and automated-access confirmation. ReliefWeb is
the least-code alternative after its appname and original rights gates pass.
Neither is approved for ingestion. The review specifies missing event-time and
freshness contract work and an end-to-end verification sequence. No collector,
database record, or application code was changed during this research.

## Manual factual import — 2026-11-03

Added a local reviewed JSON importer; see the README for its input, review basis,
location rules and command. It records minimal factual metadata and source links,
never fetches or copies articles, and does not require a publisher permission
request when another documented basis permits the particular use. Operator review
is an assertion, not proof of physical verification. Manual items use canonical
URL-based identity and insert-once semantics. Source-linked updates remain separate
claims and never establish the present road condition. The UI distinguishes
publication, incident and detection times, labels evidence freshness and unknown
current conditions, and maps only reviewed coordinates. Prototype freshness uses
incident time, not collection time; its thresholds are documented in README.

Verification: `npm run check`, `npm test` (14 synthetic tests), and `npm run build`
passed; Vite warned about large chunks. A synthetic review was imported twice into
a separate `saferoute_phase2_synthetic_check` Atlas database: the first inserted,
the second did not. An isolated backend returned HTTP 200 with the stored item,
historical freshness and no location point. A synthetic related reopening with a
reviewed test point was also imported. Desktop and mobile headless browser tests
intercepted the API request and supplied the isolated backend response: both showed
historical evidence, a related reopening, unknown road condition and an unlocated
claim; one marker appeared for the reviewed synthetic point. The two test records
were then removed from the separate test database; its empty collection/indexes
may remain. The real observation collection was not used for fixtures. Hallmark
render lint reported zero failures and one mobile warning because the evidence
list is behind the existing mobile Map/Evidence list switch.

No independently verified genuine report was imported in this exercise; the
real-source rights/use basis, real Atlas document, and genuine source-to-browser
proof remain unverified. Automated collection, synchronization, event merging,
and broader monitoring requirements remain outside this slice. Freshness is not
road status, and a linked reopening is a source claim, not evidence of current
clearance. URL identity supports one manual observation per source URL; multi-event
articles and correction editing require further design.

## Historical Tuinkhola candidate review — 2026-11-03

Prepared [obstruction](review-drafts/tuinkhola-obstruction.json) and [reopening](review-drafts/tuinkhola-reopening.json)
review drafts. They are deliberately rejected by the importer while the use and
factual review flags remain false. A local in-memory validation with only those
flags temporarily simulated as true passed the schema; no file was changed by
that test and nothing was imported.

[Nepal News' 8 May 2026 obstruction report](https://english.nepalnews.com/s/nation/narayanghat-mugling-road-obstructed/)
names a dry landslide near Tuinkhola, Ichchhakamana-5 on the Narayanghat–Mugling
road, with an early-morning obstruction. Its [reopening report](https://english.nepalnews.com/s/nation/traffic-resumes-along-narayanghat-mugling-road-section/)
on the same date reports traffic resumed following the same obstruction. The
drafts preserve the date only, not a fabricated hour, and retain unresolved
locations without coordinates. The reopening draft references the obstruction URL.
These are historical source claims, not evidence of current conditions.

[Radio Nepal's obstruction](https://radionepalonline.com/en/2026/05/08/429541.html)
and [reopening](https://radionepalonline.com/en/2026/05/08/429552.html) pages
credit RSS and use very similar wording. They may share an underlying report;
multiple publishers cannot be counted as independent confirmation. No independent
physical verification or authoritative incident record was established in this
review. The operator must substantiate the factual review and its evidence for
both claims, including the proposed relation, before setting `factsReviewed`.

[Nepal News terms](https://english.nepalnews.com/terms-of-use/) describe reuse
with citation, link and disclosure of adaptations, but except third-party material.
The UI now identifies manual entries as prepared summaries and links the source.
The exact ownership and the basis for storing and displaying these particular
minimal factual fields remain unresolved; the RSS attribution elsewhere is a
reason to verify provenance, not proof of ownership of Nepal News' pages. The
operator must record a defensible permitted-use basis and any required attribution
for both items before setting `useReviewed`. A publisher permission request is
not inherently required if another valid basis is established; none was established
here. Do not insert the drafts unchanged or imply source review is a field inspection.

The mobile map/list links now reference their controlled regions via `aria-controls`.
At 375px Chrome keyboard Enter switched between both visible views with correct
`aria-current` values. Hallmark render lint returned 0 failures and 1 F25 warning:
the list is hidden in the initial mobile map view, but is available using the
approved Evidence list switch. This is an intentional app-scope tradeoff; the
check is not a full screen-reader audit. `npm run check`, `npm test` (14 passed),
and `npm run build` passed; Vite warned about large chunks.

Phase 2's early real-observation proof is **not accepted**: no genuine observation
has been ingested, persisted across restart, returned through the API, or rendered
in the browser. The earlier Atlas and browser proof used explicitly synthetic
records only. Manual ingestion also does not meet the separate periodic permitted
external collection or BIPAD fallback acceptance criteria. After the operator
records a permitted use basis and independent factual review, replace the draft
review placeholders and flags, import both if warranted, and verify persistence,
repeat idempotency, API attribution and historical list rendering; leave the map
unmarked unless location evidence supports coordinates.

## Acceptance matrix and shortest source path — 2026-11-03

This matrix summarizes the latest evidence above; older dated blocker statements
are historical. The authorized limited Phase 2 slice remains incomplete. The
[early proof](early-proof-of-concept.md) calls for a real permitted source item;
the broader [acceptance matrix](acceptance-criteria.md) includes monitoring and
future features that are not silently waived by the small implementation slice.

| Requirement | Evidence/status | Remaining blocker type |
| --- | --- | --- |
| Types, unit tests and build | `npm run check`, 14 synthetic tests and build passed in the latest recorded run; build emitted a chunk-size warning. | Technical: repeat after future changes. |
| MongoDB persistence and duplicate handling | Synthetic manual record inserted once and rejected on repeat in a separate Atlas test database; two test records removed. | External evidence: repeat with a permitted genuine item in the intended database; technical: verify persistence after a backend restart and original timestamps remain unchanged. |
| API, map and list | Empty real API and basemap worked; isolated synthetic API response was supplied to desktop/mobile browser by interception. Synthetic unresolved and reviewed-point behavior checked. | External evidence: same genuine Atlas record through the actual API, Vite and browser with attribution, dates and uncertainty. Technical: source-error behavior and actual-source retrieval are not demonstrated. An unresolved genuine location stays list-only; the original early-proof marker criterion remains open until a suitable reviewed point exists. |
| Manual review, provenance and age | Importer enforces review flags, records attribution and event/publication/detection times, shows age and unknown current condition. Synthetic linked updates were rendered; no invented coordinates for unresolved claims. | Operator: establish and record a valid use basis and factual review for the specific item. External evidence: rights, original source, report facts and location evidence. Technical: one URL per manual observation; review relation and avoid counting syndicated material as independent. |
| External collection | No permitted real item fetched and ingested from an external source; manual entry is not automated collection. | External evidence/operator: permitted access, storage and display terms and one relevant item. Technical: permitted bounded retrieval, idempotent persisted re-fetch, source-error handling and browser evidence. The existing ReliefWeb adapter has not passed its access and source review gates. |
| Continuous monitoring and fallback (F2a/F2b) | No running periodic collector or collection-health history; BIPAD adapter is unconnected. | Technical and external: authorized source adapter and running scheduler, health/failure/freshness handling, BIPAD access and synchronized fallback/supplementation. These are broader acceptance criteria, not completed by a manual proof; implementation beyond the currently authorized limited slice requires the applicable phase approval. |
| Other defense features F3–F10 | Outside the limited Phase 2 slice; remain required by the defense. | Separate authorized implementation and acceptance work; not implied complete by Phase 2 tests. |

### Official and open-data candidates

- **Department of Roads (recommended path):** the official
  [highway-status page](https://dor.gov.np/home/page/highway-traffic-updates)
  points to its status service. The Bharatpur office's [road inventory](https://dor.gov.np/bharatpur/notice/force/fy-082-083-end-of-chaitra)
  names Narayanghat–Mugling as NH44, but a road number spans segments and is not
  by itself evidence that a particular closure is on the pilot. [Road Division
  Bharatpur contact](https://dor.gov.np/bharatpur/contact) lists
  `rd_bharatpur@dor.gov.np` and +977-56-521418. The public status interface does
  not establish permitted automated access, storage, redisplay or a specific
  pilot incident. Ask the office to identify a dated, source-linked corridor
  observation and the applicable permitted access and reuse terms.
- **Nepal Police:** the official [Bagmati Police notice](https://bagmati.nepalpolice.gov.np/news/2343/)
  describes a historical Simaltal obstruction and a partial reopening on the
  pilot road. It is a candidate, not an open licence or current road condition;
  confirm the minimal factual-use basis, date interpretation, attribution and
  permissible access, and omit personal details. The current importer supports
  one observation per URL, so a multi-update notice needs careful handling.
- **BIPAD:** the [published API reference](https://bipadportal.gov.np/api/) and
  [technical handbook](https://bipadportal.gov.np/media/BIPAD_-_Technical_Handbook_-_Nepal_Police.pdf)
  indicate API capability, not verified current dataset permissions, road
  coverage, response schema, or service availability from the backend. Seek the
  dataset operator's terms and a relevant sample. It remains supplemental.
- **Open disaster data:** an [index of the Planetary Response Network Nepal flooding
  road-blockage dataset](https://orionterrametrics.com/data/nepal/transport/nepal-flooding-road-blockages-x039)
  describes a CC BY 4.0-labelled dataset in Rasuwa, Nuwakot and Kathmandu. The
  index's licence claim and individual resource rights must be checked at the
  original publisher/HDX before reuse. Its stated geography does not establish
  a Narayangadh–Mugling observation; do not import it as a pilot incident.

Web indexing is not proof of runtime access, an open licence, source timeliness,
or permission for continuous automated collection. No external request was sent
by the assistant to an agency, and no observation was ingested in this review.

### Concrete next steps

1. The operator can contact Road Division Bharatpur through its official contact
   above and request: one historical or current **NH44 Narayanghat–Mugling**
   road-obstruction record with source URL/ID, precise road section, publication
   and event times if known, any updates, and the authorized public API/feed or
   other permitted retrieval method. Ask for permission or the existing terms for
   a student project to retrieve, retain minimal facts and attribution, and show
   them publicly, plus polling limits and correction/retraction requirements.
   Record the response and its scope; no publisher permission request is assumed
   necessary if a different valid documented basis is established.
2. The operator reviews the actual item, source/rights basis and road relevance;
   leave unknown times and coordinates unknown. Independently support a point
   before mapping it. A consenting community report can exercise the manual path,
   but does not satisfy the external-collector requirement.
3. Within the authorized slice, validate the permitted access method and perform
   one bounded genuine collection; persist in Atlas, repeat for idempotency, restart,
   and verify the same item via Express, Vite, list and, only if supported, map.
   Record source and screenshots without credentials or copied article bodies.
   A manual-only demonstration is useful evidence but does not by itself satisfy
   the specified external collection proof.
4. Record any remaining early-proof failures. Separately schedule the periodic
   permitted monitoring, source-health and BIPAD fallback work when that broader
   phase is authorized; do not describe it as already accepted.

## Synthetic end-to-end and dormant worker — 2026-11-03

`SAFEROUTE_E2E=1 HALLMARK_PUPPETEER=/tmp/saferoute-browser-check npm run test:e2e`
passed with a unique synthetic manual fixture in the dedicated Atlas database
`saferoute_phase2_synthetic_check`. The test imports twice, asserts one matching
record, starts a real Express process and isolated Vite process, reads the actual
Vite proxy, restarts Express, and confirms the same source ID and detection time.
A real headless Chrome loads Vite at desktop and mobile sizes, without request
interception, and checks historical labeling, unknown current conditions and no
marker for an unresolved location. It deletes its own fixture afterward; the
last run reported successful cleanup. The script overrides the database name for
all children, rejects a configured application database with the same name, and
uses a unique synthetic URL and an exact cleanup filter. Forced interruption or
failed cleanup can leave test data; the script reports cleanup failure. No fixture
was written to the application's `saferoute_nepal` database.

The first attempt used a newly generated test database name. Atlas returned
`MongoServerError` code 8000 when initializing it; the import failed, and the
attempted database cleanup was also unauthorized. No successful write or database
creation was observed, but absence of that database was not independently verified.
Subsequent runs used the previously authorized separate database and removed each
fixture. Two intermediate browser runs failed because the isolated copy lacked the
root TypeScript configuration; they also cleaned up their fixture. The final run
used the corrected copy and passed.

`/api/v1/health` now reports `collection.status: not-configured` and explicitly
states that scheduled collection is disabled and history unavailable. Null times
are not evidence of successful collection. `npm run worker` starts a separately
hosted, configurable non-overlapping check loop, but it has **no enabled source
adapter and never fetches**. This is dormant infrastructure, not an implemented
scheduled collector, source-health history, retries, or a deployed worker. Explicit
source-specific approval, persistent run records, failure/backoff behavior,
actual adapter wiring and always-running hosting remain necessary before activation.

`npm run check`, `npm test` (16 passed), `npm run build`, and the opt-in headless
browser integration passed. Vite reported a large-chunk warning. Tests were
synthetic; no genuine source or current road condition was represented.

**Scope:** The current checkpoint authorizes a limited Phase 2 proof including
an explicitly unconnected BIPAD adapter. BIPAD synchronization and its fallback/
supplementary behavior remain required by Feature 2 and broader F2b acceptance,
but are not a prerequisite for completing this limited proof slice and are not
implemented here. Neither the broader Feature 2 acceptance nor the limited Phase 2
genuine-source proof is complete. A permitted relevant external source, review,
actual retrieval, persistence/restart/idempotency, and real source-to-browser
verification remain open. A reviewed point is required for a marker; an unresolved
item remains list-only and does not satisfy the original mapped-item criterion.

## Genuine-observation readiness — 2026-11-03

The [Bharatpur operator checklist and draft](bharatpur-observation-checklist.md)
sets out the importer's actual required review flags, metadata, nullable dates,
location guard, source-specific review and verification sequence. The template
is intentionally unfilled and rejected by the importer. No incident was imported
and no external fetch was enabled. A genuine manual display remains distinct from
the required permitted external-collection proof.

Test database safeguards were inspected, not rerun: `server/test/e2e.mjs` fixes
`dbName` to `saferoute_phase2_synthetic_check`, checks it against the process's
`MONGODB_DB_NAME`, passes it to Mongoose and child processes, and targets cleanup
by unique synthetic URL and publisher. This is a one-name allowlist, not an
absolute guarantee about every deployment: the comparison only sees the test
process environment, the URI may point at a different cluster than the running
application, and a misconfigured production deployment could itself use that
name. Confirm the target cluster and application DB independently and use Atlas
credentials scoped to the dedicated test database. Cleanup can fail or an abrupt
termination can leave a fixture; do not use production credentials for testing.

As previously recorded, the first generated-name test failed with Atlas code 8000
and its cleanup attempt was unauthorized. No successful write or database creation
was observed; absence or removal of that database was not verified. This review
did not rerun the test or assert either outcome. The current worker remains dormant;
manual `npm run collect` is a separate ReliefWeb command with its own existing
review and access prerequisites and was not run.

## Pilot corridor map — 2026-11-03

The map now identifies Narayangadh → Mugling (NH44) using an attributed OSM
centerline snapshot between the OSM NH01 and NH17 junctions, with start/end
labels, a map legend and fit control. See [geometry provenance](pilot-map-geometry.md)
for source version, endpoint checks, extraction method and limitations. This is
orientation geometry, not an incident, current road status or verified routing
provider. It does not complete the genuine-observation acceptance gate.

## Khahare Khola candidate — 2026-11-03

See [source and chronology review](khahare-2026-source-review.md) and the three
review-gated `docs/review-drafts/khahare-2026-*.json` records. Directly readable
news reports describe the 28 July 2026 morning obstruction and partial/two-way
reopening as attributed source claims. They disagree on ward; indexed reporting
also differs on the initial time. The supplied Ratopati pages returned 403, so
later indexed claims were not directly verified and no access restrictions were
bypassed. Distinct reporting organizations do not establish independent underlying
witnesses. Drafts retain date precision, omit coordinates and leave both review
flags false. Their schema was checked in memory with simulated flags, without
changing the files or inserting any records.

No defensible specific use basis was established for the selected items. The DoR
history page exposed no readable records in web extraction and its terms page
provided no usable access/reuse conditions; an external research catalogue reports
JSON access for other records but does not establish permission or the Khahare
record. No DoR collector or periodic fetching was activated. Operator review of
the original notices, evidence lineage, rights/use basis and any applicable DoR
access conditions remains necessary. The current schema also cannot explicitly
represent partial one-way reopening; publication clock times with unknown timezone
are not retained structurally. No genuine item was imported, and real Atlas →
Express → Vite → browser proof and external collection remain unverified.

`npm run check`, `npm test` (16 passed), `npm run build` and `git diff --check`
passed. Vite reported the existing large-chunk warning. Phase 2's genuine-source
proof remains blocked; a manual import alone will not satisfy the separate
external-collection criterion.

## Official source access review — 2026-11-03

The real-source proof is still blocked. A concrete official-source candidate is
[Bagmati Province Police notice 2343](https://bagmati.nepalpolice.gov.np/news/2343/),
which bears the source date **2081-03-28 B.S.** and describes a historical
landslide obstruction at Simaltal on the Narayangadh–Mugling road, followed by a
one-way opening in an update. This is an attributed historical claim, not an
assertion of current clearance. The date is retained in the source calendar here;
calendar conversion, update timing and location precision need review. Do not
copy personal or vehicle details from the notice into the application. The current
manual schema supports only one observation per source URL and cannot express
one-way opening explicitly as a separate road-status value, so the full sequence
cannot be represented without losing distinctions.

DoR's [highway-status page](https://dor.gov.np/home/page/highway-traffic-updates)
links to NAVIGATE. Its [road-closure history](https://navigate.dor.gov.np/app/road-closure-history)
returned no readable records through the web extraction, and the DoR [terms page](https://dor.gov.np/home/home/terms-and-conditions)
contained only a placeholder, not usable collection or reuse terms. An indexed
[NH44 bridge-status page](https://navigate.dor.gov.np/app/bridge-closure-comparison)
mentions a partially opened section of a much longer NH44; it does not identify a
dated Narayangadh–Mugling event and must not be treated as one. A [research catalogue](https://evelpidou.nkua.cloud/Nepal-Flood-2026-Catalogue/searches/RUN-20260908-048/)
reports third-party retrieval of DoR JSON for different dates and NH17/NH42; this
is a research lead, not a verified DoR API licence, rate limit, current backend
response or a pilot observation. No endpoint was probed and no access restriction
was bypassed.

No documented machine-readable access method with permission to collect, retain
and publicly display the specific pilot observation was established for DoR or
Police. Consequently no collector, scheduler activation, manual import, genuine
Atlas write or real-source browser claim was made. The external dependency is an
operator-supplied documented permitted retrieval/reuse basis (or permission) and
a relevant source record with provenance and timing. The operator can contact
[Road Division Bharatpur](https://dor.gov.np/bharatpur/contact) for a specific
NH44 Narayangadh–Mugling record, official endpoint/feed or authorized export,
allowed collection frequency, attribution, retention and display terms; for the
Police candidate, confirm the notice's access and use conditions with its issuer
or establish another defensible use basis. Do not assume that a permission request
is universally required if another valid basis is documented. Review each claim,
time and related update before ingestion; keep unreviewed coordinates absent.

Only after these gates pass can the project validate a bounded real retrieval,
store one observation, repeat for idempotency, restart Express and verify the same
record through Atlas → Express → Vite → desktop/mobile browser. The original
mapped-item criterion additionally needs defensible reviewed coordinates; an
unresolved observation must remain list-only. Manual-only ingestion remains
insufficient for the external-collection proof. `npm run check`, `npm test`
(16 passed), `npm run build`, and `git diff --check` passed in this review; Vite
reported a large-chunk warning. No synthetic end-to-end test was repeated and no
real-source proof is claimed. Phase 2 acceptance remains **incomplete**.


## RONB source planning — 2026-11-03

[RONB feasibility](ronb-source-feasibility.md) records publisher-linked identity,
unverified access and reuse, a future evidence workflow, and optional Phase 5
AI-assistance boundaries. RONB is a priority candidate, not an enabled source or
a claim of authoritative, complete or current coverage. No unreviewed observation
was fetched or imported, no collector was implemented, and the genuine external
collection and real-source end-to-end proof remain unresolved. Phase 2 acceptance
is not complete.

## Provisional Phase 3 UI — 2026-11-03

The user authorized the interactive map/list/details UI to proceed provisionally.
See [Phase 3 status](phase-3-status.md) for implemented functionality and synthetic
browser evidence. Phase 2 is not accepted: real external-source collection,
permitted-use review and genuine-source end-to-end verification remain open.
