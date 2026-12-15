# F3: Dropdown negara, peringkat, dan tabel negara

PIC: Sultan Hamdi (@sultanhamdi), BANGKUBEHIND. Branch: `fp/03-country-ranking`.
Kode: `dashboard-2d/web/features/country-ranking/`. Tes: `tests/country-ranking/`.

Dokumen ini menjelaskan keadaan kode pada 15 Desember 2026 WIB, dengan acuan Mode A di `FP-Track-D-Wireframe-dan-Pembagian-Tugas.md`. Dashboard belum terintegrasi penuh dan studi pengguna belum dilakukan. Semua angka contoh di sini berasal dari data **sintetis**, bukan GTD.

## Pertanyaan

Negara mana yang paling banyak mencatat insiden dalam wilayah dan periode pilihan, dan di mana posisi negara terpilih dibanding negara lain?

Metrik F3 adalah **jumlah insiden tercatat**. Metrik ini tidak mengukur kematian, risiko per kapita, maupun penyebab.

## Data dan transformasi

- F3 membaca `countrySummaries` dari snapshot bersama (`core/query.mjs`, Dayyan). F3 **tidak menghitung ulang** total maupun peringkat, sehingga angkanya sama dengan tooltip F2 dan ringkasan F4.
- Lingkup ranking: wilayah dan periode aktif, **sebelum** filter negara. Memilih negara tidak mengubah urutan, skala, atau negara pembanding.
- Metode seri mengikuti query: competition ranking (1, 1, 3), dengan negara seri diurutkan secara alfabetis.
- Status nilai:

| Status | Arti | Tampilan F3 |
|---|---|---|
| Teramati (`total > 0`) | Ada baris insiden | Batang, angka, peringkat |
| Nol eksplisit (`total = 0`) | Nol yang terverifikasi | Batang panjang nol, angka "0", tetap diberi peringkat |
| Tidak tersedia (`total = null`) | Tidak ada observasi | Tanpa batang dan tanpa peringkat; muncul di tabel sebagai "Tidak tersedia"; negara tetap bisa dipilih |
| Cakupan parsial (`status = 'partial'`) | Sebagian tahun periode tidak tercakup | Angka tetap ditampilkan, ditambah catatan "Cakupan parsial" |

- `deriveModel(snapshot)` di `model.mjs` adalah fungsi murni. Fungsi ini hanya menyusun baris tampilan: Top 10, catatan pemotongan, baris tabel, opsi dropdown, dan pemberitahuan. Snapshot tidak diubah.

## Tampilan

- **Dropdown "Negara"** (`<select>` native berlabel) berada di slot kontrol F3. Pilihannya "Semua negara" ditambah negara di wilayah aktif, diurutkan alfabetis. Keanggotaan wilayah diambil dari seluruh dataset, sehingga negara yang tidak punya data pada periode aktif tetap bisa dipilih. Nilai dropdown selalu dirender dari state store.
- **Batang horizontal dari baseline nol.** Panjang batang linear terhadap jumlah insiden, dengan `xMax` sama dengan nilai tertinggi dalam lingkup. Nama negara ditulis horizontal dan boleh dibungkus ke baris berikutnya. Angka ditulis rata kanan dengan `tabular-nums`. Warna mark netral `#7186A3`.
- **Satu baris per negara, dua tingkat:** `#peringkat | nama | Dipilih` di atas, lalu `batang | angka` di bawahnya.
- **Top 10 beserta seri.** Semua negara yang seri di peringkat ke-10 ikut ditampilkan, diikuti catatan "Menampilkan N dari M negara berperingkat… Daftar lengkap ada di tabel." Bila negara terpilih berada di luar Top 10, negara itu ditampilkan setelah tanda `⋯` dengan peringkat aslinya.
- **Negara terpilih** ditandai outline gelap `#172B4D` dengan celah putih 1 px, nama tebal, dan teks "Dipilih". Pilihan tidak ditandai dengan warna saja.
- **Tabel lengkap** berada di dalam `<details>` berjudul "Semua negara di [wilayah]". Kolomnya Peringkat, Negara, Insiden, Wilayah, dilengkapi `<caption>` yang menyebut lingkup dan periode, serta `<th scope>`. Negara tidak tersedia diletakkan setelah negara berperingkat. Tabel bisa dibaca tanpa mengubah pilihan.
- **Pesan status:**
  - loading: "Memuat data…";
  - error: "Data gagal dimuat, jadi peringkat tidak ditampilkan.";
  - ranking kosong: "Tidak ada data teramati untuk … pada …".

  Pada loading dan error, semua angka lama dikosongkan dan dropdown dinonaktifkan.
