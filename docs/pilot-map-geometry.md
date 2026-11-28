# Pilot map geometry

The pilot map displays a static OpenStreetMap road centerline snapshot, not a
routing recommendation, condition report, or confirmation that the road is open.
The snapshot is in `client/src/data/pilot-corridor.geojson`; it may become out of
date when the road or OSM data changes. It is not a surveyed or independently
field-verified road geometry and must not be used as a safety or route-impact
assessment without the separate road-matching validation in `pilot-and-geolocation.md`.

## Source and validation

- Source: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright),
  data available under the Open Database License (ODbL); attribution is displayed
  on the map. OSM objects are community-maintained and can contain errors.
- Retrieved 2026-11-03 from the [OSM NH44 relation, version 21](https://www.openstreetmap.org/relation/15101696/history)
  using `https://www.openstreetmap.org/api/0.6/relation/15101696/full`. NH44 is a
  longer route, so the full relation is not displayed.
- Start: OSM [node 317011547](https://www.openstreetmap.org/node/317011547),
  `[84.4210181, 27.6968476]`, the OSM NH44 / NH01 junction in Narayangadh.
  Endpoint road membership was checked via the OSM node-ways API.
- End: OSM [node 1355684416](https://www.openstreetmap.org/node/1355684416),
  `[84.5605531, 27.8559812]`, the OSM NH44 / NH17 junction at Mugling. Its
  endpoint road membership was also checked via the node-ways API.
- The extracted geometry is the shortest connected path on the relation's OSM
  node/way graph between these two nodes. It contains 935 points across 82 ways;
  every contributing way is tagged `ref=NH44`. Approximate graph length is
  35.67 km, a plausibility check, not a measured navigation distance. The
  [World Bank project report](https://documents1.worldbank.org/curated/en/823641468307152800/pdf/E41460P14433500C0disclosed020270130.pdf)
  describes Narayanghat–Mugling between the NH01/Mahendra and Prithvi Highway
  junctions, approximately 35.7 km; the historical report uses the former H05
  road number. The present [DoR road inventory](https://dor.gov.np/bharatpur/notice/force/fy-082-083-end-of-chaitra)
  identifies Narayanghat–Mugling as NH44.
- SHA-256 of the saved GeoJSON: `5a6bac1e4d6f8a1d4991d2bcc94e39ecc07bf356e250db5a43a3509b50360980`.
  Coordinates are GeoJSON `[longitude, latitude]`. The two endpoint labels
  indicate the bounds of this map snapshot, not the full urban areas or road status.

For an update, retrieve the relation and endpoint junctions again, confirm the
same named corridor and connected ways, review changed geometry and OSM licensing,
regenerate the snapshot and checksum, and test the fit at mobile and desktop
sizes. Do not substitute a straight line or extrapolate missing segments.
