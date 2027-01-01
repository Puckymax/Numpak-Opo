# The Heritage Palace • Tahap 3G

![Pelataran dan sayap museum](halaman.jpg)

Dari [Samratulangi](samratulangi.jpg), ikuti koridor ke barat, lalu belok ke utara di [Gembongan](gembongan.jpg). Gunakan [akses timur](akses.jpg) untuk mencapai pelataran. [Gerbang selatan](jalan.jpg) membuka ke deretan gedung servis. Pintasan **M → The Heritage Palace** di [peta](peta.jpg) membawa kendaraan langsung ke [depan museum](tiba.jpg).

| Pintu utama | Sayap pabrik |
| --- | --- |
| ![Papan emas dan pintu utama](fasad.jpg) | ![Jendela baja dan cerobong](pabrik.jpg) |
| [Selasar di kiri pelataran](selasar.jpg) | [Atap dan susunan gedung](udara.jpg) |

Tekan **X** untuk [turun dan berjalan](berjalan.jpg) ke [serambi](serambi.jpg). Pintu kayu menandai batas ruang yang bisa dimasuki. Dekati mobil yang kamu bawa atau tekan **R** untuk kembali, lalu tekan **X** untuk masuk. Mobil koleksi adalah pajangan.

| Sedan cokelat | Sedan dua warna |
| --- | --- |
| ![Koleksi di pelataran](mobil.jpg) | ![Detail roda dan kap](koleksi.jpg) |

## Pemeriksaan Chromium

Setelah menjalankan `npm run build` dan `npm start`, jalankan perintah ini di terminal lain.

```bash
OFFLINE=1 node --test *.test.mjs
HERITAGE=1 QUALITY=medium SHOTS=screenshots/heritage node journey.mjs
HERITAGE=1 QUALITY=ultra SHOTS=screenshots/heritage-ultra node journey.mjs
OFFLINE=1 HERITAGE_ONLY=1 SHOTS=screenshots/heritage-touch node smoke.mjs
```

Gambar PC memakai profil Medium dan Ultra. Sudut tanpa antarmuka gim memakai kamera pengujian. Uji berkendara memakai tiga cuplikan jalan, ditambah pemeriksaan jaringan dengan sampel setiap meter dan di ujung ruas. Uji ini mengabaikan arah lalu lintas. Di halaman, tes memeriksa 112 posisi di jalur tengah dan lima titik benturan per kendaraan. Model dan keterbatasannya dijelaskan di [README](../../../README.md#tahap-3g--the-heritage-palace).

## HTML offline dan kontrol sentuh

Chromium memuat [isi HTML tanpa jaringan](offline.jpg) melalui `setContent`. Uji sentuh memakai emulasi 393 × 793 dan 793 × 393. Pengujian pada iPhone fisik masih terbuka.

| Potret | Lanskap |
| --- | --- |
| [Peta](peta-potret.jpg) | [Peta](peta-lanskap.jpg) |
| [Kendaraan dan tombol sentuh](potret.jpg) | ![Layar sentuh mendatar](lanskap.jpg) |
