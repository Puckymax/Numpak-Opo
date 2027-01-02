# Tahap 6G • Arus di Ngarsopuro dan Teuku Umar

Tekan **5** atau ketuk jam. Grafik menampilkan pola arus simulasi selama satu hari WIB. Geser waktu, pilih laju atau bekukan jam, lalu tekan **Terapkan**. Coba **M → Zebra Cross** di luar tugas untuk mengamati arus masuk dari Diponegoro dan Gatot Subroto.

| Pagi, 08.00 WIB | Dini hari, 02.00 WIB |
| --- | --- |
| ![Arus pagi menuju Gladag](pagi.jpg) | ![Dini hari dari titik kamera yang sama](sepi.jpg) |
| ![Dua jalan masuk pada jam sibuk](pagi-simpang.jpg) | ![Dua jalan masuk pada jam sepi](sepi-simpang.jpg) |

| Siang, 12.00 WIB | Sore, 17.00 WIB |
| --- | --- |
| ![Arus siang](siang.jpg) | ![Arus sore](sore.jpg) |
| ![Simpang siang](siang-simpang.jpg) | ![Simpang sore](sore-simpang.jpg) |

## Cara membaca hasil

Pola ini dibuat untuk gim. Tidak ada pengukuran volume kendaraan di lapangan. Jam sibuk berlangsung pukul 06.30–09.00 dan 16.00–18.00, sedangkan permintaan terendah berlangsung pukul 23.00–04.00. Peralihan berlangsung bertahap. Jam yang dibekukan mempertahankan target, sementara kendaraan tetap bergerak.

Dalam satu sesi Chromium, penguji memilih jam secara berurutan melalui panel tanpa mengatur ulang kendaraan. Untuk setiap jam, arus dibiarkan menyesuaikan diri selama 240 detik permainan, lalu diukur selama 240 detik berikutnya. Dua sudut gambar diambil pada awal dan akhir jendela pengukuran. Kamera uji menyembunyikan HUD. Panjang antrean pada satu gambar juga bergantung pada fase lampu.

| Jam WIB | Target armada | Rata-rata aktif | Rata-rata di ruas | Melintas ke timur | Maksimum menunggu |
| --- | ---: | ---: | ---: | ---: | ---: |
| 08.00 | 42 | 41,43 | 6,59 | 23 | 8 |
| 12.00 | 27 | 27,61 | 4,40 | 16 | 5 |
| 02.00 | 11 | 10,59 | 2,96 | 14 | 4 |
| 17.00 | 42 | 41,40 | 4,91 | 19 | 5 |

- **Armada** mencakup 30 mobil dan motor di jalan utama serta 12 dari jalan samping. Kendaraan yang belum kembali ke jalan dikecualikan dari hitungan aktif. Bus, becak, kereta dan kendaraan pemain tidak mengikuti target ini.
- **Ruas** mencakup jalan utama pada koordinat X 120–390 di gim. Sampel diambil setiap 0,4 detik. Kendaraan dengan kecepatan di bawah 0,5 m/detik dihitung menunggu.
- **Melintas** menghitung kendaraan arah timur yang melewati X 260. Laju waktu, jumlah kendaraan dan kecepatan berkendara dihitung terpisah. Angka pengamatan dapat berubah menurut posisi pemain, cuaca, waktu tunggu dan arus lain.

## Panel waktu dan kontrol sentuh

| Jam sibuk | Jam sepi |
| --- | --- |
| ![Panel jam sibuk](jam-sibuk.jpg) | ![Panel jam sepi](jam-sepi.jpg) |

[Kontrol potret](panel-393.jpg) · [Kontrol lanskap](panel-568.jpg)

Setelah muat ulang pukul 02.00, pengatur menyediakan 11 kendaraan. Saat jam berjalan dari 03.59 sampai 07.19 dengan laju 120×, 31 kendaraan kembali masuk jadwal satu per satu. Selang minimum dalam uji 16 milidetik per langkah adalah 1,536 detik permainan. Pengemudi dari jalan samping masih harus menunggu tempat aman untuk masuk.

## Perlindungan antrean dan biaya render

![Uji khusus antrean BST ketika lajur tepi tertahan](padat.jpg)

Uji antrean 6F menempatkan 24 kendaraan termasuk BST dalam satu lajur. Setelah hambatan dibuka, seluruhnya melewati simpang kedua dengan jarak minimum 1,10 m. Saat permintaan turun, pengatur tetap mempertahankan kendaraan di koridor sampai melewati kedua simpang. Uji tiga lajur dengan kendaraan parkir juga meloloskan 24 kendaraan tanpa konflik dengan pejalan kaki.

Pada profil ponsel Ultra di Chromium dengan SwiftShader dan DPR 0,5, lintasan bayangan untuk mobil, jendela kereta dan kamera luar masing-masing memerlukan 242 panggilan gambar dan 252.757 segitiga, sama dengan 6F. Resolusi render uji 196 × 396, peta bayangan 1536, delapan sampel. FPS pada iPhone 14 Pro fisik belum diukur.

## Pengujian ulang

Gunakan `npm run build` lalu `npm start`. Jalankan perintah berikut dari terminal kedua.

```sh
OFFLINE=1 node --test *.test.mjs
SOLAR=density SHOTS=screenshots/g-counts node journey.mjs
SOLAR=density-reload SHOTS=screenshots/g-reload node journey.mjs
SOLAR=corridor node journey.mjs
SOLAR=spillback TEST_DPR=.8 SHOTS=screenshots/g-spill node journey.mjs
SOLAR=junction node journey.mjs
RUSH=1 node journey.mjs
MOBILE_METRICS=1 TEST_DPR=.5 node journey.mjs
OFFLINE=1 SOLAR_ONLY=1 TEST_DPR=.85 SHOTS=screenshots/g-controls node smoke.mjs
OFFLINE=1 TEST_DPR=.42 SHOTS=screenshots/g-offline node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
```

[Unduhan HTML dan cara bermain](../../../README.md) · [Geometri dan arah jalan 6F](../koridor-6f)
