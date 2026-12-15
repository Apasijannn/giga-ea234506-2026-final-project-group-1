# F1 — Period and data coverage

**Question:** which years are available for analysis, and how much of the selected period is covered by the source? The answer applies globally. Data for a particular country may still be unavailable.

One equal-sized cell represents one year. Line patterns indicate gaps, dots indicate available years, and an outline marks the active period. Cells do not encode incident counts. A histogram would repeat F5 and make zero harder to distinguish from missing data. References: Ware, ed. 4, chapters 3–4 (lightness/colour), 5–6 (grouping and highlighting), 10 (coordinated views). Two labelled native dropdowns support keyboard use. The summary and missing-year list remain textual. The visual strip has no interactive controls.

## Integration

- `deriveModel({ loadState, meta, state })` reads `loadState` (`loading`, `ready`, `error`), dataset `meta`, and `state.startYear/endYear`. The period is inclusive. Invalid metadata produces no answers or year options. The loader must reject invalid metadata before allowing queries for other panels.
- `mount(root, dispatch)` returns `render(model)` and `destroy()`. Actions are `{ type: 'SET_PERIOD', startYear, endYear }` or `{ type: 'RESET' }`. The store validates the range, exposes an attempted reversed range in the F1 snapshot, does not query invalid ranges, clears `detailYear` when it falls outside the valid period, and restores all default filters on reset.
- The application shell loads `style.css` and issues one coverage-change announcement. F1 does not load its own data, keep a copy of filters, or calculate changes for other panels. `RETRY` is an application action.

## Preview and tests

Run `python -m http.server 8000 --bind 127.0.0.1` from the repository root, then open `http://127.0.0.1:8000/tests/time-coverage/preview.html`. The preview uses a labelled synthetic fixture and is separate from the production page. It shows 3/4 available years, only 1993 missing, a specific message for a reversed range, and Reset returning to 1992–1995. Test Tab, dropdown arrow keys, and Reset with Enter. The preview does not establish user-study results or verification of GTD data.

```sh
node --test tests/time-coverage/model.test.mjs
python -m unittest discover -s tests/data
```
