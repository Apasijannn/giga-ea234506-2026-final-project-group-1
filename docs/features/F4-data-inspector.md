# F4 — Summary and annual table

PIC: Sitti Aminah (@Penelo-page), BANGKUBEHIND. Branch: `fp/04-data-inspector`.

This document describes the F4 implementation inspected on 15 December 2026 WIB. The feature follows Mode A in `FP-Track-D-Wireframe-dan-Pembagian-Tugas.md`. The store/query contract follows core update `d24adc2`, included through merge `f9a83f2`. This documentation does not claim that the dashboard or user study is complete.

## Question and scope

F4 answers how many incidents were recorded during the active period and selected year, and whether that year's value is available. Explicit zero and an unavailable observation have different meanings.

The panel presents the location name, period, observed total and coverage, country rank within the active scope, detail-year selector, persistent annual answer, and chronological HTML table. With no country selected, the summary follows the region or global scope and has no country rank. Collapsing the table leaves the summary and annual answer visible.

F4 does not fetch JSON, recalculate totals/rankings, complete the calendar, change country/region/period filters, or access other features' DOM. Country selection remains exclusive to the F3 dropdown. Synthetic data is confined to tests and previews.

## Files owned by Sitti

| Path | Purpose |
|---|---|
| `dashboard-2d/web/features/data-inspector/model.mjs` | Shared-snapshot adapter and pure presentation model |
| `dashboard-2d/web/features/data-inspector/view.mjs` | Panel, table, controls, lifecycle, and actions |
| `dashboard-2d/web/features/data-inspector/style.css` | Local styles prefixed with `.f4-inspector` |
| `dashboard-2d/web/core/accessibility.mjs` | Single status-announcement utility for the application |
| `tests/data-inspector/model.test.mjs` | Local model cases |
| `tests/data-inspector/store-compat.test.mjs` | Compatibility with the actual store/query |
| `tests/data-inspector/f5-compat.test.mjs` | Compatibility with the actual F5 series function and model |
| `tests/data-inspector/snapshots.mjs` | Local synthetic F4 snapshots |
| `tests/data-inspector/preview.html`, `preview.mjs` | F4 development preview |
| `tests/data-inspector/dom-checks.html`, `dom-checks.mjs` | DOM behaviour checks |
| `docs/features/F4-data-inspector.md` | This feature and handoff note |

Store/query files and core tests remain Dayyan's responsibility. F4 consumes these files without changing them. Page integration and the annual-series function remain coordinated with Aditya.

## Available contract

`createStore()` provides `getSnapshot()`, `dispatch(action)`, and `subscribe(listener)`. The core snapshot contains `loadState`, `state`, `rangeError`, `notice`, `meta`, `regions`, `countries`, `countrySummaries`, `regionTotals`, `globalTotal`, and `activeRows`.

The `fromSharedSnapshot(snapshot, annualSeries)` adapter maps:

| Core input | F4 use |
|---|---|
| `countrySummaries` | Selected country's total, identity, period, status, and rank |
| `regionTotals` | Region total/status when no country is selected |
| `globalTotal` | Global total/status when no region or country is selected |
| `regions` | Region labels and rank scope |
| `state` | Location, period, and detail-year context |
| `rangeError` | Invalid-filter status, clearing stale answers |
| `loadState` | Loading, error with retry, or ready |
| `meta.coveredYears` | Calendar-coverage bounds for the period-total explanation |

`rankScope: null` in a country summary means global. Region IDs are mapped to labels. Location IDs in the current F4 implementation are strings or `null`. If the final loader/data uses other types, agree on the adaptation with the contract owner.

The query evaluates `status: complete` against covered source years. When source years are missing from the period calendar, F4 presents the period total as partial coverage with an explanation. Total and ranking values remain unchanged. Global coverage does not prove observations are available for every country.

The application handles `notice` values such as a cleared country/year. F4 does not create a separate announcement competing with shared status.

## F5 annual-series integration boundary

**The `buildAnnualSeries` function and F5 model have been tested with F4**, following Aditya's model in commit `bba28b6`. The F5 view and shared application mounting have not yet been integrated. `activeRows` contains query-input aggregates and is not a completed calendar. F4 does not turn it into its own series.

The application supplies the same `buildAnnualSeries` result to F4 and F5 under the same filter context and data version:

```js
{
  status: 'ready', // ready | no-observations | invalid-input
  series: [
    { year: 1992, incidents: 8 },
    { year: 1993, incidents: null },
    { year: 1994, incidents: 12 },
    { year: 1995, incidents: 24 }
  ]
}
```

