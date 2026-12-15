# Tugas evaluasi

**Versi:** tasks-0.2-review
**Status:** kunci dari Data PIC telah diterima; menunggu pilot dan penetapan versi Round 1.

Tugas menggunakan agregat GTD START-UMD/gtd v3, July 2018 Release. Build pilot yang diarahkan Build Lead adalah `2c04728`. Versi final tugas ditetapkan setelah pilot selesai dan build Round 1 dikonfirmasi. Instruksi di bawah tidak menyebut kontrol atau membocorkan jawaban.

## A. Wilayah dan negara tertinggi

> Selama 2010 sampai 2017, wilayah mana yang memiliki jumlah insiden tercatat tertinggi di dunia dan berapa jumlahnya? Di Asia Tenggara, negara mana yang tertinggi dan berapa jumlahnya? Jika ada nilai tertinggi yang sama, sebutkan semuanya.

T1 menilai nama dan total wilayah tertinggi secara global. T2 menilai nama dan total negara tertinggi dalam Asia Tenggara, termasuk semua nilai seri. Wilayah target T2 disebutkan langsung agar jawabannya tidak bergantung pada keberhasilan T1. Label Asia Tenggara pada dashboard adalah **Southeast Asia**.

## B. Perubahan antartahun

> Untuk Indonesia, berapa jumlah insiden tercatat pada 2010 dan 2017? Apakah nilai akhirnya lebih tinggi, lebih rendah, atau sama, dan berapa selisihnya?

Komponen penilaian adalah nilai 2010, nilai 2017, dan arah/selisih. Selisih dihitung sebagai nilai 2017 dikurangi nilai 2010. Kesimpulan dibatasi pada kedua endpoint, bukan perubahan terus-menerus selama periode.

## C. Angka dan ketersediaan data

> Untuk Indonesia pada periode 1993 sampai 2017, berapa jumlah insiden tercatat pada 2017? Lalu periksa 1993: apakah datanya tersedia, dan apakah jumlah insidennya dapat dinyatakan nol? Jelaskan alasannya.

Y1 menilai angka dan status 2017. Y2 menilai status 1993 serta pembedaan data tidak tersedia dari nol. Periode C berbeda dari A/B agar kedua tahun dapat diakses. Penilaian mengikuti kunci independen, bukan hasil pembacaan dashboard saja.

Agregat pada kandidat pilot tidak memiliki baris nol eksplisit. Penggunaan nol nyata tidak diuji sebagai kasus peserta pada rancangan ini; cakupan tersebut tetap dicatat melalui tes teknis sintetis. Ketiadaan baris tidak dijadikan nol.

## Pertanyaan setelah setiap tugas

> Seberapa mudah atau sulit tugas ini? Pilih angka 1 sampai 7: 1 sangat sulit dan 7 sangat mudah.

## Catatan fasilitator

Mulai setiap tugas dari kondisi bawaan yang sama sesuai plan.md. Baca instruksi persis tanpa menunjuk dropdown, tabel, titik grafik, atau tooltip. Catat subjawaban secara terpisah: A/T1, A/T2, B/awal, B/akhir, B/arah_selisih, C/Y1, C/Y2.

Kunci internal berada pada answer-key.csv dan tidak diberikan kepada peserta. Fa’iz telah menyampaikan kunci setiap komponen berdasarkan perhitungan SQLite langsung dari CSV sumber. Metode dan catatan sumber berada pada answer-key-source.md; kunci tidak ditunjukkan kepada peserta. Jika pilot memerlukan perubahan, beri versi baru dan gunakan instruksi serta rubrik yang sama pada kedua putaran resmi.
