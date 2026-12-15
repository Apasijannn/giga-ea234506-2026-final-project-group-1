## AI disclosure

### Fa’iz Akbar Hizbullah

- **What I used an AI assistant for:** I used Codex to help inspect and aggregate the Global Terrorism Database (GTD) data, implement and integrate the F1 time-coverage controls, and check the dashboard against the original local data. It also helped me refine the dashboard interface and interactions, including map zoom, country selection, hover details, the year-range slider, and incident totals. I used it to run relevant automated tests and inspect the interface in a browser.
- **One thing I disagreed with it about, and what I did instead:** The assistant added a coverage calendar alongside the year-selection controls. I thought the calendar made the interface unnecessarily busy because users could already choose a period with the existing controls. I asked the assistant to remove it and keep the simpler period-selection interface.

### Muhammad Dayyan Ghazanfar Latief

- **What I used an AI assistant for:** [Name the tool and describe the tasks it helped with.]
- **One thing I disagreed with it about, and what I did instead:** [Describe an actual suggestion you revised or rejected and explain your decision.]

### Sultan Hamdi Jailani Daulay

- **What I used an AI assistant for:** I used Claude Code (Claude Opus 5.5) to help with vibe coding F3, the shared design tokens, number formatting, layout and the explorer prototype, writing automated code tests (node:test unit tests and browser tests for F3, formatting and layout), and drafting the F3 and encoding documents.
- **One thing I disagreed with it about, and what I did instead:** The assistant advised keeping the yearly table under the trend chart in the explorer as a non-visual path to the numbers. I removed it because it repeated what the chart already showed; the yearly values remain in the point tooltips, and I noted the gap this leaves for screen reader users.

### Sitti Aminah

- **What I used an AI assistant for:** I used ChatGPT and Codex to help implement F4, write documentation, explore dashboard designs, and prepare the user evaluation protocol and recording forms.
- **One thing I disagreed with it about, and what I did instead:** The initial AI-assisted compatibility tests hard-coded region labels such as “Wilayah R” and “Wilayah S”. This made the tests fail when the shared fixture changed to English, even though the region IDs and analytical results remained correct. I revised the tests to identify regions by their stable IDs and check the labels supplied by the shared data. The revised tests passed against both my branch and the updated main snapshot.

### Muhammad Aditya Nugraha

- **What I used an AI assistant for:** [Name the tool and describe the tasks it helped with.]
- **One thing I disagreed with it about, and what I did instead:** [Describe an actual suggestion you revised or rejected and explain your decision.]
