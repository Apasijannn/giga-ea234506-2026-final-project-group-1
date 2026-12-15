# Answer key source

Fa’iz supplied the key for `tasks-0.2-review` through the team group, and Sitti forwarded it on 15 December 2026. The date/time of the independent calculation has not been provided; `verified_at_wib` remains blank pending confirmation.

## Answers from the Data PIC

| Component | Answer |
|---|---|
| A/T1, global 2010–2017 | Middle East & North Africa, 32,965 incidents; no tie for highest |
| A/T2, Southeast Asia 2010–2017 | Philippines, 3,898 incidents; no tie for highest |
| B/awal, Indonesia 2010 | 4 incidents |
| B/akhir, Indonesia 2017 | 27 incidents |
| B/arah_selisih | Increase of 23 incidents, calculated as 27 minus 4 |
| C/Y1, Indonesia 2017 | 27 incidents, available |
| C/Y2, Indonesia 1993 | Unavailable in the main event table; must not be treated as zero |

## Reported method

Fa’iz calculated directly from the GTD v3 July 2018 CSV using SQLite, without using dashboard.json, fixtures, or displayed values. One incident was counted per unique eventid; 181,691 rows and 181,691 unique IDs were reported. Task A uses iyear 2010–2017 inclusive, aggregating regions globally and countries within region = 5. All groups with the maximum value were checked to avoid missing ties. B/C use country = 93 and yearly counts; the list of unique years was checked for the status of 1993.

The stated source is `globalterrorismdb_0718dist.csv`, GTD v3 July 2018, START, University of Maryland. [Team CSV asset](https://github.com/Apasijannn/giga-ea234506-2026-final-project-group-1/releases/download/gtd-2018-v3/globalterrorismdb_0718dist.csv).

This key is recorded from the Data PIC’s report. The SQLite calculation has not been repeated as part of this documentation work. The Data PIC may attach queries or calculation outputs as reproducible evidence.

## Reconciliation with the pilot candidate aggregate

The counts and tie results in the table above were checked by directly reading the aggregate `dashboard-2d/web/data/dashboard.json` at commit `2c047285a9303ce321fb47c6acb94c4e9c58194b`. All components match; 1993 is absent from coveredYears. This check reconciles the aggregate and does not replace independent CSV calculations or pilot UI testing.

## Source checksum mapping

Fa’iz confirmed that all three checksums come from the same GTD START-UMD/gtd v3 — July 2018 Release, but refer to different files. He reported recalculating all three and matching two metadata fields against dashboard.json on main.

| Field/identifier | File | SHA-256 |
|---|---|---|
| `sourceSha256` | `gtd-kaggle-v3.zip`, the Kaggle download archive | `a6f457234b7cdc29fe2cfd5715a53d3f20ed7b1c2d8b84102bebd158f6dae918` |
| Original CSV SHA | `globalterrorismdb_0718dist.csv`, the complete CSV extracted from the ZIP and used for answer key calculations | `a60070ab13f72f87d0c4e96f45752fa7ed8a13f5449a01f8b2933cd335fa5a27` |
| `inputSha256` | `events.csv`, the UTF-8 CSV containing six analytical columns used as exporter input | `e58f451f44fe470e66690bc102b8ffb2b133461e5e670242437a916841dbbf2f` |

Reproducing the key uses the original CSV and its CSV checksum. sourceSha256 and inputSha256 record the aggregate generation trail. None of the three values above is the checksum of dashboard.json. This mapping explanation comes from the Data PIC’s confirmation; the ZIP and both CSV files were not downloaded or recalculated as part of this documentation work.

The checksum of the pilot candidate dashboard.json asset was calculated separately: `8737e56c41f48fee154a73e693a165b76f0101713732f5c7938238c8e2f3693c`, for the file at commit `2c047285a9303ce321fb47c6acb94c4e9c58194b`. The same repository asset checksum was verified at the recorded pilot/R1 build `b49088a` and R2 build `38cd116`. sessions.csv records build_commit but no data_version or data_sha256 fields. Repository file identity does not prove which asset a session browser loaded; the key remains traceable to the original CSV.

The Data PIC has clarified the checksum mapping. The calculation date/time remains unspecified and is not filled in by estimation.

## Study status

The key is the reference for the recorded task components. The pilot and both rounds have records in sessions.csv and trials.csv; their results are summarized in summary.md. The task-version identifier remains tasks-0.2-review, without session-level version confirmation. No participant answers, scores, session durations, or Round 1/2 results are recorded in this file. This file is facilitator/reference material and should not be shown to participants during tasks; the repository contains it for reporting.
