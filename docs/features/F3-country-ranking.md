# F3: Country dropdown, ranking, and country table

PIC: Sultan Hamdi (@sultanhamdi), BANGKUBEHIND. Branch: `fp/03-country-ranking`.
Code: `dashboard-2d/web/features/country-ranking/`. Tests: `tests/country-ranking/`.

This document describes the code as of 15 December 2026 WIB, based on Mode A in `FP-Track-D-Wireframe-dan-Pembagian-Tugas.md`. The dashboard is not yet fully integrated and no user study has been conducted. All example figures here come from **synthetic** data, rather than GTD.

## Question

Which country records the most incidents within the selected region and period, and where does the selected country stand relative to others?

The F3 metric is **recorded incident count**. It does not measure deaths, per-capita risk, or causes.

## Data and transformations

- F3 reads `countrySummaries` from the shared snapshot (`core/query.mjs`, Dayyan). F3 **does not recalculate** totals or ranks, so its figures match the F2 tooltip and F4 summary.
- Ranking scope: the active region and period, **before** the country filter. Selecting a country does not change the order, scale, or comparison countries.
- Ties follow the query: competition ranking (1, 1, 3), with tied countries sorted alphabetically.
- Value status:

| Status | Meaning | F3 display |
|---|---|---|
| Observed (`total > 0`) | Incident rows exist | Bar, count, rank |
| Explicit zero (`total = 0`) | Verified zero | Zero-length bar, count "0", still ranked |
| Unavailable (`total = null`) | No observations | No bar or rank; appears in the table as "Tidak tersedia" (Unavailable); the country remains selectable |
| Partial coverage (`status = 'partial'`) | Some years in the period are not covered | Count remains visible with a "Cakupan parsial" (Partial coverage) note |

- `deriveModel(snapshot)` in `model.mjs` is a pure function. It only prepares display rows: Top 10, truncation notes, table rows, dropdown options, and notices. The snapshot is not modified.

## Display

- **"Negara" (Country) dropdown** (labeled native `<select>`) appears in the F3 control slot. Options include "Semua negara" (All countries) and countries in the active region, sorted alphabetically. Region membership comes from the entire dataset, so countries with no data in the active period remain selectable. The dropdown value is always rendered from store state.
- **Horizontal bars from a zero baseline.** Bar length is linear in incident count, with `xMax` equal to the highest value in scope. Country names are horizontal and may wrap. Counts are right-aligned with `tabular-nums`. The neutral mark color is `#7186A3`.
- **One row per country, two levels:** `#rank | name | Selected` above, then `bar | count` below.
- **Top 10 including ties.** All countries tied at rank 10 are included, followed by the note "Menampilkan N dari M negara berperingkat… Daftar lengkap ada di tabel." (Showing N of M ranked countries… The full list is in the table.) If the selected country is outside the Top 10, it appears after `⋯` with its actual rank.
- **The selected country** is marked with a dark `#172B4D` outline and a 1 px white gap, a bold name, and "Dipilih" (Selected) text. Selection is not indicated by color alone.
- **The complete table** is inside `<details>` titled "Semua negara di [wilayah]" (All countries in [region]). Its columns are Rank, Country, Incidents, Region, with a `<caption>` stating scope and period, and `<th scope>`. Unavailable countries follow ranked countries. Reading the table does not change selection.
- **Status messages:**
  - loading: "Memuat data…" (Loading data…);
  - error: "Data gagal dimuat, jadi peringkat tidak ditampilkan." (Data could not be loaded, so rankings are not displayed.);
  - empty ranking: "Tidak ada data teramati untuk … pada …" (No observed data for … during …).

  During loading and error, all stale counts are cleared and the dropdown is disabled.
- **Country notices:** unknown ID, country outside scope, or country with no data in the active period.

## Actions

| User action | Result |
|---|---|
| Change the Country dropdown selection | Exactly one `{ type: 'SET_COUNTRY', countryId }`; "Semua negara" (All countries) sends `countryId: null` |
| Click or tap a bar or table row | No action. Bars and rows have neither `cursor: pointer` nor `tabindex` |
| Expand or collapse the table | Only expands or collapses the table; state is unchanged |

F3 is the **only** sender of `SET_COUNTRY`. When the region changes and the selected country is outside the new region, the store clears that selection (`notice COUNTRY_CLEARED`). Announcements are handled by `app.mjs`. F3 does not use its own `aria-live`.

## Keyboard and nonvisual paths

- Tab order within F3: Country dropdown, then table summary. Only these two elements are focusable.
- Bars are `aria-hidden`. For each country, the screen reader reads "#1 Negara A 44 insiden Dipilih", with spaces between parts so counts do not run into names.
- The bar list uses `<ol role="list">`, so the item count is announced.
- The table is a complete nonvisual path. Countries without map geometry can only be read through F3 and F4, so the table includes all countries in scope.
- The `select` and `details` elements are created once. Rerendering preserves focus and keeps the table open.

