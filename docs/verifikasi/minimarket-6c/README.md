# Laras Mart • Tahap 6C

Toko simulasi di sisi utara Jl. Slamet Riyadi. Gambar berasal dari gim yang dijalankan di Chromium. Lihat [petunjuk bermain dan pengujian](../../../README.md#tahap-6c--minimarket).

## Dari trotoar ke kasir

![Pintu tertutup saat pemain berada di trotoar](depan.jpg)

![Pintu membuka ketika pemain mendekat](pintu.jpg)

![Lorong camilan dan sembako](lorong.jpg)

![Antrean pembeli di meja kasir](antrean.jpg)

## Belanja

[Memilih minuman](belanja.jpg) · [Keranjang](keranjang.jpg) · [Struk pembayaran](struk.jpg)

Uji memakai dompet simulasi. Tanpa saldo, tombol bayar dinonaktifkan. Setelah menerima Rp70.000 dari pekerjaan uji, pemain membeli dua teh melati, satu roti sisir dan satu kopi tubruk. Total Rp22.000. Muat ulang mempertahankan saldo Rp48.000 dan jumlah barang terbayar.

## Cahaya malam

![Bagian depan saat malam](malam.jpg)

[Kulkas](kulkas.jpg) · [Interior saat hujan](hujan.jpg)

## Sentuh

[Pintu](sentuh/pintu.jpg) · [Pilihan produk](sentuh/belanja.jpg) · [320 × 568](sentuh/keranjang-320.jpg) · [393 × 793](sentuh/keranjang-393.jpg) · [793 × 393](sentuh/keranjang-793.jpg) · [Struk](sentuh/struk.jpg)

## Beban gambar

Profil ponsel di Chromium. Jumlah segitiga pada kelompok objek toko sebelum pengujian bidang pandang kamera. Objek kota dan NPC dihitung terpisah.

| Jarak dari pintu | Kelompok gambar | Segitiga |
|---|---:|---:|
| 5 m | 14 | 38.114 |
| 20 m | 9 | 7.416 |
| 55 m | 1 | 192 |
| 215 m | 0 | 0 |

Uji MOBILE_METRICS memakai tiga kamera standar kota di Chromium 393 × 793 DPR 1, Ultra. Setiap lintasan bayangan memerlukan 238 panggilan dan 251.329 segitiga. Batas uji proyek di bawah 250 panggilan dan 260.000 segitiga. Perangkat fisik masih perlu diuji untuk mengukur FPS.
