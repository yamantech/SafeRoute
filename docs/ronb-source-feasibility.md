# RONB source feasibility and proposed evidence workflow

Reviewed 2026-11-03; documentation and feasibility only. Routine of Nepal Banda
(RONB) is a **priority candidate for early discovery**, not an automatically
credible source and not an approved or connected collector. The pilot is the
Narayangadh–Mugling corridor; national Nepal coverage is the intended search
scope, not a verified coverage or timeliness guarantee.

## Publisher and channels

The publisher's [About page](https://www.ronbpost.com/about/) identifies its news
operation as Routine of Nepal Pvt. Ltd. and lists a Department of Information
registration number. This is the publisher's statement; an independent registry
check was not performed. Its [website](https://www.ronbpost.com/) contains a news
section. Its About page links [facebook.com/officialroutineofnepalbanda](https://www.facebook.com/officialroutineofnepalbanda)
as “Routine of Nepal banda.” This is a **publisher-linked account**, not a
confirmation of a platform verification badge. The web tool received a temporary
block when opening Facebook; account content and current badge were not inspected,
and the block was not bypassed.

An [X profile](https://mobile.x.com/RONBupdates) describes itself as official and
points to `ronbpost.com`; the inspected publisher About page did not independently
link that profile, so this is a self-claim, not a verified publisher link. No
Instagram account was independently verified from publisher-controlled pages in
this review. Revalidate account identity and platform terms before use. Account
identity or a platform badge never verifies an individual disruption claim.

## Relevant material and access findings

Potential topics include road closures, landslides, traffic restrictions,
accidents, floods and Nepal bandha disruptions. Their presence and coverage on a
particular channel, road, or date must be verified item by item; this review did
not fetch individual posts or establish live corridor coverage. Source publication
patterns and gaps can change and must not be equated with physical road status.

The website and About page were accessible through the web tool. No documented
RONB API, licensed news feed, or RSS/Atom feed was identified on the inspected
pages or in the search results. Attempts by the web tool to open the conventional
`/feed/`, `/robots.txt` and `/sitemap_index.xml` paths returned “URL ... is not
accessible via this tool”; this is **not proof of HTTP status, absence of a feed,
or a publisher prohibition**. No raw backend fetch was attempted. The [privacy
page](https://www.ronbpost.com/privacy/) addresses site privacy; it does not
establish a licence for automated collection, storage or public redisplay. The
website footer reserves rights. A feed, if later found, would not by itself grant
those uses.

Before implementation, establish with the publisher or through applicable
published terms: the authorized API, RSS/Atom or licensed feed and fixed host;
authentication and platform permissions; rate limits, polling, pagination,
checkpoints, updates and retractions; and permitted storage and display of each
field, attribution and links. Confirm source-specific rights to third-party text,
images and embedded media. Social platform developer terms and permissions apply
separately. Do not scrape Facebook/Instagram, bypass authentication or blocks,
fetch arbitrary user URLs, or treat manual moderator entry as automated monitoring.
A permission request is not assumed universally necessary if another defensible
permitted-use basis is documented. Until these gates pass, the source remains
unconfigured and no network collection is enabled.

## Proposed future observation workflow

1. A permitted, bounded source-specific adapter discovers an item, recording the
   configured source, stable source ID, original post URL, original publisher and
   any upstream attribution. Store only fields permitted for retention/display;
   avoid full article text and images unless separately permitted. Keep the source
   observation separate from any proposed incident association.
2. Validate factual road section, category, claimed status and timestamps at
   runtime. Keep original publication time/precision, event or observation time
   when supported, and first detection time separate; use explicit unknowns.
   A fetch, repost, publisher verification badge or moderator review must not
   refresh event time or establish physical confirmation.
3. Evaluate Nepal relevance and the pilot road using place context, aliases,
   reviewed reference geometry and road matching. Preserve location precision
   and evidence. Do not turn an ambiguous location into a precise pin or route
   impact. Send unresolved or disputed road matches to moderator review.
4. Cross-check with applicable DoR or traffic-police observations when available,
   retaining their source IDs and timestamps. Track whether publishers quote the
   same official statement; repetition is not independent corroboration. Keep
   disagreements and serious unverified claims visible with their uncertainty.
5. Link later reopening, correction or retraction observations to the relevant
   event for human review; do not silently overwrite earlier claims, infer
   reopening from expiry, or count all updates as independent active disruptions.
   Preserve history and show unknown current conditions where appropriate.
6. Show an explainable evidence assessment such as **unreviewed**, **reviewed
   with supporting evidence**, **disputed**, or **insufficient information**,
   with reason, source lineage and review time. These are proposed workflow
   labels, not a numerical probability or automatic official-source endorsement.
   A supporting official notice or moderator action is not necessarily a physical
   inspection. Keep evidence assessment separate from risk band, publisher
   identity, freshness, road operational status and source-health state.
7. Use stable source IDs and idempotent insertions; log bounded collection runs,
   failures and last success. Distinguish an empty successful search from failed
   collection. BIPAD remains a separately synchronized supplementary/fallback
   source and must not block primary-source results. Expired or old items are
   historical, not proof of road clearance.

## Optional Phase 5 AI assistance — not implemented

Only if separately approved and compatible with publisher/platform terms, an
AI tool may propose structured metadata or flag missing fields from content the
project is allowed to process. A human reviewer must compare every proposal with
the linked source and supporting evidence; invalid schema, unsupported or
ambiguous fields remain unknown. Record model/version, processing time, source
reference, proposed versus accepted values, and reviewer decision, without
storing extra personal data or restricted source text. Evaluate errors and bias
on an authorized labeled sample; document limitations and correction paths.

AI output is a derivative proposal, never the original source, an independent
witness, a verification vote, a road match, or an automatic risk/safety decision.
No AI capability is required by the defense and this plan does not authorize
Phase 5 implementation or add AI to Phase 2.
