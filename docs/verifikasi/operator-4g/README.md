# Tahap 4G • Operator alat berat

Hasil Chromium dari [sumber 70c5236](https://github.com/Puckymax/Numpak-Opo/commit/70c5236289e900e8dbdad195f4e939f508804c12). Waktu dan upah menggunakan aturan simulasi. Ketiga lokasi dibuat untuk permainan. Ilustrasi menu, tekstur tanah, muatan dan properti proyek dibuat di kode. Excavator memakai model dan rekaman yang sudah ada di gim.

## PC

Buka [Pekerjaan](pekerjaan.jpg) lalu [Alat berat](kontrak.jpg) dan [pilih lokasi](panduan.jpg). Gerakkan lengan sesuai petunjuk, [gali dengan B](gali.jpg) dan angkat sebelum memutar kabin.

![Mengangkat pasir Kartasura](kartasura.jpg)

![Menuang pasir ke bak di Kartasura](tuang.jpg)

Di Solo Baru tumpukan berada di kanan. Tekan C untuk [melihat bak dari atas](kamera-atas.jpg).

![Menuang tanah merah di Solo Baru](solo-baru.jpg)

![Kerikil di Nguter](nguter.jpg)

Sembilan muatan menghasilkan tiga transaksi bintang lima. [Laporan terakhir](upah.jpg) menampilkan dua bonus. Setelah muat ulang, saldo dan riwayat transaksi sama dengan data sebelum halaman ditutup.

![Dompet berisi Rp270.000](riwayat.jpg)

## Emulasi sentuh dan HTML mandiri

Uji sentuh mencakup pembatalan saat membawa tanah merah di Solo Baru, penyelesaian dua muatan pasir di Kartasura dan pemulihan saldo Rp70.000. Uji lain menjalankan HTML mandiri dengan jaringan dimatikan melalui Playwright. Di Nguter, panel, petunjuk, tombol kamera dan kontrol kerja diperiksa di empat ukuran layar sebelum membatalkan kontrak.

| Kartasura · 393 × 793 | Laporan |
| --- | --- |
| ![Tombol sentuh](sentuh.jpg) | ![Upah sentuh](upah-sentuh.jpg) |

| Potret | Lanskap |
| --- | --- |
| [320 × 568](nguter-320.jpg) | [568 × 320](nguter-568.jpg) |
| [393 × 793](nguter-393.jpg) | [793 × 393](nguter-793.jpg) |

Chromium cloud memblokir pembukaan langsung melalui `file://`. Uji emulasi ini belum mencakup iPhone fisik atau pengukuran FPS.

## Ulangi pengujian

Jalankan `npm run build` lalu `npm start` pada port 3000. Di terminal lain jalankan

```sh
OFFLINE=1 node --test *.test.mjs
OPERATOR=1 QUALITY=medium SHOTS=screenshots/op-pc node journey.mjs
OPERATOR=1 OPERATOR_TOUCH=1 SHOTS=screenshots/op-touch node journey.mjs
OFFLINE=1 OPERATOR_ONLY=1 SHOTS=screenshots/op-off node smoke.mjs
```