- **Pemberitahuan negara:** ID tidak dikenal, negara di luar lingkup, atau negara tanpa data pada periode aktif.

## Aksi

| Tindakan pengguna | Hasil |
|---|---|
| Mengganti pilihan dropdown Negara | Tepat satu `{ type: 'SET_COUNTRY', countryId }`; "Semua negara" mengirim `countryId: null` |
| Klik atau ketuk batang atau baris tabel | Tidak ada aksi. Batang dan baris tidak punya `cursor: pointer` maupun `tabindex` |
| Membuka atau menutup tabel | Hanya membuka atau menutup tabel; state tidak berubah |

F3 adalah **satu-satunya** pengirim `SET_COUNTRY`. Saat wilayah diganti dan negara terpilih berada di luar wilayah baru, store menghapus pilihan itu (`notice COUNTRY_CLEARED`). Pengumumannya dipegang `app.mjs`. F3 tidak memakai `aria-live` sendiri.

## Jalur keyboard dan nonvisual

- Urutan Tab di dalam F3: dropdown Negara, lalu ringkasan tabel. Hanya dua elemen ini yang bisa difokus.
- Batang bersifat `aria-hidden`. Untuk setiap negara, pembaca layar mendengar urutan "#1 Negara A 44 insiden Dipilih", dengan spasi antar-bagian agar angka tidak menempel pada nama.
- Daftar batang memakai `<ol role="list">`, sehingga jumlah item diumumkan.
- Tabel adalah jalur nonvisual lengkap. Negara tanpa geometri peta hanya bisa dibaca lewat F3 dan F4, sehingga tabel memuat semua negara dalam lingkup.
- Elemen `select` dan `details` dibuat sekali. Render ulang tidak menghilangkan fokus dan tidak menutup tabel.

## Integrasi (untuk Build Lead)

```js
import { deriveModel } from './features/country-ranking/model.mjs';
import { mount } from './features/country-ranking/view.mjs';

const f3 = mount(roots.f3, store.dispatch);   // roots.f3 = { controls, content }
store.subscribe(snapshot => f3.render(deriveModel(snapshot)));
```

Stylesheet yang perlu dimuat: `styles/tokens.css`, `styles/layout.css`, `features/country-ranking/style.css`.
`index.html` sudah punya `<h2 id="f3-heading">`, jadi judul dinamis F3 memakai `<h3>`.
`mount()` mengganti isi kedua slot, sehingga teks placeholder di `index.html` hilang begitu F3 dipasang.

### Gladi integrasi (15 Des 2026)

Gladi dilakukan di worktree sementara (tidak di-commit): `origin/fp/01-time-coverage` (store, loader, dan announcer sudah tersambung), digabung dengan branch F3, ditambah patch dua baris di `app.mjs` dan dua `<link>` di `index.html`. Data yang dipakai adalah fixture sintetis yang disalin ke `dashboard-2d/web/data/dashboard.json`. Hasilnya di Chromium:

| Pemeriksaan | Hasil |
|---|---|
| Merge F3 ke branch F1 | Tanpa konflik |
| F3 tampil dengan loader dan store asli | Ya, A 44 #1, B 20 #2, C 10 #3 (parsial); konsol bersih |
| Pilih negara lewat dropdown | Tanda "Dipilih" pindah, urutan tetap, fokus tetap di dropdown |
| Ganti periode lewat F1 asli (1995) | F3 ikut berubah: A 24, C 3, B 0 #3, dan B tetap terpilih |
| Periode 1993 | Ranking kosong + pemberitahuan B tidak tersedia, bukan error |
| Data gagal dimuat | Angka dikosongkan, dropdown dinonaktifkan, tabel disembunyikan; tombol retry dari app muncul |
| Retry setelah data tersedia | F3 kembali lengkap |
| Ponsel 360 px | Tidak ada gulir horizontal |

Yang belum bisa diuji: interaksi dengan F2/F4/F5 di halaman yang sama (belum dipasang di `app.mjs`), pengumuman `COUNTRY_CLEARED`, dan data GTD asli (`dashboard-2d/web/data/dashboard.json` belum ada di branch mana pun).

## Preview dan tes

Jalankan `python -m http.server 8765 --bind 127.0.0.1` dari root repo, lalu buka:

- `http://127.0.0.1:8765/tests/country-ranking/preview.html`: 9 skenario sintetis memakai store dan query asli. Preview punya kontrol simulasi wilayah dan periode (pengganti F1/F2, hanya ada di preview) serta log aksi. Skenario bisa dibuka langsung lewat hash URL, misalnya `#large-outside-top`.
- `http://127.0.0.1:8765/tests/country-ranking/view.test.html`: tes view di browser.

