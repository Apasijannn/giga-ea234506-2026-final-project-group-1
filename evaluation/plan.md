# User evaluation plan

**Project:** Global Incident Explorer — BANGKUBEHIND  
**Coordinator:** Sitti Aminah  
**Original protocol version:** 0.2-draft
**Status:** updated to describe the recorded pilot, Round 1, and Round 2. This retrospective update does not establish which protocol version was delivered during sessions.

## Objectives

The evaluation measures users’ success in finding the region and country with the highest incident counts, comparing values between years, and reading counts and data availability status. Observations also cover discovery of country controls, attempts to select through the map, and potential confusion between period totals and single-year values.

The original plan called for five Round 1 participants and three Round 2 participants (24 official trials). The actual records contain five participants in each round (30 official trials), plus two pilot participants (6 pilot trials). The reason for expanding Round 2 is not recorded. Keep this deviation visible rather than treating the original target as the actual sample.

## Recorded builds and data

| Stage | Date | Participants | Trials | Build in sessions.csv |
|---|---|---|---|---|
| Pilot | 15 December 2026 | P01–P02, 2 | 6 | `b49088a` |
| Round 1 | 15 December 2026 | S01–S05, 5 | 15 | `b49088a` |
| Round 2 | 15 December 2026 | S06–S10, 5 | 15 | `38cd116` |

Round 1 and pilot build: `b49088a7d7eadc0f1360c798dbe0615da607b096`. Round 2 build: `38cd116283fce9ff455bace4f3481050e047a1c2`. The earlier candidate `2c04728` is retained in answer-key-source.md as the aggregate reconciliation reference; it is not the build recorded for the sessions. The actual session URL, browser, and device are not recorded in sessions.csv.

The repository's `dashboard-2d/web/data/dashboard.json` has the same SHA-256 at both recorded builds and at `2c04728`: `8737e56c41f48fee154a73e693a165b76f0101713732f5c7938238c8e2f3693c`. Its release is GTD START-UMD/gtd v3, July 2018 Release, covering 1970–2017 except 1993. This verifies repository asset identity, not which file a participant's browser actually loaded; session-level data checksums were not recorded. Synthetic fixtures belong to development and technical tests and are not the study answer source.

The asset has `classBreaks: [1]` at both recorded builds. All positive map values therefore share one color class. This is a limitation of those builds, not a pending pre-R1 decision.

The task document and answer key retain `tasks-0.2-review`. The latest change.md records that the tasks were unchanged between rounds, but sessions.csv has no task/protocol version fields. Do not assign an unrecorded final version retrospectively. Fa’iz supplied the independent answer key; its calculation timestamp remains unconfirmed.

The current consent script specifies about 10 minutes, access by the five team members and course lecturer, retention until final course grades, and withdrawal before report submission. Exact session lengths, task time limits, and the consent script version actually delivered are not recorded in the CSVs. Task completion times are reported separately in summary.md.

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

The following table preserves the original planned assignments. It is not evidence of who facilitated or took notes in each actual session; sessions.csv records team_present, not individual facilitator/note-taker roles.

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

The original plan included Aditya’s offer to help with R1-03 and R1-05. Actual records use different participant codes in the two official rounds; change.md describes Round 2 as five new participants. No paired comparison or returning-participant learning effect is established by these records.

## Planned procedure and recording limits

The steps below preserve the intended procedure. The CSVs do not establish that every step was followed; missing metadata must not be reconstructed by assumption.


1. Conduct an internal pilot to check instructions, recording, duration, and time limits. Separate its notes from Round 1.
2. Finalize the protocol, tasks, answer key, and build. Deliver [consent-script.md](consent-script.md) and record verbal consent before tasks begin.
3. Record the anonymous code, build commit, input mode, date, setting, consent, team present, and status in `sessions.csv`. Data/task/protocol versions, URL, browser, and device were intended metadata but are absent from the current schema; retain this limitation in reporting.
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
| 0.5 | Partially correct answer, or correct after additional assistance. |
| 0 | Incorrect answer or incomplete after attempting the task. |

Subanswers are scored separately so success on T1 does not conceal errors on T2. A task score of 1 requires all components to be correct; 0.5 is assigned when some elements are correct or completion requires assistance; 0 is assigned when no elements are correct. An “unavailable” answer can receive full marks when it matches the key.

