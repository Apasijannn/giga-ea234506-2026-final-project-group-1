# Global Incident Explorer

Final Project for EA234506 Information Visualization, Group 1 (BANGKUBEHIND), Track D (Dashboard).

A single-page 2D web dashboard for exploring the number of recorded incidents by region, country and year.

> **Status:** early development. There is no runnable build yet.

## Features and team

| Feature | Owner | Branch |
|---|---|---|
| F1: Period and data coverage | Fa'iz ([@paibull](https://github.com/paibull)) | `fp/01-time-coverage` |
| F2: World map, hover and regions | Dayyan ([@Apasijannn](https://github.com/Apasijannn)) | `fp/02-regional-explorer` |
| F3: Country dropdown, ranking and table | Sultan ([@sultanhamdi](https://github.com/sultanhamdi)) | `fp/03-country-ranking` |
| F4: Country summary and annual table | Sitti ([@Penelo-page](https://github.com/Penelo-page)) | `fp/04-data-inspector` |
| F5: Trend and change between years | Aditya ([@JustDitz](https://github.com/JustDitz)) | `fp/05-temporal-analysis` |

## Technology

HTML, CSS, SVG and JavaScript ES modules. Python is used for data preprocessing.

## Planned structure

```text
dashboard-2d/web/   web application
tools/              data exporter
data/               data source documentation
tests/              tests and synthetic data
docs/               feature notes and design decisions
evaluation/         user study protocol and results
```

## Data

Source: [Global Terrorism Database (GTD)](https://www.start.umd.edu/gtd), START, University of Maryland.

The dashboard uses aggregated data only. Do not commit raw GTD data or the identities of study participants. Synthetic data is for development and testing only.

## Running

Instructions and tool versions will be added once the first build is available.
