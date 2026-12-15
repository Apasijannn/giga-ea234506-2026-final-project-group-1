# User evaluation summary

Global Incident Explorer · BANGKUBEHIND · EA234506 Information Visualization

This summary is calculated from `evaluation/sessions.csv` and `evaluation/trials.csv` at commit `39b6dc2ff3b130731ccb794e416f4f7f2ef7e99d` on main. Statements about sessions, consent, and participant answers follow the team’s records. Automated test results are not included as study results.

## Sessions and measures

| Stage | Recorded date | Participants | Trials | Mode | Recorded build |
|---|---|---|---|---|---|
| Pilot | 15 December 2026 | P01–P02, 2 people | 6 | 1 mouse, 1 keyboard | `b49088a` |
| Round 1 | 15 December 2026 | S01–S05, 5 people | 15 | 4 mouse, 1 keyboard | `b49088a` |
| Round 2 | 15 December 2026 | S06–S10, 5 people | 15 | 4 mouse, 1 keyboard | `38cd116` |

All sessions are recorded as in person with completed status. All age 18+ and verbal consent fields contain yes. No stopped trials or technical interruptions were recorded. There are 30 trials across the two official rounds and 6 pilot trials analyzed separately.

Task A covers the highest-ranking region globally and the highest-ranking country in Southeast Asia during 2010–2017. Task B checks Indonesia’s values in 2010 and 2017 and their difference. Task C checks Indonesia in 2017 and data availability for 1993.

Independent success is defined as completed status, a score of 1, and assistance of none or repeat_only, following the rubric in plan.md. A score of 0.5 indicates a partially correct answer or a correct answer after assistance. SEQ uses a 1–7 scale, with higher scores indicating greater ease. Durations are measured in seconds and summarized using medians. All available official trials are included in the calculations.

The CSV reuses session_id across rounds. Sessions and trials in this summary are matched using the session_id and participant_code pair to avoid mixing participants’ data.

## Internal pilot

The pilot records two participants and six trials. Independent success is 0/2 for A, 2/2 for B, and 0/2 for C. P01 needed a hint on A and described 1993 as zero on C. P02 used the global ranking to answer the Southeast Asian country question on A and could not find the annual count on C. These notes indicate difficulties with control discovery, ranking scope, and interpreting missing data. Pilot observations are documented separately in change.md; no separate post-pilot revision is established by the session records because pilot and Round 1 share the same recorded build.

## Round 1

| Task | Independent success | Median duration (seconds) | Median SEQ | Mean score |
|---|---|---|---|---|
| A | 1/5 | 94 | 3 | 0.5 |
| B | 2/5 | 73 | 3 | 0.7 |
| C | 2/5 | 54 | 4 | 0.7 |

Overall, 5/15 trials meet the independent success criteria. The median duration per trial is 69 seconds and the median total time for three tasks per participant is 231 seconds. This total excludes consent, breaks, and discussion outside task measurement.

The main Round 1 findings are as follows.

- **Discovering controls and information.** Four trials are categorized as selector_discovery. S01 needed a hint on A. S02 and S04 could not find the regional total on A. S05 could not find the difference on B.
- **Confusing annual values with change.** S01 reported a change of 27 incidents on B, while S04 reported an increase of 31 incidents. Both recorded the endpoints of 4 and 27 correctly, but calculated the difference incorrectly. The period_vs_year category appears in two trials.
- **Reading unavailable data as zero.** S01, S02, and S04 interpreted 1993 as zero on C. The status of 1993 was understood correctly by 2/5 participants.
- **Unclear ranking scope.** S03 answered South Asia for the highest-ranking region and Iraq from the global ranking for the highest-ranking country in Southeast Asia on A.

On A, the regional subanswer was correct for 2/5 participants and the country subanswer for 4/5. These figures include S01’s answer after a hint, so they do not measure independent success. On B, all participants read both endpoints correctly, but only 2/5 gave the correct direction/difference. On C, all participants read the 2017 count correctly, while 2/5 understood the status of 1993.

## Changes visible in the code history

The recorded Round 2 build differs from Round 1. The following changes within the b49088a–38cd116 commit range are relevant to interaction.

| Commit | Code change |
|---|---|
| `e638815` | Country selection by clicking the map |
| `5e432b2` | Fix for dragging when year slider handles overlap |
| `38cd116` | Year detail card on trend chart hover |

