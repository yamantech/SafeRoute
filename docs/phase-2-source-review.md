# Phase 2 source review and proof plan

Reviewed 2026-11-03 using public publisher and official pages. This is a
technical permission review, not a legal opinion or approval to collect. Search
and web retrieval may use cached pages; they do not establish backend connectivity,
current road conditions, or permission beyond the cited terms. No source was
contacted and no observation was ingested in this review.

## Comparison

| Candidate | Pilot relevance and access | Attribution and permission status | Technical limits and decision |
| --- | --- | --- | --- |
| Nepal News | [8 May 2026 report](https://english.nepalnews.com/s/nation/narayanghat-mugling-road-obstructed/) describes a landslide near Tuinkhola on the pilot road; a [later report](https://english.nepalnews.com/s/nation/traffic-resumes-along-narayanghat-mugling-road-section/) describes resumed traffic. Both are historical reports, not current status. The site links an [RSS feed](https://english.nepalnews.com/feed); the web reader recognized RSS but could not parse its content. | [Terms](https://english.nepalnews.com/terms-of-use/) allow some use with NepalNews.com credit and an original hyperlink, require disclosure of adaptations, and except third-party copyrighted material. They do not clearly establish the intended automated polling, metadata retention, or the rights in these particular items. Obtain written confirmation for this precise use and confirm original ownership before collection. No images. | Promising relevant candidate with potentially favorable reuse terms; no validated backend fetch, feed schema, item identity, publication-time precision, rate limit or SafeRoute adapter. The 8 May article provides a date and 'early morning', not a precise timestamp or coordinates. Review follow-up to avoid presenting an old obstruction as current. |
| Department of Roads | [Highway updates](https://dor.gov.np/home/page/highway-traffic-updates) links to a status service; its [Bharatpur road inventory](https://dor.gov.np/bharatpur/notice/force/proactive-disclosure-2080-81) identifies Narayanghat–Mugling as NH44. This identifies relevance, not an incident or present condition. | Credit Department of Roads and link the specific notice, subject to its confirmed requirements. The status page says all rights reserved; no applicable grant for automated extraction, storage or public redisplay was established. Ask the department about permitted use and upstream attribution. | Road-status interface exists, but an authorized API/feed, applicable terms, update schedule, source timestamps, historical retention and pilot coverage are unverified. Do not reverse-engineer private endpoints or interpret other highway segments as this corridor. No adapter exists. |
| Nepal Police / traffic | [Bagmati Police notice](https://bagmati.nepalpolice.gov.np/news/2343/) reports a historical Simaltal incident on the pilot road and a later partial reopening; [national police](https://nepalpolice.gov.np/ne/news/10548/) also publishes corridor-related restrictions. The Kathmandu valley traffic site is not evidence of comprehensive pilot coverage. | Credit the publishing police unit and link the precise notice, subject to its requirements. Public availability alone does not establish rights for polling, retaining and republishing details; seek written permission and minimize personal information. | HTML notices may include multiple events or updates, personal details, dates in the Nepali calendar and imprecise places. Machine access, permitted frequency, structure, time conversion and update behavior are unverified. No adapter exists. |
| ReliefWeb | [Read API](https://apidoc.reliefweb.int/read/) provides searchable humanitarian reports; relevance and timeliness for this specific road are not established. | [API terms](https://apidoc.reliefweb.int/) require a pre-approved appname and respect for original rights. Credit both ReliefWeb and the original publisher and preserve the original report link; check the rights of the selected item and specific fields before storing/displaying. | Existing collector fetches one reviewed numeric ID with bounded timeout and response size. No approved appname or suitable reviewed item is configured. Validate current payload, allowed rate, relevant event, and permitted retention. No scheduled monitoring is implemented. |
| BIPAD | A [BIPAD technical handbook](https://bipadportal.gov.np/media/BIPAD_-_Technical_Handbook_-_Nepal_Police.pdf) describes an API and integration of other incident data; that historical documentation does not prove present endpoint access or road-specific coverage. | Attribute BIPAD and the actual underlying source where required. Current terms, rights, personal-data restrictions, attribution and caching permission for the relevant dataset are not verified; confirm with its operator. | The adapter is unconnected; current schema, access, timestamps, pagination, synchronization and pilot road matching remain unverified. It is a supplementary source/fallback under the project requirements, not a replacement for the internet-first proof. |

## Recommendation and concrete candidate

For a genuinely corridor-specific source, **pursue Nepal News permission first**:
the publisher has explicit conditional reuse language and a relevant report plus
an update, making the rights questions concrete. This is a conditional
recommendation, not an assertion that the project may already poll or ingest it.
Ask the publisher to confirm that the selected report is its own work, and that
SafeRoute may fetch the chosen feed or article, retain a minimal title, URL,
attribution, publication time and factual location/event metadata in MongoDB,
and publicly display them with attribution and links. Confirm frequency, retention,
corrections and any additional conditions. The current code cannot ingest this
source; a narrowly scoped adapter and review are required after permissions are
established. A manual entry alone would not prove automated external collection.

In parallel, the **least-code alternative** is ReliefWeb, because an adapter
already exists. Request an appname via the [official form](https://docs.google.com/forms/d/e/1FAIpQLScR5EE_SBhweLLg_2xMCnXNbT6md4zxqIB00OL0yZWyrqX_Nw/viewform?usp=header),
then locate a report that actually describes the pilot corridor and establish the
original publisher's permissions. No such approved, relevant item has yet been
identified. Whichever source first clears all gates can support the proof; no
candidate is currently approved for ingestion.

## Observation time and freshness: proposed contract, not implemented

- `publishedAt`: nullable original publication timestamp, with precision and
  source timezone or original date text. Date-only information must not become
  a falsely precise UTC instant.
- `observedAt`: nullable incident/observation time or interval, with precision,
  original wording, timezone when known, and evidence reference. If only a date
  or broad part of day is supported, retain that precision. Never substitute
  publication or collection time.
- `detectedAt`: first successful collection timestamp; immutable on duplicates.
  If later collection attempts are recorded, use a separate `fetchedAt` in a
  collection run, not as a renewed observation or confirmation.
- `lastConfirmedAt`: nullable and only supported by a new evidence-backed
  confirmation, not a fetch or moderator review.
- `freshness`: derive at query time from a versioned, documented policy and
  supported event/confirmation time; include the as-of time and reason. Use
  unknown/insufficient when timing or policy is missing; stale/historical does
  not imply closure or reopening. Keep freshness separate from road status,
  source health and verification. Do not treat absence as a low-risk signal.

Add these through shared contract, runtime validation, Mongoose schema, collector,
API and list together before accepting a real item whose incident time is known.
Existing records must retain unknown fields rather than receive fabricated dates.
For unresolved locations, retain the source's place description and no point;
coordinates require documented independent road/location review. Publication and
incident time must be shown distinctly, with an explicit historical/unknown-current
condition label where applicable.

## Manual approval and next steps

1. Contact Nepal News via its [terms/contact page](https://english.nepalnews.com/terms-of-use/)
   for the specific feed, article and field-level use above. Keep the written reply,
   date, rights holder, permitted operations, attribution, limits and expiry in the
   source register. Alternatively request a ReliefWeb appname, and separately
   secure original publisher rights for an identified report. Do not share the
   appname or Atlas credentials in documentation or source control.
2. Review one actual report and its updates: source ID/URL, ownership, relevant
   road, publication and incident time precision, category and supporting location
   evidence. Record rights and a reviewer; do not mark review complete by assumption.
   Review the reopening report separately and preserve conflicting or updated claims.
3. Once approved, validate the permitted endpoint and bounded raw response in the
   actual runtime, confirm schema, quotas and corrections. Implement only the needed
   source adapter and time fields with tests; retain the existing review gate.
4. Collect the reviewed item once into the configured development Atlas database,
   verify stored provenance and API output, repeat to check idempotency, restart and
   verify persistence. Display it in the list as historical or status unknown, and
   only place a marker if the location and road match are independently supported.
   Verify both desktop and mobile browser behavior, timestamps and attribution.
5. Record evidence and any failed checks. A one-item proof does not establish
   periodic monitoring, complete coverage, BIPAD fallback or present road safety.

Update 2026-11-03: the prior recommendation above predates the manual factual
importer. A publisher permission request is not a blanket prerequisite for a
manual proof if the particular intended use has another valid documented basis.
See [status](phase-2-status.md) for the review-gated Tuinkhola drafts, unresolved
use and independent-factual-review questions, and current acceptance status.
