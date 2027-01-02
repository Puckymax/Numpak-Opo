# Dinas Batara Kresna • Tahap 4C

![Dinas di jalur Lintas kota](lintas.jpg)

## Chromium PC

[Menu](menu.jpg) · [Pintu siap ditutup](siap.jpg) · [Kunci Maju](kabin.jpg) · [Slip gaji](gaji.jpg) · [Riwayat](riwayat.jpg)

Purwosari → Solo Kota, enam ruas dalam 8 menit 23 detik simulasi. Gaji Rp90.000, saldo contoh Rp155.000 termasuk dua pekerjaan sebelumnya.

## Emulasi sentuh

[Kabin](kabin-potret.jpg) · [Ganti arah di Wonogiri](kabin-balik.jpg) · [Gaji 320 × 568](gaji-320.jpg) · [568 × 320](gaji-568.jpg) · [793 × 393](gaji-793.jpg)

Purwosari → Wonogiri → Purwosari, delapan ruas dalam 94 menit 52 detik simulasi. Tidak ada transfer uang di Wonogiri. Gaji Rp500.000 masuk satu kali setelah kembali ke Purwosari. Saldo contoh Rp565.000.

Kedua skenario dimulai terpisah dengan saldo uji Rp65.000. Di antara peron, pengujian mempercepat simulasi kereta, palang dan lampu lalu lintas. Durasi ini tidak mengukur kinerja perangkat.

## Cara mengulang

Jalankan `npm run build` lalu `npm start`. Di terminal lain jalankan dari akar repo.

```sh
OFFLINE=1 node --test *.test.mjs
DUTY=1 SHOTS=screenshots/dinas-pc node journey.mjs
DUTY=1 DUTY_TOUCH=1 SHOTS=screenshots/dinas-sentuh node journey.mjs
OFFLINE=1 DUTY_ONLY=1 SHOTS=screenshots/dinas-offline node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
```

## HTML tanpa jaringan

[Pekerjaan](pilihan.jpg) · [Berangkat dari Wonogiri](balik.jpg)

| Layar | Pilihan perjalanan | Kontrol |
| --- | --- | --- |
| 320 × 568 | [Menu](rute-320.jpg) | [Kabin](hud-320.jpg) |
| 568 × 320 | [Menu](rute-568.jpg) | [Kabin](hud-568.jpg) |
| 393 × 793 | [Menu](rute-393.jpg) | [Kabin](hud-393.jpg) |
| 793 × 393 | [Menu](rute-793.jpg) | [Kabin](hud-793.jpg) |

Chromium memblokir navigasi langsung melalui `file://`. Playwright memberikan isi HTML mandiri dengan jaringan dimatikan. Pemilihan rute, kontrol pintu dan pembatalan diuji dalam skenario ini. Uji perjalanan lengkap memakai versi web. Perangkat fisik belum diuji.
