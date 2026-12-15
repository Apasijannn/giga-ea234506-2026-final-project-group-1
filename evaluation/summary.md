# Ringkasan evaluasi pengguna

Global Incident Explorer · BANGKUBEHIND · EA234506 Visualisasi Informasi

Ringkasan ini dihitung dari `evaluation/sessions.csv` dan `evaluation/trials.csv` pada commit `39b6dc2ff3b130731ccb794e416f4f7f2ef7e99d` di main. Pernyataan mengenai sesi, persetujuan, dan jawaban peserta mengikuti catatan tim. Hasil tes otomatis tidak dimasukkan sebagai hasil studi.

## Pelaksanaan dan ukuran

| Tahap | Tanggal tercatat | Peserta | Trial | Mode | Build tercatat |
|---|---|---|---|---|---|
| Pilot | 14 Desember 2026 | P01–P02, 2 orang | 6 | 1 mouse, 1 keyboard | `b49088a` |
| Round 1 | 15 Desember 2026 | S01–S05, 5 orang | 15 | 4 mouse, 1 keyboard | `b49088a` |
| Round 2 | 15 Desember 2026 | S06–S10, 5 orang | 15 | 4 mouse, 1 keyboard | `38cd116` |

Semua sesi tercatat berlangsung tatap muka dan berstatus completed. Kolom usia 18+ dan persetujuan lisan seluruhnya berisi yes. Tidak ada trial berhenti atau gangguan teknis yang dicatat. Terdapat 30 trial pada dua putaran resmi dan 6 trial pilot yang dianalisis terpisah.

Tugas A mencakup wilayah tertinggi global dan negara tertinggi di Asia Tenggara selama 2010–2017. Tugas B memeriksa nilai Indonesia pada 2010 dan 2017 serta selisihnya. Tugas C memeriksa Indonesia pada 2017 dan ketersediaan data 1993.

Keberhasilan mandiri didefinisikan sebagai status completed, skor 1, dan bantuan none atau repeat_only, mengikuti rubrik pada plan.md. Skor 0,5 menunjukkan jawaban sebagian benar atau benar setelah bantuan. SEQ menggunakan skala 1–7, semakin tinggi semakin mudah. Durasi dihitung dalam detik dan diringkas dengan median. Semua trial resmi yang tersedia masuk dalam perhitungan.

CSV memakai session_id yang berulang untuk setiap putaran. Pencocokan sesi dan trial pada ringkasan ini menggunakan pasangan session_id dan participant_code agar data peserta tidak tercampur.

## Pilot internal

Pilot mencatat dua peserta dan enam trial. Keberhasilan mandiri adalah 0/2 pada A, 2/2 pada B, dan 0/2 pada C. P01 memerlukan petunjuk pada A dan menyebut 1993 sebagai nol pada C. P02 memakai ranking global untuk menjawab negara di Asia Tenggara pada A dan tidak menemukan angka tahunan pada C. Catatan ini menunjukkan kendala penemuan kontrol, lingkup ranking, serta pembacaan data kosong. Hubungan perbaikan setelah pilot belum dicatat dalam change.md.

## Round 1

| Tugas | Keberhasilan mandiri | Median durasi (detik) | Median SEQ | Rata-rata skor |
|---|---|---|---|---|
| A | 1/5 | 94 | 3 | 0,5 |
| B | 2/5 | 73 | 3 | 0,7 |
| C | 2/5 | 54 | 4 | 0,7 |

Secara keseluruhan, 5/15 trial memenuhi kriteria keberhasilan mandiri. Median durasi per trial adalah 69 detik dan median total waktu tiga tugas per peserta adalah 231 detik. Total waktu tersebut tidak mencakup consent, jeda, dan diskusi di luar pengukuran tugas.

Temuan utama pada Round 1 adalah sebagai berikut.

- **Penemuan kontrol dan informasi.** Empat trial berkategori selector_discovery. S01 memerlukan hint pada A. S02 dan S04 tidak menemukan total wilayah pada A. S05 tidak menemukan selisih pada B.
- **Nilai tahun dan perubahan tertukar.** S01 menyebut perubahan 27 insiden pada B, sedangkan S04 menyebut kenaikan 31 insiden. Keduanya mencatat endpoint 4 dan 27 dengan benar, tetapi selisihnya salah. Kategori period_vs_year muncul pada dua trial.
- **Tidak tersedia dibaca sebagai nol.** S01, S02, dan S04 menafsirkan 1993 sebagai nol pada C. Status 1993 dipahami benar oleh 2/5 peserta.
- **Lingkup ranking belum jelas.** S03 menjawab South Asia untuk wilayah tertinggi dan Iraq dari ranking global untuk negara tertinggi di Asia Tenggara pada A.

