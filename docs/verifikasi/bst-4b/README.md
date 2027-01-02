# Tahap 4B • Shift sopir BST 01

[Unduh gim dan baca panduan](../../../README.md) · [Pilih shift](shift.jpg) · [Kabin](kabin.jpg) · [Tiba di Gladag](gladag.jpg)

![BST menuju Radya Pustaka di Jalan Slamet Riyadi](jalan.jpg)

## Perjalanan di Chromium PC

Uji dimulai dengan contoh saldo 4A Rp10.000 dari satu pekerjaan becak. Jam simulasi dipercepat, lalu lintas dan lampu penyeberangan tetap aktif.

| Perjalanan | Hasil | Saldo |
| --- | --- | --- |
| Sriwedari hingga Gladag, lima halte | [Rp55.000, lima bintang](gaji.jpg) | Rp65.000 |
| Pembatalan, berganti peran dan turun | Tanpa pembayaran | Rp65.000 |
| [Lewati Radya Pustaka dan rem darurat](status.jpg) | [Rp32.500, tiga bintang](potongan.jpg) | Rp97.500 |

Gaji baru masuk setelah penumpang turun di Gladag. Pada perjalanan pertama, durasi 8 menit 35 detik dikurangi kompensasi antrean 4 menit 35 detik. Waktu bersih 4 menit memenuhi target 4 menit 30 detik. [Riwayat dompet](riwayat.jpg) memuat pemasukan BST dan becak. Kunci simpanan 4A tetap utuh setelah halaman dimuat ulang.

## Emulasi sentuh Chromium

| Ukuran | Menu dan kabin HTML mandiri | Perjalanan web |
| --- | --- | --- |
| 393 × 793 | [Rute BST](bus-potret.jpg) · [Mulai](shift-potret.jpg) | [Mengemudi](mengemudi.jpg) · [Gaji](gaji-393.jpg) · [Riwayat](riwayat-potret.jpg) |
| 793 × 393 | [Mulai](shift-793.jpg) · [Kabin](kabin-793.jpg) | [Gaji](gaji-793.jpg) |
| 320 × 568 | [Mulai](shift-320.jpg) | [Gaji](gaji-320.jpg) |
| 568 × 320 | [Mulai](shift-568.jpg) · [Kabin](kabin-568.jpg) | [Gaji](gaji-568.jpg) |

![Laporan gaji saat layar pendek](gaji-568.jpg)

Dalam versi web, sentuhan menahan **Maju** dari Sriwedari hingga Gladag. Laporan diperiksa setelah rotasi layar. Ketuk **Riwayat**, kembali ke laporan, lalu ketuk **Turun di Gladag**. Pada layar pendek, gulir riwayat untuk kembali ke laporan.

Untuk HTML mandiri, Playwright menyajikan isi berkas dengan jaringan dimatikan. Uji mencakup kedua pintasan, mulai shift, status perjalanan dan konfirmasi pembatalan. Chromium Cloud memblokir pembukaan langsung melalui `file://`. Belum diuji di ponsel fisik.
