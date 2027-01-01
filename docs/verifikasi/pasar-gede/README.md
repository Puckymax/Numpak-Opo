# Pasar Gede Hardjonagoro • Tahap 3F

![Tugu Jam dan dua blok pasar](tugu.jpg)

Dari [Balai Kota](dari-balaikota.jpg), ikuti jalan ke timur hingga bundaran. Dari [arah Sangkrah](dari-sangkrah.jpg), masuk lewat Kapten Mulyadi. Kamu juga bisa memilih **Pasar Gede** di [peta](peta.jpg). Letak Tugu Jam mengikuti pusat lingkar jalan di data OSMnx. [Tampak udara](udara.jpg) memperlihatkan orientasi atap terhadap kedua jalan pengapit.

| Gedung utama | Pelataran |
| --- | --- |
| ![Jendela dan pita merah](fasad.jpg) | ![Atap bertingkat, lampu, gerobak dan motor](atap.jpg) |
| [Pasar Gede Barat](pasar-barat.jpg) | [Tiba dengan Sport GT](pasar.jpg) |

## Berjalan ke dalam

Tekan **X** untuk turun dan lewati [patok di depan pintu](pintu.jpg). Di [lorong tengah](lorong.jpg), papan pertama mengarah ke los buah. Terus berjalan untuk menemukan [jajanan Solo](jajanan.jpg). Saat berbalik, ikuti [papan Keluar](keluar.jpg) ke arah Tugu Jam.

![Lorong buah dan jajanan](los.jpg)

| Buah segar | Es dawet telasih |
| --- | --- |
| ![Buah dalam peti](buah.jpg) | ![Dawet di barisan jajanan](dawet.jpg) |

Pedagang dan pembeli memperagakan aktivitas pasar. Belum ada transaksi. Blok barat dapat dilihat dari jalan. Dimensi fasad dan susunan los merupakan perkiraan. Lihat [data peta dan foto acuan](../../../README.md#tahap-3f--pasar-gede-hardjonagoro).

## Pemeriksaan Chromium

Jalankan `npm run build`, lalu `npm start` dan perintah berikut di terminal lain.

```bash
OFFLINE=1 node --test *.test.mjs
PASAR_GEDE=1 QUALITY=medium SHOTS=screenshots/pg node journey.mjs
OFFLINE=1 PASAR_GEDE_ONLY=1 SHOTS=screenshots/pg-off node smoke.mjs
```

- Uji PC memeriksa dua sambungan jalan, pemilihan tujuan, turun, berjalan sampai belakang los lalu kembali ke mobil. Pemeriksaan benturan mencakup 209 titik pada lingkar jalan untuk setiap kendaraan garasi, 647 titik di tiga lorong, seluruh meja, gerobak, becak dan patok masuk.
- Gambar dengan antarmuka memakai kamera pemain. Gambar tanpa antarmuka memakai kamera uji di adegan yang sama. Semuanya berasal dari render gim.
- Uji HTML mandiri memakai Chromium tanpa jaringan. [Peta potret](peta-potret.jpg) dan [peta lanskap](peta-lanskap.jpg) membuka tujuan melalui sentuhan. Pengujian meliputi turun, kembali ke kendaraan, lalu masuk lagi. Hasil emulasi belum membuktikan performa iPhone.

| Potret | Lanskap |
| --- | --- |
| ![Emulasi layar potret](potret.jpg) | ![Emulasi layar lanskap](lanskap.jpg) |
