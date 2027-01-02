# Audit akhir Tahap 6 • Jam sibuk di Jl. Slamet Riyadi

Pengujian Chromium memakai arus bawaan gim dengan urutan acak yang sama pada setiap pengulangan. Jam dibekukan pada 08.00 atau 17.00 WIB. Kendaraan, sinyal dan waktu kerja tetap berjalan. Penguji mengendalikan gas, kemudi dan rem sepanjang rute misi. Angka di bawah merupakan hasil simulasi.

## Titik kedatangan dan parkir

Pada rilis 6J (`198b802`), mobil NPC melintas di depan Danar Hadi setelah 4,53 detik. Memilih lokasi itu dari peta menempatkan pemain di atas mobil tersebut. Setelah perbaikan, pemain tiba 8,40 m dari tujuan di Danar Hadi dan 8,33 m di Jawa 4 saat titik utama ditempati. NPC tetap berjalan. Saat semua pilihan penuh, pemain tetap di tempat semula.

| Danar Hadi | Jawa 4–Gambir Anom |
| --- | --- |
| ![Mobil menunggu di belakang Sport GT](parkir-danar.jpg) | ![Antrean di ruas Jawa 4](parkir-jawa.jpg) |
| [![Trotoar Danar Hadi saat hujan](hujan-danar.jpg)](trotoar-danar.jpg) | ![Trotoar Jawa 4 saat hujan](hujan-jawa.jpg) |

Pukul 17.00 saat hujan, pemain turun dari Sport GT lalu memakai pintasan peta untuk mengamati lalu lintas dari trotoar. Dua gambar baris atas memakai kamera pengujian. Setiap 16 milidetik selama 44,8 detik per ruas, penguji memeriksa posisi dan arah kendaraan dalam rentang 32 m pada sumbu timur dari mobil parkir.

| Hasil terukur | Danar Hadi | Jawa 4–Gambir Anom |
| --- | ---: | ---: |
| Langkah simulasi saat parkir | 2.800 | 2.800 |
| Celah minimum terhadap bodi Sport GT | 0,60 m | 0,60 m |
| Jarak bebas minimum terhadap pemain di trotoar | 2,80 m | 2,54 m |
| Gerak maju kendaraan pengikut dalam 1,6 detik setelah pemain berangkat | 1,57 m | 1,57 m |

Celah bodi dihitung dari proyeksi kotak kendaraan pada sumbu lokal kedua kendaraan. Jarak pejalan kaki dihitung dari tepi kotak terdekat dengan memperhitungkan radius pemain 0,29 m. Angka ini berlaku untuk skenario yang diuji. Saat tidak cukup ruang untuk menyalip, pengemudi mengantre.

## Misi aktif

| Kurir pukul 08.00 | Pemadam kebakaran pukul 17.00 |
| --- | --- |
| ![Mengantar buku di Danar Hadi](kurir-danar.jpg) | ![Damkar melintasi Danar Hadi](respons-danar.jpg) |
| ![Berhenti di Jawa 4](kurir-jawa.jpg) | ![Petugas menyemprot lapak di dekat Jawa 4](selang.jpg) |
| [![Struk kurir](kurir-struk.jpg)](kurir-struk.jpg) | [![Struk damkar](damkar-struk.jpg)](damkar-struk.jpg) |

- **Kurir Gramedia** berhenti di kedua ruas. Tiga paket tiba di Danar Hadi, Ngarsopuro dan Masdon Library dalam kondisi 100%. Pembayaran Rp21.000 masuk sekali sesudah pengantaran terakhir.
- **Damkar** berhenti sebentar di Danar Hadi dengan sirene aktif, lalu tiba di lapak dalam 43 detik. Saat petugas turun dan menyemprot, kendaraan yang melintas tetap terpisah dari truk parkir dan petugas selama 750 langkah simulasi. [Evakuasi dua warga](evakuasi.jpg) selesai dalam total waktu misi 60 detik. Pembayaran Rp85.000 masuk sekali.
- Peta misi membatasi pindah lokasi. Kedua pengujian memeriksa saldo sebelum tugas selesai, isi struk, jumlah transaksi dan pemulihan penyimpanan setelah memuat ulang.

## Kontrol sentuh dan beban render

[Danar Hadi potret](danar.jpg) · [Berjalan kaki](danar-kaki.jpg) · [Jawa 4 lanskap](lanskap.jpg) · [Trotoar](trotoar.jpg) · [Kembali ke mobil](kembali.jpg)

HTML mandiri dimuat dengan jaringan dimatikan. Penguji mengetuk tombol peta, turun, berpindah lokasi saat berjalan dan kembali ke kendaraan melalui **Kendaraan saya**. Ukuran emulasi sentuh 390 × 780 dan 780 × 390.

Beban render ketiga kamera identik pada `198b802` dan `5c67402`. Profil Ultra memakai SwiftShader dengan ukuran render 196 × 396. Kolom bayangan merupakan bagian dari total.

| Kamera | Panggilan gambar | Segitiga | Panggilan bayangan | Segitiga bayangan |
| --- | ---: | ---: | ---: | ---: |
| Mobil | 809 | 727.980 | 242 | 252.757 |
| Jendela kereta | 574 | 633.312 | 242 | 252.757 |
| Luar kereta | 524 | 508.863 | 242 | 252.757 |

Perbandingan ini mengukur beban gambar pada tiga tampilan acuan. FPS iPhone fisik dan waktu pemrosesan CPU saat jam sibuk belum diukur.

## Mengulang audit

Jalankan `npm run build` dan `npm start`. Dengan server di port 3000, jalankan di terminal kedua.

```sh
OFFLINE=1 node --test *.test.mjs
for mode in map park courier fire; do
  SOLAR=audit-$mode SHOTS=screenshots/audit6/$mode node journey.mjs || exit 1
done
OFFLINE=1 AUDIT6_ONLY=1 TEST_DPR=1 SHOTS=screenshots/audit6/touch node smoke.mjs
MOBILE_METRICS=1 TEST_DPR=.5 node journey.mjs
OFFLINE=1 TEST_DPR=.42 SHOTS=screenshots/audit6/offline npm test
node verify-offline.mjs docs/Numpak-Opo.html
```

Lihat juga [manuver dua ruas](../jawa-6j) dan [regresi lalu lintas](../lajur-6h/#mengulang-pengujian).
