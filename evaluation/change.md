# Findings and revisions

This file traces each participant finding from the task, through the evidence and diagnosis, to the change, the build and the retest. Pilot notes and technical fixes are kept apart from participant findings. Round 2 used the build revised after Round 1.

## Context

| Item | Round 1 | Round 2 |
|---|---|---|
| Date | 15 Dec 2026 | 15 Dec 2026 |
| Participants | 5 (S01–S05) | 5 new (S06–S10) |
| Build | `b49088a`, `before.html` (reconstruction of the pre-revision dashboard, Indonesian labels, separate map, ranking, trend and detail panels) | `38cd116`, `index.html` (revised single-page explorer, English labels) |
| Data | GTD v3, July 2018 release, country–year aggregate | Same |
| Tasks | `tasks-0.2-review` (A, B, C in that order) | Same |
| Input modes | Mouse 4, keyboard 1 | Mouse 4, keyboard 1 |

Records: `sessions.csv` and `trials.csv`. Pilot sessions P01–P02 (15 Dec 2026, build `b49088a`) are not counted below.

Build identifiers follow sessions.csv. `before.html` is a reconstruction, not a preserved original session artifact; do not treat its later addition as evidence of the exact page served during Round 1. Diagnoses and design decisions below are team records, while counts and answer observations can be checked against trials.csv. The CSVs do not record the session URL or browser.

## Summary

| ID | Finding | Round 1 | Round 2 | Status |
|---|---|---|---|---|
| F-01 | Region totals hard to find | A/T1 correct 2/5 | 5/5 | Resolved in this sample |
| F-02 | Difference between two years read wrongly | B/difference correct 2/5 | 4/5 | Improved; one error remains |
| F-03 | Unavailable year 1993 read as zero | C/Y2 correct 2/5 | 4/5 | Improved; one error remains |
| F-04 | Highest country within a region not found | A/T2 correct 4/5 | 2/5 | Observed in Round 2; open |
| F-05 | Exact yearly value not read with the keyboard | C/Y1 correct 5/5 | 4/5 (keyboard user failed) | Observed in Round 2; open |

## F-01 Region totals hard to find

| Field | Content |
|---|---|
| finding_id | F-01 |
| Evidence source | Round 1, task A, component T1: R1-S01-A, R1-S02-A, R1-S03-A, R1-S04-A |
| Context | Build `b49088a` (`before.html`), tasks-0.2-review, mouse and keyboard |
| Observation | Only 2 of 5 named Middle East & North Africa as the highest region. Two could not find the region totals (R1-S02-A, R1-S04-A), one named South Asia (R1-S03-A, scope error), and one found them only after a hint (R1-S01-A). Median SEQ for task A was 3. |
| Diagnosis | In the Round 1 page the region totals were inside a collapsed "Total per wilayah" section under the controls. Most participants did not open it and looked for the answer on the map or in the country ranking instead. The sample is small, so this explains the observed errors but does not prove the cause. |
| Owner | Side list: Sultan (F3); region totals: Dayyan (F2). Priority: high (blocks T1). |
| Revision | Regions are listed first in the side list, open by default, ranked, with the total and a bar for each region. |
| Revised version | `38cd116` (`index.html`) |
| Verification | Round 2: A/T1 correct 5/5. Median SEQ for task A rose from 3 to 4. |
| Follow-up | None for T1. See F-04 for the country part of task A. |

## F-02 Difference between two years read wrongly

| Field | Content |
|---|---|
| finding_id | F-02 |
| Evidence source | Round 1, task B, component arah_selisih: R1-S01-B, R1-S04-B, R1-S05-B |
| Context | Build `b49088a`, tasks-0.2-review, mouse |
| Observation | All 5 read the 2010 value (4) and the 2017 value (27), but only 2 of 5 gave the correct difference (up by 23). R1-S01-B gave "The change is 27 incidents" and R1-S04-B "Increase of 31 incidents" (period vs year); R1-S05-B could not find the difference. Median SEQ for task B was 3. |
| Diagnosis | Participants mixed up the value of one year (or a period total) with the difference between two years. The difference had to be worked out from two separate readings. |
| Owner | Trend summary: Aditya (F5). Priority: medium. |
| Revision | The trend summary shows the start year, end year, "Change" (signed, for example +23) and peak as separately labelled numbers. |
| Revised version | `38cd116` (`index.html`) |
| Verification | Round 2: B/difference correct 4/5. Median SEQ for task B rose from 3 to 5. |
| Follow-up | R2-S10-B still gave the final value as the change ("The change is 27 incidents"). Consider stating the period of the change in its label, for example "Change 2010–2017". |

