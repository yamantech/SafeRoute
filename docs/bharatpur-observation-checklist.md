# Road Division Bharatpur: genuine-observation readiness

This is an unapproved, unfilled manual-entry template. It contains no incident
claim, coordinates, date or permission. Nothing here authorizes an import or
external collection. The project operator must review one real source item and
the intended use before changing the review flags.

## Operator checklist

1. Obtain a dated, source-linked Road Division Bharatpur / Department of Roads
   observation that actually identifies the Narayangadh–Mugling pilot section.
   The [division contact page](https://dor.gov.np/bharatpur/contact) and
   [highway-status page](https://dor.gov.np/home/page/highway-traffic-updates)
   are starting points, not proof that any individual record is reusable or on
   this road. A road number alone is not sufficient to establish the section.
2. Record the actual basis permitting this specific manual collection, minimal
   retention and intended display; include applicable attribution, scope and
   any restrictions in project review records. A publisher request is not a
   universal prerequisite if another valid basis is established. Separately
   establish permitted access, rate limits and reuse before any automated source
   integration; the dormant worker has no enabled collector.
3. Check the source identity, original URL, road section, category, date and
   each claim against the primary record and independent supporting evidence;
   record what was checked and by whom. If the source provides an update, review
   its relationship separately. Avoid personal details and copied article text.
   A manual review is not a physical inspection or verification of current roads.
4. Preserve date precision. Use the source publication date/time, or null if
   unknown; separately use the event/observation date/time, or null if unknown.
   Use `YYYY-MM-DD` when only a date is supported, or an ISO timestamp with
   timezone when an exact time is supported. Do not substitute publication for
   incident time. The importer supplies `detectedAt` when the import occurs.
5. Use `precision: unresolved` and omit `coordinates` if the location or road
   match is not independently supported. A mapped approximate/exact location
   additionally needs reviewed `[longitude, latitude]`, `roadMatchReviewed: true`
   and documented road-matching evidence. The bounding box only rejects implausible
   inputs; it does not establish a road match. An unresolved item is list-only and
   leaves the original mapped-item proof criterion open.
6. Only after the above reviews, make a private local copy of the template below,
   replace every placeholder, set all three review flags to true, and record the
   responsible reviewer. Review notes are stored: `location.reviewNote` can be
   returned by the public API, so do not place confidential or personal details
   there. Keep full evidence and permissions in appropriate private records.
7. Verify the intended development database and existing `.env` without printing
   the connection URI. The manual importer uses the backend's `MONGODB_DB_NAME`
   or `saferoute_nepal` default. Then run:

   ```sh
   npm run import:manual -- /absolute/path/to/reviewed-observation.json
   ```

   Repeat the same import to check `inserted: false`, restart the backend, and
   verify the same source ID, timestamps, source attribution and uncertainty
   through `/api/v1/incidents`, Vite, and the browser on desktop and mobile. Verify
   the map marker only if the point was supported; otherwise verify it is absent.
   A historical label requires a known sufficiently old **incident** date;
   publication date alone does not determine freshness. With an unknown incident
   time the current implementation shows freshness as unknown. Neither label
   means the road is currently open or closed.

## Draft JSON — intentionally rejected until reviewed

The bracketed strings are instructions, not source evidence. Replace them with
actual supported values; never submit this unreviewed template. The two false
review flags deliberately prevent the importer from accepting it. `publishedAt`
and `incidentAt` are nullable in the code; at least one source-supported date is
needed to establish that this is a dated observation, and an incident date is
needed for the current historical-age classification.

```json
{
  "sourceName": "[actual publisher or issuing unit]",
  "sourceUrl": "[original public http or https URL]",
  "roadSection": "[source-supported Narayangadh–Mugling section]",
  "category": "[landslide, flood, closure, accident, or other]",
  "updateType": "[disruption, reopening, or update]",
  "publishedAt": null,
  "incidentAt": null,
  "useReviewed": false,
  "factsReviewed": false,
  "corridorRelevant": false,
  "useBasis": "[documented permitted-use basis and required attribution]",
  "factualBasis": "[specific source and independent review evidence]",
  "reviewer": "[responsible reviewer]",
  "location": {
    "label": "[source-supported place or unknown location]",
    "precision": "unresolved",
    "reviewNote": "[public-safe reason location remains unresolved]",
    "reviewedBy": "[responsible location reviewer]"
  }
}
```

An update in a **different source URL** may include `relatedSourceUrl` pointing
to the earlier manual observation's original URL. The importer accepts one manual
observation per normalized URL and does not edit an existing entry on re-import;
it cannot represent multiple claims from the same URL as separate entries without
further design. A related reopening is a source claim, not proof of current clearance.

## Proof boundary

The manual import can demonstrate a genuine reviewed item in Atlas, API and
browser. It does not by itself prove a permitted automated external collector.
The documented early external-source proof additionally requires an approved
retrieval method and a bounded real collection, source-failure behavior, and
recorded evidence. Broader periodic monitoring and BIPAD synchronization remain
separate required Feature 2 work outside the current limited checkpoint.
