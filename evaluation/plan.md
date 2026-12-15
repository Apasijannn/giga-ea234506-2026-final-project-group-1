# Rencana evaluasi pengguna

**Proyek:** Global Incident Explorer — BANGKUBEHIND  
**Koordinator:** Sitti Aminah  
**Versi protokol:** 0.1-draft  
**Status:** persiapan Round 1

## Tujuan

Evaluasi mengukur keberhasilan pengguna menemukan wilayah dan negara dengan jumlah insiden tertinggi, membandingkan nilai antartahun, serta membaca angka dan status ketersediaan data. Pengamatan juga mencakup penemuan kontrol negara, percobaan memilih melalui peta, dan kemungkinan tertukarnya total periode dengan nilai satu tahun.

Rancangan mengikuti pembagian tugas evaluasi dalam dokumen wireframe tim: Round 1 dengan lima peserta dewasa, revisi berdasarkan temuan, lalu Round 2 dengan tiga peserta. Pilot internal dicatat terpisah.

## Build dan data studi

| Komponen | Status |
|---|---|
| Build Round 1 | Belum ditetapkan. Commit `22139cf` disampaikan Build Lead sebagai kandidat; pengujiannya masih menggunakan data sintetis. |
| URL atau lokasi build | Belum dikonfirmasi oleh Build Lead. |
| Versi dan checksum data asli | Menunggu konfirmasi Data PIC. |
| Negara, wilayah, dan tahun pada tugas | Ditetapkan setelah data diverifikasi. |
| Kunci jawaban | Menunggu hitungan independen dari Data PIC. |
| Versi tugas | Ditetapkan setelah pilot. |
| Durasi sesi dan batas waktu tugas | Ditetapkan setelah pilot. |
| Akses, retensi, dan penarikan catatan | Disepakati sebelum persetujuan peserta diminta. |

Round 1 dimulai setelah build, data, tugas, kunci jawaban, dan prosedur disepakati. Data sintetis digunakan untuk pengembangan dan pilot internal, bukan sebagai data studi resmi. Hasil tes otomatis dicatat sebagai validasi teknis, terpisah dari evaluasi peserta. Catatan studi sebelumnya, bila ada, diperiksa tanpa mengganti ID atau hasilnya.

## Tugas

| Tugas | Pertanyaan yang diuji | Komponen jawaban |
|---|---|---|
| A — T1 dan T2 | Wilayah tertinggi pada suatu periode dan negara tertinggi dalam wilayah target | Nama, jumlah, dan seluruh peringkat seri |
| B — T3 | Perubahan nilai suatu negara antara dua tahun | Nilai awal, nilai akhir, arah dan selisih atau batas perhitungan |
| C — T4 dan T5 | Angka dan ketersediaan observasi pada tahun tertentu | Nilai serta status setiap tahun yang diperiksa |

Instruksi peserta tersedia di [tasks.md](tasks.md). Tugas mencakup filtering periode/wilayah (I1), seleksi negara (I2), dan inspeksi tahun (I3). Hover dan reset tidak dihitung sebagai teknik tambahan.

Negara dan tahun dipilih dari data asli yang sudah diverifikasi. Kasus nol digunakan hanya jika nol terkonfirmasi tersedia pada sumber. Bila tidak tersedia, keterbatasan tersebut dilaporkan. Instruksi dan rubrik dipertahankan pada kedua putaran; perubahan diberi versi dan dijelaskan dalam analisis.

## Peserta dan pembagian sesi

Peserta berusia 18 tahun atau lebih, bersedia secara sukarela, dan dapat berhenti kapan saja. Rekrutmen dilakukan bersama tim. Identitas dan kontak peserta tidak dicatat dalam repository.

Pembagian berikut masih berupa rencana slot, bukan daftar sesi yang telah berlangsung.

