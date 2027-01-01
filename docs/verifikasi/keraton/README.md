# Tahap 3E • Keraton Surakarta Hadiningrat

## Kunjungan dari peta

Ketuk nama tujuan di [peta Solo](peta.jpg) atau gunakan tombol di sebelah peta. Tiga foto pertama menunjukkan posisi mobil sesudah pindah lokasi di Chromium PC, 1184 × 708, grafis sedang.

| Alun-Alun Utara | Keraton Surakarta | Alun-Alun Selatan |
| --- | --- | --- |
| ![Mobil menghadap Pagelaran](alunUtara.jpg) | ![Mobil di depan pelataran](keraton.jpg) | ![Mobil di sisi selatan lapangan](alunSelatan.jpg) |

Turun dengan **X**. Di [pelataran luar](pelataran.jpg), jarak lurus ke Kori Kamandungan Lor tampil saat tidak ada interaksi lain. Gerbang dalam tertutup. Gunakan **R → X** untuk kembali ke kendaraan. Pengujian PC juga mencakup [batas peta lama](batas.jpg) dan [mengemudi ke utara lewat Gapura Gading](gerbang.jpg).

## Dari Gladag ke Gading

Foto berikut memakai kamera uji untuk memperlihatkan detail dunia gim. Bentuk dan ornamen adalah interpretasi visual. Posisi pedagang, becak dan warga dibuat untuk simulasi.

| Lokasi | Detail |
| --- | --- |
| ![Gerbang Gladag](gladag.jpg) | ![Lapangan utara dari atas](utara.jpg) |
| ![Pagelaran](pagelaran.jpg) | ![Pedagang es dawet](pedagang.jpg) |
| ![Kori Kamandungan Lor](kori.jpg) | ![Panggung Sangga Buwana di balik tembok](menara.jpg) |
| ![Becak parkir](becak.jpg) | ![Pendopo di sebelah utara Alun-Alun Selatan](kidul.jpg) |
| ![Beringin berpagar](beringin.jpg) | ![Pedagang serabi dan tahu kupat](jajan.jpg) |
| ![Alun-Alun Selatan dari atas](selatan.jpg) | ![Gapura Gading](gading.jpg) |

## Cara mengulang pengujian

Jalankan `npm run build` dan `npm start`. Dari terminal lain, jalankan perintah berikut.

```sh
OFFLINE=1 node --test *.test.mjs
KERATON=1 QUALITY=medium SHOTS=screenshots/keraton node journey.mjs
OFFLINE=1 KERATON_ONLY=1 SHOTS=screenshots/keraton-off node smoke.mjs
```

Uji PC menyaring ruas yang terhalang bangunan dan objek tetap, lalu memeriksa keterhubungan dari Gladag melalui dua alun-alun dan pelataran sampai Jl. Veteran. Pemeriksaan ini tidak memperhitungkan aturan satu arah atau radius putar. Dua lintasan singkat diuji dengan mengemudi. Uji tabrakan memeriksa sepuluh kendaraan di tiga titik kedatangan dan di dua gerbang, 1.697 titik pada jalan simulasi, 2.322 posisi berjalan, delapan gerobak beserta pengunjungnya dan lima becak parkir.

Sumber geografi dan batas simulasi dijelaskan di [README proyek](../../../README.md). Data jalan dan tapak asal © kontributor OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright).

## HTML mandiri dan kontrol sentuh

Chromium memuat [isi HTML tanpa jaringan](offline.jpg) melalui `setContent`. Pengujian mencakup ketiga tombol tujuan pada dua orientasi, turun di Alun-Alun Selatan dan kembali lewat **Kendaraan saya**. Ini emulasi Chromium. Uji di iPhone fisik masih tertunda.

| Tujuan | Potret 393 × 793 | Lanskap 793 × 393 |
| --- | --- | --- |
| Peta Solo | [Potret](peta-potret.jpg) | [Lanskap](peta-lanskap.jpg) |
| Alun-Alun Utara | [Potret](alunUtara-potret.jpg) | [Lanskap](alunUtara-lanskap.jpg) |
| Keraton | [Potret](keraton-potret.jpg) | [Lanskap](keraton-lanskap.jpg) |
| Alun-Alun Selatan | [Potret](alunSelatan-potret.jpg) | [Lanskap](alunSelatan-lanskap.jpg) |
