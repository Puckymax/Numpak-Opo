# Numpak Opo? • Solo

Prototipe simulator berkendara WebGL 2 untuk browser. Jalankan dengan Node.js 22+, npm dan Python 3.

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
