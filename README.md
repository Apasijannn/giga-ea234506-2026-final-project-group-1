# Global Incident Explorer

EA234506 Information Visualization Final Project, Group 1 (BANGKUBEHIND), Track D (Dashboard).

A single-page 2D web dashboard for exploring recorded incident counts by region, country, and year.

> **Status:** The Mode A scaffold runs locally. Interactive features and data are not yet available.

## Features and team

| Feature | Owner | Branch |
|---|---|---|
| F1: Year range and data coverage | Fa'iz ([@paibull](https://github.com/paibull)) | `fp/01-time-coverage` |
| F2: World map, hover previews, and region selection | Dayyan ([@Apasijannn](https://github.com/Apasijannn)) | `fp/02-regional-explorer` |
| F3: Country selector, rankings, and country table | Sultan ([@sultanhamdi](https://github.com/sultanhamdi)) | `fp/03-country-ranking` |
| F4: Country summary and annual data table | Sitti ([@Penelo-page](https://github.com/Penelo-page)) | `fp/04-data-inspector` |
| F5: Annual trends and change over time | Muhammad Aditya Nugraha ([@JustDitz](https://github.com/JustDitz)) | `Adit` |

## Technology

HTML, CSS, SVG, and JavaScript ES modules. Python is used for data preprocessing.

## Planned repository structure

```text
dashboard-2d/web/   web application
tools/              data export scripts
data/               data source documentation
tests/              tests and synthetic fixtures
docs/               feature notes and design decisions
evaluation/         user study protocol and results
```

## Data

Planned source: [Global Terrorism Database (GTD)](https://www.start.umd.edu/gtd), START, University of Maryland.

The dashboard uses only aggregate data. Do not commit raw GTD data or information that identifies study participants. Synthetic data is for development and testing only.

## Run locally

From the repository root, run this command with Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dashboard-2d/web
```

Open `http://127.0.0.1:8000/` in a browser. Press `Ctrl+C` to stop the server.
