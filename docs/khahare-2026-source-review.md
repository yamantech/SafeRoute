# Khahare Khola candidate — 28 July 2026

Research review, 2026-11-03. All items below are historical **reported claims**;
none demonstrates current road conditions. This is not a finding of physical
inspection, independent corroboration, or permission to ingest. No record was
imported and no automated source was activated.

## Sources and chronology

- [The Himalayan Times' initial report](https://thehimalayantimes.com/nepal/dry-landslide-blocks-narayanghatmuglin-road)
  (also viewed via its [AMP page](https://thehimalayantimes.com/ampArticle/1039557))
  reports a morning dry landslide near Mugling and road blockage on 28 July 2026.
  It reports about 08:30 and cites the Chitwan traffic police. Its publication
  display says 10:20 on that date; the page did not establish a timezone convention.
- [Nepal News](https://english.nepalnews.com/s/nation/narayangadh-muglin-road-section-partially-reopened-to-one-way-traffic/)
  reports partial one-way passage for emergency/light vehicles and attributes an
  11:30 notice to Road Division Bharatpur. The notice time is not necessarily the
  time traffic first resumed. Only the publication date is shown in the page.
- [The Himalayan Times' reopening report](https://thehimalayantimes.com/nepal/narayanghatmuglin-road-reopens-after-landslide-traffic-resumes)
  says one lane opened around 11:15 and quotes Chitwan traffic police for two-way
  reopening at 13:15. The report displays a 13:50 publication time. Times are
  attributed newspaper claims; timezone convention and the original police
  notice have not been verified. Do not treat partial and two-way updates as two
  simultaneous active disruptions.
- The supplied [Ratopati later-obstruction page](https://english.ratopati.com/story/72056/dry-landslide-blocks-muglin-narayangadh-road-in-both-directions-again)
  returned HTTP 403 when opened. A search-indexed result describes a further
  obstruction around 15:00, attributed to Road Division Bharatpur, but the current
  article could not be inspected and its indexed copy may be stale. A separate
  [indexed Ratopati update](https://english.ratopati.com/story/72074/drivers-urged-to-maintain-lane-discipline-on-muglin-narayangadh-road)
  also returned 403 when opened; its indexed text reports another reopening.
  These are research leads, not a verified later timeline. No access control was
  bypassed. The supplied [Ratopati risk page](https://english.ratopati.com/story/72489/landslide-risk-in-khahare-river-on-narayanghat-muglin-road)
  also returned 403, and its date, contents and relationship remain unverified.

There are material discrepancies. Nepal News identifies Ichchhakamana ward 7;
The Himalayan Times identifies ward 5. An indexed Ratopati initial report
[71982](https://english.ratopati.com/story/71982/a-dry-landslide-occurred-on-the-muglin-narayangadh-road-blocking-traffic-in-both-directions)
reports 08:50, while the Times reports approximately 08:30; another indexed
Ratopati account suggests 07:30. No single precise start time or ward is adopted.
The one-way notice at 11:30 and reported passage around 11:15 are not necessarily
contradictory: one is a notice time and the other an event estimate. No precise
coordinates or exact chronology were independently established. Map geometry is
not evidence of the incident location.

Nepal News and the indexed Ratopati claims cite Road Division Bharatpur, whereas
The Himalayan Times cites traffic police; these are distinct stated institutional
attributions, but the underlying notices, their independence, and any physical
observation were not verified. Similar reports or BIPAD copies must not be counted
as independent confirmations simply because they appear on different sites.

## Use and source access

[Nepal News terms](https://english.nepalnews.com/terms-of-use/) describe cited,
linked reuse with adaptation disclosure and exclude third-party copyrighted
material. Their application to these specific factual fields, original rights and
stored/public display remains to be established. [Ratopati terms](https://english.ratopati.com/page/terms-and-condition)
reserve rights and restrict republication; the source returned 403 when opened.
No specific permitted-use basis was established for a public factual record from
either publisher or The Himalayan Times in this review. This is not a claim that a
publisher permission request is always necessary: the operator may document a
different defensible permitted basis. Preserve attribution and link, and do not
copy article text or photographs.

The official [highway updates](https://dor.gov.np/home/page/highway-traffic-updates)
page links to NAVIGATE. The [road-closure-history page](https://navigate.dor.gov.np/app/road-closure-history)
produced no readable records in the web extraction; the DoR [terms page](https://dor.gov.np/home/home/terms-and-conditions)
displayed a placeholder rather than usable terms. A [third-party research catalogue](https://evelpidou.nkua.cloud/Nepal-Flood-2026-Catalogue/searches/RUN-20260908-048/)
reports historical DoR JSON access for other corridors and dates; it does not
establish an approved API, current runtime access, reuse rights, the July 28
Khahare record, rate limits or a complete revision history. No machine endpoint
was contacted, no source-specific collector was enabled, and no current data or
rights were inferred from the catalogue.

## Review-gated preparation

Three minimal JSON drafts are in `docs/review-drafts/khahare-2026-*.json`:
initial obstruction, reported two-way reopening linked to it, and the later
indexed obstruction linked to the reopening. Each has `useReviewed: false` and
`factsReviewed: false` and is intentionally rejected by the existing importer.
The later item must be lawfully inspected and independently reviewed first. The
partial reopening is retained above as context, not inserted as a separate draft:
the current manual schema has no field to distinguish one-way from two-way
reopening, so a generic reopening label would lose a material qualification.

Draft incident and publication values preserve only the reported calendar date;
the displayed newspaper clock times above are recorded here as source-specific
claims, not silently converted to UTC. The importer cannot preserve an original
publication clock time with unknown timezone as a structured field. Road names
remain general, all locations unresolved and no coordinates are provided. Source
IDs are based on URLs, so one source URL cannot produce several independent manual
records. Review the links, source lineage, times, permissions and any update
relationship before setting flags; review is not physical verification.

The operator can obtain the original Road Division and/or police notices, confirm
whether the later obstruction and reopening refer to the same location/event,
resolve or explicitly retain conflicts, and document permitted minimal metadata
storage and attribution. Contact [Road Division Bharatpur](https://dor.gov.np/bharatpur/contact)
for the source-access method, retention/display conditions and applicable quotas,
or establish another valid use basis. Only then can a bounded approved collector
or reviewed manual import be attempted. Manual import alone does not meet the
external-collection acceptance criterion.
