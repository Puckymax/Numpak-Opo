# Misi harian • Tahap 4I

Buka **4 → Misi harian** atau ketuk **Pekerjaan → Misi harian**. Semua gambar berasal dari Chromium dengan WebGL perangkat lunak. Pengujian sentuh memakai emulasi.

## PC • Dari pekerjaan pertama sampai klaim

![Kedua target tercapai setelah tiga pekerjaan](target.jpg)

| Langkah | Hasil |
| --- | --- |
| [Awal](awal.jpg) | Delapan profesi tersedia. Belum ada bonus yang bisa diklaim. |
| [Becak](becak.jpg) | Ngarsopuro menuju Pasar Pon menghasilkan Rp9.500. Bonus pertama Rp2.500. |
| [Menu Pekerjaan](pekerjaan.jpg) | Setelah pekerjaan excavator dan truk, pendapatan menjadi Rp149.500. |
| [Target tercapai](target.jpg) | Tiga profesi menghasilkan bonus Rp7.500 dan pencapaian kedua target menambah Rp20.000. |
| [Klaim](dompet.jpg) | Saldo Rp177.000. Muat ulang mempertahankan saldo, tiga transaksi dan status klaim. |

Skenario ini memeriksa pintasan delapan profesi dan menjalankan kontrol gim dengan waktu simulasi yang dipercepat. Memilih profesi lain saat mengantar dengan becak dinonaktifkan.

## HTML offline • Layar sentuh

![Misi hari ketiga di layar lanskap](sentuh-793.jpg)

Uji menggunakan data contoh dari transaksi sah selama tiga hari simulasi. Dua hadiah pertama sudah diklaim. Bonus hari ketiga mencapai Rp37.500 termasuk tambahan beruntun Rp10.000. Saldo naik dari Rp510.000 menjadi Rp547.500.

- Potret [393 × 793](sentuh-393.jpg) dan [320 × 568](sentuh-320.jpg)
- Lanskap [793 × 393](sentuh-793.jpg) dan [568 × 320](sentuh-568.jpg)
- [Simulasi besok](esok.jpg) memperlihatkan target baru dan peluang bonus tambahan Rp15.000 untuk hari keempat.

Chromium menerima HTML melalui Playwright dengan koneksi jaringan dimatikan. Pembukaan lewat `file://` serta perangkat fisik belum diuji.

## Mengulang pengujian

Jalankan `npm run build` dan `npm start` di direktori proyek, lalu gunakan terminal kedua.

```sh
OFFLINE=1 node --test *.test.mjs
DAILY=1 SHOTS=screenshots/di node journey.mjs
OFFLINE=1 DAILY_ONLY=1 SHOTS=screenshots/di-m node smoke.mjs
JOBS=1 SHOTS=screenshots/4ijobs node journey.mjs
OFFLINE=1 TEST_DPR=.45 SHOTS=screenshots/4igeneral npm test
node verify-offline.mjs docs/Numpak-Opo.html
```
