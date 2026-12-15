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

## Shared yearly series

`runQuery` and the store snapshot provide `annualTotals`: one `{ year, incidents }` row per observed year for the active scope (the selected country, otherwise the active region, otherwise the world), in ascending order. A year without observations has no row; it is not reported as zero. `app.mjs` turns it into one calendar series with `buildAnnualSeries` (F5) and passes the same result to F4 and F5. `activeRows` (country-year rows) is kept for compatibility.

## Status

State rules are tested automatically in `tests/core/`.

### Integration check

Developer check on 15 December 2026, not a user study. Desktop browser, the real `index.html` and `app.mjs` from `main` at `22139cf`. Data: a local aggregate of the GTD CSV from Assignment 2 (181,691 incidents, 1970–2017 without 1993), not the final published file. All steps used the visible controls. Expected values were counted separately from the same data in Python.

| Task | Steps | Result |
|---|---|---|
| T1 | Period 2010–2014 | F2 region list: #1 South Asia 17,532, #2 Middle East & North Africa 17,034, #3 Sub-Saharan Africa 5,313. Matches the separate count. |
| T2 | Region South Asia | F3: #1 Pakistan 7,745, #2 Afghanistan 5,699, #3 India 3,473. Matches. |
| T3 | Region Middle East & North Africa, country Iraq | F2, F3 and F4 all show 10,709. F5: change from 2010 to 2014 is +2,754 (1,179 to 3,933). Matches. |
| T4 | Year 2014 in F4, then year 2012 in F5 | F4 shows 3,933 for 2014 and F5 selects 2014. Choosing 2012 in F5 also selects 2012 in F4. |
| T5 | Period 1990–1995, year 1993 | F4 shows 1993 as unavailable, not zero. F5 shows 1993 as a gap. |
| Period change | Period 2015–2017 while 1993 is the detail year | Detail year cleared, with a notice in the status area. |
| Region change | Region South Asia while Iraq is selected | Iraq cleared, with a notice in the status area. |
| Invalid range | Start 2015, end 2014 | Answers cleared and the status area explains why. Old filters kept. |
| Reset | Reset button in F1 | All filters return to 1970–2017, all regions, no country. |

No errors in the browser console.

**Found during the check:** panel text mixes English (F2, F5, status area) and Indonesian (F1, F3, F4), and numbers use different formats (17.034, 1,179 and 10709). The owners of those panels decide the fix.

**Not tested yet:** screen reader, touch devices, projector, high-contrast mode, and the final published data and geometry.
