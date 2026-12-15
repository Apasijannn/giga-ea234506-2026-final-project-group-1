# Global Incident Explorer

EA234506 Information Visualization Final Project, Group 1 (BANGKUBEHIND), Track D (Dashboard).

A single-page 2D web dashboard for exploring recorded terrorist incident counts by region, country, and year.

> **Status:** All five features (F1–F5) are integrated in `dashboard-2d/web/` and load the GTD aggregates. User evaluation is in preparation (see [Evaluation](#evaluation)).
>
> **Public build (GitHub Pages):**
> - Dashboard: <https://apasijannn.github.io/giga-ea234506-2026-final-project-group-1/dashboard-2d/web/>
> - Design preview (`Index.html`): <https://apasijannn.github.io/giga-ea234506-2026-final-project-group-1/>

## What the dashboard answers

| Task | Question | Main panels |
|---|---|---|
| T1 | Which region recorded the most incidents during a period? | F1, F2 |
| T2 | Which country recorded the most incidents in a region? | F2, F3 |
| T3 | How did a country's count change between two years? | F3, F5, F4 |
| T4 | What is a country's count in a given year? | F4, F5 |
| T5 | Is data for a country available in a given year? | F1, F4, F5 |

The dashboard uses three interaction techniques: filtering by period and region, selecting a country that is highlighted in every panel, and choosing a detail year. Every panel reads one shared state, so totals and ranks always agree. See the [task and interaction map](docs/task-interaction-map.md).

## Features and team

| Feature | Owner | Branch | Notes |
|---|---|---|---|
| F1: Year range and data coverage | Fa'iz ([@paibull](https://github.com/paibull)) | `fp/01-time-coverage` | [F1](docs/features/F1-time-coverage.md) |
| F2: World map, hover previews, and region selection | Dayyan ([@Apasijannn](https://github.com/Apasijannn)) | `fp/02-regional-explorer` | [F2](docs/features/F2-regional-explorer.md) |
| F3: Country selector, rankings, and country table | Sultan ([@sultanhamdi](https://github.com/sultanhamdi)) | `fp/03-country-ranking` | [F3](docs/features/F3-country-ranking.md) |
| F4: Country summary and annual data table | Sitti ([@Penelo-page](https://github.com/Penelo-page)) | `fp/04-data-inspector` | [F4](docs/features/F4-data-inspector.md) |
| F5: Annual trends and change over time | Muhammad Aditya Nugraha ([@JustDitz](https://github.com/JustDitz)) | `Adit` | [F5](docs/features/F5.md) |

Shared parts: `core/store.mjs` and `core/query.mjs` (Dayyan), `core/loader.mjs` and `app.mjs` (Aditya), `styles/tokens.css` and `styles/layout.css` (Sultan). Encoding choices and their lecture references are in [docs/encoding-decisions.md](docs/encoding-decisions.md).

Individual contributions are listed in [CONTRIBUTIONS.md](CONTRIBUTIONS.md), and the use of AI tools in [AI_USE.md](AI_USE.md).

## Data

| Asset | Source | Notes |
|---|---|---|
| `dashboard-2d/web/data/dashboard.json` | [Global Terrorism Database (GTD)](https://www.start.umd.edu/data-tools/GTD), START, University of Maryland. July 2018 release (Kaggle `START-UMD/gtd` v3). | Incident counts per country and year only. 1970–2017, 181,691 incidents, 12 regions, 205 countries. |
| `dashboard-2d/web/data/countries.geo.json` | [Natural Earth](https://www.naturalearthdata.com/) v5.1.2, 1:50m. Public domain. | 191 of 205 countries have a boundary on the map. |

How the aggregates are produced and checked is described in [data/README.md](data/README.md). The export script is `tools/export_dashboard_data.py`.

The repository stores aggregates only. Do not commit raw GTD files or information that identifies study participants. Synthetic data in `tests/` is for development and testing only.

### Limitations

- Values are counts of **recorded** incidents. They are not risk, and they are not rates per person.
- **1993 is missing** from the source and is shown as unavailable, not as zero.
- A country with no row in a year is shown as unavailable, not as zero.
- Some historical countries (for example the Soviet Union and Yugoslavia) have no boundary on the modern map. They still appear in the rankings, trend and tables.

## Run locally

Requirements: Python 3.10 or newer, and a current browser.

From the repository root:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dashboard-2d/web
```

Open `http://127.0.0.1:8000/` in a browser. Press `Ctrl+C` to stop the server. Opening `index.html` directly from the file system does not work, because the browser blocks the data request.

## Tests

Requirements: Node.js 22 or newer. No packages need to be installed.

```sh
node --test "tests/**/*.test.mjs"
```

The Python exporter has its own tests in `tests/data/`.

## Repository structure

```text
dashboard-2d/web/   web application: app.mjs, core/, features/, styles/, data/
tools/              data export script
data/               data source and coverage notes
tests/              automated tests, fixtures and feature previews
docs/               feature notes, encoding decisions, task and interaction map
evaluation/         user study plan, tasks, answer key and results
Index.html          design preview served at the site root (standalone page, not the dashboard)
```

## Evaluation

The user study plan, tasks and answer key are in [evaluation/](evaluation/plan.md). The planned rounds are Round 1 with five participants, revisions, then Round 2 with three participants.

_TODO (Sitti): add a short summary of each round and the changes made after Round 1._

## Sign-off

> Each member adds one line in their own commit, so the history shows who agreed.

- [ ] Fa'iz Akbar Hizbullah · I have read this contract and agree to it · date 15 Dec 2026
- [ ] Muhammad Aditya Nugraha · I have read this contract and agree to it · date 15 Dec 2026
- [ ] Muhammad Dayyan Ghazanfar Latief · I have read this contract and agree to it · date 15 Dec 2026
- [ ] Sitti Aminah · I have read this contract and agree to it · date 15 Dec 2026
- [x] Sultan Hamdi Jailani Daulay · I have read this contract and agree to it · date 15 Dec 2026
