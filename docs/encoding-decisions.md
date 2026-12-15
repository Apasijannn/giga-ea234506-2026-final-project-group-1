# Shared encoding decisions

Encoding Lead: Sultan Hamdi (@sultanhamdi). Updated 15 December 2026 WIB.

This document records the visual rules used by **all** Global Incident Explorer panels (Mode A): tokens, colors, status indicators, selection, number formatting, and layout. The final section reviews F1–F5 encoding.

The review contains findings and recommendations. The Encoding Lead does not modify other members’ code; changes are decided by each PIC.

All contrast values are calculated using the WCAG 2.x relative luminance formula from hex values in `styles/tokens.css`. These figures are calculations, rather than user test results.

## References

Chapter numbers for Ware (*Information Visualization: Perception for Design*, ed. 4) come from the "Reading" row on the course page. Section titles were checked by opening the pages in a browser on 15 Dec 2026.

| Code | Page and section | Content applied | Ware chapters |
|---|---|---|---|
| W02 | [Information and Vision, #concept](https://giga-iv.github.io/course/lectures/w02-information-and-vision/index.html#concept) "Lightness is a judgement, not a reading" | Fine detail must be encoded through luminance contrast rather than hue; lightness is a judgment rather than a numerical reading | Ch. 3, Ch. 4 |
| W03 | [Visual Salience and Chart Critique, #gestalt](https://giga-iv.github.io/course/lectures/w03-visual-salience-and-chart-critique/index.html#gestalt) "Marks bind into structure, and nobody asked you" | Marks group through proximity and other Gestalt principles, including unintended groupings | Ch. 5, Ch. 6 |
| W04 | [Space, Objects, and the 2D-vs-3D Decision, #rule](https://giga-iv.github.io/course/lectures/w04-space-objects-2d-vs-3d-decision/index.html#rule) "The decision rule" | "Keep it 2D" for comparison tasks; depth is the least accurately perceived spatial channel | Ch. 7, Ch. 8 |
| W05 | [Interaction, Layout, and View Complexity, #linking](https://giga-iv.github.io/course/lectures/w05-interaction-layout-view-complexity/index.html#linking) "Linking many views" | Consistent identity across views (same order, colors, labels) lets readers visually connect them | Ch. 10 |
| W08 | [ETS Fix-it, #r2](https://giga-iv.github.io/course/lectures/w08-ets-fix-it-carry-the-rule/index.html#r2) "Salience, Gestalt, integrity, depth" | One unique feature for the target; perceived area is approximately area^0,7, while length has an exponent around 1 ("that is why bars work"); lie factor | (W03–W04 summary) |
| W08 | [ETS Fix-it, #r3](https://giga-iv.github.io/course/lectures/w08-ets-fix-it-carry-the-rule/index.html#r3) "Interaction, layout, view complexity" | Hick-Hyman (RT = a + b log2 C), Fitts (ID = log2(D/W + 1)) | Ch. 10, p. 360 (cited on the page) |
| W09 | Mentioned in W11: "In Week 9 you read Ware's Chapter 9: words and images do different jobs" | Text labels for information that must be read precisely | Ch. 9 (the W09 page has not been opened directly) |
| W11 | [What a Chart Gives to a Reader Who Cannot See It, #tree](https://giga-iv.github.io/course/lectures/w11-what-a-chart-gives/index.html#tree) "A chart you can move through" | Screen readers need navigable structure (Zong et al., 2022) | Reading: Lundgard & Satyanarayan (2022) |
| W13 | [A Generated Chart Is a Claim, #gates](https://giga-iv.github.io/course/lectures/w13-a-generated-chart-is-a-claim/index.html#gates) "Three checks: valid, legal, readable" | Sequential checks: valid, then legal, then readable | Mini-lecture reading |

**Correction to the brief:** the brief maps "bars from a zero baseline" to W08 #r3. Section #r3 covers Hick-Hyman and Fitts; bar length and lie factor are in **#r2**. The F2 document cites W08 #r3 for "hover information available without hover". Dayyan needs to recheck that connection, because only the start of #r3 was read during verification.

## Shared tokens (`styles/tokens.css`)

| Token | Value | Usage | Contrast |
|---|---|---|---|
| `--color-bg` | `#F5F7FA` | Page background | — |
| `--color-surface` | `#FFFFFF` | Panel background | — |
| `--color-text` | `#172B4D` | Primary text | 14,10:1 on surface; 13,14:1 on background |
| `--color-text-secondary` | `#43566F` | Secondary text, notes | 7,50:1; 6,99:1 |
| `--color-accent` | `#1556B0` | Keyboard focus, "Dipilih" (Selected) text | 7,02:1; 6,54:1 |
| `--color-mark` | `#7186A3` | Neutral marks (F3 bars, F5 line) | 3,72:1 on surface (≥ 3:1 for graphics) |
| `--color-border` | `#C2CAD5` | Separators, not information | 1,65:1 (decorative) |

Typography uses system sans-serif: body 16 px, labels at least 14 px, headings 20/24 px, line-height 1,5, weight 400/600. Counts use `tabular-nums`. Spacing is 4/8/16/24 px (`--space-1..4`). Panel radius is 8 px, mark radius 2 px. `@media (forced-colors: active)` overrides colors with system colors.

## Cross-panel encoding rules

### One metric

All panels encode **recorded incident counts**. No panel uses color, size, or position for another metric.

### Zero, unavailable, and outside the region are three distinct statuses

| Status | Map (F2) | Bars/table (F3) | Trend (F5) | Text |
|---|---|---|---|---|
| Explicit zero | White with `#7186A3` border | Count "0", still ranked | Point on the zero line | "0" |
| Unavailable | Hatching (white + `#7186A3` lines) | No bar or rank | Broken line, years listed as text | "Tidak tersedia" (Unavailable) |
| Outside the region | Solid gray `#D3D9E1` | Outside scope | — | "tidak termasuk …" (not included in …) note |

An absent data row is **not** zero. Status distinctions do not rely on color alone: borders, hatching, and text are present. `#D3D9E1` is only 1,42:1 against white and 1,45:1 against class 1, so the distinguishing cues are the absence of borders, legend labels, and tooltip text. This combination needs grayscale testing.

### Choropleth scale

A single blue hue, light to dark, with 5 positive classes: `#84B9F3 #519CED #257DE0 #1B64BE #0E3D7E`.

- The ordinal palette validator (dataviz skill, `--ordinal`) passed: monotonic lightness, interclass L difference ≥ 0,06, hue spread 7°.
- Class 1 is deliberately not lighter (2,06:1 against white) to remain distinct from white zero values.
- Thresholds come from `meta.classBreaks` (Fa'iz/Dayyan), rather than tokens. The current fixture has only `[1, 21]` thresholds. The final class count has not been decided, so unused class tokens can be removed after that decision.
- Thresholds remain fixed as filters change, allowing color comparison across periods.

### Selection and hover indicators

| Indicator | Style | Rationale (measured) |
|---|---|---|
| Selected country | Solid `#172B4D` 2 px line with a 4 px white halo, plus "Dipilih" / "Selected" text | Accent blue `#1556B0` is only 1,89:1 against the neutral bar and 1,50:1 against class 5, so it is not used. Dark line: 3,79:1 against the bar, 6,86:1 against class 1. White halo: 10,57:1 against class 5 |
| Hover (preview, F2 only) | Dashed `#172B4D` 1,5 px line, `4 2` pattern | Different line patterns distinguish hover from selection without relying on color |
| Keyboard focus | `#1556B0` 3 px outline, 2 px offset | 7,02:1 on surface |

There is only **one** highlight at a time (W03). Other marks are not dimmed, so the scale remains readable.

### Number formatting (`core/format.mjs`)

`formatCount` produces id-ID thousands separators ("1.234"), while `null` becomes "Tidak tersedia" (Unavailable). Other functions:

- `formatPeriod`: "1992–1995" with an en dash;
- `formatRank`: "#1" or "Tanpa peringkat" (Unranked);
- `formatSignedDelta`: "+16" or "−15" (using the U+2212 minus sign).

**Blocker:** F5 uses `en-US` ("1,234"), and F2 is in English but uses id-ID `formatCount`. The same page currently shows two thousands formats. The team needs to decide the UI language. After that decision, all panels should use `format.mjs`.

### Layout (`styles/layout.css`)

- **Desktop ≥ 48rem:**
  - F1 | F2 | F3 controls row with `2fr 1fr 1fr` proportions;
  - next row: map | ranking with `3fr 2fr` proportions;
  - then F5 and F4, each spanning a full row.
- **Phone:** one column in the same order.
- Maximum width 90rem.
- Map and ranking sit side by side because they answer the same question through two channels: color for patterns, length for values.

### 2D, no depth

All tasks involve comparison and value lookup, so there is no depth axis, camera, or 3D effect (W04).

## F1–F5 encoding review

Sources:

- F2 and F4: feature documents on `origin/main`.
- F1: document on `origin/fp/01-time-coverage` (not yet merged).
- F5: `features/temporal-analysis/` code on `origin/main`, because the F5 document does not yet exist.

Only F3 and the layout were rerendered by the Encoding Lead.

Per-feature checks follow the W13 order: valid (correct data), legal (answers the question), then readable.

| Criterion | F1 Period | F2 Map | F3 Ranking | F4 Summary | F5 Trend |
|---|---|---|---|---|---|
| Question | Which years are available and how much of the period is covered | Distribution of incidents across countries; highest-ranking region | Highest-ranking country and position of the selected country | Period total and selected year, with availability | Change by year |
| Mark | Cell per year | Country polygons | Horizontal bars | Text + table | Line + points |
| Channel | Pattern (dot = available, line = gap), outline for the active period | Ordinal lightness/hue; geographic position | Length from zero; ordered position | Text | Y position from zero, X position for year |
| Scale | Categorical (available/gap) | 5 classes, thresholds from `meta.classBreaks` | Linear, `xMax` = highest value in scope | — | Linear from 0, ticks 1/2/5 × 10^n |
| Alternatives | Histogram (rejected because it duplicates F5) | Point per incident, Mercator, continuous scale | Vertical bars, SVG, clicking bars | — (not yet recorded) | Not yet documented |
| Perceptual rationale | Cells do not encode counts, so zero and missing are not confused | Single-hue ordinal scale; exact values moved to text | Length is perceived approximately linearly | Exact values through text | Line breaks at `null` so gaps are not read as zero |
| Ware chapters | 3–4, 5–6, 10 | 3–4, 5–6, 7–8, 10 | 3–4, 5–6, 7–8, 9–10 | Not yet recorded | Not yet recorded |
| Trade-off | — | Raw counts resemble a population map; large countries stand out | Top 10 truncation; raw counts | Annual series without per-country coverage metadata | — |
| Test results | Node model tests (F1 document) | Automated tests + manual checks on 14 Dec (320 px, grayscale simulation) | 52 Node tests + 25 F3 browser tests, 14 format tests, 11 layout tests | 2 tests fail on main due to `Region S` vs `Wilayah S` labels; fix in `d09712a`, not yet merged | Node tests in `tests/temporal-analysis/` (model and view) |

### Findings and recommendations

Status of each finding: **proposal**, awaiting the respective PIC.

1. **F5: dashed lines have two different meanings.** F5 uses a dashed line (`stroke-dasharray: 4 3`) for the **selected year**, while F2 and the tokens use dashed lines for **hover/preview**. Readers visually linking views (W05) may misinterpret it.
   - Proposal for Aditya: use a solid `--selection-stroke` line or only a ring for the selected year, reserving dashed patterns for hover.
2. **F5: the point click target has a diameter of 22 px** (`r = 11`), below 24 px (WCAG 2.2, 2.5.8). It still meets an exception because an equivalent control exists (year dropdown). According to Fitts (W08 #r3), small touch targets remain slow and prone to misses.
   - Proposal: enlarge the hit area (without enlarging the point) when spacing between years allows it.
3. **F5: `en-US` number formatting and compact notation ("1.2K") on the axis.** This differs from F3 and F4 ("1.234"). Follow the team’s language decision.
4. **F4: token aliases do not exist in `tokens.css`.** F4 uses `--surface`, `--text`, `--text-secondary`, `--selection`, `--background`, so hardcoded fallbacks always apply. Several F4 values also differ from the tokens:
   - radius 12 px (token 8 px);
   - border `#ccd5e0` (token `#C2CAD5`);
   - padding 24 px (other panels 16 px);
   - line-height 1,6 (token 1,5);
   - weight 700 (token 600).

   F4 is perceptually sound: blue `#1556B0` is used on white (7,02:1), rather than on marks. However, the F4 panel will look different from the other panels.
   - Proposal for Sitti: switch to the actual token names (`--color-surface`, `--color-text`, `--color-text-secondary`, `--color-accent`, `--color-bg`), and leave panel border/radius/padding to `layout.css`.
5. **F2: the W08 #r3 reference** for "hover information available without hover" needs rechecking (see Correction above). F2 encoding itself already follows shared rules for tokens, selection indicators, and hover patterns.
6. **Selection label language:** F2 uses "Selected", while F3 uses "Dipilih". Matching text for matching indicators supports linking. Follow the team’s language decision.
7. **Outside the region vs zero:** low contrast (1,42:1) makes the distinction depend on borders and the legend. The F2 grayscale test (14 Dec) reportedly passed for color classes. The outside-region vs zero case needs to be stated explicitly in the next test.
8. **Choropleth class count:** tokens provide 5 classes, while the fixture has only 2 thresholds. Fa'iz needs to establish the final GTD thresholds.

## Not tested

- Grayscale and forced-colors modes on the combined page.
- Actual screen readers.
- Physical touch devices.
- Projector.
- Firefox and Safari.
- Final GTD data.

All contrast figures above are calculations. Actual readability is assessed through Round 1 and Round 2 user studies.