| Slot | Fasilitator | Pencatat |
|---|---|---|
| R1-01 | Sitti | Fa’iz |
| R1-02 | Dayyan | Sultan |
| R1-03 | Aditya | Sitti |
| R1-04 | Fa’iz | Dayyan |
| R1-05 | Sultan | Aditya |
| R2-01 | Sitti | Dayyan |
| R2-02 | Fa’iz | Sultan |
| R2-03 | Aditya | Sitti |

Aditya telah menawarkan bantuan pada R1-03 dan R1-05; jadwal peserta belum ditetapkan. Sesi paralel hanya dilakukan bila pasangan tidak berbagi anggota. Peserta yang kembali pada Round 2 menggunakan kode yang sama agar efek belajar dapat dilaporkan.

## Prosedur

1. Lakukan pilot internal untuk memeriksa instruksi, pencatatan, durasi, dan batas waktu. Pisahkan catatannya dari Round 1.
2. Finalisasi protokol, tugas, kunci jawaban, dan build. Sampaikan [consent-script.md](consent-script.md) dan catat persetujuan lisan sebelum tugas dimulai.
3. Catat kode anonim, commit build, versi/checksum data, versi tugas, mode input, perangkat, dan browser pada `sessions.csv`.
4. Jalankan tugas A, B, C. Sebelum setiap tugas, fasilitator mengembalikan dashboard ke seluruh periode, semua wilayah dan negara, tanpa tahun detail. Catat urutan aktual.
5. Mulai timer setelah instruksi selesai dibacakan. Hentikan saat peserta menyelesaikan jawaban, berhenti, atau mencapai batas waktu yang telah ditetapkan.
6. Catat subjawaban, tindakan, kesalahan, dan bantuan. Pengulangan instruksi persis diperbolehkan; penjelasan tambahan, petunjuk, atau demonstrasi dicatat sebagai bantuan. Fasilitator tidak membocorkan jawaban.
7. Setelah setiap tugas, minta SEQ 1–7: 1 sangat sulit, 7 sangat mudah. Komentar pendalaman diminta setelah timer berhenti; think-aloud tidak diwajibkan selama pengukuran.
8. Hentikan sesi bila peserta meminta. Gangguan teknis dan pengulangan tugas dicatat terpisah agar tidak dianggap sebagai kesalahan peserta.

Mode pengujian dicatat sesuai penggunaan nyata: mouse, keyboard, screen reader, touch, atau mixed. Simulasi sentuhan maupun struktur DOM tidak dianggap sebagai pengujian perangkat atau screen reader nyata.

## Skoring

| Skor | Kriteria |
|---|---|
| 1 | Semua unsur jawaban benar dan lengkap tanpa bantuan penunjuk arah. |
| 0,5 | Jawaban sebagian benar, atau benar setelah bantuan tambahan. |
| 0 | Jawaban salah atau tidak selesai setelah tugas dicoba. |

Subjawaban dinilai terpisah agar keberhasilan T1 tidak menutupi kesalahan T2. Skor tugas 1 memerlukan seluruh komponen benar; skor 0,5 diberikan jika ada unsur benar atau penyelesaian dengan bantuan; skor 0 jika tidak ada unsur yang benar. Jawaban “tidak tersedia” dapat mendapat skor penuh bila sesuai kunci.

Kategori bantuan: `none`, `repeat_only`, `clarification`, `hint`, `demonstration`. `repeat_only` berarti pengulangan instruksi tanpa tambahan informasi. Keberhasilan mandiri adalah tugas berstatus `completed`, skor 1, dan bantuan `none` atau `repeat_only`. Bila beberapa bantuan diberikan, catat kategori tertinggi dan rinciannya.

Penarikan persetujuan dan gangguan teknis tidak otomatis diberi skor 0. Skor dibiarkan kosong bila trial tidak dinilai. Durasi yang tidak tercatat juga dibiarkan kosong. Tugas yang belum dimulai tidak dibuatkan baris trial.

## Pencatatan

CSV menggunakan UTF-8 dan pemisah koma. Teks yang mengandung koma atau baris baru diapit tanda petik sesuai format CSV. Ketiga CSV saat ini hanya berisi header.

