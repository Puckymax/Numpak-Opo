# Lampu kendaraan NPC • Tahap 5C

![Pantulan mobil dan motor di depan Ngarsopuro](hujan.jpg)

## Membandingkan satu posisi kamera

| Kondisi | Kering | Hujan |
| --- | --- | --- |
| 12.00 | [Lampu siang motor](siang.jpg) | [Lampu kendaraan saat hujan siang](hujan-siang.jpg) |
| 20.00 | [Sorot depan](sorot.jpg) | [Pantulan di jalan](hujan.jpg) |

[Sudut rendah](aspal.jpg) · [Arus berlawanan](arus.jpg)

Untuk mencoba sendiri, buka menu waktu dengan **5**, pilih **Malam** dan tekan **Terapkan**. Tekan **3** untuk hujan. Di Jalan Slamet Riyadi, amati pantulan dari kamera rendah. Saat hujan berhenti, pantulan memudar bersama genangan.

## Rem dan sein

![Mobil mengerem di samping BST yang berhenti di halte](rem.jpg)

Lampu tengah di bawah spoiler mobil ikut menyala saat pengereman. Bandingkan [sein kanan BST](sein-bst.jpg) dan [jeda kedipan](jeda-bst.jpg) saat pintu menutup. Perhatikan juga [bus menjelang halte](halte.jpg) dan [mobil serta motor menepi](sein-kiri.jpg).

Ketika mengemudikan damkar, nyalakan sirene dengan **H**. Kendaraan searah di depan memberi sein ke kiri sebelum bergeser sedikit dalam lajur. Setelah sirene berlalu, mereka memberi sein kanan untuk kembali. Kendaraan dari arah berlawanan tetap di jalurnya. Kedipan 90 kali per menit memakai waktu simulasi, sehingga mempercepat atau membekukan jam matahari tidak mengubah frekuensinya.

## Lampu kota dan lalu lintas

[Siang](kota/siang.jpg) · [Senja](kota/senja.jpg) · [Malam](kota/malam.jpg) · [Dini hari](kota/dini-hari.jpg)

| Lokasi | Jalan kering | Saat hujan |
| --- | --- | --- |
| Slamet Riyadi | [Sorot depan](kota/slamet-riyadi.jpg) | [Pantulan lampu](kota/hujan.jpg) |
| Ngarsopuro | [Halte](kota/ngarsopuro.jpg) | [Jalan basah](kota/hujan-ngarsopuro.jpg) |

[Etalase](kota/etalase.jpg) · [Pasar Pon](kota/pasar-pon.jpg) · [Keraton](kota/keraton.jpg) · [Solo Balapan](kota/balapan.jpg) · [Pasar Gede](kota/pasar-gede.jpg)

![Suasana malam di Jl. Slamet Riyadi](kota/slamet-riyadi.jpg)

Uji **SOLAR=city** memakai tanggal simulasi 21 Maret 2027. Kamera berpindah untuk mengambil gambar. Kondisi pemain dan dompet tetap sama. Sebanyak 966 pijar kota dalam satu kelompok padam saat siang dan menyala bertahap menjelang malam. Intensitas toko dan rumah menurun dini hari.

Uji **RUSH** meloloskan 24 kendaraan dengan jarak minimum 1,10 m dan tanpa konflik dengan penyeberang. Lihat [antrean](jam-queue.jpg) dan [penyeberangan](jam-crossing.jpg).

## Perbandingan grafis

| Grafis | Pukul 12.00 | Pukul 21.00 | Panggilan render siang → malam | Segitiga siang → malam |
| --- | --- | --- | ---: | ---: |
| Low | [Siang](low-siang.jpg) | [Malam](low-malam.jpg) | 587 → 588 | 526.869 → 528.821 |
| Medium | [Siang](medium-siang.jpg) | [Malam](medium-malam.jpg) | 587 → 588 | 526.869 → 528.821 |
| High | [Siang](high-siang.jpg) | [Malam](high-malam.jpg) | 588 → 590 | 526.871 → 530.771 |
| Ultra | [Siang](ultra-siang.jpg) | [Malam](ultra-malam.jpg) | 588 → 590 | 526.871 → 530.771 |

