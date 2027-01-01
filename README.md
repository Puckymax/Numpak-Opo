# Numpak Opo? • Solo

Jelajahi pusat Solo di browser dengan mobil sport, motor, sepeda, skateboard, excavator, mobil pemadam atau truk tangki.

![Tampilan dari Jl. Slamet Riyadi di Numpak Opo?](docs/solo.jpg)

## Menjalankan prototipe

Gunakan Node.js 22+, npm, Python 3 dan browser dengan WebGL 2.

    npm ci
    npm run build
    npm start

Buka http://localhost:3000. Untuk hosting statis, gunakan isi folder dist. Semua aset dimuat dari server yang sama.

## Geografi

[Data jalan, bangunan, taman dan rel © OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Data turunan di [assets/solo.json](assets/solo.json) tersedia berdasarkan [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Format koordinat lokal [timur, selatan] dalam meter, titik acuan 110.82 BT dan 7.57 LS. Cakupan bagian tengah Surakarta. Buat ulang dengan Python 3 dan Shapely 2 dari [ekstrak OSM](https://api.openstreetmap.org/api/0.6/map?bbox=110.81,-7.577,110.831,-7.562) yang disimpan sebagai solo.osm menggunakan `python extract.py solo.osm`. Hasil mengikuti pembaruan OSM.

Bentuk dan posisi mengikuti data yang tersedia. Lebar jalan, sebagian besar tinggi, tampilan toko, vegetasi, rambu, arus lalu lintas dan detail lingkungan adalah interpretasi untuk gim. Medan datar. Tidak untuk navigasi.

## Aset

- Poly Haven, CC0, [asphalt_02](https://polyhaven.com/a/asphalt_02) dan [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), diubah ukuran atau warnanya.
- Three.js (MIT), Lucide (ISC dan MIT), Barlow, Barlow Condensed, Russo One (OFL). Lisensi disalin ke dist/assets saat build.

## Bermain

Mulai di Jl. Slamet Riyadi, menghadap simpang Ngarsopuro. Coba lurus ke Gladag atau belok kiri ke Jl. Diponegoro. Klik peta kecil untuk berpindah lokasi.

| Tombol | Fungsi |
| --- | --- |
| W A S D atau panah | Gas, belok, rem dan mundur |
| Spasi | Rem tangan |
| G | Pilih salah satu dari sembilan kendaraan |
| M | Peta, pilih ruas atau salah satu dari tiga titik mulai |
| C | Kamera kejar, pengemudi, sinematik dan bebas |
| Seret dan gulir | Putar kamera dan atur jarak |
| I J K L dan U O | Bergerak dan mengatur tinggi kamera bebas |
| Q E dan J K | Putar kabin dan gerakkan lengan excavator di luar kamera bebas |
| R | Kembali ke jalan terdekat |
| V dan F | Suara mesin dan layar penuh |
| Esc | Jeda, panduan atau kembali ke awal |

Perangkat sentuh memiliki tombol kemudi dan pedal. Disarankan memakai browser dengan akselerasi grafis aktif. Build juga menghasilkan **dist/Numpak-Opo.html**, salinan mandiri berisi peta dan aset yang dapat disimpan untuk dimainkan tanpa server.

![Sembilan kendaraan di garasi](docs/garasi.jpg)

## Batas prototipe

Cakupan sekitar 2,31 × 1,65 km. Belum mencakup seluruh Solo. Tabrakan, gerak kendaraan, interior dan lalu lintas masih sederhana. Kendaraan lalu lintas bergerak di koridor Slamet Riyadi. Sebagian properti jalan belum memiliki deteksi benturan. Excavator dapat memutar kabin dan mengangkat lengan, belum memindahkan tanah. Crane, Unic crane dan buldoser belum tersedia.

## Pengujian

Jalankan `npm test` setelah menjalankan server, atau `OFFLINE=1 npm test` untuk menguji isi file HTML mandiri tanpa jaringan. Gunakan variabel lingkungan CHROME bila letak Chromium berbeda dari /usr/bin/chromium. Playwright menjalankan langkah per frame, menguji akselerasi dan pergantian kendaraan, serta menyimpan tangkapan layar untuk pemeriksaan visual. Tes ini tidak mengukur FPS.
