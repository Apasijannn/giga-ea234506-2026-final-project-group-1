# Data source and coverage

Dashboard aggregates come from the [Global Terrorism Database (GTD)](https://www.start.umd.edu/data-tools/GTD), START, University of Maryland. Only aggregates are included in `dashboard-2d/web/data/`.

For reconciliation or study answer keys, [download the original GTD v3 CSV](https://github.com/Apasijannn/giga-ea234506-2026-final-project-group-1/releases/download/gtd-2018-v3/globalterrorismdb_0718dist.csv) (July 2018 release, 1970–2017, excluding 1993). The CSV is stored as a GitHub Release asset, outside Git history and the web directory. See the [release notes](https://github.com/Apasijannn/giga-ea234506-2026-final-project-group-1/releases/tag/gtd-2018-v3) for attribution and SHA-256, and the [START terms of use](https://www.start.umd.edu/gtd-terms) before redistribution.

The [START FAQ](https://www.start.umd.edu/gtd-faqs#q9) explains that the 1993 source cards were lost. Recovered 1993 statistics are in a separate appendix. Do not combine them with the event table. If the release manifest includes 1993 but the main table does not cover it, exclude 1993 from `coveredYears`. Totals from earlier assignment dashboards and scenes cannot replace country × region × year data.

## Local export

Use Python 3.10+. Keep downloads, working data, manifests, and outputs awaiting publication approval in `data/private/` (ignored by Git). From the release event sheet, save the main table as a UTF-8 CSV with headers. Preserve `eventid` as 12-digit text to avoid rounding or scientific notation. Required columns are `eventid`, `iyear`, `region`, `region_txt`, `country`, `country_txt`. Store the original release hash in `sourceSha256`. The exporter records the input CSV hash separately in `inputSha256`.

```sh
python tools/export_dashboard_data.py --events data/private/events.csv --manifest data/private/release.json --output data/private/dashboard.json
```

JSON manifest:

| Field | Content |
|---|---|
| `source`, `sourceUrl`, `release`, `sourceSha256` | Source attribution, release URL, version, and original file SHA-256. |
| `yearMin`, `yearMax`, `coveredYears`, `coverageEvidence` | Inclusive year bounds, a sorted unique list of covered years, and references proving release coverage. Global coverage does not establish coverage for every country. |
| `positiveClassThresholds` | Sorted unique lower bounds for positive classes, starting at 1. Set these from the verified release before F2 integration. Do not recalculate them when filters change. |
| `checks` | Independent counts from the source table (e.g. a pivot with distinct `eventid` counts): `totalIncidents`, `regionPeriod` (`regionId`, `startYear`, `endYear`, `incidents`), `countryYear` (`countryId`, `year`, `incidents`). Choose groups with observations. The export rejects mismatched results. |
| `geometry` (optional) | `source`, `release`, `license`, `attribution`, and `countryToGeometry` (country ID → `Feature.id` mapping). When used, add `--geometry <file.geo.json>`. Leave entries empty where no defensible geographic match exists. |

Each `eventid` is counted once. Duplicates identical across the six analytical columns are counted once. Conflicts in those columns cancel the export. Country and region IDs retain the source codes as strings. Preserve named categories such as `Unknown` with their source codes. Empty columns or malformed codes must not be guessed. If a country code has different labels or regions, audit the source before export. Do not force historical countries into modern countries. Country boundaries are separate assets. Check their licence, attribution, version, polygon IDs, and historical mappings before publication. Countries without geometry remain in aggregates, dropdowns, rankings, trends, and tables.

## `dashboard.json` v1 contract

- `meta`: schema version, source attribution/version, year bounds, coverage, class thresholds, and total incidents.
- `regions`: `regionId`, `label`. `countries`: `countryId`, `label`, `regionId`, `geometryId` (may be `null`). Match `geometryId` to the map asset's `Feature.id` as strings.
- `rows`: `year`, `regionId`, `countryId`, `incidents`. The three-key combination is unique. A missing row means unavailable for that combination. It does not establish zero. `0` is valid only when verified. The event-based exporter does not infer zero from absent rows.
- The [aggregate fixture](../tests/fixtures/dashboard.json) and [fictional geometry](../tests/fixtures/countries.geo.json) are for development only. Global 74, R 64, S 10. B/1995 is explicitly 0. C/1992 and all 1993 series are unavailable. Production features do not fall back to fixtures when fetch fails.