Pada A, subjawaban wilayah benar pada 2/5 peserta dan negara pada 4/5 peserta. Angka ini mencakup jawaban S01 setelah hint, sehingga bukan ukuran keberhasilan mandiri. Pada B, semua peserta membaca kedua endpoint dengan benar, tetapi hanya 2/5 yang memberi arah/selisih benar. Pada C, semua peserta membaca angka 2017 dengan benar, sedangkan 2/5 memahami status 1993.

## Perubahan yang terlihat pada riwayat kode

Build yang dicatat untuk Round 2 berbeda dari Round 1. Beberapa perubahan pada rentang commit b49088a–38cd116 yang relevan dengan interaksi adalah berikut.

| Commit | Perubahan kode |
|---|---|
| `e638815` | Pemilihan negara melalui klik peta |
| `5e432b2` | Perbaikan drag ketika pegangan slider tahun bertumpuk |
| `38cd116` | Kartu detail tahun pada hover grafik tren |

Riwayat tersebut menunjukkan perubahan implementasi, tetapi change.md masih berupa template. Belum tersedia pemetaan eksplisit dari temuan peserta ke diagnosis, PIC, keputusan revisi, dan uji ulang. Oleh karena itu, ringkasan ini tidak menyatakan bahwa perubahan tertentu terbukti menyebabkan peningkatan hasil. Catatan revisi perlu dilengkapi dengan bukti trial dan alasan keputusan tim.

Commit `5cc3b81`, yang menambahkan total insiden pada tren, berada setelah build R2 yang dicatat. Perubahan itu tidak dimasukkan sebagai bagian dari versi R2 dalam analisis ini.

## Round 2

| Tugas | Keberhasilan mandiri | Median durasi (detik) | Median SEQ | Rata-rata skor |
|---|---|---|---|---|
| A | 2/5 | 74 | 4 | 0,7 |
| B | 4/5 | 49 | 5 | 0,9 |
| C | 3/5 | 44 | 5 | 0,8 |

Secara keseluruhan, 9/15 trial memenuhi kriteria keberhasilan mandiri. Median durasi per trial adalah 54 detik dan median total waktu tiga tugas per peserta adalah 172 detik. S08 menerima repeat_only pada B dan mendapat skor 1, sehingga tetap dihitung mandiri sesuai rubrik.

Masalah yang masih tercatat adalah berikut.

- **Ranking dalam wilayah.** S07 memilih Iraq dari ranking global. S08 dan S10 tidak menemukan ranking khusus Asia Tenggara. Ketiganya mendapat skor 0,5 pada A dengan kategori scope.
- **Pembacaan angka dengan keyboard.** S08 tidak dapat membaca nilai tahunan tepat pada C. Status 1993 tetap dijawab benar, sehingga skor C adalah 0,5.
- **Pemahaman data kosong.** S09 masih menjawab nol untuk 1993 pada C.
- **Perubahan antartahun.** S10 kembali menyebut perubahan 27 insiden pada B, dengan endpoint benar.

Seluruh peserta R2 menjawab wilayah tertinggi dengan benar, tetapi hanya 2/5 yang menjawab negara tertinggi dalam Asia Tenggara dengan benar. Semua peserta membaca endpoint B dengan benar dan 4/5 menghitung selisih dengan benar. Pada C, angka 2017 benar pada 4/5 peserta dan status 1993 benar pada 4/5 peserta.

## Perbandingan kedua putaran

| Ukuran | Round 1 | Round 2 |
|---|---|---|
| Keberhasilan mandiri A | 1/5 | 2/5 |
| Keberhasilan mandiri B | 2/5 | 4/5 |
| Keberhasilan mandiri C | 2/5 | 3/5 |
| Keberhasilan mandiri seluruh trial | 5/15 | 9/15 |
| Median durasi A | 94 detik | 74 detik |
| Median durasi B | 73 detik | 49 detik |
| Median durasi C | 54 detik | 44 detik |
| Median SEQ A | 3 | 4 |
| Median SEQ B | 3 | 5 |
| Median SEQ C | 4 | 5 |
| Trial berkategori selector_discovery | 4 | 1 |
| Trial berkategori period_vs_year | 2 | 1 |
| Trial berkategori zero_vs_missing | 3 | 1 |
| Trial berkategori scope | 1 | 3 |

