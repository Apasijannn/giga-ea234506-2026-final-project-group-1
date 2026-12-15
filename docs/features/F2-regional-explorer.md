# F2: World map and regions

Owner: Dayyan (@Apasijannn). Code: `dashboard-2d/web/features/regional-explorer/`. Tests: `tests/regional-explorer/`.

## Questions

1. How are recorded incidents distributed across countries during the active period?
2. Which region recorded the highest total?

F2 answers T1 and gives context for T2. See the [task and interaction map](../task-interaction-map.md).

## Data

- `mount(root, dispatch)` takes `root = { controls, content }`: `#f2-controls` holds the Region dropdown and `#f2-content` holds the map and region list.
- F2 reads `countrySummaries`, `regionTotals` and `globalTotal` from the shared snapshot. It does not recalculate counts or ranks, so they match F3 and F4.
- Region totals and the global total follow the period, but do not change with the region or country filter.
- Equal values share a rank: 1, 1, 3.
- A missing row means the data is unavailable, not zero.
- Colour thresholds come from `meta.classBreaks`, the lower bound of each positive class. They stay the same when filters change.

## Encoding

| Element | Choice |
|---|---|
| Mark | Country polygon |
| Position | Longitude and latitude, Equal Earth projection |
| Fill colour | Number of recorded incidents, ordered classes, one blue hue from light to dark |
| Recorded zero | White with an outline |
| Data unavailable | Hatching |
| Outside the active region | Plain grey |
| Selected country | Solid dark outline with a white halo, plus the text "Selected" |
| Hover preview | Dashed outline |

Colours come from `styles/tokens.css` (Sultan).

### Rationale

Ware chapter numbers follow the reading lists on the lecture pages (*Information Visualization: Perception for Design*, 4th edition).

