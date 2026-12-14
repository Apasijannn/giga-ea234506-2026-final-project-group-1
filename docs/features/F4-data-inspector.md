# F4 — Ringkasan dan tabel tahunan

PIC: Sitti Aminah (@Penelo-page), BANGKUBEHIND. Branch: `fp/04-data-inspector`.

Dokumen ini menjelaskan implementasi F4 pada kode yang diperiksa 15 Desember 2026 WIB. Acuan fitur adalah Mode A dalam `FP-Track-D-Wireframe-dan-Pembagian-Tugas.md`. Kontrak store/query mengacu pada pembaruan core `d24adc2` yang masuk melalui merge `f9a83f2`. Dokumentasi ini tidak menyatakan dashboard atau studi pengguna sudah selesai.

## Pertanyaan dan scope

F4 menjawab: berapa jumlah insiden tercatat selama periode aktif dan pada tahun pilihan, serta apakah nilai tahun tersebut tersedia? Angka nol eksplisit berbeda dari observasi tidak tersedia.

Panel menampilkan nama lokasi, periode, total teramati beserta cakupannya, peringkat negara pada lingkup aktif, pemilih tahun detail, jawaban tahun persisten, dan tabel HTML kronologis. Tanpa negara terpilih, ringkasan mengikuti wilayah atau global, tanpa peringkat negara. Tabel dapat dilipat tanpa menyembunyikan ringkasan atau jawaban tahun.

F4 tidak mengambil JSON, menghitung ulang total/ranking, melengkapi kalender, mengubah filter negara/wilayah/periode, atau menyentuh DOM fitur lain. Pemilihan negara tetap hanya melalui dropdown F3. Data sintetis hanya berada dalam pengujian dan preview.

## File milik Sitti

| Path | Fungsi |
|---|---|
| `dashboard-2d/web/features/data-inspector/model.mjs` | Adapter snapshot bersama dan model presentasi murni |
| `dashboard-2d/web/features/data-inspector/view.mjs` | Panel, tabel, kontrol, lifecycle, dan aksi |
| `dashboard-2d/web/features/data-inspector/style.css` | Styling lokal dengan prefix `.f4-inspector` |
| `dashboard-2d/web/core/accessibility.mjs` | Utilitas satu pengumuman status untuk aplikasi |
| `tests/data-inspector/model.test.mjs` | Kasus model lokal |
| `tests/data-inspector/store-compat.test.mjs` | Kompatibilitas dengan store/query aktual |
| `tests/data-inspector/f5-compat.test.mjs` | Kompatibilitas dengan fungsi seri dan model F5 aktual |
| `tests/data-inspector/snapshots.mjs` | Snapshot sintetis lokal F4 |
| `tests/data-inspector/preview.html`, `preview.mjs` | Preview pengembangan F4 |
| `tests/data-inspector/dom-checks.html`, `dom-checks.mjs` | Pemeriksaan perilaku DOM |
| `docs/features/F4-data-inspector.md` | Catatan fitur dan handoff ini |

File store/query dan tes core tetap milik Dayyan. F4 menggunakan file tersebut tanpa mengubahnya. Integrasi halaman dan fungsi seri tahunan tetap dikoordinasikan dengan Aditya.

## Kontrak yang sudah tersedia

`createStore()` menyediakan `getSnapshot()`, `dispatch(action)`, dan `subscribe(listener)`. Snapshot core memiliki `loadState`, `state`, `rangeError`, `notice`, `meta`, `regions`, `countries`, `countrySummaries`, `regionTotals`, `globalTotal`, dan `activeRows`.

Adapter `fromSharedSnapshot(snapshot, annualSeries)` memetakan:

| Masukan core | Pemakaian F4 |
|---|---|
| `countrySummaries` | Total, identitas, periode, status, dan peringkat negara terpilih |
| `regionTotals` | Total/status wilayah bila negara tidak dipilih |
| `globalTotal` | Total/status global bila wilayah dan negara tidak dipilih |
| `regions` | Label wilayah dan lingkup peringkat |
| `state` | Konteks lokasi, periode, dan tahun detail |
| `rangeError` | Status filter tidak valid; tidak menampilkan jawaban lama |
| `loadState` | Loading, error dengan retry, atau ready |
| `meta.coveredYears` | Batas cakupan kalender untuk penjelasan total periode |

`rankScope: null` pada ringkasan negara berarti global; ID wilayah dipetakan ke label wilayah. ID lokasi pada implementasi F4 saat ini berupa string atau `null`; jika loader/data akhir memakai tipe lain, sepakati penyesuaiannya dengan pemilik kontrak.