Pada catatan yang tersedia, keberhasilan tugas dan median SEQ lebih tinggi pada R2, sementara median durasi lebih rendah. Hasil subjawaban A menunjukkan batas penting. Pemahaman wilayah tertinggi meningkat dari 2/5 menjadi 5/5, tetapi jawaban negara tertinggi di Asia Tenggara menurun dari 4/5 menjadi 2/5. Angka 4/5 R1 mencakup satu jawaban dengan bantuan. Perbaikan pencarian wilayah belum disertai keberhasilan yang sama dalam memahami lingkup ranking negara.

Sampel tiap putaran kecil dan menggunakan kode peserta yang berbeda. Data tidak menunjukkan perbandingan berpasangan pada orang yang sama. Tiga trial dari seorang peserta juga tidak dianggap tiga peserta independen. Perbandingan ini bersifat deskriptif dan tidak membuktikan efek kausal revisi.

## Durasi tiap peserta

| Tahap | Kode | Mode | A (detik) | B (detik) | C (detik) | Total tugas (detik) |
|---|---|---|---|---|---|---|
| pilot | P01 | mouse | 91 | 63 | 58 | 212 |
| pilot | P02 | keyboard | 80 | 51 | 73 | 204 |
| R1 | S01 | mouse | 102 | 78 | 54 | 234 |
| R1 | S02 | mouse | 111 | 69 | 65 | 245 |
| R1 | S03 | keyboard | 94 | 73 | 49 | 216 |
| R1 | S04 | mouse | 88 | 83 | 60 | 231 |
| R1 | S05 | mouse | 66 | 67 | 46 | 179 |
| R2 | S06 | mouse | 54 | 44 | 43 | 141 |
| R2 | S07 | mouse | 74 | 46 | 40 | 160 |
| R2 | S08 | keyboard | 82 | 52 | 78 | 212 |
| R2 | S09 | mouse | 68 | 49 | 55 | 172 |
| R2 | S10 | mouse | 77 | 64 | 44 | 185 |

## Batas bukti dan tindak lanjut

1. **Jumlah peserta.** CSV mencatat 5 peserta R2, sedangkan plan.md masih menyebut 3. Ringkasan ini memakai kelima peserta yang tercatat dan tidak mengeluarkan sesi untuk menyesuaikan rencana. Tim perlu mengonfirmasi perubahan jumlah tersebut dan menyelaraskan protokol dengan pelaksanaan.
2. **Identitas build R1 dan pilot.** Commit b49088a berjudul “docs: add reconstructed pre-revision dashboard” dan dibuat pada 15 Desember 2026, sedangkan pilot bertanggal 14 Desember. Commit arsip yang dibuat belakangan dapat menjadi rujukan rekonstruksi, tetapi tidak membuktikan bahwa file dan isinya persis sama dengan yang dipakai saat sesi. Lokasi/URL HTML aktual tidak dicatat dalam CSV. Konfirmasi nama file yang dipakai pada pilot/R1 dan bukti pembandingnya, serta bedakan waktu pelaksanaan dari waktu pengarsipan kode.
3. **Versi pelaksanaan.** sessions.csv saat ini belum mencantumkan versi tugas/protokol, checksum data sesi, URL, atau browser/OS. Kesamaan input dan prosedur antarputaran belum dapat diverifikasi sepenuhnya. Metadata build R2 juga belum memastikan halaman mana yang dibuka saat sesi.
4. **Dokumentasi prosedur.** plan.md dan tasks.md masih menyatakan tahap persiapan, consent-script.md masih berisi bagian belum diisi, dan change.md belum memiliki temuan aktual. CSV menyatakan consent yes. Dokumen naskah yang ada belum membuktikan naskah final mana yang dibacakan. Lengkapi berdasarkan catatan pelaksanaan yang tersedia, tanpa mengisi rincian yang tidak tercatat dengan perkiraan.
5. **Aksesibilitas.** Setiap putaran memuat satu peserta keyboard. Tidak ada sesi screen reader atau touch yang dicatat. Kendala keyboard pada R2-S08-C masih menjadi tindak lanjut F4/F5. Hasil ini belum mewakili validasi screen reader atau perangkat sentuh.
6. **Prioritas perbaikan.** Perjelas bahwa ranking negara berlaku pada wilayah tertentu, sediakan akses angka tahunan yang konsisten lewat keyboard, dan pertahankan penjelasan bahwa 1993 tidak tersedia. Hubungkan keputusan perbaikan dengan trial terkait dalam change.md sebelum menyimpulkan efektivitas masing-masing revisi.

Ringkasan mempertahankan skor dan kategori kesalahan seperti tercatat dalam CSV. Catatan asli tidak diubah. Bila tim mengoreksi data atau melengkapi metadata, hitung ulang ringkasan pada commit sumber yang baru.