This example is synthetic. The F4 adapter accepts Aditya's actual shape without changing F5 functions. `invalid-input` or an inconsistent wrapper/status blocks numerical answers. `no-observations` still presents years/status if the calendar is valid. Legacy arrays with explicit coverage remain supported for local F4 previews.

F5 rows do not yet carry per-country coverage metadata. F4 marks a non-null annual value for one country as available. For region/global scope, non-null values without coverage metadata receive an explanation that completeness across all countries is unconfirmed. Values remain unchanged. Explicit row `coverage`/`reason` metadata, if later supplied through an agreed contract, is retained and validated.

**Application blocker:** `runQuery` does not currently produce the `annualTotals` required by `buildAnnualSeries` (one row per year in the active scope). Do not pass multiple country-year rows from `activeRows` directly to that function for region/global scope because duplicate years are rejected. Dayyan/Aditya need to supply shared annual aggregation. F4 does not add its own aggregation.

Rules:

- Exactly one row for every year in the inclusive range. F4 sorts a copy and does not create additional years.
- For F4 inputs carrying coverage metadata, `complete`/`partial` use safe nonnegative integers and `unavailable` requires `incidents: null`. For F5 results without this metadata, the adapter applies the interpretation limits above.
- `0` requires confirmation. Missing rows do not become zero.
- `reason` is optional and based on known metadata. Without a reason, explain that availability cannot be established.
- A series consisting entirely of `null` still presents a status table if its summary and calendar are valid.
- `detailYear: null` prompts the user to select a year while retaining the period summary.
- An absent/incomplete series produces a contract message rather than a fixture fallback. In this state, the current implementation does not show a ready summary. Supply the complete calendar to render the ready panel.
- The app must prevent an old series from being paired with a new snapshot. The model validates calendar/values, but series rows do not yet carry context IDs or data versions to detect another country's series with an identical calendar.

## API and mounting example

`deriveModel(snapshot)` produces a model without DOM access or dispatch. For core snapshots, use the explicit adapter or append `annualSeries` to a snapshot copy. Both are supported. `mount(root, dispatch)` returns `render(model)` and `destroy()`.

The following is guidance for the Build Lead and does not modify Aditya's `app.mjs`:

```js
import { fromSharedSnapshot, deriveModel } from './features/data-inspector/model.mjs';
import { mount } from './features/data-inspector/view.mjs';

// rootF4 disediakan halaman bersama. store adalah satu store aplikasi.
const inspector = mount(rootF4, store.dispatch);

function renderF4(snapshot, annualSeriesForCurrentContext) {
  // annualSeriesForCurrentContext adalah hasil buildAnnualSeries({
  //   startYear, endYear, annualTotals
  // }) yang sama dengan masukan deriveModel F5.
  const input = fromSharedSnapshot(snapshot, annualSeriesForCurrentContext);
  const model = deriveModel(input);
  inspector.render(model);
  return model.announcement;
}

// App memanggil renderF4 pada setiap perubahan snapshot,
// dengan seri yang sama yang dipasok ke F5.
// Saat aplikasi dilepas:
// inspector.destroy();
```

Import F4's stylesheet in the shared page:

```html
<link rel="stylesheet" href="./features/data-inspector/style.css">
```

`createStatusAnnouncer(appStatusRegion)` in `core/accessibility.mjs` provides `announce(message)` and `clear()`. The app uses one summary per transaction. Avoid five live regions or reading entire tables. The utility ignores consecutive identical messages.

F4 dispatches:

```js
{ type: 'SET_DETAIL_YEAR', detailYear: 1995 }
{ type: 'SET_DETAIL_YEAR', detailYear: null }
{ type: 'RETRY' } // tombol kegagalan data; target default store adalah data
```

Rendering does not dispatch again. The store clears years outside the period, handles reset, and rejects invalid actions. Geometry retries do not block F4 while analytical data remains ready.

Number formatting currently uses `Intl.NumberFormat('id-ID')`. CSS uses the aliases `--surface`, `--text`, `--text-secondary`, `--selection`, `--background`, with fallback colours from the MD. Align Sultan's formatter and actual token names during integration without overwriting his files.

## Interaction and accessibility

- Explicit year-selector label. Option values are converted from strings to numbers, with an empty choice becoming `null`.
- The table has a caption, column headers, and year row headers. Years without observations retain rows.
- Selection and availability are separate statuses. The active year can still be unavailable.
- Selected rows have visual emphasis, button text “Dipilih” (Selected), and `aria-pressed`, without relying solely on colour.
- Native buttons and controls support keyboard operation with visible focus.
- Buttons are reused when the calendar is unchanged, preserving focus and disclosure state.
- If a focused row's year disappears from the calendar, focus moves to the year selector.
- When loading/error hides the focused control, focus moves to the message. Retry recovery returns focus to the selector if the retry button still holds focus.
- Previous answers are removed from the DOM when the status is not ready. Source strings use `textContent`.
- `destroy()` removes F4's panel and handlers without deleting other root children.

