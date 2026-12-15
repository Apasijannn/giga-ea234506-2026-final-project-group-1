# Keputusan encoding bersama

Encoding Lead: Sultan Hamdi (@sultanhamdi). Diperbarui 15 Desember 2026 WIB.

Dokumen ini mencatat aturan visual yang dipakai **semua** panel Global Incident Explorer (Mode A): token, warna, penanda status, pilihan, format angka, dan layout. Bagian terakhir berisi review encoding F1–F5.

Isi review adalah temuan dan rekomendasi. Kode milik anggota lain tidak diubah oleh Encoding Lead; perubahan diputuskan oleh PIC masing-masing.

Semua angka kontras dihitung dengan rumus luminans relatif WCAG 2.x dari nilai hex di `styles/tokens.css`. Angka-angka ini hasil hitungan, bukan uji dengan pengguna.

## Rujukan

Nomor bab Ware (*Information Visualization: Perception for Design*, ed. 4) diambil dari baris "Reading" di halaman kuliah. Judul bagian diperiksa dengan membuka halaman di browser pada 15 Des 2026.

| Kode | Halaman dan bagian | Isi yang dipakai | Bab Ware |
|---|---|---|---|
| W02 | [Information and Vision, #concept](https://giga-iv.github.io/course/lectures/w02-information-and-vision/index.html#concept) "Lightness is a judgement, not a reading" | Detail halus harus dikodekan dengan kontras luminans, bukan hue; terang adalah penilaian, bukan bacaan angka | Ch. 3, Ch. 4 |
| W03 | [Visual Salience and Chart Critique, #gestalt](https://giga-iv.github.io/course/lectures/w03-visual-salience-and-chart-critique/index.html#gestalt) "Marks bind into structure, and nobody asked you" | Mark dikelompokkan oleh kedekatan dan prinsip Gestalt lain, termasuk yang tidak disengaja | Ch. 5, Ch. 6 |
| W04 | [Space, Objects, and the 2D-vs-3D Decision, #rule](https://giga-iv.github.io/course/lectures/w04-space-objects-2d-vs-3d-decision/index.html#rule) "The decision rule" | "Keep it 2D" untuk tugas perbandingan; kedalaman adalah kanal spasial yang paling buruk dibaca | Ch. 7, Ch. 8 |
| W05 | [Interaction, Layout, and View Complexity, #linking](https://giga-iv.github.io/course/lectures/w05-interaction-layout-view-complexity/index.html#linking) "Linking many views" | Identitas yang konsisten antartampilan (urutan, warna, label sama) memungkinkan pembaca menghubungkan tampilan dengan mata | Ch. 10 |
| W08 | [ETS Fix-it, #r2](https://giga-iv.github.io/course/lectures/w08-ets-fix-it-carry-the-rule/index.html#r2) "Salience, Gestalt, integrity, depth" | Satu fitur unik untuk target; luas dipersepsi sekitar area^0,7, sedangkan panjang sekitar eksponen 1 ("that is why bars work"); lie factor | (rangkuman W03–W04) |
| W08 | [ETS Fix-it, #r3](https://giga-iv.github.io/course/lectures/w08-ets-fix-it-carry-the-rule/index.html#r3) "Interaction, layout, view complexity" | Hick-Hyman (RT = a + b log2 C), Fitts (ID = log2(D/W + 1)) | Ch. 10, hlm. 360 (dikutip di halaman) |
| W09 | Disebut di W11: "In Week 9 you read Ware's Chapter 9: words and images do different jobs" | Label teks untuk hal yang harus dibaca tepat | Ch. 9 (halaman W09 belum dibuka langsung) |
| W11 | [What a Chart Gives to a Reader Who Cannot See It, #tree](https://giga-iv.github.io/course/lectures/w11-what-a-chart-gives/index.html#tree) "A chart you can move through" | Pembaca layar butuh struktur yang bisa dinavigasi (Zong dkk., 2022) | Bacaan: Lundgard & Satyanarayan (2022) |
| W13 | [A Generated Chart Is a Claim, #gates](https://giga-iv.github.io/course/lectures/w13-a-generated-chart-is-a-claim/index.html#gates) "Three checks: valid, legal, readable" | Pemeriksaan berurutan: valid, lalu legal, lalu readable | Bacaan mini-lecture |

**Koreksi terhadap brief:** brief memetakan "batang dari baseline nol" ke W08 #r3. Isi #r3 adalah Hick-Hyman dan Fitts; materi panjang batang dan lie factor ada di **#r2**. Dokumen F2 merujuk W08 #r3 untuk "informasi hover tersedia tanpa hover". Hubungan itu perlu dicek ulang oleh Dayyan, karena hanya awal bagian #r3 yang dibaca saat verifikasi.

## Token bersama (`styles/tokens.css`)

| Token | Nilai | Pemakaian | Kontras |
|---|---|---|---|
| `--color-bg` | `#F5F7FA` | Latar halaman | — |
| `--color-surface` | `#FFFFFF` | Latar panel | — |
| `--color-text` | `#172B4D` | Teks utama | 14,10:1 di permukaan; 13,14:1 di latar |
| `--color-text-secondary` | `#43566F` | Teks sekunder, catatan | 7,50:1; 6,99:1 |
| `--color-accent` | `#1556B0` | Fokus keyboard, teks "Dipilih" | 7,02:1; 6,54:1 |
| `--color-mark` | `#7186A3` | Mark netral (batang F3, garis F5) | 3,72:1 di permukaan (≥ 3:1 untuk grafis) |
| `--color-border` | `#C2CAD5` | Garis pemisah, bukan informasi | 1,65:1 (dekoratif) |

Tipografi memakai sans-serif sistem: body 16 px, label minimal 14 px, judul 20/24 px, line-height 1,5, berat 400/600. Angka memakai `tabular-nums`. Jarak 4/8/16/24 px (`--space-1..4`). Radius panel 8 px, radius mark 2 px. `@media (forced-colors: active)` menimpa warna dengan warna sistem.

## Aturan encoding lintas panel

### Satu metrik

Semua panel mengodekan **jumlah insiden tercatat**. Tidak ada panel yang memakai warna, ukuran, atau posisi untuk metrik lain.

### Nol, tidak tersedia, dan luar wilayah adalah tiga status berbeda

| Status | Peta (F2) | Batang/tabel (F3) | Tren (F5) | Teks |
|---|---|---|---|---|
| Nol eksplisit | Putih bertepi `#7186A3` | Angka "0", tetap berperingkat | Titik di garis nol | "0" |
| Tidak tersedia | Arsiran (putih + garis `#7186A3`) | Tanpa batang dan tanpa peringkat | Garis terputus, tahun didaftar sebagai teks | "Tidak tersedia" |
| Luar wilayah | Abu-abu polos `#D3D9E1` | Tidak masuk lingkup | — | Catatan "tidak termasuk …" |

Baris data yang tidak ada **bukan** nol. Perbedaan status tidak bergantung pada warna saja: ada tepi, arsiran, dan teks. `#D3D9E1` hanya 1,42:1 terhadap putih dan 1,45:1 terhadap kelas 1, sehingga pembedanya adalah ketiadaan tepi, label legenda, dan teks tooltip. Kombinasi ini perlu diuji dalam mode grayscale.

### Skala choropleth

Satu hue biru, dari terang ke gelap, dengan 5 kelas positif: `#84B9F3 #519CED #257DE0 #1B64BE #0E3D7E`.

- Validator palet ordinal (skill dataviz, `--ordinal`) lulus: terang monoton, beda L antarkelas ≥ 0,06, spread hue 7°.
- Kelas 1 sengaja tidak dibuat lebih muda (2,06:1 terhadap putih) agar tetap berbeda dari nol yang putih.
- Ambang diambil dari `meta.classBreaks` (Fa'iz/Dayyan), bukan dari token. Fixture saat ini hanya punya ambang `[1, 21]`. Jumlah kelas akhir belum diputuskan, sehingga token kelas yang tidak dipakai bisa dihapus setelah keputusan itu.
- Ambang tetap saat filter berubah, sehingga warna bisa dibandingkan antarperiode.

### Penanda pilihan dan hover

| Penanda | Gaya | Alasan (diukur) |
|---|---|---|
| Negara terpilih | Garis solid `#172B4D` 2 px dengan halo putih 4 px, ditambah teks "Dipilih" / "Selected" | Biru aksen `#1556B0` hanya 1,89:1 di atas batang netral dan 1,50:1 di atas kelas 5, sehingga tidak dipakai. Garis gelap: 3,79:1 di atas batang, 6,86:1 di atas kelas 1. Halo putih 10,57:1 di atas kelas 5 |
| Hover (pratinjau, khusus F2) | Garis putus-putus `#172B4D` 1,5 px, pola `4 2` | Beda pola garis membuat hover tidak tertukar dengan pilihan tanpa bergantung pada warna |
| Fokus keyboard | Outline `#1556B0` 3 px, offset 2 px | 7,02:1 di permukaan |

Hanya ada **satu** sorotan pada satu waktu (W03). Mark lain tidak diredupkan, sehingga skala tetap bisa dibaca.

### Format angka (`core/format.mjs`)

`formatCount` menghasilkan pemisah ribuan id-ID ("1.234"), sedangkan `null` menjadi "Tidak tersedia". Fungsi lain:

- `formatPeriod`: "1992–1995" dengan en dash;
- `formatRank`: "#1" atau "Tanpa peringkat";
- `formatSignedDelta`: "+16" atau "−15" (memakai tanda minus U+2212).

**Blocker:** F5 memakai `en-US` ("1,234") dan F2 berbahasa Inggris tetapi memakai `formatCount` id-ID. Halaman yang sama saat ini menampilkan dua format ribuan. Tim perlu memutuskan bahasa UI. Setelah keputusan itu, semua panel sebaiknya memakai `format.mjs`.

### Layout (`styles/layout.css`)

- **Desktop ≥ 48rem:**
  - baris kontrol F1 | F2 | F3 dengan perbandingan `2fr 1fr 1fr`;
  - baris berikutnya peta | peringkat dengan perbandingan `3fr 2fr`;
  - lalu F5 dan F4 masing-masing selebar baris.
- **Ponsel:** satu kolom dengan urutan sama.
- Lebar maksimum 90rem.
- Peta dan peringkat diletakkan berdampingan karena menjawab pertanyaan yang sama dengan dua kanal: warna untuk pola, panjang untuk nilai.

### 2D, tanpa kedalaman

Semua tugas berupa perbandingan dan pencarian nilai, sehingga tidak ada sumbu kedalaman, kamera, maupun efek 3D (W04).

## Review encoding F1–F5

Sumber:

- F2 dan F4: dokumen fitur di `origin/main`.
- F1: dokumen di `origin/fp/01-time-coverage` (belum di-merge).
- F5: kode `features/temporal-analysis/` di `origin/main`, karena dokumen F5 belum ada.

Hanya F3 dan layout yang dirender ulang oleh Encoding Lead.

Pemeriksaan per fitur mengikuti urutan W13: valid (data benar), legal (menjawab pertanyaan), lalu readable.

| Kriteria | F1 Periode | F2 Peta | F3 Peringkat | F4 Ringkasan | F5 Tren |
|---|---|---|---|---|---|
| Pertanyaan | Tahun apa yang tersedia dan berapa bagian periode yang tercakup | Sebaran insiden antarnegara; wilayah tertinggi | Negara tertinggi dan posisi negara terpilih | Total periode dan tahun pilihan, beserta ketersediaannya | Perubahan per tahun |
| Mark | Sel per tahun | Poligon negara | Batang horizontal | Teks + tabel | Garis + titik |
| Kanal | Pola (titik = tersedia, garis = celah), outline untuk periode aktif | Terang/hue ordinal; posisi geografis | Panjang dari nol; posisi urut | Teks | Posisi Y dari nol, posisi X tahun |
| Skala | Kategoris (tersedia/celah) | 5 kelas, ambang dari `meta.classBreaks` | Linear, `xMax` = nilai tertinggi dalam lingkup | — | Linear dari 0, tick 1/2/5 × 10^n |
| Alternatif | Histogram (ditolak karena mengulang F5) | Titik per insiden, Mercator, skala kontinu | Batang vertikal, SVG, klik batang | — (belum dicatat) | Belum didokumentasikan |
| Alasan perseptual | Sel tidak mengodekan jumlah, sehingga nol dan hilang tidak tertukar | Ordinal satu hue; nilai tepat dipindah ke teks | Panjang dibaca hampir linear | Nilai tepat lewat teks | Garis terputus pada `null` agar celah tidak terbaca sebagai nol |
| Bab Ware | 3–4, 5–6, 10 | 3–4, 5–6, 7–8, 10 | 3–4, 5–6, 7–8, 9–10 | Belum dicatat | Belum dicatat |
| Trade-off | — | Jumlah mentah menyerupai peta populasi; negara besar menonjol | Top 10 memotong; jumlah mentah | Seri tahunan tanpa metadata cakupan per negara | — |
| Hasil tes | Tes model Node (dokumen F1) | Tes otomatis + cek manual 14 Des (320 px, simulasi grayscale) | 52 tes Node + 25 tes browser F3, 14 tes format, 11 tes layout | 2 tes gagal di main karena label `Region S` vs `Wilayah S`; perbaikan ada di `d09712a`, belum di-merge | Tes Node `tests/temporal-analysis/` (model dan view) |

### Temuan dan rekomendasi

Status setiap temuan: **usulan**, menunggu PIC masing-masing.

1. **F5: garis putus-putus berarti dua hal berbeda.** F5 memakai garis putus-putus (`stroke-dasharray: 4 3`) untuk **tahun terpilih**, sedangkan di F2 dan di token, garis putus-putus berarti **hover/pratinjau**. Pembaca yang menghubungkan tampilan dengan mata (W05) bisa salah mengartikannya.
   - Usulan untuk Aditya: tahun terpilih memakai garis solid `--selection-stroke` atau cincin saja, dan pola putus-putus hanya untuk hover.
2. **F5: target klik titik berdiameter 22 px** (`r = 11`), di bawah 24 px (WCAG 2.2, 2.5.8). Target ini tetap memenuhi pengecualian karena ada kontrol setara (dropdown tahun). Menurut Fitts (W08 #r3), target kecil di layar sentuh tetap lambat dan rawan meleset.
   - Usulan: perbesar area hit (tanpa memperbesar titik) bila jarak antartahun memungkinkan.
3. **F5: format angka `en-US` dan notasi ringkas ("1.2K") pada sumbu.** Hasilnya berbeda dengan F3 dan F4 ("1.234"). Ikut keputusan bahasa tim.
4. **F4: alias token tidak ada di `tokens.css`.** F4 memakai `--surface`, `--text`, `--text-secondary`, `--selection`, `--background`, sehingga yang berlaku selalu nilai cadangan yang di-hardcode. Selain itu, beberapa nilai F4 berbeda dari token:
   - radius 12 px (token 8 px);
   - border `#ccd5e0` (token `#C2CAD5`);
   - padding 24 px (panel lain 16 px);
   - line-height 1,6 (token 1,5);
   - berat 700 (token 600).

   Secara perseptual F4 tidak salah: biru `#1556B0` dipakai di atas putih (7,02:1), bukan di atas mark. Namun panel F4 akan terlihat berbeda dari panel lain.
   - Usulan untuk Sitti: ganti ke nama token asli (`--color-surface`, `--color-text`, `--color-text-secondary`, `--color-accent`, `--color-bg`), dan lepaskan border/radius/padding panel ke `layout.css`.
5. **F2: rujukan W08 #r3** untuk "informasi hover tersedia tanpa hover" perlu dicek ulang (lihat Koreksi di atas). Encoding F2 sendiri sudah memakai token, penanda pilihan, dan pola hover sesuai aturan bersama.
6. **Bahasa label pilihan:** F2 menulis "Selected", sedangkan F3 menulis "Dipilih". Pasangan teks yang sama untuk satu penanda yang sama membantu linking. Ikut keputusan bahasa tim.
7. **Luar wilayah vs nol:** kontras rendah (1,42:1) membuat perbedaan bergantung pada tepi dan legenda. Uji grayscale F2 (14 Des) dilaporkan lulus untuk kelas warna. Kasus luar wilayah vs nol perlu disebut eksplisit di uji berikutnya.
8. **Jumlah kelas choropleth:** token menyediakan 5 kelas, sedangkan fixture hanya punya 2 ambang. Ambang GTD final perlu ditetapkan Fa'iz.

## Belum diuji

- Mode grayscale dan forced-colors pada halaman gabungan.
- Pembaca layar nyata.
- Perangkat sentuh fisik.
- Proyektor.
- Firefox dan Safari.
- Data GTD final.

Semua angka kontras di atas adalah hitungan. Keterbacaan nyata dinilai lewat studi pengguna Round 1 dan Round 2.