Query menilai `status: complete` terhadap tahun sumber yang tercakup. Bila kalender periode masih memiliki tahun sumber yang hilang, F4 menyajikan total periode sebagai cakupan parsial dengan penjelasan. Nilai total dan ranking tidak berubah. Cakupan global tidak membuktikan observasi tersedia untuk setiap negara.

`notice` seperti penghapusan negara/tahun dikelola oleh aplikasi. F4 tidak membuat pengumuman terpisah yang menyaingi status bersama.

## Batas integrasi seri tahunan F5

**Fungsi `buildAnnualSeries` dan model F5 sudah diuji bersama F4**, mengikuti model Aditya pada commit `bba28b6`. Tampilan F5 dan pemasangan di aplikasi bersama belum terintegrasi. `activeRows` adalah agregat input query, bukan kalender lengkap. F4 tidak mengubahnya menjadi seri sendiri.

Aplikasi memasok objek hasil `buildAnnualSeries` yang sama kepada F4 dan F5, dalam konteks filter dan versi data yang sama:

```js
{
  status: 'ready', // ready | no-observations | invalid-input
  series: [
    { year: 1992, incidents: 8 },
    { year: 1993, incidents: null },
    { year: 1994, incidents: 12 },
    { year: 1995, incidents: 24 }
  ]
}
```

Contoh tersebut sintetis. Adapter F4 menerima shape aktual Aditya tanpa mengubah fungsi F5. `invalid-input` atau wrapper/status yang tidak konsisten memblokir jawaban numerik. `no-observations` tetap menampilkan tahun/status jika kalender valid. Array lama dengan coverage eksplisit tetap didukung untuk preview lokal F4.

Baris F5 belum memiliki metadata cakupan per negara. F4 menandai nilai tahunan non-null untuk satu negara sebagai tersedia. Untuk wilayah/global, nilai non-null tanpa metadata cakupan diberi penjelasan bahwa kelengkapan seluruh negara belum terkonfirmasi. Nilai tidak diubah. Metadata `coverage`/`reason` eksplisit pada baris, bila kelak dipasok melalui keputusan kontrak bersama, dipertahankan dan divalidasi.

**Blocker aplikasi:** `runQuery` saat ini belum menghasilkan `annualTotals` (satu baris per tahun pada scope aktif) yang dibutuhkan `buildAnnualSeries`. Jangan memasukkan banyak baris country-year dari `activeRows` langsung ke fungsi tersebut pada scope wilayah/global karena tahun duplikat ditolak. Dayyan/Aditya perlu menyediakan agregasi tahunan bersama; F4 tidak menambahkan agregasi sendiri.

Aturannya:

- Tepat satu baris setiap tahun pada rentang inklusif; F4 mengurutkan salinan, bukan membuat tahun baru.
- Pada masukan F4 yang membawa metadata cakupan, `complete`/`partial` memakai integer aman nonnegatif; `unavailable` wajib `incidents: null`. Untuk hasil F5 tanpa metadata tersebut, adapter menerapkan batas interpretasi yang dijelaskan di atas.
- `0` hanya bila terkonfirmasi; baris hilang tidak menjadi nol.
- `reason` opsional, berdasarkan metadata yang diketahui; tanpa alasan, tampilkan bahwa ketersediaan belum dapat dipastikan.
- Seri berisi seluruh `null` tetap dapat menampilkan tabel status bila ringkasan dan kalender valid.
- `detailYear: null` menampilkan petunjuk memilih tahun, dengan ringkasan periode tetap terlihat.
- Seri belum tersedia/tidak lengkap menghasilkan pesan kontrak, bukan fallback fixture. Pada kondisi ini implementasi sekarang belum menampilkan ringkasan ready. Pasok kalender lengkap agar panel siap dirender.
- App wajib mencegah seri lama dipasangkan dengan snapshot baru. Model memvalidasi kalender/nilai, tetapi baris seri belum membawa ID konteks atau versi data untuk mendeteksi seri negara lain dengan kalender identik.

## API dan contoh pemasangan

`deriveModel(snapshot)` menghasilkan model tanpa DOM atau dispatch. Untuk snapshot core, gunakan adapter eksplisit atau lampirkan `annualSeries` pada salinan snapshot; keduanya didukung. `mount(root, dispatch)` mengembalikan `render(model)` dan `destroy()`.

Contoh berikut hanya panduan untuk Build Lead; bukan perubahan terhadap `app.mjs` milik Aditya:

