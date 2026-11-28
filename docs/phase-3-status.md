# Phase 3 interactive map — provisional implementation

The user authorized Phase 3 UI work while the genuine external-ingestion proof
from Phase 2 remains incomplete and deferred. This does not mark Phase 2 accepted
or remove the remaining defense requirements.

## Implemented

- Preserved the Narayangadh–Mugling OSM corridor, endpoint markers, attribution,
  fit control and map/list switch. The corridor is orientation, not a road status.
- Added incident-type and evidence-age filters, reflected in the URL. The list
  and map use the same filtered API observations and selection. Unresolved or
  malformed/unreviewed coordinates remain list-only.
- Added distinct lettered markers and list symbols for landslide, flood, closure,
  accident and other; letters and text do not rely on color alone.
- Added a closable selected-observation details region with category, source link,
  location precision, event/publication/detection/confirmation times, freshness,
  verification, update context, and missing values. The API does not currently
  supply a description, so the UI explicitly says none was supplied. Freshness is
  evidence age and no observation implies confirmed current conditions.
- Loading, API error, empty database and no-filter-match states are distinct;
  incomplete coverage and the fact that no reports does not mean safe remain clear.

## Verification

`npm run check`, `npm test` (18 passed), `npm run build` and `git diff --check`
passed. Vite emitted its existing large-chunk warning. The running basemap and
corridor loaded in headless Chrome. Browser tests used clearly synthetic responses
intercepted in the test browser only: desktop and 375px mobile list selection,
filters/URL, reviewed versus unresolved markers, marker-to-detail selection,
historical and missing-description display, empty and 503 states passed. Mobile
keyboard Enter opened and closed details and switched to the list. No fixture was
written to the real database. Hallmark app-scope static/render lint against Vite
reported 0 FAIL, 0 REFLEX and 0 WARN. These checks are not a complete accessibility
or real-source assessment.

## Outstanding acceptance work

No genuine permitted observation has been collected, persisted and shown in the
actual API/browser path; populated-state evidence above is synthetic. The map/list
and source details must be checked with a real permitted observation and reviewed
geolocation before claiming full acceptance. Phase 2's external-source access,
use, actual bounded collection and persistence proof remain open. Scheduled source
collection and BIPAD synchronization/fallback remain required for broader Feature
2 but unconnected. The backend currently returns at most 100 pilot observations,
provides only a static source-status string, and does not provide a description or
merged incident entities. URL filters apply client-side to that limited response.
No review, reporting, routing, or risk features were added in this UI slice.

Recommended next task: secure an approved source and independently reviewed real
pilot observation, then verify its source-to-database-to-API-to-map/list path while
preserving uncertain locations and historical status.

## Milestone 2 — usability, accessibility and bundle review

The user authorized this UI refinement without reopening Phase 2 source work.
Map markers now retain their DOM identity across selection changes, including
React development remount cleanup, so keyboard focus can return to the selected
marker. Selecting a list item or map marker opens and focuses its detail heading;
closing returns focus to the initiating control when visible, or to the list row
when the mobile map is hidden. A selected observation is cleared when filtered
out, and reset filters clears both URL parameters without restoring it. The map
and list still use the same filtered observations; unreviewed locations remain
list-only. Endpoint labels are offset from incident marker centers; the browser
suite checks an artificial point exactly at the start endpoint. Incident marker
names and tooltips include type and evidence age. No road safety or live status is
inferred. The underlying endpoint positions and corridor geometry are unchanged.

### Bundle findings

Before this milestone, production JS comprised a 1,307.55 kB entry (368.77 kB
gzip) and the separately emitted 517.23 kB MapLibre worker. A temporary source-map
inspection identified `maplibre-gl.mjs` and React DOM's production client as the
largest source modules (about 1,107,766 and 536,016 source characters respectively;
these source sizes are not minified bundle sizes). Lazy-loading `MapCanvas` now
produces a 204.91 kB entry (64.67 kB gzip), a 1,103.37 kB map chunk (304.31 kB
gzip), and the unchanged 517.23 kB worker. The combined entry plus map JavaScript
is approximately 1,308.28 kB (368.98 kB gzip), slightly larger than before; map
code can be cached separately, but no load-time or network performance improvement
has been measured. The map is still loaded for the workspace, and Vite's >500 kB
warning remains for MapLibre. We did not add arbitrary vendor splits or assert a
speedup. Before CSS was 83.10 kB (13.31 kB gzip); after splitting it is 11.81 kB
plus 71.51 kB (3.39 plus 10.18 kB gzip).

### Verification and limits

- `npm run check`, `npm test` (18 passed), `npm run build` and `git diff --check`
  passed. The existing large map-chunk warning remains.
- `HALLMARK_PUPPETEER=/tmp/saferoute-browser-check npm run test:ui` passed its
  opt-in headless Chrome suite on desktop and 375px mobile with explicitly
  synthetic API responses intercepted only inside the test browser. It covers
  list-to-map and map-to-list selection, list-only reports, focus on opening and
  closing, keyboard activation, filtering out selection, reset, loading, empty,
  filtered-empty and API-error states, mapped/unmapped behavior, endpoint overlap,
  corridor markers, and populated-workflow browser page/console errors. The suite
  requires separately installed `puppeteer-core`; no fixture is written to MongoDB.
- Hallmark app-scope static/render lint against a fresh Vite route reported
  0 FAIL, 0 REFLEX, 0 WARN. In-thread fresh-context screenshot review checked the
  desktop and mobile map/list layout and attribution. This is not a complete
  assistive-technology or screen-reader audit, nor proof of measured performance.

Milestone 2's requested technical interaction work is complete provisionally.
Full Phase 3 acceptance still requires real-source populated-state and accessibility
verification. The Phase 2 genuine permitted external collection and Atlas → API →
Vite → browser proof remain unresolved and were not investigated in this milestone.
Before Phase 4, review the outstanding Phase 3 acceptance gates and obtain explicit
approval for the next phase; real-source verification remains a separate open gate.
