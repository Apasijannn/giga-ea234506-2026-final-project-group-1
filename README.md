# Global Incident Explorer

Final Project EA234506 Visualisasi Informasi, Group 1 (BANGKUBEHIND), Track D (Dashboard).

Dashboard web 2D satu halaman untuk menjelajahi jumlah insiden tercatat menurut wilayah, negara, dan tahun.

> **Status:** tahap awal. Belum ada build yang bisa dijalankan.

## Fitur dan tim

| Fitur | PIC | Branch |
|---|---|---|
| F1: Periode dan cakupan data | Fa'iz ([@paibull](https://github.com/paibull)) | `fp/01-time-coverage` |
| F2: Peta dunia, hover, dan wilayah | Dayyan ([@Apasijannn](https://github.com/Apasijannn)) | `fp/02-regional-explorer` |
| F3: Dropdown, peringkat, dan tabel negara | Sultan ([@sultanhamdi](https://github.com/sultanhamdi)) | `fp/03-country-ranking` |
| F4: Ringkasan negara dan tabel tahunan | Sitti ([@Penelo-page](https://github.com/Penelo-page)) | `fp/04-data-inspector` |
| F5: Tren dan perubahan antartahun | Aditya ([@JustDitz](https://github.com/JustDitz)) | `fp/05-temporal-analysis` |

## Teknologi

HTML, CSS, SVG, dan JavaScript ES modules. Python dipakai untuk praproses data.

## Rencana struktur

```text
dashboard-2d/web/   aplikasi web
tools/              exporter data
data/               dokumentasi sumber data
tests/              tes dan data sintetis
docs/               catatan fitur dan keputusan desain
evaluation/         protokol dan hasil studi pengguna
```

## Data

Sumber: [Global Terrorism Database (GTD)](https://www.start.umd.edu/gtd), START, University of Maryland.

Dashboard hanya memakai data agregat. Jangan commit data mentah GTD atau identitas peserta studi. Data sintetis hanya untuk pengembangan dan pengujian.

## Menjalankan

Instruksi dan versi tool akan ditambahkan setelah build pertama tersedia.
