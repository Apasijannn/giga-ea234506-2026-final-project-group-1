# Sumber dan cakupan data

Agregat dashboard bersumber dari [Global Terrorism Database (GTD)](https://www.start.umd.edu/data-tools/GTD), START, University of Maryland. Hanya agregat yang masuk `dashboard-2d/web/data/`.

Untuk rekonsiliasi atau kunci jawaban studi, [unduh CSV asli GTD v3](https://github.com/Apasijannn/giga-ea234506-2026-final-project-group-1/releases/download/gtd-2018-v3/globalterrorismdb_0718dist.csv) (rilis Juli 2018, 1970–2017, tidak mencakup 1993). CSV disimpan sebagai aset GitHub Release, bukan di riwayat Git atau folder web. Lihat [catatan rilis](https://github.com/Apasijannn/giga-ea234506-2026-final-project-group-1/releases/tag/gtd-2018-v3) untuk atribusi dan SHA-256, serta [ketentuan penggunaan START](https://www.start.umd.edu/gtd-terms) sebelum mendistribusikan ulang.

[FAQ START](https://www.start.umd.edu/gtd-faqs#q9) menjelaskan bahwa kartu sumber 1993 hilang. Statistik 1993 yang dipulihkan ada di lampiran terpisah; jangan gabungkan statistik itu dengan tabel kejadian. Jika manifest rilis meliputi 1993 tetapi tabel utama tidak mencakupnya, jangan masukkan 1993 ke `coveredYears`. Total dari dashboard dan scene tugas lama bukan pengganti data country × region × year.

## Ekspor lokal

Gunakan Python 3.10+. Simpan unduhan, data kerja, manifest, dan hasil yang belum mendapat persetujuan publikasi di `data/private/` (diabaikan Git). Dari lembar kejadian rilis, simpan tabel utama sebagai CSV berheader dengan encoding UTF-8; pertahankan `eventid` sebagai teks 12 digit (hindari pembulatan atau notasi ilmiah). Kolom yang dibutuhkan: `eventid`, `iyear`, `region`, `region_txt`, `country`, `country_txt`. Simpan hash rilis asli di `sourceSha256`; exporter mencatat hash CSV input terpisah di `inputSha256`.

```sh
python tools/export_dashboard_data.py --events data/private/events.csv --manifest data/private/release.json --output data/private/dashboard.json
```

Manifest JSON:

| Field | Isi |
|---|---|
| `source`, `sourceUrl`, `release`, `sourceSha256` | Atribusi sumber, URL rilis, versi, dan SHA-256 berkas asli. |
| `yearMin`, `yearMax`, `coveredYears`, `coverageEvidence` | Batas tahun inklusif, daftar tahun tercakup yang urut dan unik, serta rujukan yang membuktikan cakupan rilis. Cakupan global tidak membuktikan cakupan setiap negara. |
| `positiveClassThresholds` | Batas bawah kelas positif, urut dan unik, dimulai dari 1. Tetapkan dari rilis terverifikasi sebelum integrasi F2, tidak dihitung ulang saat filter berubah. |
| `checks` | Hitungan independen dari tabel sumber (mis. pivot dengan distinct count `eventid`): `totalIncidents`, `regionPeriod` (`regionId`, `startYear`, `endYear`, `incidents`), `countryYear` (`countryId`, `year`, `incidents`). Pilih grup yang punya observasi. Ekspor menolak hasil yang tidak cocok. |
| `geometry` (opsional) | `source`, `release`, `license`, `attribution`, dan `countryToGeometry` (pemetaan ID negara → `Feature.id`). Jika menggunakan ini, tambahkan `--geometry <file.geo.json>`. Kosongkan entri yang tidak punya kecocokan geografis yang dapat dipertanggungjawabkan. |

Satu `eventid` dihitung sekali. Duplikat yang identik pada enam kolom analitis dihitung sekali; konflik pada kolom itu membatalkan ekspor. ID negara dan wilayah adalah kode sumber yang disimpan sebagai string. Pertahankan kategori bernama seperti `Unknown` dengan kode sumbernya; kolom kosong atau kode rusak bukan kategori yang boleh ditebak. Jika kode negara memiliki label atau wilayah berbeda, audit sumbernya sebelum ekspor; jangan paksa negara historis menjadi negara modern. Aset batas negara terpisah: periksa lisensi, atribusi, versi, ID poligon dan padanan historis sebelum publikasi. Negara tanpa geometri tetap ada di agregat, dropdown, ranking, tren, dan tabel.

## Kontrak `dashboard.json` v1

- `meta`: versi skema, atribusi/versi sumber, batas tahun, cakupan, ambang kelas dan total insiden.
- `regions`: `regionId`, `label`. `countries`: `countryId`, `label`, `regionId`, `geometryId` (boleh `null`). Untuk aset peta, padankan `geometryId` dengan `Feature.id` sebagai string.
- `rows`: `year`, `regionId`, `countryId`, `incidents`. Kombinasi tiga kunci unik. Tidak ada baris berarti tidak tersedia untuk kombinasi itu, bukan nol. `0` sah hanya jika terverifikasi; exporter berbasis kejadian tidak menebak nol dari absennya baris.
- [Fixture agregat](../tests/fixtures/dashboard.json) dan [geometri fiktif](../tests/fixtures/countries.geo.json) hanya untuk pengembangan. Global 74, R 64, S 10; B/1995 eksplisit 0, C/1992 dan semua seri 1993 tidak tersedia. Fitur produksi tidak memakai fixture sebagai fallback ketika fetch gagal.