```js
import { fromSharedSnapshot, deriveModel } from './features/data-inspector/model.mjs';
import { mount } from './features/data-inspector/view.mjs';

// rootF4 disediakan halaman bersama. store adalah satu store aplikasi.
const inspector = mount(rootF4, store.dispatch);

function renderF4(snapshot, annualSeriesForCurrentContext) {
  // annualSeriesForCurrentContext adalah hasil buildAnnualSeries({
  //   startYear, endYear, annualTotals
  // }) yang sama dengan masukan deriveModel F5.
  const input = fromSharedSnapshot(snapshot, annualSeriesForCurrentContext);
  const model = deriveModel(input);
  inspector.render(model);
  return model.announcement;
}

// App memanggil renderF4 pada setiap perubahan snapshot,
// dengan seri yang sama yang dipasok ke F5.
// Saat aplikasi dilepas:
// inspector.destroy();
```

Impor stylesheet F4 di halaman bersama:

```html
<link rel="stylesheet" href="./features/data-inspector/style.css">
```

`createStatusAnnouncer(appStatusRegion)` di `core/accessibility.mjs` menyediakan `announce(message)` dan `clear()`. App menggunakannya untuk satu ringkasan per transaksi; jangan membuat lima live region atau membacakan semua tabel. Utilitas mengabaikan pesan identik yang berturut-turut.

F4 mengirim:

```js
{ type: 'SET_DETAIL_YEAR', detailYear: 1995 }
{ type: 'SET_DETAIL_YEAR', detailYear: null }
{ type: 'RETRY' } // tombol kegagalan data; target default store adalah data
```

Render tidak dispatch ulang. Store menghapus tahun di luar periode, mengelola reset, dan menolak aksi tidak sah. Retry geometri tidak memblokir F4 ketika data analitis tetap siap.

Format angka saat ini `Intl.NumberFormat('id-ID')`. CSS memakai alias `--surface`, `--text`, `--text-secondary`, `--selection`, `--background`, dengan fallback warna MD. Cocokkan formatter milik Sultan dan nama token aktual saat integrasi tanpa menimpa file miliknya.

## Interaksi dan aksesibilitas

- Label eksplisit pada pemilih tahun; nilai option dikonversi dari string ke number, pilihan kosong menjadi `null`.
- Tabel memakai caption, header kolom, dan header baris tahun. Tahun tanpa observasi tetap memiliki baris.
- Pemilihan dan ketersediaan merupakan dua status berbeda: tahun aktif dapat tetap tidak tersedia.
- Baris dipilih ditandai secara visual, teks tombol “Dipilih”, dan `aria-pressed`; tidak bergantung pada warna saja.
- Tombol dan kontrol native dapat dioperasikan lewat keyboard. Fokus terlihat.
- Elemen tombol dipakai ulang bila kalender tidak berubah, sehingga fokus dan keadaan lipatan bertahan.
- Bila tahun tombol yang sedang fokus hilang dari kalender, fokus beralih ke pemilih tahun.
- Ketika loading/error menyembunyikan kontrol yang sedang fokus, fokus beralih ke pesan. Pemulihan melalui retry mengembalikan fokus ke pemilih bila tombol retry masih memegang fokus.
- Jawaban lama dihapus dari DOM saat status tidak ready. String sumber ditulis dengan `textContent`.
- `destroy()` melepas panel dan handler milik F4, tanpa menghapus anak root lain.

Dukungan tersebut telah diperiksa secara struktural/perilaku DOM, bukan sertifikasi aksesibilitas atau bukti pengujian screen reader nyata.

## Alasan encoding dan materi kuliah

Tabel dan teks dipilih untuk membaca nilai tepat, sementara F5 memperlihatkan pola temporal. Baris kronologis dan angka rata kanan/tabular memudahkan pemindaian. Total periode dipisahkan dari nilai tahun agar kedua angka tidak tertukar. Tabel dapat dilipat untuk menghemat ruang; informasi jawaban tetap persisten. Trade-off: tabel memerlukan ruang dan pemindaian lebih banyak daripada grafik untuk membaca pola panjang.

Pemetaan akademis di bawah mengikuti ringkasan dalam MD tim:

| Materi | Penerapan |
|---|---|
| W05 / Ware 10 | Koordinasi tampilan lewat state yang sama, tanpa menduplikasi kontrol negara |
| W09 / Ware 9–11 dalam spesifikasi F4 | Teks, satuan, tahun, dan konteks diletakkan berdekatan untuk mengurangi beban memori |
| Ware 6 dalam spesifikasi F4 | Pengelompokan ringkasan dan tabel; penanda tahun aktif |
| W11 | Struktur semantik, navigasi, kontrol berlabel, dan jalur nonvisual |
| W13 | Periksa tampilan valid, kesesuaian data/pertanyaan, lalu keterbacaan |
| W14 | Nyatakan cakupan dan ketidaktersediaan; jangan menyimpulkan nol atau kelengkapan tanpa bukti |

