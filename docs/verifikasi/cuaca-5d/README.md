# Cuaca dinamis di Ngarsopuro • 5D

![Jalan Slamet Riyadi saat hujan malam](malam.jpg)

| Cerah | Berawan | Mendung |
| --- | --- | --- |
| ![Cerah](cerah.jpg) | ![Berawan](berawan.jpg) | ![Mendung](mendung.jpg) |
| **Awan rendah** | **Gerimis** | **Hujan deras** |
| ![Awan rendah](awan-rendah.jpg) | ![Gerimis](gerimis.jpg) | ![Hujan deras](deras.jpg) |

## Setelah hujan

[Genangan](aspal.jpg) · [Hujan berhenti](reda.jpg) · [Air surut](surut.jpg) · [Jalan kering](kering.jpg)

Uji Chromium dengan SwiftShader dan grafis High menempatkan kamera di dekat halte Ngarsopuro. Lalu lintas tetap di tempat agar perbedaan pencahayaan terlihat. Kendaraan pemain dan dompet tidak berubah. Penguji mengatur jam visual dan memajukan simulasi cuaca. Semua gambar jalan berasal dari hasil render gim.

Jalankan `npm run build` dan `npm start`, lalu `SOLAR=front QUALITY=high SHOTS=screenshots/cuaca node journey.mjs` dari terminal lain.

## Kendali dan permainan

![Panel cuaca di PC](panel-pc.jpg)

[Otomatis](otomatis.jpg) · [Hujan dalam permainan](berkendara.jpg) · [Indikator saat hujan](panel-hujan.jpg) · [Mode otomatis di layar sentuh](otomatis-sentuh.jpg)

Uji PC menyalakan mode otomatis dengan jam dibekukan pada 17.00, menekan gas, beralih ke hujan deras dan kembali ke cerah. Jam dan dompet tidak berubah. Uji sentuh mencakup pembatalan, menu Jeda, menahan ikon cuaca, memilih keenam opsi, rotasi dan tombol pintas.

| Potret | Lanskap |
| --- | --- |
| [393 × 793](panel-393.jpg) | [793 × 393](panel-793.jpg) |
| [320 × 568](panel-320.jpg) | [568 × 320](panel-568.jpg) |

[Full HD potret](full-hd-potret.jpg) · [Full HD lanskap](full-hd-lanskap.jpg) · [Wiper saat hujan](kokpit-lanskap.jpg)

## Beban render

| Grafis | Tetes gerimis | Tetes hujan deras | Panggilan gerimis → deras | Panggilan siang → malam |
| --- | ---: | ---: | ---: | ---: |
| Low dan Medium | 836 | 2.400 | 584 → 584 | 587 → 588 |
| High dan Ultra | 1.638 | 4.700 | 585 → 585 | 588 → 590 |

Dua pengukuran terpisah memakai Chromium dan SwiftShader. SOLAR=front menghitung segmen hujan yang dikirim ke GPU di Ngarsopuro. Satu kelompok partikel dipakai untuk gerimis dan hujan deras. SOLAR=quick memeriksa posisi awal pada 592 × 354, pukul 12.00 dan 21.00. Jumlah panggilan render siang dan malam sama dengan hasil 5C. Beban shader serta FPS perangkat fisik perlu diukur terpisah.

Uji HTML mandiri di Playwright memakai jaringan yang dimatikan. Uji Full HD memeriksa ukuran buffer WebGL 1080 × 1920 dan 1920 × 1080 dengan grafis Medium, lalu kembali ke Ultra otomatis dengan Prioritaskan FPS. Ukuran gambar mengikuti layar emulasi.

## Rilis HTML offline

Seluruh 169 tes termasuk audio lulus. Regresi umum menjalankan 168 tes di antaranya dan menghasilkan 39 gambar yang ditinjau. Pengujian BST mencakup perubahan cuaca dari kursi penumpang, rotasi, perpindahan ke pengemudi dan kembali berjalan kaki. [Lihat kabin BST saat hujan](bst.jpg).

Berkas 20.827.261 byte cocok dengan build menurut pemeriksaan biner. Verifikasi mencakup 54 aset termasuk 47 MP3 serta lima font. Playwright memuat HTML langsung dari isi berkas tanpa jaringan. Pengujian ini belum mencakup pembukaan melalui file:// atau iPhone fisik.

## Perintah uji

```sh
OFFLINE=1 node --test *.test.mjs
for q in low medium high ultra; do
  QUALITY=$q SOLAR=front SHOTS=screenshots/cuaca-$q node journey.mjs
  QUALITY=$q SOLAR=quick TEST_DPR=.5 node journey.mjs
done
SOLAR=drive SHOTS=screenshots/cuaca-pc node journey.mjs
OFFLINE=1 FORECAST_ONLY=1 SHOTS=screenshots/cuaca-sentuh node smoke.mjs
OFFLINE=1 SOLAR_ONLY=1 SHOTS=screenshots/cuaca-jam node smoke.mjs
OFFLINE=1 GRAPHICS_ONLY=1 SHOTS=screenshots/cuaca-grafis node smoke.mjs
OFFLINE=1 BUS_ONLY=1 SHOTS=screenshots/cuaca-bst node smoke.mjs
OFFLINE=1 TEST_DPR=.45 SHOTS=screenshots/cuaca-umum npm test
node verify-offline.mjs docs/Numpak-Opo.html
```