Pada tiap pengukuran SOLAR=quick, uji memastikan tingkat grafis yang dipilih benar-benar aktif. Jumlah elemen cahaya dalam kelompok lampu kendaraan NPC meningkat dari 5 menjadi 15. Pengukuran memakai kamera awal, Chromium dengan SwiftShader, DPR 0,5 dan buffer 592 × 354. Angka ini menghitung beban geometri per bingkai. FPS di perangkat fisik masih perlu diukur terpisah.

## Rotasi layar tanpa jaringan

[Panel PC](panel-pc.jpg) · [Potret 393 × 793](panel-393.jpg) · [Lanskap 793 × 393](panel-793.jpg) · [Potret 320 × 568](panel-320.jpg) · [Lanskap 568 × 320](panel-568.jpg)

| Setelah menerapkan jam | Potret | Lanskap |
| --- | --- | --- |
| Layar besar | [Pagi](jalan-393.jpg) | [Siang](jalan-793.jpg) |
| Layar kecil | [Senja](jalan-320.jpg) | [Malam](jalan-568.jpg) |

![Jam malam setelah memutar layar kecil](jalan-568.jpg)

Uji Chromium menggunakan emulasi sentuh. Pada DPR 1, ukuran area gambar WebGL dan kanvas CSS cocok dengan keempat ukuran layar. Uji memeriksa titik tengah tombol sebelum mengetuk tanpa menggulir, batas dialog serta jarak pesan dari jam, Pekerjaan, Turun, radar dan spidometer. Jam melewati tengah malam pada laju 120×. Setelah diatur ulang ke 19.06 dengan laju 0×, pengaturan pulih saat halaman dimuat ulang.

## Uji HTML mandiri

[Langit cerah pukul 19.06](malam-offline.jpg) · [Hujan pukul 19.06](hujan-offline.jpg)

![Hujan malam di HTML offline](hujan-offline.jpg)

Sesudah muat ulang, tombol **3** memulai hujan dan ketukan pada tombol cuaca mengembalikan langit cerah. Jam tetap 19.06. Kedua gambar berasal dari antarmuka gim dalam HTML mandiri tanpa pengendali kamera uji.

Seluruh 164 tes otomatis termasuk uji audio 47 MP3 lulus. Perintah npm test menjalankan 163 tes di antaranya serta regresi umum dengan 39 tangkapan layar yang ditinjau. Playwright memuat HTML hasil build dengan jaringan dimatikan. Kebijakan Chromium Cloud memblokir navigasi langsung melalui file://. Pengujian fisik iPhone masih tertunda.

## Cara memeriksa perubahan

Gambar di atas berasal dari Chromium dan SwiftShader. Skenario `SOLAR=npc` mengatur posisi awal lalu lintas, kamera dan jam serta menyembunyikan HUD untuk perbandingan. Lampu, pengereman, gerakan, hujan dan pantulan dijalankan oleh kode gim. Kontrol uji hanya disisipkan oleh `journey.mjs`.

Lampu yang menghadap kamera digambar dalam satu kelompok dengan uji kedalaman. Shader aspal menghitung berkas dan pantulan untuk enam kendaraan terdekat pada Low, Medium atau profil ponsel, hingga sepuluh pada High dan Ultra desktop. Jangkauan sorot berkurang saat antrean merapat. Pantulan menggunakan arah pandang, ketinggian lensa, kekasaran, air dan riak. Ini pendekatan grafis di permukaan jalan. Setiap lampu tidak menghitung bayangan atau pantulan pada bodi kendaraan lain.

Jalankan `npm run build` dan `npm start`, kemudian gunakan terminal lain di akar repositori.

```sh
OFFLINE=1 node --test *.test.mjs
SOLAR=npc SHOTS=screenshots/npc node journey.mjs
RUSH=1 SHOTS=screenshots/antrean node journey.mjs
SOLAR=city SHOTS=screenshots/kota node journey.mjs
for q in low medium high ultra; do
  SOLAR=quick TEST_DPR=.5 QUALITY=$q SHOTS=screenshots/ukur-$q node journey.mjs
done
OFFLINE=1 SOLAR_ONLY=1 SHOTS=screenshots/sentuh node smoke.mjs
OFFLINE=1 TEST_DPR=.45 SHOTS=screenshots/umum npm test
node verify-offline.mjs docs/Numpak-Opo.html
```