## Integration (for the Build Lead)

```js
import { deriveModel } from './features/country-ranking/model.mjs';
import { mount } from './features/country-ranking/view.mjs';

const f3 = mount(roots.f3, store.dispatch);   // roots.f3 = { controls, content }
store.subscribe(snapshot => f3.render(deriveModel(snapshot)));
```

Required stylesheets: `styles/tokens.css`, `styles/layout.css`, `features/country-ranking/style.css`.
`index.html` already has `<h2 id="f3-heading">`, so the dynamic F3 heading uses `<h3>`.
`mount()` replaces the contents of both slots, so placeholder text in `index.html` disappears when F3 is mounted.

### Integration rehearsal (15 Dec 2026)

The rehearsal used a temporary worktree (not committed): `origin/fp/01-time-coverage` (store, loader, and announcer already connected), merged with the F3 branch, plus a two-line patch in `app.mjs` and two `<link>` elements in `index.html`. The synthetic fixture was copied to `dashboard-2d/web/data/dashboard.json`. Chromium results:

| Check | Result |
|---|---|
| Merge F3 into the F1 branch | No conflicts |
| F3 renders with the actual loader and store | Yes, A 44 #1, B 20 #2, C 10 #3 (partial); clean console |
| Select a country through the dropdown | The "Dipilih" (Selected) indicator moves, order is unchanged, focus stays in the dropdown |
| Change the period through the actual F1 (1995) | F3 updates: A 24, C 3, B 0 #3, and B remains selected |
| Period 1993 | Empty ranking + notice that B is unavailable, rather than an error |
| Data fail to load | Counts are cleared, dropdown disabled, table hidden; the app’s retry button appears |
| Retry after data become available | F3 is fully restored |
| Phone at 360 px | No horizontal scrolling |

Not yet testable: interactions with F2/F4/F5 on the same page (not mounted in `app.mjs`), the `COUNTRY_CLEARED` announcement, and actual GTD data (`dashboard-2d/web/data/dashboard.json` does not yet exist on any branch).

## Preview and tests

Run `python -m http.server 8765 --bind 127.0.0.1` from the repo root, then open:

- `http://127.0.0.1:8765/tests/country-ranking/preview.html`: 9 synthetic scenarios using the actual store and query. The preview has simulated region and period controls (substitutes for F1/F2, available only in the preview) and an action log. Scenarios can be opened directly through the URL hash, for example `#large-outside-top`.
- `http://127.0.0.1:8765/tests/country-ranking/view.test.html`: in-browser view tests.

Node tests: `node --test "tests/**/*.test.mjs"`.

| File | Count | Result (15 Dec 2026) |
|---|---:|---|
| `tests/country-ranking/model.test.mjs` | 29 | Passed |
| `tests/country-ranking/store-integration.test.mjs` (actual store + query) | 10 | Passed |
| `tests/country-ranking/preview-scenarios.test.mjs` | 11 | Passed |
| `tests/country-ranking/view.test.mjs` | 2 | Passed |
| `tests/country-ranking/cross-panel.test.mjs` (F3 vs F2 model and F4 adapter) | 10 + 1 todo | Passed; todo = partial coverage finding below |
| `tests/country-ranking/view.test.html` (Chromium through Playwright) | 27 | Passed |
| `tests/format/format.test.mjs` (`core/format.mjs`) | 14 | Passed |

Acceptance cases covered:

