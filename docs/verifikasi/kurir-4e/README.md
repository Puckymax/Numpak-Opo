# Tahap 4E • Kurir Kilat Solo

![Motor Matic dengan tiga paket buku dari Gramedia](muatan.jpg)

## Empat rute di Jl. Slamet Riyadi

[Pekerjaan](pekerjaan.jpg) · [Pilihan rute](rute.jpg) · [Urutan alamat](detail.jpg) · [Ambil paket](ambil.jpg) · [Status setelah satu alamat](aktif.jpg) · [Tujuan terakhir](tiba.jpg) · [Laporan](struk.jpg) · [Dompet](riwayat.jpg)

Pengujian di Chromium 1184 × 708 memakai jam simulasi dipercepat. Pengendali uji mengatur gas, kemudi dan rem di lajur gim. Pemain harus berhenti dalam jarak 8 m pada kecepatan maksimal 0,15 m/s dan melakukan serah terima. Titik toko mengikuti posisi fasad di peta gim. Setiap jarak ruas diperiksa terhadap lintasan gim dengan interval 5 m. Nama layanan, tarif dan pengiriman bersifat fiktif.

| Toko | Alamat tujuan | Tarif | Bonus | Diterima |
| --- | --- | ---: | ---: | ---: |
| Gramedia | Danar Hadi → Ngarsopuro → Masdon Library | Rp15.000 | Rp6.000 | Rp21.000 |
| Sekutu | Bobopod | Rp6.500 | Rp2.000 | Rp8.500 |
| Kayu Manis | Pasar Pon → Masdon Library | Rp8.500 | Rp4.000 | Rp12.500 |
| Sami Luwes | Ngarsopuro → Gladag | Rp17.500 | Rp4.000 | Rp21.500 |

Delapan paket tiba utuh. Empat pembayaran menambah saldo contoh dari Rp65.000 menjadi Rp128.500. Saldo dan riwayat pulih setelah muat ulang. Menekan tombol dua kali, melayani dari jauh atau membatalkan setelah sebagian paket diserahkan tidak menghasilkan pembayaran tambahan.

## Benturan setelah serah terima

Dalam satu skenario terpisah, pengendali uji menghentikan mobil di lajur kurir setelah pengiriman pertama dari Kayu Manis. [Benturan motor dengan mobil](benturan.jpg) menurunkan [kondisi paket kedua menjadi 80%](kondisi.jpg). Paket yang sudah diterima di Pasar Pon tetap 100%. Pembatalan berikutnya tidak mengubah dompet.

## Emulasi sentuh

[Pilih rute](rute-sentuh.jpg) · [Berkendara](muatan-sentuh.jpg) · [Daftar alamat](aktif-sentuh.jpg) · [Penyerahan terakhir](tiba-sentuh.jpg) · [Struk](struk-sentuh.jpg)

Pada ukuran 393 × 793, ketukan digunakan untuk menu, gas awal, pengambilan dan penyerahan. Pengendali uji melanjutkan perjalanan ke tiap alamat. Tiga tujuan dari Gramedia menghasilkan Rp21.000 sekali. Saldo Rp86.000 pulih sesudah muat ulang.

## HTML tanpa jaringan

[320 × 568](ambil-320.jpg) · [393 × 793](ambil-393.jpg) · [568 × 320](ambil-568.jpg) · [793 × 393](ambil-793.jpg)

Playwright menyajikan HTML hasil build ke Chromium dengan jaringan dinonaktifkan. Uji khusus kurir mencakup pilihan rute, jangkauan tombol, interaksi terlalu jauh, status dan pembatalan tanpa bayaran. Akses langsung melalui file:// dan iPhone fisik belum diuji.

## Ulangi pengujian

Jalankan `npm run build` dan `npm start`, lalu gunakan terminal kedua.

```sh
OFFLINE=1 node --test *.test.mjs
COURIER=1 SHOTS=screenshots/kurir-pc node journey.mjs
COURIER=1 COURIER_TOUCH=1 SHOTS=screenshots/kurir-sentuh node journey.mjs
OFFLINE=1 COURIER_ONLY=1 SHOTS=screenshots/kurir-offline node smoke.mjs
for mode in OJEK JOBS SHIFT DUTY BATARA TRANSFER; do env "$mode=1" node journey.mjs || exit 1; done
node verify-offline.mjs docs/Numpak-Opo.html
```
