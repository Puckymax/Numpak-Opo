# Dua simpang Slamet Riyadi • Tahap 6F

![Dari Jalan Gatot Subroto](gatot.jpg)

[Simpang dari atas](simpang.jpg) · [Belok kanan](kanan.jpg) · [Batara Kresna](batara.jpg) · [Jalan Teuku Umar](teuku.jpg) · [Hujan malam](malam.jpg)

## Cara mencoba

Tekan **M → Zebra Cross** saat sedang bebas berkendara. Berhenti di luar lajur lalu gunakan kamera bebas. Dari arah barat, Diponegoro ada di kiri dan Gatot Subroto di kanan, di seberang jalur Batara Kresna. Bila ada antrean dari kedua sisi, kendaraan di dua jalan itu bergantian mendapat lampu hijau.

1. Amati lampu sein. Dari Diponegoro, kendaraan belok kiri ke lajur tepi. Dari Gatot Subroto, kendaraan belok kanan melintasi rel menuju lajur dalam. Kedua arus menuju Gladag.
2. Saat Batara mendekat, kendaraan berikutnya dari selatan menunggu sampai ekor kereta lewat. Bila kendaraan sudah masuk, kereta lebih dahulu menunggu ruang bebas. Pengaman ini berlaku bagi NPC. Saat mengemudi sendiri tetap perhatikan sinyal dan kondisi rel.
3. Ikuti arus timur melewati halte Pasar Pon. Di simpang berikutnya sebagian kendaraan dari Diponegoro menyalakan sein kiri dan berbelok ke utara melalui Teuku Umar. Lampu utama di sana dapat memperpanjang hijau hingga tujuh detik ketika BST atau rombongan mendekat, atau saat terjadi antrean panjang.
4. Bila antrean sudah mendekati Ngarsopuro, kendaraan menunggu sebelum zebra cross sampai lajur tujuannya punya ruang. Lajur lain tetap bisa berjalan saat hijau.

![Kendaraan keluar dari Slamet Riyadi ke Teuku Umar](teuku.jpg)

## Arah jalan dan batas simulasi

Data © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL. Gunakan [GraphML OSMnx Surakarta](https://raw.githubusercontent.com/gardasvara/Green-VRPTW-Heterogeneous-OSM/5ab9fa9a6b0ca8322ac576375db6ab615766ab4f/Dataset/surakarta_drive.graphml) oleh Gardasvara Mistortoify, 5 Februari 2026. Dari akar repo, jalankan `python3 check_corridor.py surakarta_drive.graphml`. Pemeriksaan arah maju, balik dan atribut satu arah lulus untuk ketujuh ruas berikut.

| Jalan | ID jalan OSM | Arah dalam arsip |
|---|---|---|
| Diponegoro | 57952128 | Dua arah |
| Gatot Subroto | 151233612, 1367621967 | Ke utara, termasuk ruas pendek dari jalur balik |
| Slamet Riyadi | 1372974655 | Tiga ruas ke timur dari simpul 821431266 ke 5566209568 |
| Teuku Umar | 542223420 | Ke utara dari simpul 5566209568 |

Simpul dan sumbu jalan berasal dari peta gim. Arsip tidak memuat seluruh larangan belok atau waktu lampu terkini. Akses langsung ke API OSM mengembalikan HTTP 403. Pilihan manuver, pengaturan sinyal, marka dan volume lalu lintas adalah simulasi. Arus balik yang sudah ada di gim tetap berjalan.

## Hasil uji di Chromium

- Dalam 240 detik simulasi, enam kendaraan masuk dari Diponegoro dan empat dari Gatot Subroto. Dua kendaraan keluar melalui Teuku Umar. Perpanjangan hijau terlama 4,816 detik. Tidak terdeteksi konflik belok kanan dengan kereta atau penyeberang.
- Skenario kepadatan terpisah memakai 20 mobil, tiga motor dan satu BST dalam satu antrean, dengan satu motor tambahan untuk memeriksa lajur dalam. Selama 47 detik, BST tertahan sebelum zebra cross Ngarsopuro dan motor di lajur dalam dapat melintas. Setelah hambatan dibuka, seluruh 24 kendaraan melewati zebra cross Teuku Umar. Jarak minimum 1,10 m dalam antrean. Tidak ada kendaraan antrean yang berhenti di zebra cross pada kedua simpang.
- `node junction-bench.mjs` mengukur CPU Node untuk dua penyeberangan, 45 kendaraan latar diam, serta delapan atau dua belas kendaraan yang bergiliran masuk. Median lima percobaan masing-masing 15.000 langkah adalah 9,36 µs per langkah untuk satu arus dan 12,00 µs untuk dua arus terhubung. Selisih 2,64 µs hanya mencakup logika yang diukur, tanpa render, suara, perjalanan keluar Teuku Umar atau sisa kota.

![Uji antrean dua simpang dengan BST](padat.jpg)

## Beban bayangan

Dalam emulasi Chromium dengan SwiftShader, profil Ultra ponsel pada tiga sudut kamera mencatat 242 panggilan gambar dan 252.757 segitiga untuk bayangan. Resolusi pengujian 196 × 396 piksel dengan peta bayangan 1536 dan delapan sampel. FPS ponsel fisik belum diukur.

![Mobil berbelok ke arah Gladag saat hujan](malam.jpg)

## Reproduksi

Jalankan `npm run build` dan `npm start`, lalu jalankan uji berikut satu per satu dari terminal lain. Playwright mengatur kamera dan menyembunyikan HUD untuk gambar. Uji kepadatan mengatur antrean awal dan waktu pelepasan. Kendaraan selanjutnya mengikuti aturan gim.

```sh
OFFLINE=1 node --test *.test.mjs
SOLAR=corridor SHOTS=screenshots/koridor node journey.mjs
SOLAR=spillback SHOTS=screenshots/antrean node journey.mjs
node junction-bench.mjs
MOBILE_METRICS=1 TEST_DPR=.5 SHOTS=screenshots/bayangan node journey.mjs
OFFLINE=1 TEST_DPR=.42 SHOTS=screenshots/regresi node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
cmp dist/Numpak-Opo.html docs/Numpak-Opo.html
```
