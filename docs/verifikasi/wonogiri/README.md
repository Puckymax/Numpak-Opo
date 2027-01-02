# Dari Sukoharjo ke Wonogiri • Tahap 3J

![Pasar Nguter](pasar-nguter.jpg)

## Rute berkendara

Buka [peta](peta.jpg) dengan **M**, pilih tab **Sukoharjo → Wonogiri**, lalu ikuti garis kuning dari kiri ke kanan. Rute dimulai di Jl. Veteran, Sukoharjo, tepat di ujung rute dari Gading. Jarak yang diukur di sepanjang garis tengah jalan OSM mencapai 19,30 km.

| Bagian perjalanan | Tangkapan layar dari mobil |
| --- | --- |
| Keluar dari Sukoharjo | [Batas lama](batas.jpg) · [Jalan raya](jalan-raya.jpg) |
| Mendekati Nguter | [Papan arah Pasar Nguter](nguter.jpg) · [Arah Wonogiri](arah.jpg) |
| Menyeberangi sungai | [Jembatan](jembatan.jpg) · [Selepas jembatan](selatan.jpg) |
| Masuk Wonogiri | [Jalan menuju terminal](giri-adipura.jpg) · [Jl. Raden Mas Said](raden-mas-said.jpg) |
| Sampai di pusat kota | [Jl. Jenderal Achmad Yani](achmad-yani.jpg) · [Jl. Pemuda](pemuda.jpg) |

![Jembatan di jalan raya Sukoharjo–Wonogiri](sungai.jpg)

## Empat tujuan kunjungan

Pilih nama tujuan pada peta, lalu turun dengan **X**. Untuk kembali, gunakan **R** dan **X**. Di layar sentuh, pilih **Turun**, lalu **Peta → Kendaraan saya** dan **Masuk**.

| Tujuan | Dari mobil | Berjalan kaki | Kamera pengujian |
| --- | --- | --- | --- |
| Pasar Nguter | [Pintu utama](tiba-nguter.jpg) | [Lorong](jalan-nguter.jpg) | [Atap pasar](pasar-nguter.jpg) · [Los jamu](los-jamu.jpg) |
| Terminal Giri Adipura | [Pelataran](tiba-terminalGiri.jpg) | [Ruang tunggu](jalan-terminalGiri.jpg) | [Terminal](terminal.jpg) · [Bus antarkota](bus.jpg) |
| Pasar Wonogiri | [Pintu utama](tiba-pasarWonogiri.jpg) | [Deretan los](jalan-pasarWonogiri.jpg) | [Fasad pasar](pasar-kota.jpg) |
| Alun-Alun Giri Krida Bakti | [Pintu utara](tiba-giriKrida.jpg) | [Jalur tengah](jalan-giriKrida.jpg) | [Gerbang](alun-alun.jpg) · [Lapangan](lapangan.jpg) |

![Deretan los dan penjual jamu](los-jamu.jpg)

![Terminal Giri Adipura](terminal.jpg)

![Pasar Wonogiri](pasar-kota.jpg)

![Lapangan dan pendopo di pusat Wonogiri](lapangan.jpg)

## HTML offline dengan emulasi sentuh

| Lokasi | Potret 393 × 793 | Lanskap 793 × 393 |
| --- | --- | --- |
| Peta | [Pilih tab](peta-potret.jpg) | [Pilih tujuan](peta-lanskap.jpg) |
| Pasar Nguter | [Potret](nguter-potret.jpg) | [Lanskap](nguter-lanskap.jpg) |
| Terminal Giri Adipura | [Potret](terminalGiri-potret.jpg) | [Lanskap](terminalGiri-lanskap.jpg) |
| Pasar Wonogiri | [Potret](pasarWonogiri-potret.jpg) | [Lanskap](pasarWonogiri-lanskap.jpg) |
| Alun-Alun Giri Krida Bakti | [Potret](giriKrida-potret.jpg) | [Lanskap](giriKrida-lanskap.jpg) |

PC menggunakan Chromium dengan profil Medium. Gambar tanpa antarmuka memakai kamera pengujian. Emulasi sentuh memakai HTML mandiri di Chromium dengan jaringan dimatikan. Perangkat fisik belum diuji.

Data jalan, aliran sungai dan tapak © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Bangunan, kios, papan arah, lebar air, petak sawah serta pagar jembatan merupakan interpretasi untuk permainan. Bus di terminal bersifat statis. Lihat [cakupan dan sumber data](../../../README.md#tahap-3j--sukoharjonguterwonogiri).

## Ulangi pengujian

Setelah `npm run build` dan `npm start`, jalankan perintah berikut dari terminal kedua.

```sh
WONOGIRI=1 QUALITY=medium SHOTS=screenshots/wg-pc node journey.mjs
OFFLINE=1 WONOGIRI_ONLY=1 SHOTS=screenshots/wg-touch node smoke.mjs
```