| Decision | Reason | Reference |
|---|---|---|
| One hue, light to dark | Incident counts are ordered data, so lightness must change consistently in one direction. | [W02](https://giga-iv.github.io/course/lectures/w02-information-and-vision/index.html#concept), Ware 3 and 4 |
| Exact values are written as text | A country's apparent lightness depends on its neighbours. The map is good for patterns and poor for reading values. | W02, Ware 3 |
| Hatching for unavailable data | The difference does not rely on colour alone and is not mistaken for a low value. | W02, Ware 3 and 4 |
| One prominent selection marker | A single target is easier to find when nothing else is highlighted. | [W03](https://giga-iv.github.io/course/lectures/w03-visual-salience-and-chart-critique/index.html#gestalt), Ware 5 and 6 |
| 2D map without a camera | Depth is hard to read on a flat screen and causes occlusion. | [W04](https://giga-iv.github.io/course/lectures/w04-space-objects-2d-vs-3d-decision/index.html#rule), Ware 7 and 8 |
| Map linked to ranking, trend and detail | The same item is highlighted in every view, so readers do not have to remember it. | [W05](https://giga-iv.github.io/course/lectures/w05-interaction-layout-view-complexity/index.html#linking), Ware 10 |
| Hover information is also available without hover | Touch screens have no hover. | [W08](https://giga-iv.github.io/course/lectures/w08-ets-fix-it-carry-the-rule/index.html#r3) |

### Alternatives not chosen

- **One dot per incident:** dots overlap in dense areas and imply exact locations that the aggregated data does not contain.
- **Mercator projection:** it enlarges countries near the poles, and area affects how prominent a country looks.
- **Continuous colour scale:** it is harder to match to a legend than named classes.
- **Clicking a country on the map:** small countries are hard to hit, and keyboard users would not get an equivalent path.

### Trade-offs

- **Raw counts, not rates per capita.** W03 warns that a choropleth of raw counts tends to resemble a population map. F2 asks specifically about recorded counts, and this limit is stated below the map.
- **Large countries look more important.** Equal Earth preserves relative area but does not remove this effect. F3 handles comparison of values.
- **Fixed thresholds.** Colours can be compared between periods, but short periods look more uniform because many countries fall into the lowest class.
- **Shapes near the poles look flattened** as a result of the equal-area projection.

## Interaction

| User action | Result |
|---|---|
| Choose a region in the dropdown | Sends `SET_REGION`. Countries outside the region are dimmed and the map does not move. |
| Hover over a country | Previews its name, region, period, total or status, and rank. Sends no action. |
| Hover over a country outside the region | Shows its name, region and an outside-region note, without numbers. |
| Press Escape or move the pointer away | Closes the preview. The selection does not change. |
| Click or tap the map | Selects nothing. |
| Press "Retry loading the map" | Sends `RETRY` with `target: 'geometry'`. Other data stays visible. |

## Keyboard and non-visual access

- The Region dropdown is a native `<select>` with a label.
- Totals for all regions are available as an HTML list with rank, value and status.
- The map has a text name and description. The selected country is also written as text.
- Polygons do not receive focus. Information for each country is provided by the F3 table and the F4 summary.
- Countries without a shape on the map are listed with their values.
- Focus moves to the panel heading when the retry button is hidden.

## Testing

Automated tests (`node --test "tests/**/*.test.mjs"`) cover colour classes, zero and missing data, the active region, country selection, tied ranks, countries without geometry, the legend, map failure, and the equal-area property of the projection.

Manual checks in a desktop browser, 14 December 2026:

| Check | Result |
|---|---|
| Hover over and click B while A is selected | A stays selected and no action is sent |
| Move the pointer into the tooltip | The tooltip stays open |
| Change the region from R to S | The A selection and its outline are removed, and focus stays on the dropdown |
| Map fails to load, then retry | Region list stays visible and the map returns |
| 320 px width (emulated) | No horizontal scrolling |
| Greyscale simulation | Colour classes can still be told apart |
| GTD data and Assignment 2 geometry, not yet verified as final | 12 regions shown, total 181,691 |
| Full dashboard (`main` at `22139cf`), local GTD aggregate | Same totals and ranks as F3 and F4; see the [task and interaction map](../task-interaction-map.md#integration-check) |

### Hover information without hover

Developer check on 15 December 2026 on the full dashboard (`main` at `aecb2fd`, local GTD aggregate, period 2010–2014, country Iraq). The tooltip shows five items. Each one is also available as text outside the map:

| Tooltip item | Hover shows | Also available without hover |
|---|---|---|
| Country name | Iraq | F3 table row, F4 heading, F2 "Selected" line, status area |
| Region | Middle East & North Africa | F4 heading ("Iraq · Middle East & North Africa"), F3 Region column |
| Period | 2010–2014 | F3 heading, F4 period, status area |
| Total or status | 10,709 recorded incidents | F3 row, F4 summary, F2 "Selected" line, status area |
| Rank | #1 across all regions | F3 row (#1), F4 ("global rank #1") |

| Path | Steps | Result |
|---|---|---|
| Keyboard only | From the top of the page: Tab six times (skip link, From, To, Reset, Region, Country), then type "iraq" on the Country dropdown | Iraq selected without the mouse. All five items appear in F3 and F4, and the status area reads "Iraq. 2010–2014. 10709 recorded incidents". Focus stays on the dropdown. |
| Screen reader semantics (browser accessibility tree, not a screen reader) | Read the roles and names | The map is `role="img"` named "World map of recorded incidents by country". The tooltip is `aria-hidden`, so it is not read twice. The status area is `role="status"`. Map shapes are not in the tab order. The F3 ranking is an HTML table with column headers. |
| Touch (Chrome mobile emulation, 375 × 812, touch events) | Tap Iraq on the map, then choose Iraq in the Country dropdown | The tap opens no tooltip and sends no action. The dropdown (44 px tall) selects Iraq, and F2 shows "Selected: Iraq". No horizontal scrolling. |

**Not tested yet:** a real screen reader (NVDA or Narrator), a physical phone, projector, high-contrast mode, and the final published data and geometry.

### Bugs found and fixed

- After Escape, the preview reopened because the country under the tooltip received a new hover event.
- Keyboard focus was lost after the retry button was pressed.

Both were found during developer testing, not in a user study.

## Changes from user studies

None yet. To be completed after Round 1 in this format: task, evidence, diagnosis, change, commit, retest result.
