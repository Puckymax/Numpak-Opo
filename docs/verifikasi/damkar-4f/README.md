# Tahap 4F • Pemadam kebakaran

![Menyemprot gerobak di Sriwedari](selang.jpg)

## Uji perjalanan di Chromium

[Pilih panggilan](panggilan.jpg) · [Rincian tugas](detail.jpg) · [Menuju lokasi](respons.jpg) · [Berhenti](parkir.jpg) · [Isi air](isi.jpg) · [Evakuasi](evakuasi.jpg) · [Laporan](laporan.jpg) · [Dompet](riwayat.jpg)

| Simulasi | Warga selamat | Bayaran |
|---|---:|---:|
| Gerobak Sriwedari | 1 | Rp60.000 |
| Lapak kayu Slamet Riyadi | 2 | Rp85.000 |
| Kios Gladag | 2 | Rp100.000 |

Saldo awal Rp65.000 menjadi Rp310.000 setelah tiga tugas dan tetap sama setelah memuat ulang. Pembatalan tidak mengubah saldo. Uji memakai waktu simulasi dan gerakan terprogram untuk perjalanan serta berjalan kaki.

## Emulasi sentuh

| Semprot | Isi ulang | Evakuasi | Laporan |
|---|---|---|---|
| ![](selang-sentuh.jpg) | ![](isi-sentuh.jpg) | ![](evakuasi-sentuh.jpg) | ![](laporan-sentuh.jpg) |

Uji Gladag dimulai dari saldo terpisah Rp65.000. Dua warga selamat dan saldo akhir Rp165.000. Uji HTML offline mencakup menu, respons, sirene, peta dan pembatalan pada [320×568](respons-320.jpg), [393×793](respons-393.jpg), [568×320](respons-568.jpg) dan [793×393](respons-793.jpg). Playwright memuat HTML lokal tanpa jaringan. Pengujian langsung melalui file:// dan di iPhone fisik masih tertunda.

## Mengulang pengujian

Jalankan npm run build dan npm start. Dari terminal kedua jalankan perintah berikut.

```sh
OFFLINE=1 node --test *.test.mjs
FIRE=1 SHOTS=screenshots/damkar-pc node journey.mjs
FIRE=1 FIRE_TOUCH=1 SHOTS=screenshots/damkar-sentuh node journey.mjs
OFFLINE=1 FIRE_ONLY=1 SHOTS=screenshots/damkar-offline node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
```