change.md now records the team’s mapping from participant findings to diagnoses, owners, revisions, and Round 2 observations. The commit table above identifies additional code changes and is not a complete list of the design revisions. Team diagnoses and revision claims are distinct from directly recorded participant answers; this unpaired study does not prove that a specific change caused an improvement.

Commit `5cc3b81`, which adds the total incident count to the trend, comes after the recorded R2 build. That change is not included as part of the R2 version in this analysis.

## Round 2

| Task | Independent success | Median duration (seconds) | Median SEQ | Mean score |
|---|---|---|---|---|
| A | 2/5 | 74 | 4 | 0.7 |
| B | 4/5 | 49 | 5 | 0.9 |
| C | 3/5 | 44 | 5 | 0.8 |

Overall, 9/15 trials meet the independent success criteria. The median duration per trial is 54 seconds and the median total time for three tasks per participant is 172 seconds. S08 received repeat_only on B and scored 1, so the trial still counts as independent under the rubric.

The following issues remain recorded.

- **Ranking within a region.** S07 selected Iraq from the global ranking. S08 and S10 could not find a ranking specific to Southeast Asia. All three scored 0.5 on A with the scope category.
- **Reading counts with the keyboard.** S08 could not read the exact annual value on C. The status of 1993 was still answered correctly, so the C score was 0.5.
- **Understanding missing data.** S09 still answered zero for 1993 on C.
- **Change between years.** S10 again reported a change of 27 incidents on B, with correct endpoints.

All R2 participants answered the highest-ranking region correctly, but only 2/5 answered the highest-ranking country within Southeast Asia correctly. All participants read the B endpoints correctly and 4/5 calculated the difference correctly. On C, the 2017 count was correct for 4/5 participants and the status of 1993 was correct for 4/5 participants.

## Comparison between rounds

| Measure | Round 1 | Round 2 |
|---|---|---|
| Independent success A | 1/5 | 2/5 |
| Independent success B | 2/5 | 4/5 |
| Independent success C | 2/5 | 3/5 |
| Independent success across all trials | 5/15 | 9/15 |
| Median duration A | 94 seconds | 74 seconds |
| Median duration B | 73 seconds | 49 seconds |
| Median duration C | 54 seconds | 44 seconds |
| Median SEQ A | 3 | 4 |
| Median SEQ B | 3 | 5 |
| Median SEQ C | 4 | 5 |
| Trials categorized as selector_discovery | 4 | 1 |
| Trials categorized as period_vs_year | 2 | 1 |
| Trials categorized as zero_vs_missing | 3 | 1 |
| Trials categorized as scope | 1 | 3 |

In the available records, task success and median SEQ are higher in R2, while median durations are lower. The A subanswers show an important limitation. Understanding of the highest-ranking region increased from 2/5 to 5/5, but correct answers for the highest-ranking country in Southeast Asia decreased from 4/5 to 2/5. The R1 figure of 4/5 includes one assisted answer. Improved region discovery was not accompanied by equivalent success in understanding the country ranking scope.

Each round has a small sample and uses different participant codes. The data do not show a paired comparison of the same people. Three trials from one participant are also not treated as three independent participants. This comparison is descriptive and does not establish a causal effect of the revisions.

## Duration by participant

| Stage | Code | Mode | A (seconds) | B (seconds) | C (seconds) | Total task time (seconds) |
|---|---|---|---|---|---|---|
| pilot | P01 | mouse | 91 | 63 | 58 | 212 |
| pilot | P02 | keyboard | 80 | 51 | 73 | 204 |
| R1 | S01 | mouse | 102 | 78 | 54 | 234 |
| R1 | S02 | mouse | 111 | 69 | 65 | 245 |
| R1 | S03 | keyboard | 94 | 73 | 49 | 216 |
| R1 | S04 | mouse | 88 | 83 | 60 | 231 |
| R1 | S05 | mouse | 66 | 67 | 46 | 179 |
| R2 | S06 | mouse | 54 | 44 | 43 | 141 |
| R2 | S07 | mouse | 74 | 46 | 40 | 160 |
| R2 | S08 | keyboard | 82 | 52 | 78 | 212 |
| R2 | S09 | mouse | 68 | 49 | 55 | 172 |
| R2 | S10 | mouse | 77 | 64 | 44 | 185 |
