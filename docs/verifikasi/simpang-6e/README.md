# Simpang Ngarsopuro • Tahap 6E

![Antrean dari Jl. Diponegoro saat lampu merah](antrean.jpg)

[Persimpangan dari atas](simpang.jpg) · [Mobil belok kiri](belok.jpg) · [Dari belakang mobil](tikungan.jpg) · [Hujan malam](hujan.jpg) · [Penyeberang](penyeberang.jpg) · [Batara Kresna](batara.jpg)

[Tampilan PC](crossing.jpg) · [Layar tegak di Chromium](portrait.jpg)

## Cara mencoba

Di luar perjalanan, tekan **M → Zebra Cross**. Dari titik awal Ngarsopuro, ikuti Jl. Slamet Riyadi ke timur. Sebelum zebra cross, arahkan kamera ke kiri menuju Jl. Diponegoro. Untuk melihat gerak dari dekat tanpa menahan arus, gunakan kamera bebas. Untuk suasana malam pilih **5 → Malam → Terapkan**, lalu **3** untuk hujan deras.

1. Saat lampu utama hijau, dua warga dapat menyeberangi mulut Diponegoro. Saat lampu utama kuning, kendaraan yang terlalu dekat untuk mengerem dengan aman boleh terus jika ada ruang di seberang.
2. Saat lampu utama merah, warga di zebra cross utama mendapat giliran. Kereta menunggu warga yang sudah berada di lintasan. Warga berikutnya menunggu rangkaian lewat.
3. Jika ada kendaraan yang mendekati garis henti Diponegoro, kedua arah tetap merah selama satu detik setelah jalur utama kosong. Hijau samping berlangsung sampai 11 detik dan dapat berakhir lebih awal bila antrean habis.
4. Kendaraan di depan memberi sein kiri, memeriksa jalur dan menunggu ruang untuk seluruh badan kendaraan. Lintasan berada di utara rel. Setelah berbelok, kendaraan mengikuti arus lajur kiri arah Gladag. Saat basah, laju belok maksimum turun dari sekitar 15 menjadi 13 km/jam.
5. Kuning samping berlangsung dua detik. Lampu utama menunggu minimal 1,5 detik sesudah kuning dan semua kendaraan yang sudah masuk harus menyelesaikan belokannya.

Geometri mengacu pada simpul lokal [211.8, 21.3] dalam [assets/solo.json](../../../assets/solo.json), © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL. Sisi masuk, durasi, arus dan penempatan perangkat adalah simulasi. Ekstrak lokal tidak memuat atribut satu arah. Arah terkini di lapangan belum terverifikasi. Simpang lain tetap memakai aturan sebelumnya.

## Mengulang pengujian

Bangun dengan `npm run build`, lalu jalankan server `npm start`. Di terminal lain dari akar repo, jalankan perintah satu per satu.

```sh
OFFLINE=1 node --test *.test.mjs
node junction-bench.mjs
OFFLINE=1 AVENUE=1 TEST_DPR=.45 SHOTS=screenshots/koridor node smoke.mjs
SOLAR=junction SHOTS=screenshots/simpang node journey.mjs
RUSH=1 SHOTS=screenshots/padat node journey.mjs
MOBILE_METRICS=1 TEST_DPR=.5 SHOTS=screenshots/profil node journey.mjs
OFFLINE=1 TEST_DPR=.45 SHOTS=screenshots/regresi npm test
node verify-offline.mjs docs/Numpak-Opo.html
cmp dist/Numpak-Opo.html docs/Numpak-Opo.html
```

Chromium memakai SwiftShader. Skenario khusus mengatur jam visual, cuaca dan posisi kamera, menyembunyikan HUD, lalu memanggil layanan tunggu kereta untuk memeriksa prioritas rel. Sinyal dan kendaraan berjalan sesuai simulasi. Uji RUSH terpisah menempatkan 24 kendaraan dalam tiga antrean di depan penghalang. Kontrol pengujian hanya tersedia lewat Playwright.

## Hasil pengujian 6E

- **Simpang saat hujan** • Dalam 240 detik simulasi, delapan kendaraan bergabung. Sebanyak 15 kendaraan melintasi titik X 224, termasuk kendaraan dari Diponegoro. Jarak minimum dalam antrean samping 1,40 m. Uji mencakup pejalan kaki, BST dan kedatangan Batara Kresna.
- **Tiga lajur padat** • Pada skenario RUSH terpisah, seluruh 24 kendaraan lolos dengan jarak minimum 1,10 m dan tanpa konflik penyeberang yang terdeteksi.
- **Sudut trotoar** • Uji geometri memeriksa posisi empat roda mobil setiap 2 cm sepanjang belokan.
- **Waktu CPU** • Pada Node di mesin pengujian, median lima percobaan masing-masing 15.000 langkah adalah 0,51 µs per langkah untuk penyeberangan dengan 45 kendaraan diam dan 9,82 µs dengan simpang aktif serta delapan kendaraan tambahan. Selisih 9,31 µs hanya mengukur logika ini. Pengukuran tidak mencakup render, audio, antarmuka atau bagian kota lainnya dan tidak memprediksi FPS perangkat.
