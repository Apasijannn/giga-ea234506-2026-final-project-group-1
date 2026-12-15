# Sumber kunci jawaban

Kunci untuk `tasks-0.2-review` disampaikan Fa’iz melalui grup tim dan diteruskan Sitti pada 15 Desember 2026. Tanggal/jam perhitungan independen belum dicantumkan; `verified_at_wib` dibiarkan kosong sampai dikonfirmasi.

## Jawaban dari Data PIC

| Komponen | Jawaban |
|---|---|
| A/T1, global 2010–2017 | Middle East & North Africa, 32.965 insiden; tidak ada seri tertinggi |
| A/T2, Asia Tenggara 2010–2017 | Philippines, 3.898 insiden; tidak ada seri tertinggi |
| B/awal, Indonesia 2010 | 4 insiden |
| B/akhir, Indonesia 2017 | 27 insiden |
| B/arah_selisih | Naik 23 insiden, yaitu 27 dikurangi 4 |
| C/Y1, Indonesia 2017 | 27 insiden, tersedia |
| C/Y2, Indonesia 1993 | Tidak tersedia pada tabel kejadian utama; tidak boleh dianggap nol |

## Metode yang dilaporkan

Fa’iz menghitung langsung dari CSV GTD v3 July 2018 menggunakan SQLite, tanpa memakai dashboard.json, fixture, atau angka tampilan. Satu insiden dihitung per eventid unik; dilaporkan 181.691 baris dan 181.691 ID unik. Tugas A memakai iyear 2010–2017 inklusif, agregasi wilayah global dan negara pada region = 5. Semua kelompok dengan nilai maksimum diperiksa agar seri tidak terlewat. B/C memakai country = 93 dan hitungan per tahun; daftar tahun unik diperiksa untuk status 1993.

Sumber yang disebut: `globalterrorismdb_0718dist.csv`, GTD v3 July 2018, START, University of Maryland. [Aset CSV tim](https://github.com/Apasijannn/giga-ea234506-2026-final-project-group-1/releases/download/gtd-2018-v3/globalterrorismdb_0718dist.csv).

Kunci ini dicatat dari laporan Data PIC. Perhitungan SQLite tersebut belum diulang dalam pekerjaan pencatatan ini. Bukti query atau keluaran perhitungan dapat dilampirkan Data PIC sebagai rujukan yang dapat direproduksi.

## Pencocokan dengan agregat kandidat pilot

Angka dan hasil seri pada tabel di atas telah dicocokkan melalui pembacaan langsung agregat `dashboard-2d/web/data/dashboard.json` pada commit `2c047285a9303ce321fb47c6acb94c4e9c58194b`. Semua komponen cocok; 1993 tidak ada pada coveredYears. Pemeriksaan ini adalah rekonsiliasi terhadap agregat, bukan pengganti hitungan independen dari CSV atau uji UI pilot.

## Pemetaan checksum sumber

Fa’iz mengonfirmasi bahwa ketiga checksum berasal dari rilis GTD START-UMD/gtd v3 — July 2018 Release yang sama, tetapi mengacu pada berkas berbeda. Ia melaporkan telah menghitung ulang ketiganya dan mencocokkan dua field metadata dengan dashboard.json di main.

| Field/identitas | Berkas | SHA-256 |
|---|---|---|
| `sourceSha256` | `gtd-kaggle-v3.zip`, arsip unduhan Kaggle | `a6f457234b7cdc29fe2cfd5715a53d3f20ed7b1c2d8b84102bebd158f6dae918` |
| SHA CSV asli | `globalterrorismdb_0718dist.csv`, CSV utuh hasil ekstraksi ZIP dan sumber hitungan kunci | `a60070ab13f72f87d0c4e96f45752fa7ed8a13f5449a01f8b2933cd335fa5a27` |
| `inputSha256` | `events.csv`, CSV UTF-8 enam kolom analitis yang menjadi input exporter | `e58f451f44fe470e66690bc102b8ffb2b133461e5e670242437a916841dbbf2f` |

Reproduksi kunci memakai CSV asli beserta checksum CSV tersebut. sourceSha256 dan inputSha256 menyimpan jejak pembuatan agregat. Ketiga nilai di atas bukan checksum dashboard.json. Penjelasan pemetaan berasal dari konfirmasi Data PIC; berkas ZIP dan kedua CSV tidak diunduh atau dihitung ulang dalam pekerjaan pencatatan ini.

Checksum aset dashboard.json kandidat pilot dihitung terpisah: `8737e56c41f48fee154a73e693a165b76f0101713732f5c7938238c8e2f3693c`, untuk berkas pada commit `2c047285a9303ce321fb47c6acb94c4e9c58194b`. Saat build R1 ditetapkan, data_version dan data_sha256 pada sessions.csv merujuk aset analitis yang benar-benar dimuat pada sesi, sementara sumber kunci tetap ditelusuri ke CSV asli.

Pemetaan checksum sudah dijelaskan oleh Data PIC. Tanggal/jam perhitungan tetap belum dicantumkan dan tidak diisi berdasarkan perkiraan.

## Status studi

Kunci tersedia untuk review/pilot. Build, data, serta versi tugas R1 tetap menunggu penetapan setelah pilot. Tidak ada jawaban peserta, skor, durasi sesi, atau hasil Round 1/2 yang dicatat dalam berkas ini. Kunci bersifat internal dan tidak ditampilkan kepada peserta.