- R 1992–1995: A 44 #1, B 20 #2.
- All regions: A, B, C 10 #3.
- Tie A = B = 20 (both #1).
- Explicit zero B 1995 (#3).
- C 1992 unavailable, still selectable.
- Empty ranking in 1993, distinct from error.
- Unknown country ID.
- Selecting a country changes neither order nor `xMax`.
- Ties at rank 10 and a selected country outside the Top 10.
- Long country names fit at a width of 312 px.
- Clicking bars produces no action.
- Totals, status, and ranks match in F2, F3, and F4 across six scenarios; `SET_COUNTRY` does not change map colors, order, or scale.
- One dropdown change produces exactly one `SET_COUNTRY`.

**Not tested:** actual screen readers (NVDA or VoiceOver), physical touch devices, Firefox and Safari, grayscale and forced-colors modes, final GTD data.

## Encoding rationale

Chapter numbers for Ware (*Information Visualization: Perception for Design*, ed. 4) follow the reading list on the course page, checked on 15 Dec 2026. Details are in [encoding-decisions.md](../encoding-decisions.md#references).

| Decision | Rationale | Reference |
|---|---|---|
| Bars from a zero baseline, linear length | Length is perceived approximately proportionally (exponent around 1), while area is underestimated. A zero baseline preserves ratios between countries | [W08 #r2](https://giga-iv.github.io/course/lectures/w08-ets-fix-it-carry-the-rule/index.html#r2) |
| Counts are always printed | Lightness and length provide estimates; exact values must be readable | [W02](https://giga-iv.github.io/course/lectures/w02-information-and-vision/index.html#concept), Ware 3–4 |
| One highlight (outline + text), other bars neutral | A single target with one unique feature is found in parallel | [W03](https://giga-iv.github.io/course/lectures/w03-visual-salience-and-chart-critique/index.html#gestalt), Ware 5–6 |
| Dark outline instead of accent blue | Accent blue is only 1,89:1 against the neutral bar and 1,50:1 against the darkest map class. The dark outline is 3,79:1 against the bar | W02, Ware 3 (measured; see encoding-decisions) |
| Horizontal labels, alphabetical dropdown | Names can be read without tilting the head, and countries are searched by name rather than position | Ware 9–10 (see reference notes) |
| Order and scale remain fixed when a country is selected | Consistent identity across views lets readers visually connect the views | [W05](https://giga-iv.github.io/course/lectures/w05-interaction-layout-view-complexity/index.html#linking), Ware 10 |
| Table as a nonvisual path | Screen readers can navigate table structure cell by cell | [W11](https://giga-iv.github.io/course/lectures/w11-what-a-chart-gives/index.html#tree) |
| 2D, no depth | The data are comparisons, so 2D is sufficient | [W04](https://giga-iv.github.io/course/lectures/w04-space-objects-2d-vs-3d-decision/index.html#rule), Ware 7–8 |

### Alternatives not selected

- **Vertical bars:** long country names (32 characters) would need rotation or truncation.
- **SVG bars:** labels cannot wrap, and viewBox scaling makes text smaller on phones. HTML/CSS bars remain linear from a shared baseline and receive native list semantics.
- **Click bars to select:** this would create two selection paths, and small targets are difficult to tap. The contract specifies the dropdown as the only path.
- **Show all countries as bars:** large regions produce very long lists. Top 10 plus a table keeps the primary comparison concise.
- **Colors by region:** Mode A does not use colors for region identity. Color already encodes magnitude on the map.

### Trade-offs

- **Raw counts rather than per-capita ratios.** Large countries and those with many records will dominate. This limitation is stated through the "recorded incidents" metric.
- **Top 10 truncates the remainder.** Countries below rank 10 are visible only in the table. A note identifies the truncation.
- **The bar count can exceed 10** when ties occur at the cutoff.
- **Indonesian text while `index.html` is in English.** The UI language decision still awaits team agreement (blocker).

## Bugs found and fixed during development

All bugs below were found through developer tests, rather than user studies.

- The Incidents column was clipped at 360 px. Fixed by reordering columns (Incidents before Region), tightening padding, and limiting table `max-height` only on screens ≥ 768 px.
- Screen readers read "#1Negara A44 insiden" without pauses. Fixed by adding spaces between parts.
- The region heading appeared as "Wilayah Wilayah R". Fixed by using the region label as supplied.
- Contract names did not match team code: `countrySummary` vs `countrySummaries`, and root `{controlSlot, contentSlot}` vs `{controls, content}`. Aligned with Dayyan’s and Aditya’s code.
- Coverage text briefly used 12 px, below the 14 px minimum. Restored to 14 px.
- Found during integration rehearsal: placeholder text from `index.html` remained above F3. Fixed: `mount()` replaces slot contents.
- Found during integration rehearsal: "untuk Semua wilayah pada 1993" and the caption "…, Semua wilayah, …" used a capital letter mid-sentence. Fixed: "semua wilayah" is used within sentences.

## Integration findings for the team

- **Two meanings of "Cakupan parsial" (Partial coverage).** For a period containing a year not covered by the source (1993), the query, F2, and F3 describe A as `complete` (all *covered* years are observed), whereas F4 downgrades it to "Cakupan parsial" (an incomplete calendar period). The same country can appear "complete" in one panel and "partial" in another. Dayyan, Sitti, and Sultan need one definition. Recorded as a `todo` test in `cross-panel.test.mjs`.
- **The scaffold `<style>` in `index.html` adds double padding** (body 1rem on top of `layout.css` padding) and limits width to 72rem. On a 360 px phone, panel content width drops to about 247 px, where table words can be clipped. Without the scaffold, content width is 294 px (360 px phone) or 254 px (320 px), both passing tests. Proposal: Aditya removes the scaffold `<style>`.
- **The app announcer only announces F1 messages.** Country changes and `COUNTRY_CLEARED` are not yet announced. This belongs to `app.mjs`; F3 deliberately does not use `aria-live`.
- **F1 announces "1995–1995"** for a single year. `formatPeriod` in `core/format.mjs` already produces "1995".
- **Nested F1 panels:** the F1 card (with its own border and padding) sits inside the `layout.css` controls panel, creating two frames. Agree with Fa'iz on who supplies the frame.

## Changes from user studies

None yet. To be completed after Round 1 using: task, evidence, diagnosis, change, commit, retest result.