## F-03 Unavailable year 1993 read as zero

| Field | Content |
|---|---|
| finding_id | F-03 |
| Evidence source | Round 1, task C, component Y2: R1-S01-C, R1-S02-C, R1-S04-C |
| Context | Build `b49088a`, tasks-0.2-review, mouse |
| Observation | All 5 read the 2017 value (27), but 3 of 5 said 1993 had 0 incidents. R1-S02-C said "0 because no observation is plotted". |
| Diagnosis | The trend had no point for 1993. Participants read the missing point as zero; the "Tidak tersedia" text was not next to the chart. |
| Owner | Coverage note: Fa'iz (F1); trend: Aditya (F5). Priority: high (wrong answer, not only a slow one). |
| Revision | "Not available in source: 1993." is written under the year range. The trend draws a hatched band for years with no data, and the year card says "Not available in source" instead of a number. |
| Revised version | `38cd116` (`index.html`) |
| Verification | Round 2: C/Y2 correct 4/5. Median SEQ for task C rose from 4 to 5. |
| Follow-up | R2-S09-C still answered "0 incidents". Consider adding the reason to the hatched band label itself, for example "1993: not in the source, not zero". |

## F-04 Highest country within a region not found

| Field | Content |
|---|---|
| finding_id | F-04 |
| Evidence source | Round 2, task A, component T2: R2-S07-A, R2-S08-A, R2-S10-A |
| Context | Build `38cd116` (`index.html`), tasks-0.2-review, mouse and keyboard |
| Observation | Only 2 of 5 named the Philippines as the highest country in Southeast Asia (Round 1: 4 of 5). R2-S07-A answered Iraq from the global ranking; R2-S08-A and R2-S10-A could not find a ranking within Southeast Asia. All three were coded as scope errors. |
| Diagnosis | The revised side list ranks all countries globally. Selecting a region greys out other countries on the map but does not filter or re-rank the country list, so the regional answer has to be read from the map or by searching. The team associates this issue with the F-01 revision; the participant records alone do not establish causation. |
| Owner | Side list: Sultan (F3); region filter: Dayyan (F2). Priority: high. |
| Revision | Not made before the freeze. Proposed: when one region is selected, rank the countries inside that region (or add a "Countries in selected region" filter to Show). |
| Revised version | None |
| Verification | Not retested. |
| Follow-up | Open. Named as the remaining limit in the demo and the reports. |

## F-05 Exact yearly value not read with the keyboard

| Field | Content |
|---|---|
| finding_id | F-05 |
| Evidence source | Round 2, task C, component Y1: R2-S08-C (keyboard session) |
| Context | Build `38cd116`, keyboard only |
| Observation | The keyboard participant could not read the exact 2017 value ("Could not read the exact annual value with keyboard"). Y2 was answered correctly. All mouse participants in Round 2 read Y1. |
| Diagnosis | The yearly values are reached by focusing the trend chart and pressing the arrow keys, but nothing on the page tells a keyboard user that this is possible; the instruction is only in the chart's text alternative. One participant, so this is a signal, not a rate. |
| Owner | Trend: Aditya (F5). Priority: medium. |
| Revision | Not made before the freeze. Proposed: a visible hint under the chart ("Focus the chart and use ← → to read each year") and a text list of the selected values per year. |
| Revised version | None |
| Verification | Not retested. Developer check only: Tab to the chart, Home, → and Escape work and update the status text (15 Dec 2026). |
| Follow-up | Open. Test with a real screen reader after the course. |

## Pilot notes (not participant findings)

Pilot sessions P01 (mouse) and P02 (keyboard) on 15 Dec 2026 used build `b49088a`. They showed the same three problems as Round 1 (control not found for region totals, scope error in T2, 1993 read as zero) and one keyboard user who could not find the yearly value (P-P02-C). The tasks, wording and scoring were kept unchanged for Round 1.

## Technical changes between the two builds (not driven by a finding)

Commits between `b49088a` and `38cd116` also changed styling and controls without a link to a finding: square then softened control corners, round slider handles, legend placement, map navigation buttons, search and filter icons, a link to the Global Terrorism Database, and clicking a country on the map to select it (`e638815`). These are reported so that Round 2 results are not read as the effect of the three revisions alone.