Tes Node: `node --test "tests/**/*.test.mjs"`.

| Berkas | Jumlah | Hasil (15 Des 2026) |
|---|---:|---|
| `tests/country-ranking/model.test.mjs` | 29 | Lulus |
| `tests/country-ranking/store-integration.test.mjs` (store + query asli) | 10 | Lulus |
| `tests/country-ranking/preview-scenarios.test.mjs` | 11 | Lulus |
| `tests/country-ranking/view.test.mjs` | 2 | Lulus |
| `tests/country-ranking/cross-panel.test.mjs` (F3 vs model F2 dan adapter F4) | 10 + 1 todo | Lulus; todo = temuan cakupan parsial di bawah |
| `tests/country-ranking/view.test.html` (Chromium lewat Playwright) | 27 | Lulus |
| `tests/format/format.test.mjs` (`core/format.mjs`) | 14 | Lulus |

Kasus penerimaan yang dicakup:

- R 1992–1995: A 44 #1, B 20 #2.
- Semua wilayah: A, B, C 10 #3.
- Seri A = B = 20 (keduanya #1).
- Nol eksplisit B 1995 (#3).
- C 1992 tidak tersedia, tetap bisa dipilih.
- Ranking kosong pada 1993, yang berbeda dari error.
- ID negara tidak dikenal.
- Memilih negara tidak mengubah urutan maupun `xMax`.
- Seri di peringkat 10 dan negara terpilih di luar Top 10.
- Nama negara panjang muat pada lebar 312 px.
- Klik batang tidak menghasilkan aksi.
- Total, status, dan peringkat sama di F2, F3, dan F4 pada enam skenario; `SET_COUNTRY` tidak mengubah warna peta, urutan, maupun skala.
- Satu perubahan dropdown menghasilkan tepat satu `SET_COUNTRY`.

**Belum diuji:** pembaca layar nyata (NVDA atau VoiceOver), perangkat sentuh fisik, Firefox dan Safari, mode grayscale dan forced-colors, data GTD final.

## Alasan encoding

Nomor bab Ware (*Information Visualization: Perception for Design*, ed. 4) mengikuti daftar bacaan di halaman kuliah, yang diperiksa 15 Des 2026. Rinciannya ada di [encoding-decisions.md](../encoding-decisions.md#rujukan).

| Keputusan | Alasan | Rujukan |
|---|---|---|
| Batang dari baseline nol, panjang linear | Panjang dibaca hampir proporsional (eksponen sekitar 1), sedangkan luas dibaca lebih kecil dari ukuran sebenarnya. Baseline nol menjaga rasio antarnegara | [W08 #r2](https://giga-iv.github.io/course/lectures/w08-ets-fix-it-carry-the-rule/index.html#r2) |
| Angka selalu dicetak | Terang dan panjang hanya memberi perkiraan; nilai pasti harus bisa dibaca | [W02](https://giga-iv.github.io/course/lectures/w02-information-and-vision/index.html#concept), Ware 3–4 |
| Satu sorotan (outline + teks), batang lain netral | Target tunggal dengan satu fitur unik ditemukan secara paralel | [W03](https://giga-iv.github.io/course/lectures/w03-visual-salience-and-chart-critique/index.html#gestalt), Ware 5–6 |
| Outline gelap, bukan biru aksen | Biru aksen hanya 1,89:1 di atas batang netral dan 1,50:1 di atas kelas peta tergelap. Outline gelap 3,79:1 di atas batang | W02, Ware 3 (diukur, lihat encoding-decisions) |
| Label horizontal, dropdown alfabetis | Nama dibaca tanpa memutar kepala, dan negara dicari berdasarkan nama, bukan posisi | Ware 9–10 (lihat catatan rujukan) |
| Urutan dan skala tetap saat negara dipilih | Identitas yang konsisten antartampilan memungkinkan pembaca menghubungkan tampilan dengan mata | [W05](https://giga-iv.github.io/course/lectures/w05-interaction-layout-view-complexity/index.html#linking), Ware 10 |
| Tabel sebagai jalur nonvisual | Struktur tabel bisa dinavigasi pembaca layar sel demi sel | [W11](https://giga-iv.github.io/course/lectures/w11-what-a-chart-gives/index.html#tree) |
| 2D, tanpa kedalaman | Data berupa perbandingan, sehingga 2D cukup | [W04](https://giga-iv.github.io/course/lectures/w04-space-objects-2d-vs-3d-decision/index.html#rule), Ware 7–8 |

### Alternatif yang tidak dipilih

- **Batang vertikal:** nama negara panjang (32 karakter) harus diputar atau dipotong.
- **Batang SVG:** label tidak bisa dibungkus, dan skala viewBox membuat teks mengecil di ponsel. Batang HTML/CSS tetap linear dari baseline yang sama dan mendapat semantik daftar secara native.
- **Klik batang untuk memilih:** akan ada dua jalur pemilihan, dan target kecil sulit diketuk. Kontrak menetapkan dropdown sebagai satu-satunya jalur.
- **Menampilkan semua negara sebagai batang:** wilayah besar menghasilkan daftar yang sangat panjang. Top 10 ditambah tabel menjaga perbandingan utama tetap ringkas.
- **Warna per wilayah:** Mode A tidak memakai warna identitas wilayah. Warna sudah dipakai untuk besaran pada peta.

### Trade-off

- **Jumlah mentah, bukan rasio per kapita.** Negara besar dan negara dengan banyak catatan akan mendominasi. Keterbatasan ini dinyatakan lewat metrik "insiden tercatat".
- **Top 10 memotong sisanya.** Negara di bawah peringkat 10 hanya terlihat di tabel. Pemotongan ditandai dengan catatan.
- **Jumlah batang bisa lebih dari 10** bila ada seri di batas.
- **Teks Indonesia, sedangkan `index.html` berbahasa Inggris.** Keputusan bahasa UI masih menunggu kesepakatan tim (blocker).

## Bug yang ditemukan dan diperbaiki saat pengembangan

Semua bug berikut ditemukan oleh tes pengembang, bukan studi pengguna.

- Kolom Insiden terpotong pada lebar 360 px. Diperbaiki dengan mengubah urutan kolom (Insiden sebelum Wilayah), merapatkan padding, dan membatasi `max-height` tabel hanya di layar ≥ 768 px.
- Pembaca layar membaca "#1Negara A44 insiden" tanpa jeda. Diperbaiki dengan pemisah spasi antar-bagian.
- Judul wilayah tampil sebagai "Wilayah Wilayah R". Diperbaiki dengan memakai label wilayah apa adanya.
- Nama kontrak tidak cocok dengan kode tim: `countrySummary` vs `countrySummaries`, dan root `{controlSlot, contentSlot}` vs `{controls, content}`. Disesuaikan dengan kode Dayyan dan Aditya.
- Teks cakupan sempat memakai 12 px, di bawah minimum 14 px. Dikembalikan ke 14 px.
- Ditemukan saat gladi integrasi: teks placeholder `index.html` tetap tampil di atas F3. Diperbaiki: `mount()` mengganti isi slot.
- Ditemukan saat gladi integrasi: "untuk Semua wilayah pada 1993" dan caption "…, Semua wilayah, …" memakai huruf kapital di tengah kalimat. Diperbaiki: di dalam kalimat ditulis "semua wilayah".

## Temuan integrasi untuk tim

- **Dua arti "Cakupan parsial".** Untuk periode yang memuat tahun yang tidak tercakup sumber (1993), query, F2, dan F3 menyebut A `complete` (semua tahun *tercakup* teramati), sedangkan F4 menurunkannya menjadi "Cakupan parsial" (kalender periode tidak lengkap). Negara yang sama bisa tampil "lengkap" di satu panel dan "parsial" di panel lain. Perlu satu definisi dari Dayyan, Sitti, dan Sultan. Tercatat sebagai tes `todo` di `cross-panel.test.mjs`.
- **`<style>` scaffold di `index.html` menambah padding ganda** (body 1rem di atas padding `layout.css`) dan membatasi lebar ke 72rem. Di ponsel 360 px, lebar konten panel turun ke sekitar 247 px, dan pada lebar itu kata di tabel bisa terpotong. Tanpa scaffold, lebar konten 294 px (ponsel 360 px) atau 254 px (320 px), dan keduanya lolos tes. Usulan: Aditya menghapus scaffold `<style>`.
- **Announcer app hanya mengumumkan pesan F1.** Perubahan negara dan `COUNTRY_CLEARED` belum diumumkan. Ini tanggung jawab `app.mjs`; F3 sengaja tidak memakai `aria-live`.
- **F1 mengumumkan "1995–1995"** untuk satu tahun. `formatPeriod` di `core/format.mjs` sudah menghasilkan "1995".
- **Panel F1 bertumpuk:** kartu F1 (border dan padding sendiri) berada di dalam panel kontrol `layout.css`, sehingga ada dua bingkai. Perlu disepakati dengan Fa'iz siapa yang memberi bingkai.

## Perubahan dari studi pengguna

Belum ada. Akan diisi setelah Round 1 dengan format: tugas, bukti, diagnosis, perubahan, commit, hasil uji ulang.
