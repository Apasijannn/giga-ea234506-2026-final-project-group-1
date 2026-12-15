# F1 — Periode dan cakupan data

**Pertanyaan:** tahun apa yang tersedia untuk dianalisis dan berapa bagian periode pilihan yang tercakup oleh sumber? Jawabannya global; data negara tertentu tetap bisa tidak tersedia.

Satu sel berukuran sama mewakili satu tahun. Pola garis untuk celah, titik untuk tahun tersedia, dan outline untuk periode aktif. Sel tidak mengodekan jumlah insiden. Histogram akan mengulang tren F5 dan menyulitkan pembedaan nol dengan data hilang. Rujukan: Ware ed. 4, bab 3–4 (terang/warna), 5–6 (pengelompokan dan penyorotan), 10 (koordinasi tampilan). Dua dropdown native berlabel dapat dioperasikan lewat keyboard. Ringkasan dan daftar tahun hilang tetap berupa teks; strip visual tidak memiliki kontrol interaktif.

## Integrasi

- `deriveModel({ loadState, meta, state })` membaca `loadState` (`loading`, `ready`, `error`), `meta` dataset, dan `state.startYear/endYear`. Periode inklusif. Metadata rusak tidak menghasilkan jawaban atau pilihan tahun. Loader harus menolak metadata rusak sebelum mengizinkan query panel lain.
- `mount(root, dispatch)` mengembalikan `render(model)` dan `destroy()`. Aksi berbentuk `{ type: 'SET_PERIOD', startYear, endYear }` atau `{ type: 'RESET' }`. Store memvalidasi rentang, menampilkan rentang percobaan pada snapshot F1 jika terbalik, tidak menjalankan query terhadap rentang tidak valid, menghapus `detailYear` yang keluar dari periode valid, dan mengembalikan semua filter ke bawaan saat reset.
- Shell aplikasi memuat `style.css` dan memberi satu pengumuman perubahan cakupan. F1 tidak memuat data sendiri, tidak menyimpan salinan filter, dan tidak menghitung perubahan bagi panel lain. `RETRY` adalah aksi aplikasi.

## Preview dan uji

Jalankan `python -m http.server 8000 --bind 127.0.0.1` dari root repo, lalu buka `http://127.0.0.1:8000/tests/time-coverage/preview.html`. Preview memakai fixture yang ditandai sintetis dan bukan halaman produksi. Preview ini menunjukkan 3/4 tahun tersedia, 1993 saja kosong, rentang terbalik menunjukkan pesan khusus, dan Reset kembali ke 1992–1995. Uji Tab, tombol panah dropdown, dan Reset dengan Enter. Jangan perlakukan preview sebagai bukti studi pengguna atau verifikasi data GTD.

```sh
node --test tests/time-coverage/model.test.mjs
python -m unittest discover -s tests/data
```
