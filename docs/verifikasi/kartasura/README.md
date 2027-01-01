# Kartasura • Tahap 3H

![Simpang dan tugu](bundaran.jpg)

Dari The Heritage Palace, kembali ke Jl. Jenderal Ahmad Yani lalu arahkan kendaraan ke barat. Lewati [simpang timur](simpang.jpg), [Pasar Kartasura](pasar.jpg) dan [papan arah](arah.jpg) untuk menuju [tugu](tugu.jpg). Kamu juga bisa memilih empat tujuan di bagian bawah [peta](peta.jpg).

| Tujuan | Dari kursi pengemudi dengan kamera luar | Detail kawasan |
| --- | --- | --- |
| Bundaran | [Tiba dari arah Solo](tiba-kartasura.jpg) | [Pulau dan marka](bundaran.jpg) |
| Pasar | [Pintu masuk](tiba-pasarKartasura.jpg) | [Kios](kios.jpg) dan [lorong los](los.jpg) |
| Terminal | [Jalur masuk](tiba-terminalKartasura.jpg) | [Ruang tunggu](terminal.jpg) dan [bus parkir](peron.jpg) |
| Petilasan | [Jalan masuk](tiba-petilasan.jpg) | [Gerbang](gerbang.jpg) dan [tembok](tembok.jpg) |

![Pasar Kartasura](pasar.jpg)

![Gerbang petilasan](gerbang.jpg)

![Terminal Kartasura](terminal.jpg)

## Chromium dengan emulasi sentuh

| Potret | Lanskap |
| --- | --- |
| [Peta](peta-potret.jpg) | [Peta](peta-lanskap.jpg) |
| [Terminal](terminalKartasura-potret.jpg) | [Petilasan](petilasan-lanskap.jpg) |
| [Pasar](pasarKartasura-potret.jpg) | [Pasar](pasarKartasura-lanskap.jpg) |

Gambar PC menggunakan profil Ultra. Gambar tanpa antarmuka memakai kamera pengujian. Emulasi 393 × 793 dan 793 × 393 memakai HTML mandiri dengan jaringan dimatikan. Belum diuji pada iPhone fisik. Lihat [batas model dan sumber OSM](../../../README.md#tahap-3h--kawasan-kartasura).

## Ulangi pengujian

Setelah `npm run build` dan `npm start`, buka terminal lain.

```bash
OFFLINE=1 node --test *.test.mjs
HERITAGE=1 QUALITY=medium node journey.mjs
KARTASURA=1 QUALITY=ultra SHOTS=screenshots/kartasura node journey.mjs
OFFLINE=1 KARTASURA_ONLY=1 SHOTS=screenshots/kartasura-touch node smoke.mjs
```

Uji Heritage melintasi batas lama dengan mobil dan mengecek keterhubungan ruas yang memiliki ruang bebas 1,2 meter dari garis tengah. Pemeriksaan graf mengabaikan arah lalu lintas. Uji Kartasura memeriksa sepuluh kendaraan di 180 titik bundaran serta empat lokasi kedatangan, dilanjutkan perjalanan kaki di pasar, terminal dan petilasan.
