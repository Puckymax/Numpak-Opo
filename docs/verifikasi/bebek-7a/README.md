# Tahap 7A • Motor Bebek Laras 110

Gambar diambil di Chromium. Gambar sentuh memakai emulasi. Pengujian perjalanan memakai waktu simulasi dan mengendalikan gas, rem serta arah pada rute pekerjaan.

| Model dan posisi berkendara | Panel pengendara |
| --- | --- |
| [![Tiga perempat depan](depan.jpg)](samping.jpg) | [![Panel dan HUD saat melaju](gas.jpg)](panel.jpg) |
| [Tampak belakang](belakang.jpg) · [Garasi](garasi.jpg) · [Galeri offline](galeri.jpg) | [Potret](panel-tegak.jpg) · [Lanskap](panel-lebar.jpg) · [Saat belok](belok.jpg) |

Pada 39 km/jam panel analog dan HUD menampilkan gigi 2. Ambang gigi 3 adalah 40 km/jam. Uji otomatis membandingkan indikator dengan gigi yang mengatur nada mesin di kedua sisi setiap ambang.

## Ojek dan kurir di Jl. Slamet Riyadi

Klik gambar untuk membandingkan dengan tampilan sentuh 393 × 793.

| Ojek online | Kurir Gramedia |
| --- | --- |
| [![Penumpang di jok belakang](boncengan.jpg)](boncengan-sentuh.jpg) | [![Tiga paket di boks kurir](paket.jpg)](paket-sentuh.jpg) |
| [![Pembayaran tiga paket](struk-kurir.jpg)](struk-kurir-sentuh.jpg) | [![Pengisian tangki pribadi](isi-bbm.jpg)](isi-bbm-sentuh.jpg) |

Pengujian menyiapkan saldo Rp140.000 dari dua pembayaran angkutan, membeli motor Rp95.000 lewat dealer lalu mengosongkan tangki pribadi. Perjalanan ojek menghasilkan Rp8.500. Ketiga paket tiba dengan kondisi 100% dan menghasilkan Rp21.000. Pembatalan tidak membayar upah. Uji memeriksa jumlah paket setelah setiap penyerahan, pelepasan rak dan penumpang, pergantian kamera dan saldo.

Sesudah dinas, tangki pribadi tetap kosong. Penguji menempatkan motor di pompa SPBU Manahan lalu memilih RON 90. Saat jok terangkat, nosel masuk ke mulut tangki. Saat dibatalkan, jok menutup dan pengendara kembali tanpa perubahan saldo maupun BBM. Pengisian ulang 4,2 L seharga Rp42.000 menyisakan Rp32.500. Saldo, riwayat, BBM dan motor aktif diperiksa lagi setelah halaman dimuat ulang.

Gambar pengisian versi potret berasal dari uji terpisah di HTML tanpa jaringan. Penguji memilih Bebek di garasi, membuka SPBU lewat peta, lalu memakai gas dan rem untuk berhenti di jalur 01. Pembelian 1 L RON 90 memotong Rp10.000 dari saldo awal Rp70.000. Cadangan dompet v4 tetap utuh. Pada layar sempit, nama kendaraan muncul lagi sesudah panel pengisian tertutup.

## Uji ulang

Jalankan `npm run build` dan `npm start`, lalu gunakan terminal kedua.

```sh
OFFLINE=1 node --test *.test.mjs
OFFLINE=1 BEBEK_ONLY=1 SHOTS=screenshots/7a/panel node smoke.mjs
BEBEK=pc SHOTS=screenshots/7a/jobs-pc node journey.mjs
BEBEK=touch SHOTS=screenshots/7a/jobs-touch node journey.mjs
OFFLINE=1 FUEL_ONLY=bebek SHOTS=screenshots/7a/final-portrait node smoke.mjs
node gallery/check.mjs
```
