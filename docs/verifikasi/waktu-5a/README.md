# Tahap 5A • Waktu Solo

[Terbit](terbit-langit.jpg) · [Pagi](pagi.jpg) · [Siang](siang.jpg) · [Sore](sore.jpg) · [Terbenam](terbenam-langit.jpg) · [Senja](senja.jpg) · [Malam](malam.jpg) · [Hujan malam](malam-hujan.jpg)

![Fajar di Solo](fajar.jpg)
![Matahari terbenam](terbenam.jpg)
![Panel Waktu Solo](panel-pc.jpg)

Sebelas tampilan langit dan jalan serta sembilan tampilan uji kontrol direkam di Chromium. Coba [potret](panel-320.jpg) atau [lanskap](panel-568.jpg). Uji HTML tanpa jaringan memakai respons lokal di Chromium. Pembukaan langsung lewat file:// dan perangkat fisik belum diuji.

## Hasil pengukuran siang dan malam

Pada posisi kamera yang sama pukul 12.00 dan 21.00, setiap tingkat grafis menghasilkan 587 panggilan render pada kedua jam. Low dan Medium merender 528.599 segitiga per sampel, High dan Ultra 526.861. Ukuran buffer 592 × 354 piksel dengan SwiftShader. Hasil ini tidak mengukur FPS pada perangkat pemain.

## Ulangi pemeriksaan

Setelah build, jalankan server lokal sesuai panduan utama untuk uji perjalanan.

```sh
SOLAR=1 node journey.mjs
OFFLINE=1 SOLAR_ONLY=1 node smoke.mjs
for q in low medium high ultra; do
  QUALITY=$q TEST_DPR=.5 SOLAR=quick node journey.mjs
done
```
