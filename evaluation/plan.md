# User evaluation plan

**Project:** Global Incident Explorer — BANGKUBEHIND  
**Coordinator:** Sitti Aminah  
**Protocol version:** 0.2-draft
**Status:** Round 1 preparation

## Objectives

The evaluation measures users’ success in finding the region and country with the highest incident counts, comparing values between years, and reading counts and data availability status. Observations also cover discovery of country controls, attempts to select through the map, and potential confusion between period totals and single-year values.

The design follows the evaluation responsibilities in the team wireframe document: Round 1 with five adult participants, revisions based on findings, then Round 2 with three participants. The internal pilot is recorded separately.

## Study build and data

| Component | Status |
|---|---|
| Round 1 build | Not yet locked for R1. The Build Lead directed the pilot to `2c047285a9303ce321fb47c6acb94c4e9c58194b`; pilot results and final confirmation are still required. |
| Build URL or location | Pilot: local server from a checkout of commit `2c04728`. Record the actual port/address during the session; the official R1 URL has not been confirmed. |
| Actual data version and checksum | The Data PIC specified GTD START-UMD/gtd v3, July 2018 Release. The aggregate is available at the pilot commit. SHA-256 of the dashboard.json asset at that commit: `8737e56c41f48fee154a73e693a165b76f0101713732f5c7938238c8e2f3693c`. Confirm that the same asset is used in the R1 build. |
| Countries, regions, and years in the tasks | Concrete questions are available in tasks.md: 2010–2017, Southeast Asia, Indonesia, and a check of 1993. The Data PIC’s key has been received; pilot results and final version confirmation are still required. |
| Answer key | Received from Fa’iz; recorded in answer-key.csv and answer-key-source.md. All components match the pilot aggregate. The Data PIC has confirmed the mapping of ZIP, original CSV, and exporter input checksums in answer-key-source.md; the calculation date/time has not been provided. |
| Task version | `tasks-0.2-review` for verification/pilot; the final version will be established after the pilot. |
| Session duration and task time limits | To be established after the pilot. |
| Access, retention, and withdrawal of notes | To be agreed before requesting participant consent. |

Round 1 begins after the build, data, tasks, answer key, and procedures have been agreed. Synthetic data are used for development and the internal pilot, rather than the official study. Automated test results are recorded as technical validation, separately from participant evaluation. Previous study records, if any, are checked without changing their IDs or results.

## Pilot build notes

The inspected data come from the aggregate file at commit `2c04728`, rather than the raw CSV. Metadata specifies coverage of 1970–2017 excluding 1993. Validation values supplied by the Data PIC do not replace the key for all study tasks.

`classBreaks` in the pilot asset is still `[1]`, so all positive values fall into one color class. Sultan/the Build Lead need to review this before the R1 build is locked. Encoding changes after the pilot are recorded as build changes; colors are not changed during a round.

The pilot build does not automatically become the R1 build. If the build changes after the pilot, retain the commit, data version, and task version actually used. Internal pilot results are separated from participant sessions.

## Tasks

| Task | Question assessed | Answer components |
|---|---|---|
| A — T1 and T2 | Highest-ranking region in a period and highest-ranking country within the target region | Names, counts, and all tied ranks |
| B — T3 | Change in a country’s value between two years | Initial value, final value, direction and difference or calculation limits |
| C — T4 and T5 | Counts and observation availability in particular years | Value and status of each year inspected |

Participant instructions are available in [tasks.md](tasks.md). Tasks cover period/region filtering (I1), country selection (I2), and year inspection (I3). Hover and reset are not counted as additional techniques.

Tasks use the period 2010–2017, Southeast Asia, and Indonesia; C checks 2017 and 1993 within the period 1993–2017. Countries/years have been reconciled against the pilot candidate aggregate, and the Data PIC’s independently calculated key has been received. Methods, aggregate reconciliation, and checksum notes are in answer-key-source.md. There are no explicit zero rows in this aggregate. The participant case tests that unavailable data for 1993 cannot be stated as zero; reading explicit zeros is covered only by synthetic technical tests. Instructions and rubrics are retained across both rounds; changes are versioned and explained in the analysis.

## Participants and session assignments

Participants are at least 18 years old, participate voluntarily, and may stop at any time. Recruitment is shared across the team. Participant identities and contact details are not recorded in the repository.

The following assignments are planned slots, rather than a list of completed sessions.

| Slot | Facilitator | Note-taker |
|---|---|---|
| R1-01 | Sitti | Fa’iz |
| R1-02 | Dayyan | Sultan |
| R1-03 | Aditya | Sitti |
| R1-04 | Fa’iz | Dayyan |
| R1-05 | Sultan | Aditya |
| R2-01 | Sitti | Dayyan |
| R2-02 | Fa’iz | Sultan |
| R2-03 | Aditya | Sitti |

Aditya has offered to help with R1-03 and R1-05; participant schedules have not been established. Parallel sessions are conducted only when the pairs do not share a member. Participants returning for Round 2 use the same code so learning effects can be reported.

## Procedure