Ini bukan kutipan langsung dari Ware. Halaman kuliah yang dicoba sebelumnya tidak dapat diakses, dan bab/halaman buku belum diverifikasi langsung. Review akademis dengan Sultan dan pengecekan sumber primer masih perlu dilakukan; jangan menambah kutipan/nomor halaman yang belum diperiksa.

## Pengujian dan reproduksi

Dari root repository:

```sh
node --test tests/core/*.test.mjs tests/data-inspector/*.test.mjs tests/temporal-analysis/*.test.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Jika Node Homebrew laptop gagal karena dependensi `simdjson`, runtime alternatif yang tersedia saat pemeriksaan:

```sh
/Applications/ChatGPT.app/Contents/Resources/node --test tests/core/*.test.mjs tests/data-inspector/*.test.mjs tests/temporal-analysis/*.test.mjs
```

Runtime pemeriksaan: Node v24.22.3. Hasil pada 15 Desember 2026: **87 tes lulus**, terdiri dari 32 tes core milik Dayyan, 25 tes model F4, 12 tes kompatibilitas store, 9 tes kompatibilitas model F4/F5, dan 9 tes model F5 milik Aditya. Tes F4/F5 memanggil fungsi seri dan model F5 aktual dengan data sintetis, serta memeriksa perubahan tahun melalui store. Tes store awal tetap memakai array sintetis untuk kompatibilitas batas lokal. Ini bukan bukti integrasi view F5 atau pengujian data asli.

Buka `http://127.0.0.1:8000/tests/data-inspector/preview.html` untuk preview. Buka `http://127.0.0.1:8000/tests/data-inspector/dom-checks.html` untuk pemeriksaan DOM di browser. Hentikan server dengan Ctrl+C. File HTML ES modules perlu server, bukan dibuka dengan `file://`.

Sebelas pemeriksaan DOM sebelumnya lulus pada emulator happy-dom dan kemudian pada Safari melalui halaman pemeriksaan DOM. Alat emulator hanya sementara di workspace pengembangan, bukan dependensi produksi. Preview Safari juga diperiksa untuk nilai A/1995, nol B/1995, tahun tidak tersedia, tabel, dan error/retry. Pemeriksaan mencakup struktur tabel, dispatch, perubahan dari luar, fokus/lipatan, nol eksplisit, error/retry, label sebagai teks aman, scope global, cleanup, dan pengumuman. Ini tidak membuktikan layout, sentuhan, screen reader, atau integrasi F5 nyata. Preview menggunakan snapshot lokal dan simulasi aksi F5, bukan store aplikasi produksi.

Angka penerimaan sintetis: A/periode = 44, A/1995 = 24, B/1995 = 0, C/1992 dan A/1993 tidak tersedia; R = 64 dan global = 74. Jangan menyebut angka ini statistik GTD.

## Checklist integrasi dan pekerjaan tersisa

- [x] Sesuaikan adapter dan uji model F4 dengan shape hasil seri F5 aktual.
- [ ] Pasok satu hasil seri bersama ke kedua view lewat aplikasi; lengkapi agregasi `annualTotals` bersama Dayyan/Aditya.
- [ ] Pasang root, lifecycle render, CSS, serta satu pengumuman status di app bersama.
- [ ] Uji pemilihan tahun dua arah F4/F5; perubahan negara/wilayah/periode; reset dan retry.
- [ ] Cocokkan formatter, token, serta angka/ranking dengan F2/F3.
- [ ] Verifikasi hasil terhadap data asli dan hitungan independen dari Data PIC.
- [ ] Periksa keyboard dan screen reader nyata, sentuhan, layar sempit, zoom, kontras, grayscale, dan proyektor.
- [ ] Review justifikasi akademis dan catat sumber yang benar-benar diperiksa.
- [ ] Siapkan protokol sebelum pilot/studi, lalu catat temuan dan revisi nyata. Persiapan evaluasi ditunda pada tahap dokumentasi ini.

Dokumen ini tidak mencatat hasil studi, data peserta, deployment, atau keberhasilan integrasi yang belum dilakukan. Hanya aset produksi yang layak dipublikasikan; jangan sertakan fixture, identitas peserta, atau data mentah pada hosting.
