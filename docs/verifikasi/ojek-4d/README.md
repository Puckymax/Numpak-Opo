# Tahap 4D • Ojek online

![Motor Matic membawa penumpang di Ngarsopuro](melaju.jpg)

## Perjalanan PC

[Pilih order](order.jpg) · [Jemput](jemput.jpg) · [Penumpang naik](boncengan.jpg) · [Order aktif](aktif.jpg) · [Tiba](tujuan.jpg) · [Struk](struk.jpg) · [Riwayat](riwayat.jpg)

Chromium 1184 × 708. Lima order dijalankan berurutan dengan jam simulasi dipercepat. Pengendali uji menggunakan gas, arah dan rem di lajur permainan. B untuk jemput dan antar. Saldo awal Rp65.000 berasal dari contoh transaksi BST dan becak.

| Rute | Tarif | Tip | Nilai |
| --- | ---: | ---: | ---: |
| Sriwedari → Danar Hadi | Rp8.000 | Rp2.000 | 5 |
| Ngarsopuro → Masdon Library | Rp7.500 | Rp1.000 | 4 |
| Pasar Pon → Gladag | Rp10.500 | Rp2.000 | 5 |
| Radya Pustaka → Ngarsopuro | Rp12.000 | Rp0 | 3 |
| Danar Hadi → Gladag | Rp16.500 | Rp2.000 | 5 |

Saldo Rp126.500 pulih setelah muat ulang. Benturan memengaruhi tip pada rute kedua dan keempat. Membatalkan order atau menekan B lagi setelah membayar tidak menambah pendapatan. Tarif dan rute ini adalah simulasi.

## Kontrol sentuh dan HTML mandiri

[Menu](order-sentuh.jpg) · [Berboncengan](boncengan-sentuh.jpg) · [Struk](struk-sentuh.jpg) · [Riwayat campuran](riwayat-sentuh.jpg)

Emulasi Chromium 393 × 793. Gas disentuh dan dilepas dalam uji pembatalan. Pada perjalanan penuh, pemilihan order, jemput dan antar memakai ketukan, sedangkan pengendali uji mengatur laju dan arah. Ngarsopuro → Masdon Library tanpa benturan menghasilkan Rp9.500 sekali. Saldo Rp74.500 pulih saat dimuat ulang.

Dengan jaringan dinonaktifkan, Playwright menyajikan HTML mandiri dari dist ke Chromium. Pemeriksaan ini mencakup menu, kartu jemput, jarak terlalu jauh, status, pembatalan dan saldo. Lihat [393 × 793](jemput-393.jpg), [793 × 393](jemput-793.jpg), [568 × 320](jemput-568.jpg) dan [320 × 568](jemput-320.jpg). Akses langsung melalui file:// dan iPhone fisik belum diuji.

## Ulangi verifikasi

Jalankan `npm run build` dan `npm start`. Di terminal kedua jalankan perintah berikut.

```sh
OFFLINE=1 node --test *.test.mjs
OJEK=1 SHOTS=screenshots/ojek node journey.mjs
OJEK=1 OJEK_TOUCH=1 SHOTS=screenshots/ojek-sentuh node journey.mjs
OFFLINE=1 OJEK_ONLY=1 SHOTS=screenshots/ojek-offline node smoke.mjs
for mode in JOBS SHIFT DUTY BATARA TRANSFER; do env "$mode=1" node journey.mjs || exit 1; done
node verify-offline.mjs docs/Numpak-Opo.html
```
