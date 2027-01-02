# Tahap 5E • Suara lingkungan nyata

[Dengarkan demo stereo 29 detik](https://raw.githubusercontent.com/Puckymax/Numpak-Opo/main/docs/verifikasi/suara-5e/demo.mp3) · [Asal dan lisensi CC0](../../../assets/CREDITS.txt)

Demo memakai pemutar gim, 11 klip dari HTML offline dan urutan kondisi simulasi yang dipercepat. Mesin dan klakson ditiadakan supaya perubahan suasana mudah dibandingkan. Seluruh demo diperkuat dengan satu pengali yang sama. Gunakan headphone dengan volume awal rendah.

| Detik | Yang terdengar |
| --- | --- |
| 0–4 | Pagi, burung dan angin di pepohonan |
| 4–8 | Lalu lintas dan keramaian pasar dari kiri |
| 8–12 | Suasana stasiun dari kanan |
| 12–16 | Gerimis menjadi hujan deras |
| 16–20 | Desis ban, satu percikan, hujan deras |
| 20–24 | Hujan di kabin dan suara luar yang teredam |
| 24–28 | Serangga malam, lalu audio dimatikan |

## Mencoba di gim

Tekan **V** atau ikon pengeras suara. Coba **2 → M → Pasar Gede**, lalu putar kamera. Pindah ke **M → Stasiun Solo Balapan**. Ganti waktu ke malam melalui **5**. Untuk membandingkan suara di dalam dan di luar Sport GT, tekan **3** dan **C** saat berkendara di Jl. Slamet Riyadi. Tekan **6** untuk beralih bertahap ke gerimis.

| Pasar Gede saat pagi | Hujan di kabin Sport GT |
| --- | --- |
| ![Pasar Gede](pasarGede.jpg) | ![Kabin](kabin.jpg) |
| **Solo Balapan pagi** | **Solo Balapan malam** |
| ![Solo Balapan pagi](balapan.jpg) | ![Solo Balapan malam](malam.jpg) |

[Kontrol audio di layar potret 390 × 780](sentuh.jpg) · [Bilah kontrol di layar 320 × 780](kontrol-320.jpg)

## Verifikasi

- Chromium menjalankan Web Audio tanpa jaringan. Uji stereo mengukur energi lebih tinggi di kiri untuk pasar dan kanan untuk stasiun. Saat membandingkan potongan stasiun yang sama dalam cuaca kering, kamera kabin menurunkan daya suara luar sekitar 9,85 dB. Uji juga memeriksa satu percikan saat melewati satu genangan, kelanjutan angin saat berganti suasana, dan kedua kanal hening setelah audio dimatikan.
- Uji gim mencatat nama buffer saat Web Audio benar-benar memulai pemutaran. Rekaman dimuat sesuai kebutuhan setelah pemain mengaktifkan suara. HTML memuat seluruh berkas sehingga pemutaran tidak memerlukan internet. Uji tambahan menjeda pemutar saat rekaman pasar dimuat dan melanjutkan dengan suara malam. Tidak ada klip pasar yang terlambat masuk atau berkas yang diminta dua kali.
- HORNS_ONLY lulus untuk 12 moda dan mengukur lebar bilah atas pada sepuluh ukuran layar. Margin samping dan jarak tombol diperkecil pada layar hingga 340 piksel agar sembilan tombol tetap selebar minimal 30 piksel di layar 320 piksel.
- Pengujian otomatis menilai sinyal dan kontrol. Kualitas dengar di speaker atau headphone serta perangkat fisik iPhone 14 Pro belum diuji. Gambar diambil dari Chromium dengan kontrol sentuh yang diemulasikan.
- Batas geografis suara pasar 115 m dan stasiun 145 m adalah pilihan untuk gim. Semua pasar memakai satu rekaman, demikian pula stasiun. Gedung dan dinding di luar kabin belum memblokir suara. Efek percikan mengacu pada sampel tekstur genangan di koridor utama, sehingga genangan kecil bisa terlewat saat melaju cepat.

Jalankan dari akar repositori setelah memasang dependensi. Untuk tes web, jalankan `npm start` di terminal lain.

```sh
npm run build
OFFLINE=1 node --test *.test.mjs
AMBIENCE_ONLY=1 TEST_DPR=.45 node smoke.mjs
OFFLINE=1 AMBIENCE_ONLY=1 TEST_DPR=.45 node smoke.mjs
OFFLINE=1 HORNS_ONLY=1 TEST_DPR=.65 node smoke.mjs
OFFLINE=1 TEST_DPR=.45 npm test
node verify-offline.mjs docs/Numpak-Opo.html
```

Untuk membuat ulang demo, pasang FFmpeg dan jalankan `DEMO_MP3=demo.mp3 node ambience-audio.test.mjs`.
