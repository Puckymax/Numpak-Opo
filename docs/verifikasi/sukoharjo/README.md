# Sukoharjo • Tahap 3I

![Sisi utara Alun-Alun Satya Negara](alun.jpg)

## Perjalanan dari Gading

Di [peta selatan](peta.jpg), ikuti garis kuning dari kiri ke kanan. Utara berada di kiri. Jalur sepanjang 11,52 km dimulai di batas lama Jl. Brigjen Sudiarto dan berakhir di sisi utara alun-alun.

[Gading](gading.jpg) → [Grogol](grogol.jpg) → [Telukan](telukan.jpg) → [Koridor selatan](selatan.jpg) → [Bulakrejo](bulakrejo.jpg) → [Jl. Panglima Besar Sudirman](sudirman.jpg) → [Jl. Veteran](veteran.jpg)

![Mengemudi melalui Telukan](telukan.jpg)

## Empat tujuan

Pilih **Peta → Solo → Sukoharjo**, lalu ketuk nama tujuan. Setibanya di sana, tekan **X** atau **Turun**. The Park berada di jalan akses sebelah barat jalur utama.

| Tujuan | Saat tiba | Saat menjelajah |
| --- | --- | --- |
| The Park Solo Baru | [Pelataran](tiba-parkMall.jpg) | [Fasad dan kanopi](mal.jpg) |
| Patung Jamu Gendong | [Taman Bulakrejo](tiba-jamu.jpg) | [Patung dan bakul jamu](patung.jpg) |
| Pasar Ir. Soekarno | [Pintu utama](tiba-pasarSukoharjo.jpg) | [Pasar](pasar.jpg) dan [lorong los](jalan-pasarSukoharjo.jpg) |
| Alun-Alun Satya Negara | [Pintu utara](tiba-satyaNegara.jpg) | [Jalur tengah](jalan-satyaNegara.jpg) dan [lapangan](lapangan.jpg) |

![Patung Jamu Gendong](patung.jpg)

![Fasad Pasar Ir. Soekarno](pasar.jpg)

![Jalan kaki di lorong pasar](jalan-pasarSukoharjo.jpg)

![Lapangan dan gazebo](lapangan.jpg)

## HTML offline di Chromium dengan emulasi sentuh

| Tujuan | Potret 393 × 793 | Lanskap 793 × 393 |
| --- | --- | --- |
| Peta | [Tab selatan](peta-potret.jpg) | [Tab selatan](peta-lanskap.jpg) |
| The Park Solo Baru | [Pelataran](parkMall-potret.jpg) | [Pelataran](parkMall-lanskap.jpg) |
| Patung Jamu Gendong | [Patung](jamu-potret.jpg) | [Patung](jamu-lanskap.jpg) |
| Pasar Ir. Soekarno | [Pintu pasar](pasarSukoharjo-potret.jpg) | [Pintu pasar](pasarSukoharjo-lanskap.jpg) |
| Alun-Alun Satya Negara | [Pintu utara](satyaNegara-potret.jpg) | [Pintu utara](satyaNegara-lanskap.jpg) |

Gambar PC memakai profil Medium. Lima gambar tanpa antarmuka memakai kamera pengujian. Gambar sentuh memakai isi HTML mandiri dengan jaringan dimatikan di Chromium. Belum ada pengujian pada ponsel fisik. Lokasi dan jaringan mengikuti data © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright). Model bangunan, taman dan patung merupakan interpretasi. Lihat [sumber data dan cakupan](../../../README.md#tahap-3i--koridor-sukoharjo).

## Ulangi pengujian

Jalankan `npm run build` dan `npm start`, lalu jalankan di terminal kedua.

```sh
SUKOHARJO=1 QUALITY=medium SHOTS=screenshots/sk-pc node journey.mjs
OFFLINE=1 SUKOHARJO_ONLY=1 SHOTS=screenshots/sk-touch node smoke.mjs
```
