# Tahap 4H • Pengiriman barang

[Garasi](garasi.jpg) kini berisi 12 kendaraan. Kedua truk menggunakan sasis dan kabin yang dikembangkan dari model truk di gim. Bodi, label, gudang, ilustrasi dan animasi muatan dibuat di kode. Suara mesin, roda dan klakson berasal dari rekaman truk tangki yang tersedia di proyek.

| Truk boks | Truk bak |
| --- | --- |
| ![Boks Solo Kargo](studio-10.jpg) | ![Bak terbuka](studio-11.jpg) |
| [Kabin boks](kabin-10.jpg) | [Kabin bak](kabin-11.jpg) |

## Perjalanan PC

Buka [Pekerjaan](pekerjaan.jpg) → [Pengiriman barang](rute.jpg) → [surat jalan](panduan.jpg). Lima pesanan diuji di Chromium dengan jam simulasi terkontrol dan input gas serta rem. Tujuan dicapai dengan mengikuti jalur tanpa pintasan peta.

| Pengiriman | Muat | Perjalanan | Bongkar | Diterima |
| --- | --- | --- | --- | ---: |
| Batik dari Gading | [Boks](muat-0.jpg) | [Solo Baru](jalan-0.jpg) | [Palet](bongkar-0.jpg) | Rp70.000 |
| Mebel dari Kartasura | [Gudang](asal-1.jpg) | [Kerten](jalan-1.jpg) | [Palet](bongkar-1.jpg) | Rp95.000 |
| Pasir dari Solo Baru | [Excavator](excavator.jpg) | [Sukoharjo](jalan-2.jpg) | [Bak](bongkar-2.jpg) | Rp120.000 |
| Sembako dari Sukoharjo | [Gudang](asal-3.jpg) | [Nguter](jalan-3.jpg) | [Palet](bongkar-3.jpg) | Rp110.000 |
| Kerikil dari Nguter | [Gudang](asal-4.jpg) | [Wonogiri](jalan-4.jpg) | [Bak](bongkar-4.jpg) | [Rp125.000](slip-4.jpg) |

![Excavator memuat pasir](excavator.jpg)

![Truk membongkar kerikil](bongkar-4.jpg)

Bongkar hanya tersedia setelah berhenti dalam enam meter terakhir. Uji memeriksa saldo sebelum dan sesudah setiap pengiriman, termasuk pembatalan ketika excavator masih memuat. Lima transaksi tetap tersimpan sesudah halaman dimuat ulang.

![Saldo akhir Rp520.000](riwayat.jpg)

## Kontrol sentuh dan HTML offline

Emulasi sentuh Chromium menguji pengiriman batik dari Gading sampai Solo Baru, pembatalan di Solo Baru dan pemulihan saldo Rp70.000. Pengujian HTML mandiri di Nguter menggunakan Playwright dengan jaringan dimatikan. Pengujian ini belum mencakup pembukaan langsung melalui file lokal, perangkat fisik atau pengukuran FPS.

| Memuat pasir | Laporan batik |
| --- | --- |
| ![Pemuatan di Solo Baru](muat-sentuh.jpg) | ![Upah setelah bongkar](upah-sentuh.jpg) |

| Potret | Lanskap |
| --- | --- |
| [320 × 568](nguter-320.jpg) | [568 × 320](nguter-568.jpg) |
| [393 × 793](nguter-393.jpg) | [793 × 393](nguter-793.jpg) |

## Ulangi pemeriksaan

Jalankan `npm run build`, lalu `npm start` pada port 3000. Di terminal lain jalankan

```sh
OFFLINE=1 node --test *.test.mjs
OFFLINE=1 TRUCKS_ONLY=1 SHOTS=screenshots/fh-studio node smoke.mjs
FREIGHT=1 QUALITY=medium SHOTS=screenshots/fh-pc node journey.mjs
FREIGHT=1 FREIGHT_TOUCH=1 SHOTS=screenshots/fh-touch node journey.mjs
OFFLINE=1 FREIGHT_ONLY=1 SHOTS=screenshots/fh-off node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
```

Sumber jalan [© kontributor OpenStreetMap](https://www.openstreetmap.org/copyright) di bawah ODbL. Jalur dihasilkan dari [ekstrak lokal](../../../assets/solo.json) dengan [freight_routes.py](../../../freight_routes.py). Arah perjalanan, gudang dan upah adalah bagian dari simulasi.