Assistance categories: `none`, `repeat_only`, `clarification`, `hint`, `demonstration`. `repeat_only` means repeating instructions without additional information. Independent success is a task with `completed` status, a score of 1, and assistance of `none` or `repeat_only`. If multiple forms of assistance are provided, record the highest category and its details.

Consent withdrawal and technical interruptions are not automatically scored 0. Leave the score blank if the trial is not assessed. Unrecorded durations are also left blank. Tasks that have not started do not receive a trial row.

## Recording

CSV files use UTF-8 and comma separators. Text containing commas or newlines must be quoted. The current files contain 12 session rows, 36 trial rows, and 7 answer-key rows. Participant records are preserved as supplied.

| File | Actual contents |
|---|---|
| `sessions.csv` | `session_id`, `participant_code`, `round`, `date`, `setting`, `input_mode`, `build_commit`, `age_18_plus`, `consent_verbal`, `team_present`, `status` |
| `trials.csv` | `trial_id`, `session_id`, `participant_code`, `task_id`, `task_order`, `status`, `duration_seconds`, `assistance`, `subanswers`, `subanswer_scores`, `score`, `error_type`, `seq` |
| `answer-key.csv` | Internal answers per task component, scope/year, availability, scoring rule, independent method, evidence reference, verifier, and verification timestamp |
| `change.md` | Team-recorded findings, diagnoses, revisions, builds, and follow-up |

Field rules and observed conventions:

- `session_id` is a repeated stage identifier (`P`, `R1`, `R2`), not a unique session key. Join sessions and trials using **both `session_id` and `participant_code`**. This pair is unique in the current records.
- `participant_code` is anonymous. Do not replace codes or add names, student IDs, or contact details.
- `build_commit` records a short hash. Full hashes and repository asset checksums are documented above, without adding invented session-level metadata.
- `age_18_plus` and `consent_verbal` use yes/no. All current rows are yes for both. These fields do not identify the script version delivered.
- `date` uses DD/MM/YYYY; no exact start time or timezone offset is recorded. `setting` is in_person in all current rows.
- `team_present` lists the team members present, not facilitator/note-taker assignments.
- Session and trial `status` values are completed in all current records. No stopped, withdrawn, timeout, or technical-error trials are recorded.
- `trial_id` is unique. Every trial's session/participant pair must match a session row. Repeated attempts, if recorded later, need separate trial IDs and explicit explanation.
- `task_id` uses A/B/C. Recorded `task_order` is 1/2/3 respectively for every participant. Scores are 0, 0.5, or 1; durations are seconds.
- `subanswers` contains answers per component. `subanswer_scores` uses `T1=...; T2=...` for A, `awal=...; akhir=...; arah_selisih=...` for B, and `Y1=...; Y2=...` for C. These identifiers are retained for compatibility, even in English documentation.
- Current `error_type` values are period_vs_year, zero_vs_missing, selector_discovery, scope, or none. Keep recorded categories separate from interpretations in change.md.
- `seq` uses the 1–7 ease scale. No additional anonymous_notes column exists; answer text is stored in subanswers.

For future records, leave unmeasured values blank. Do not assign a score of zero solely because consent was withdrawn or a technical interruption occurred. Participant identities, contacts, audio/video recordings, and raw personal data do not belong in this repository. Access, retention, and withdrawal follow consent-script.md; the exact script delivered during the recorded sessions is not identifiable from the CSVs.

## Analysis and Round 2

Report independent success x/n by task and round, subanswer scores, assistance, error types, SEQ, medians, and each actual duration. State the number of sessions started, completed, stopped, or excluded due to technical issues. Separate pilots, modes, rounds, and different task/data versions.

Each PIC analyzes issues in their feature. Sitti combines evidence through the sequence task → evidence → diagnosis → change → build → retest. The team records revisions and a changed Round 2 build in change.md. Distinguish participant evidence, team diagnoses, verified code changes, and proposals that were not implemented. Round 2 used different participant codes; differences between samples and unrecorded session metadata limit comparison.

Report the actual 30 official trials separately from the 6 pilot trials. The original target of 24 trials is a planning reference only. The small, unpaired sample does not establish causal effects of the revisions.
