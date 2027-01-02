# Cahaya malam Kota Solo • Tahap 5B

![Malam di Jalan Slamet Riyadi](malam.jpg)

## Menelusuri waktu

[Siang](siang.jpg) · [Senja](senja.jpg) · [Pukul 21.00](malam.jpg) · [Pukul 01.00](dini-hari.jpg)

Coba **5 → Malam**. Untuk melihat lampu menyala satu per satu menurut kelompoknya, mulai sekitar 17.15 dengan laju 120×. Pertokoan mulai terang lebih awal daripada lampu jalan. Sebagian jendela menyala saat hari makin gelap. Antara 21.15 dan 23.15 pencahayaan toko berkurang dan makin sedikit jendela yang terang. Lampu jalan tetap menyala sampai fajar. Hujan memajukan waktu penyalaan saat senja.

## Di jalan dan pelataran

[Ngarsopuro](ngarsopuro.jpg) · [Slamet Riyadi](slamet-riyadi.jpg) · [Etalase](etalase.jpg) · [Pasar Pon](pasar-pon.jpg) · [Keraton](keraton.jpg) · [Solo Balapan](balapan.jpg) · [Pasar Gede](pasar-gede.jpg)

![Lentera dan ruko di Pasar Pon](pasar-pon.jpg)

[Pantulan di Ngarsopuro](hujan-ngarsopuro.jpg) · [Hujan malam](hujan.jpg)

Pijar lampu digambar dalam satu kelompok. Warna lampu mengikuti jenisnya, dari lentera kuning hangat hingga lampu etalase putih sejuk. Peta cahaya lokal berukuran 256 × 256 memisahkan empat jenis pencahayaan. Peta diperbarui ketika kamera bergeser 32 meter pada salah satu sumbu. Geometri, kontrol, kolisi dan jalur kendaraan tidak diubah.

Pantulan di jalan dan trotoar basah memakai arah pandang, kekasaran permukaan dan normal riak hujan. Sorot bangunan dan pantulan ini merupakan pendekatan grafis. Lampu tidak menghitung bayangan dinamis sendiri. Posisi, warna dan jadwal adalah interpretasi untuk gim.

## Mengulang pengujian

Jalankan `npm run build` dan `npm start`. Di terminal lain jalankan dari akar repositori.

```sh
OFFLINE=1 node --test *.test.mjs
SOLAR=city SHOTS=screenshots/kota node journey.mjs
for q in low medium high ultra; do
  QUALITY=$q TEST_DPR=.5 SOLAR=quick SHOTS=screenshots/kota-$q node journey.mjs
done
OFFLINE=1 SOLAR_ONLY=1 SHOTS=screenshots/kota-offline node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
```

Jam uji web menggunakan tanggal simulasi 21 Maret 2027 di Solo. Kamera uji berpindah tanpa memindahkan pemain. Antarmuka disembunyikan hanya untuk pengambilan gambar lokasi. Uji membandingkan keadaan pemain dan dompet sebelum serta sesudah pergantian jam dan cuaca.

## Beban render

Chromium dengan SwiftShader, kamera awal, buffer 592 × 354 piksel. Pengukuran pukul 12.00 dan 21.00 memakai jalur yang sama dengan uji 5A. Satu panggilan tambahan menggambar 966 pijar dalam satu kelompok berisi 1.932 segitiga. Jumlah segitiga menunjukkan geometri yang dikirim ke GPU, termasuk pijar yang tidak tampak di layar. Angka ini tidak mengukur waktu shader atau FPS di perangkat fisik.

| Kualitas | Panggilan siang → malam | Segitiga siang → malam |
| --- | --- | --- |
| [Low](low.jpg) | 587 → 588 | 528.599 → 530.531 |
| [Medium](medium.jpg) | 587 → 588 | 528.599 → 530.531 |
| [High](high.jpg) | 587 → 588 | 526.861 → 528.793 |
| [Ultra](ultra.jpg) | 587 → 588 | 526.861 → 528.793 |

## HTML offline

[Panel PC](panel-pc.jpg) · [Pagi 393 × 793](jalan-393.jpg) · [Siang 793 × 393](jalan-793.jpg) · [Senja 320 × 568](jalan-320.jpg) · [Malam 568 × 320](jalan-568.jpg)

[Panel pagi](panel-393.jpg) · [Panel siang](panel-793.jpg) · [Panel senja](panel-320.jpg) · [Panel malam](panel-568.jpg)

Playwright menyajikan isi HTML mandiri ke Chromium dengan jaringan dimatikan. Navigasi file:// diblokir di lingkungan pengujian. Pengujian sentuh menggunakan emulasi. Uji iPhone fisik masih ditunda.
