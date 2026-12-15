# Task and interaction map

Interaction Lead: Dayyan (@Apasijannn).

The dashboard uses **three interaction techniques**. Reset, hover and retry are supporting features, not additional techniques.

| Code | Technique | Control | Action | Owner |
|---|---|---|---|---|
| I1 | Filter by period and region | Two year pickers, Region dropdown | `SET_PERIOD`, `SET_REGION` | F1, F2 |
| I2 | Country selection linked across all panels | Country dropdown | `SET_COUNTRY` | F3 |
| I3 | Year details on demand | Year picker or table row in F4, data point in F5 | `SET_DETAIL_YEAR` | F4, F5 |

## From tasks to interactions

| Task | Question | Technique | Panel | Path without hover or colour |
|---|---|---|---|---|
| T1 | Which region is highest during A–B? | I1 | F1, F2 | List of region totals with ranks and values |
| T2 | Which country is highest in R during A–B? | I1, I2 to explore | F1, F2, F3 | Country table in F3, including ties |
| T3 | How did the value of X change between A and B? | I1, I2 | F1, F3, F5, F4 | Text summary in F5 and annual table in F4 |
| T4 | What is the value of X in year Y? | I2, I3 | F3, F4, F5 | Year picker and text answer in F4 |
| T5 | Is data for X available in year Y? | I1, I3 | F1, F4, F5 | Text status that separates positive, zero and unavailable values |

## Effect of each action

| Action | Changes | Stays the same |
|---|---|---|
| `SET_PERIOD` | All values, map colours and ranks. A detail year outside the period is cleared with a notice. | Region, country, colour thresholds |
| `SET_REGION` | Map scope, country list, ranking, trend and detail. A country from another region is cleared with a notice. | Period, detail year, region totals |
| `SET_COUNTRY` | Selection marker, trend and detail | Map fill colours, ranking order and scope |
| `SET_DETAIL_YEAR` | Data point in F5 and row in F4 | Period, map, ranking |
| `RESET` | All filters return to their defaults | Data and its version |
| `RETRY` | Reloads the data or the geometry | With `target: 'geometry'`, all filters and values |

An invalid year range does not change the filters. The store sets `rangeError` so that F1 can show the reason.

## Shared rules

1. Only the Country dropdown selects a country. The map and ranking bars are not clickable.
2. Hover is a local preview in F2. It is not part of the shared state and does not change the selection.
3. Every panel reads one snapshot from `core/store.mjs`. Panels do not keep copies of the filters or recalculate totals or ranks.
4. Each change is announced once through a single status area, not by every panel.
5. All tooltip information is also available as text outside the map.

## Status

State rules are tested automatically in `tests/core/`. This map describes the design of the whole dashboard. The full T1–T5 paths can only be tested once all five features are integrated.