| Berkas | Isi |
|---|---|
| `sessions.csv` | Satu baris per sesi nyata: kode anonim, putaran, build, data, versi protokol/tugas, mode, persetujuan, pasangan fasilitator/pencatat, waktu WIB, dan status. |
| `trials.csv` | Satu baris per tugas yang dicoba: skor, bantuan, durasi detik, kesalahan, SEQ, subjawaban, dan observasi anonim. |
| `answer-key.csv` | Kunci internal per komponen tugas, scope/tahun, jawaban/status, rubrik, metode validasi independen, serta penanggung jawab verifikasi. |
| `change.md` | Temuan, diagnosis, perubahan, build revisi, dan hasil uji ulang. |

Aturan field:

- `session_id` unik, misalnya pola R1-01 atau R2-01. Pilot menggunakan awalan PILOT dan `round=pilot`; putaran resmi memakai R1/R2.
- `participant_code` berupa kode anonim, bukan nama, inisial, NIM, atau kontak.
- `build_id` menggunakan full commit hash; `data_version` dan `data_sha256` mengikuti aset analitis yang benar-benar diuji.
- `protocol_version` dan `task_version` merujuk versi yang sudah ditetapkan sebelum sesi.
- `adult_confirmed` dan `consent` memakai yes/no. Peserta tidak memulai tugas jika salah satunya no.
- `started_at_wib` memakai ISO 8601 dengan offset `+07:00`.
- Status sesi: completed, stopped, declined, technical_error. Status trial: completed, stopped, timeout, technical_error, withdrawn.
- `trial_id` unik dan `session_id` harus merujuk sesi yang ada. Pengulangan menggunakan trial_id baru dan diberi catatan.
- `task_id` memakai A/B/C; `task_order` mencatat urutan aktual. Skor CSV ditulis 0, 0.5, atau 1.
- `subanswers` mencatat jawaban per komponen. `subanswer_scores` memakai format `T1=...; T2=...` untuk A, `awal=...; akhir=...; arah_selisih=...` untuk B, dan `Y1=...; Y2=...` untuk C.
- `error_type` dapat memakai period_vs_year, zero_vs_missing, selector_discovery, scope, attempted_map_selection, technical, atau none. Beberapa kategori dipisahkan titik koma.
- `seq` berupa integer 1–7 atau kosong bila peserta tidak menjawab. `anonymous_notes` tidak memuat identitas.

Catatan hanya digunakan untuk evaluasi tugas kuliah dan perbaikan dashboard. Pihak yang dapat mengakses, masa simpan, serta aturan penarikan disepakati sebelum studi dan dijelaskan saat consent. Protokol ini tidak menggunakan perekaman audio/video. Data mentah, identitas, kontak, dan rekaman peserta tidak dimasukkan ke repository atau hosting.

## Analisis dan Round 2

Laporkan keberhasilan mandiri x/n menurut tugas dan putaran, skor subjawaban, bantuan, jenis kesalahan, SEQ, median serta setiap durasi aktual. Sebutkan jumlah sesi yang dimulai, selesai, berhenti, atau dikeluarkan karena masalah teknis. Pisahkan pilot, mode, putaran, dan versi tugas/data yang berbeda.

Setiap PIC menganalisis masalah fiturnya. Sitti menggabungkan bukti dengan alur tugas → bukti → diagnosis → perubahan → build → uji ulang. Round 2 dilakukan setelah temuan Round 1 menghasilkan minimal satu revisi spesifik dan build baru. Data dan tugas dipertahankan sejauh memungkinkan; perubahan serta efek belajar dilaporkan sebagai batas perbandingan.

Target 24 trial berlaku bila lima sesi R1 dan tiga sesi R2 menyelesaikan tiga tugas. Jumlah aktual dilaporkan sesuai pelaksanaan. Sampel kecil tidak digunakan untuk menyimpulkan hubungan kausal.
