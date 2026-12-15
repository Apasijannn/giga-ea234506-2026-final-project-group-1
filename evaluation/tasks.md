# Evaluation tasks

**Version:** tasks-0.2-review
**Status:** task and answer-key reference for the recorded pilot and two evaluation rounds. The version identifier is retained; sessions.csv does not record a task version.

Tasks use the GTD START-UMD/gtd v3 aggregate, July 2018 Release. The earlier candidate was `2c04728`. sessions.csv records `b49088a` for the pilot and Round 1, and `38cd116` for Round 2. change.md reports that the task wording and scoring were unchanged. No unrecorded final version is assigned retrospectively. The instructions below do not name controls or reveal answers.

## A. Highest-ranking region and country

> From 2010 through 2017, which region had the highest number of recorded incidents worldwide, and how many? Within Southeast Asia, which country had the highest number, and how many? If there are ties for the highest value, name all of them.

T1 assesses the name and total of the highest-ranking region globally. T2 assesses the name and total of the highest-ranking country within Southeast Asia, including all ties. The target region for T2 is stated explicitly so its answer does not depend on success in T1. The dashboard label for this region is **Southeast Asia**.

## B. Change between years

> For Indonesia, how many incidents were recorded in 2010 and 2017? Is the final value higher, lower, or the same, and what is the difference?

The assessment components are the 2010 value, the 2017 value, and the direction/difference. The difference is calculated as the 2017 value minus the 2010 value. The conclusion concerns these two endpoints, rather than continuous change throughout the period.

## C. Counts and data availability

> For Indonesia during the period from 1993 through 2017, how many incidents were recorded in 2017? Then check 1993: are the data available, and can the incident count be stated as zero? Explain why.

Y1 assesses the 2017 count and status. Y2 assesses the 1993 status and the distinction between unavailable data and zero. The period for C differs from A/B so both years can be accessed. Assessment follows the independent answer key, rather than dashboard readings alone.

The inspected aggregate has no explicit zero rows. Actual zero values are not tested as a participant case in this design; this coverage remains documented through synthetic technical tests. An absent row is not treated as zero.

## Question after each task

> How easy or difficult was this task? Choose a number from 1 to 7: 1 is very difficult and 7 is very easy.

## Facilitator notes

Start each task from the same default state as specified in plan.md. Read the instructions verbatim without pointing to dropdowns, tables, chart points, or tooltips. Record subanswers separately: A/T1, A/T2, B/awal, B/akhir, B/arah_selisih, C/Y1, C/Y2.

The internal answer key is in answer-key.csv and is not provided to participants. Fa’iz has supplied the key for each component based on SQLite calculations directly from the source CSV. Methods and source notes are in answer-key-source.md; the key is not shown to participants. The current English wording is documentation; the language and exact wording delivered in each session are not recorded in the CSVs. Any future instruction or rubric changes must receive a new version.
