# Tahap 6A • Di sepanjang Jalan Slamet Riyadi

![Angkringan saat malam](lapak/malam.jpg)

Dari Ngarsopuro, berjalanlah ke arah Pasar Pon. Perhatikan tenda, dagangan, dan gerak tangan pembeli di tepi trotoar. Atur jam sekitar 18.40 untuk melihat cahaya lampu mengenai orang dan meja di bawah tenda. Lokasi dan nama lapak merupakan ilustrasi. Pemain bisa melihat aktivitas warga, tetapi belum bisa memesan makanan.

## Perbandingan dari kamera yang sama

Jam, cuaca dan waktu simulasi disamakan. Kamera uji menyembunyikan antarmuka. Gambar kiri berasal dari `c1dd656`.

| Awal 6A | Hasil 6A |
| --- | --- |
| ![Gerobak awal](awal-warung.jpg) | ![Wedang dan teko](warung.jpg) |
| ![Tenda awal saat senja](awal-tenda.jpg) | ![Timlo Solo saat senja](tenda.jpg) |
| ![Pengunjung sebelum pencahayaan](awal-malam.jpg) | ![Warga di bawah cahaya lampu](malam.jpg) |

## Sepuluh lapak

| Sajian | Dari barat ke timur |
| --- | --- |
| Kuah | [Soto Solo](lapak/lapak-0.jpg) · [Timlo Solo](lapak/lapak-6.jpg) |
| Jajanan | [Serabi](lapak/lapak-1.jpg) · [Kue leker](lapak/lapak-9.jpg) |
| Minuman | [Es dawet](lapak/lapak-2.jpg) · [Wedang](lapak/lapak-4.jpg) |
| Bakaran | [Sate buntel](lapak/lapak-3.jpg) · [Jadah bakar](lapak/lapak-8.jpg) |
| Nasi | [Angkringan](lapak/lapak-5.jpg) · [Nasi liwet](lapak/lapak-7.jpg) |

| Pembeli dengan kemeja kawung | Penyajian di meja |
| --- | --- |
| ![Menikmati wedang](lapak/pembeli.jpg) | ![Menyiapkan nasi dan sate](lapak/saji.jpg) |

[Lampu timlo](lapak/lampu.jpg) · [Senja](senja.jpg) · [Jalan](jalan.jpg) · [Pasar Pon](pasar-pon.jpg)

Fasad awal dari `c1dd656` · [Danar Hadi](batik.jpg) · [Kain batik](kain.jpg) · [Kedai kopi](kopi.jpg) · [Toko buku](buku.jpg) · [Rak buku](rak.jpg)

## Beban render

Setiap baris membandingkan satu tampilan Chromium dengan kamera dan pengaturan yang sama. Angka menunjukkan pekerjaan yang dikirim ke GPU, tanpa pengukuran FPS, konsumsi baterai atau suhu perangkat.

| Tampilan | Panggilan render awal → akhir | Segitiga awal → akhir |
| --- | ---: | ---: |
| Ngarsopuro | 535 → 534 | 472.637 → 470.297 |
| Zebra cross | 500 → 499 | 433.717 → 426.233 |
| Etalase batik | 155 → 155 | 109.273 → 109.093 |
| Toko buku | 156 → 156 | 111.417 → 111.053 |
| Jalan | 367 → 366 | 272.524 → 267.480 |
| Tenda timlo | 165 → 167 | 169.342 → 168.796 |
| Angkringan malam | 188 → 190 | 209.310 → 208.334 |

Dua panggilan tambahan di dekat tenda menggambar kelompok kemeja dan celana. Detail tangan dan pakaian muncul dalam jarak 16 m. Warga di luar pandangan tetap masuk dalam pemeriksaan tabrakan.

### Profil ponsel Ultra

Chromium, SwiftShader, 393 × 793, DPR 1, PCSS 1.536, delapan sampel, SSAO dan Bloom. Uji ini mengaktifkan bayangan dinamis. Kolom total menyertakan bayangan dan komposisi akhir. Bandingkan hasil di dalam tabel ini saja.

| Kamera | Panggilan total | Segitiga total | Panggilan bayangan | Segitiga bayangan |
| --- | ---: | ---: | ---: | ---: |
| [Sport GT](ponsel/mobil.jpg) | 866 → 797 | 741.593 → 723.082 | 309 → 235 | 268.126 → 250.803 |
| [Jendela kereta](ponsel/jendela.jpg) | 635 → 559 | 651.059 → 629.758 | 310 → 235 | 269.944 → 250.803 |
| [Luar kereta](ponsel/luar.jpg) | 571 → 496 | 524.511 → 504.826 | 310 → 235 | 269.944 → 250.803 |

Saat mengukur acuan, pemeriksaan batas bayangan gagal pada kamera mobil. Untuk mendapatkan dua angka acuan lain, salinan uji lokal mencatat ketiga kamera tanpa berhenti pada pelanggaran pertama. Versi akhir diuji dengan batas asli, kurang dari 250 panggilan dan 260.000 segitiga bayangan per kamera.

## HTML offline

Playwright memuat HTML mandiri saat jaringan dimatikan. Regresi umum mencakup 39 gambar. Uji koridor memeriksa delapan tampilan dan uji sentuh BST mencakup tujuh tampilan. Berikut beberapa contoh dengan antarmuka pemain.

[City Walk](offline/city-walk.jpg) · [Danar Hadi](offline/danar.jpg) · [Zebra cross](offline/portrait.jpg) · [Sopir BST](offline/bus-landscape.jpg) · [Panduan peron](offline/guide-portrait.jpg)

## Cara mengulang

Jalankan `npm run build` kemudian `npm start` di port 3000. Gunakan terminal kedua untuk perintah berikut.

```sh
OFFLINE=1 node --test *.test.mjs
node audio.test.mjs
SOLAR=street QUALITY=high TEST_DPR=.62 SHOTS=screenshots/jalan node journey.mjs
STALLS=1 SOLAR=street QUALITY=high TEST_DPR=1 SHOTS=screenshots/lapak node journey.mjs
METRICS=1 node journey.mjs
MOBILE_METRICS=1 SHOTS=screenshots/ponsel node journey.mjs
TRANSFER=1 node journey.mjs
BLOCKED_DOORS=all node journey.mjs
PARKING_RUSH=1 node journey.mjs
OFFLINE=1 TEST_DPR=.45 SHOTS=screenshots/umum npm test
OFFLINE=1 AVENUE=1 TEST_DPR=.8 SHOTS=screenshots/koridor node smoke.mjs
OFFLINE=1 BUS_ONLY=1 TEST_DPR=.55 SHOTS=screenshots/sentuh node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
```

Lebar jalur diperiksa dengan 1.870 sampel terhadap bangunan, termasuk 660 sampel di sisi pengunjung terhadap perabot jalan. Uji gerak memeriksa enam aktivitas tiap 0,01 detik selama delapan detik per tangan. Kontrol sentuh memakai emulasi Playwright. Pembukaan langsung melalui file lokal dan pengujian iPhone 14 Pro masih tertunda.