1. Conduct an internal pilot to check instructions, recording, duration, and time limits. Separate its notes from Round 1.
2. Finalize the protocol, tasks, answer key, and build. Deliver [consent-script.md](consent-script.md) and record verbal consent before tasks begin.
3. Record the anonymous code, build commit, data version/checksum, task version, input mode, device, and browser in `sessions.csv`.
4. Run tasks A, B, C. Before each task, the facilitator resets the dashboard to the full period, all regions and countries, with no detail year. Record the actual order.
5. Start the timer after reading the instructions. Stop when the participant completes the answer, stops, or reaches the established time limit.
6. Record subanswers, actions, errors, and assistance. Verbatim repetition of instructions is allowed; additional explanation, hints, or demonstrations are recorded as assistance. The facilitator does not reveal answers.
7. After each task, request SEQ 1–7: 1 very difficult, 7 very easy. Ask follow-up questions after the timer stops; think-aloud is not required during measurement.
8. Stop the session if the participant requests it. Record technical interruptions and task repetitions separately so they are not treated as participant errors.

Testing modes are recorded according to actual use: mouse, keyboard, screen reader, touch, or mixed. Touch simulation or DOM structure does not count as actual device or screen reader testing.

## Scoring

| Score | Criteria |
|---|---|
| 1 | All answer elements are correct and complete without directional assistance. |
| 0,5 | Partially correct answer, or correct after additional assistance. |
| 0 | Incorrect answer or incomplete after attempting the task. |

Subanswers are scored separately so success on T1 does not conceal errors on T2. A task score of 1 requires all components to be correct; 0,5 is assigned when some elements are correct or completion requires assistance; 0 is assigned when no elements are correct. An “unavailable” answer can receive full marks when it matches the key.

Assistance categories: `none`, `repeat_only`, `clarification`, `hint`, `demonstration`. `repeat_only` means repeating instructions without additional information. Independent success is a task with `completed` status, a score of 1, and assistance of `none` or `repeat_only`. If multiple forms of assistance are provided, record the highest category and its details.

Consent withdrawal and technical interruptions are not automatically scored 0. Leave the score blank if the trial is not assessed. Unrecorded durations are also left blank. Tasks that have not started do not receive a trial row.

## Recording

CSV files use UTF-8 and comma separators. Text containing commas or newlines is enclosed in quotation marks according to CSV format. All three CSV files currently contain headers only.

| File | Contents |
|---|---|
| `sessions.csv` | One row per actual session: anonymous code, round, build, data, protocol/task version, mode, consent, facilitator/note-taker pair, WIB time, and status. |
| `trials.csv` | One row per attempted task: score, assistance, duration in seconds, errors, SEQ, subanswers, and anonymous observations. |
| `answer-key.csv` | Internal key per task component, scope/year, answer/status, rubric, independent validation method, and verification owner. |
| `change.md` | Findings, diagnosis, changes, revised build, and retest results. |

Field rules:

- `session_id` is unique, for example R1-01 or R2-01. Pilots use the PILOT prefix and `round=pilot`; official rounds use R1/R2.
- `participant_code` is an anonymous code, rather than a name, initials, student ID, or contact detail.
- `build_id` uses the full commit hash; `data_version` and `data_sha256` follow the analytical asset actually tested.
- `protocol_version` and `task_version` refer to versions established before the session.
- `adult_confirmed` and `consent` use yes/no. Participants do not start tasks if either is no.
- `started_at_wib` uses ISO 8601 with the `+07:00` offset.
- Session status: completed, stopped, declined, technical_error. Trial status: completed, stopped, timeout, technical_error, withdrawn.
- `trial_id` is unique and `session_id` must refer to an existing session. Repetitions use a new trial_id and are annotated.
- `task_id` uses A/B/C; `task_order` records the actual order. CSV scores are written as 0, 0.5, or 1.
- `subanswers` records answers per component. `subanswer_scores` uses `T1=...; T2=...` for A, `awal=...; akhir=...; arah_selisih=...` for B, and `Y1=...; Y2=...` for C.
- `error_type` may use period_vs_year, zero_vs_missing, selector_discovery, scope, attempted_map_selection, technical, or none. Multiple categories are separated by semicolons.
- `seq` is an integer from 1–7 or blank if the participant does not answer. `anonymous_notes` contains no identifying information.

Notes are used only for course evaluation and dashboard improvement. Access, retention, and withdrawal rules are agreed before the study and explained during consent. This protocol does not use audio/video recording. Raw data, participant identities, contact details, and recordings are not included in the repository or hosting.

## Analysis and Round 2

Report independent success x/n by task and round, subanswer scores, assistance, error types, SEQ, medians, and each actual duration. State the number of sessions started, completed, stopped, or excluded due to technical issues. Separate pilots, modes, rounds, and different task/data versions.

Each PIC analyzes issues in their feature. Sitti combines evidence through the sequence task → evidence → diagnosis → change → build → retest. Round 2 takes place after Round 1 findings produce at least one specific revision and a new build. Data and tasks are retained where possible; changes and learning effects are reported as comparison limitations.

The target of 24 trials applies if five R1 sessions and three R2 sessions complete three tasks. Report actual counts according to what takes place. The small sample is not used to infer causal relationships.