These capabilities have been checked through DOM structure/behaviour. They do not constitute accessibility certification or evidence of actual screen-reader testing.

## Encoding rationale and course material

Tables and text support exact-value reading, while F5 presents temporal patterns. Chronological rows and right-aligned/tabular numbers support scanning. Period totals are separated from annual values to avoid confusing them. Collapsing the table saves space while keeping the answer visible. The trade-off is greater space and scanning effort than a chart for reading long-term patterns.

The academic mapping below follows the team's MD summary:

| Material | Application |
|---|---|
| W05 / Ware 10 | Shared-state coordination without duplicating country controls |
| W09 / Ware 9–11 in the F4 specification | Text, units, years, and context placed together to reduce memory load |
| Ware 6 in the F4 specification | Grouping of summary/table and active-year emphasis |
| W11 | Semantic structure, navigation, labelled controls, and nonvisual access |
| W13 | Check rendering validity, data/question correctness, then readability |
| W14 | State coverage and unavailability, avoiding unsupported claims of zero or completeness |

This is not a direct quotation from Ware. Previously attempted course pages were inaccessible, and book chapters/pages have not been directly verified. Academic review with Sultan and primary-source checking are still required. Do not add unverified quotations/page numbers.

## Testing and reproduction

From the repository root:

```sh
node --test tests/core/*.test.mjs tests/data-inspector/*.test.mjs tests/temporal-analysis/*.test.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

If Homebrew Node fails because of the `simdjson` dependency, an alternative runtime available during checking is:

```sh
/Applications/ChatGPT.app/Contents/Resources/node --test tests/core/*.test.mjs tests/data-inspector/*.test.mjs tests/temporal-analysis/*.test.mjs
```

Checked runtime: Node v24.22.3. Results on 15 December 2026: **87 tests passed**, consisting of 32 core tests owned by Dayyan, 25 F4 model tests, 12 store compatibility tests, 9 F4/F5 model compatibility tests, and 9 F5 model tests owned by Aditya. F4/F5 tests invoke the actual F5 series function/model with synthetic data and check year changes through the store. Earlier store tests retain synthetic arrays for local-boundary compatibility. This does not establish F5 view integration or testing against real data.

Open `http://127.0.0.1:8000/tests/data-inspector/preview.html` for the preview and `http://127.0.0.1:8000/tests/data-inspector/dom-checks.html` for browser DOM checks. Stop the server with Ctrl+C. HTML ES modules require a server instead of `file://`.

Eleven DOM checks previously passed in happy-dom and subsequently in Safari through the DOM-check page. The emulator was temporary development tooling, outside production dependencies. Safari preview checks also covered A/1995, B/1995 zero, unavailable years, tables, and error/retry. Checks include table structure, dispatch, external changes, focus/disclosure, explicit zero, error/retry, source labels as safe text, global scope, cleanup, and announcements. They do not establish layout, touch, screen-reader, or actual F5 integration results. The preview uses local snapshots and simulated F5 actions, outside the production app store.

Synthetic acceptance values: A/period = 44, A/1995 = 24, B/1995 = 0, C/1992 and A/1993 unavailable, R = 64, global = 74. These values must not be described as GTD statistics.

## Integration and remaining-work checklist

- [x] Adapt and test F4's model against the actual F5 series shape.
- [ ] Supply one shared series result to both views through the application and complete `annualTotals` aggregation with Dayyan/Aditya.
- [ ] Mount the root, render lifecycle, CSS, and one shared status announcement in the app.
- [ ] Test two-way F4/F5 year selection, country/region/period changes, reset, and retry.
- [ ] Align the formatter, tokens, and figures/rankings with F2/F3.
- [ ] Verify against actual data and independent Data PIC counts.
- [ ] Check actual keyboard/screen reader use, touch, narrow screens, zoom, contrast, grayscale, and projectors.
- [ ] Review academic rationale and document sources actually checked.
- [ ] Prepare the protocol before pilot/study, then record actual findings and revisions. Evaluation preparation is deferred at this documentation stage.

This document does not record study results, participant data, deployment, or integration success that has not occurred. Only production assets suitable for publication belong on hosting. Exclude fixtures, participant identities, and raw data.
