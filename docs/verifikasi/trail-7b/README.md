# Tahap 7B • Merapi 125

Merapi 125 adalah rancangan enduro dua tak untuk gim. Spesifikasi, nomor kendaraan dan harga merupakan simulasi. Gambar berasal dari Chromium di Cloud. Layar sentuh menggunakan emulasi.

| Studio | Jalan Slamet Riyadi |
| --- | --- |
| [![Tampak samping](samping.jpg)](depan.jpg) | [![Pengendara di depan becak](pengendara.jpg)](pengendara-sentuh.jpg) |
| [![Lengan ayun, rantai dan gir belakang](belakang.jpg)](galeri.jpg) | [![Panel digital dan HUD menampilkan gigi 2](gas.jpg)](panel.jpg) |

## Dealer

[PC 1360 × 790](dealer-1360.jpg) · [Potret 393 × 793](dealer-393.jpg) · [Lanskap 793 × 393](dealer-793.jpg) · [Potret 320 × 568](dealer-320.jpg)

Pada HTML tanpa jaringan, penguji membatalkan pembelian di empat ukuran layar. Konfirmasi terakhir memakai saldo tepat Rp325.000 di layar 320 × 568. Saldo akhir Rp0, Laras 110 masih dimiliki dan Merapi 125 aktif.

## Gerak dan pengisian

Klik gambar PC untuk membandingkannya dengan versi sentuh.

| Tarikan gas | Pengereman |
| --- | --- |
| [![Saat berakselerasi](tarikan.jpg)](tarikan-sentuh.jpg) | [![Garpu memendek](rem.jpg)](rem-sentuh.jpg) |

Dalam uji perjalanan, penguji menahan gas 1,32 detik dan mengerem 0,23 detik. Simulasi memeriksa perpindahan garpu depan dari pemanjangan lebih dari 2 cm menjadi kompresi lebih dari 4 cm lalu kembali mendekati posisi semula. Tombol S pada layar sentuh dan Spasi pada PC memiliki daya pengereman berbeda. Suspensi merespons percepatan memanjang di permukaan jalan. Gim belum menyimulasikan medan tanah atau lompatan.

[![Pengisian RON 92 di SPBU Manahan](spbu.jpg)](spbu-sentuh.jpg)

Penguji menyiapkan saldo Rp490.000 dari tujuh pembayaran angkutan, membeli Bebek seharga Rp95.000 dan menyisakan 2.220 ml di tangkinya. Pembelian Merapi 125 seharga Rp325.000 lewat dealer menyisakan Rp70.000. Motor dikendarai dari pintu masuk SPBU menuju pompa. Pembatalan tidak memotong saldo. Setelah membeli 1 L RON 92, memuat ulang halaman memulihkan kedua motor, saldo Rp57.000, BBM Trail 5.784 ml dan BBM Bebek 2.220 ml. Motor Trail tetap aktif.

[Potret](potret.jpg) · [Lanskap](lanskap.jpg) · [Belok](belok.jpg) · [Galeri offline di layar kecil](galeri-potret.jpg)

## Uji ulang

Jalankan `npm run build` dan `npm start`, lalu buka terminal kedua.

```sh
OFFLINE=1 node --test *.test.mjs
MODELS=13 SHOTS=screenshots/7b/studio node fleet-studio.mjs
SHOTS=screenshots/7b/gallery node gallery/check.mjs
TRAIL=pc SHOTS=screenshots/7b/pc node journey.mjs
TRAIL=touch SHOTS=screenshots/7b/touch node journey.mjs
OFFLINE=1 TRAIL_ONLY=dealer SHOTS=screenshots/7b/sale node smoke.mjs
OFFLINE=1 TRAIL_ONLY=1 SHOTS=screenshots/7b/visual node smoke.mjs
```
