## AI disclosure

### Fa’iz Akbar Hizbullah

- **What I used an AI assistant for:** I used Codex to help inspect and aggregate the Global Terrorism Database (GTD) data, implement and integrate the F1 time-coverage controls, and check the dashboard against the original local data. It also helped me refine the dashboard interface and interactions, including map zoom, country selection, hover details, the year-range slider, and incident totals. I used it to run relevant automated tests and inspect the interface in a browser.
- **One thing I disagreed with it about, and what I did instead:** The assistant added a coverage calendar alongside the year-selection controls. I thought the calendar made the interface unnecessarily busy because users could already choose a period with the existing controls. I asked the assistant to remove it and keep the simpler period-selection interface.

### Muhammad Dayyan Ghazanfar Latief

- **What I used an AI assistant for:** I used Claude Code (Claude Opus 5.5) to help implement the shared store and query (`core/store.mjs`, `core/query.mjs`, including the shared yearly totals), the F2 world map and region view, and their node:test tests; to check the integrated dashboard against tasks T1–T5 and keyboard, touch and accessibility-tree paths; and to add the year detail card to the trend chart.
- **One thing I disagreed with it about, and what I did instead:** When I added yearly totals to the shared query, the assistant first replaced the existing `activeRows` field in the snapshot with the new `annualTotals` series, because the yearly series seemed to make it redundant. This broke eight tests in another panel that still read `activeRows` to build its annual table. I kept `activeRows` unchanged and added `annualTotals` beside it, so existing panels kept working while new ones could use the shared yearly series. I also made missing years stay out of the series instead of becoming zero.

### Sultan Hamdi Jailani Daulay

- **What I used an AI assistant for:** I used Claude Code (Claude Opus 5.5) to help with vibe coding F3, the shared design tokens, number formatting, layout and the explorer prototype, writing automated code tests (node:test unit tests and browser tests for F3, formatting and layout), and drafting the F3 and encoding documents.
- **One thing I disagreed with it about, and what I did instead:** The assistant advised keeping the yearly table under the trend chart in the explorer as a non-visual path to the numbers. I removed it because it repeated what the chart already showed; the yearly values remain in the point tooltips, and I noted the gap this leaves for screen reader users.

### Sitti Aminah

- **What I used an AI assistant for:** I used ChatGPT and Codex to help implement F4, write documentation, explore dashboard designs, and prepare the user evaluation protocol and recording forms.
- **One thing I disagreed with it about, and what I did instead:** The initial AI-assisted compatibility tests hard-coded region labels such as “Wilayah R” and “Wilayah S”. This made the tests fail when the shared fixture changed to English, even though the region IDs and analytical results remained correct. I revised the tests to identify regions by their stable IDs and check the labels supplied by the shared data. The revised tests passed against both my branch and the updated main snapshot.

### Muhammad Aditya Nugraha

- **What I used an AI assistant for:** I used ChatGPT to draft and revise READMEs, especially the instructions for running and testing the project. I used it to review our existing work and break down what each team member needed to do. For the final project build, I used it to implement the annual trends feature, integrate the dashboard panels, troubleshoot Git issues, and check that the dashboard worked in the browser
- **One thing I disagreed with it about, and what I did instead:** I disagreed with the initial dashboard layout for the final project build because the main results were hard to find. I asked for a layout that made those results easier to find and compare.
