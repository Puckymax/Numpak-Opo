# Tahap 6B • Warung Sari

Di trotoar utara Jl. Slamet Riyadi, cari papan hijau **Warung Sari** di sebelah barat Ngarsopuro. Lokasi dan harga dibuat untuk simulasi.

## Dari trotoar ke meja kasir

![Pintu terbuka dan pelanggan yang masuk dari trotoar](depan.jpg)

Pilih **M → Warung Sari**, lalu tahan **W** untuk masuk. Pelanggan di sisi kiri berjalan ke etalase dan keluar lagi. Ia berhenti bila jalurnya terhalang.

![Papan menu dan dua etalase dari ambang pintu](ruang.jpg)

**C** mengubah sudut pandang. Di depan penjual, gunakan **X** atau ketuk **Pesan makanan**.

| Penjual | Pesanan malam |
| --- | --- |
| ![Penjual menyiapkan hidangan](kasir.jpg) | ![Pelanggan menunggu di depan etalase](malam.jpg) |

## Makan malam di Ngarsopuro

![Meja makan, lampu dan pengunjung saat malam](meja.jpg)

Pemain membayar dengan saldo dari pekerjaan. Dalam pengujian, pemain mendapat Rp70.000 dari contoh upah pengiriman, membatalkan pilihan timlo lalu membeli nasi liwet Rp12.000. Saldo setelah muat ulang tetap Rp58.000.

| Pilihan hidangan | Bukti pembayaran |
| --- | --- |
| ![Menu dengan harga tiap hidangan](menu.jpg) | ![Saldo dan konfirmasi pembayaran](struk.jpg) |

## Kontrol sentuh

| Masuk | Pesan | Pilih | Bayar | Keluar |
| --- | --- | --- | --- | --- |
| ![Pintu](sentuh/depan.jpg) | ![Kasir](sentuh/kasir.jpg) | ![Pilihan](sentuh/menu.jpg) | ![Struk](sentuh/struk.jpg) | ![Hujan](sentuh/hujan.jpg) |

![Teras saat hujan malam](hujan.jpg)

## Cara mengulang

Jalankan `npm run build`, lalu `npm start`. Jalankan perintah berikut di terminal lain.

```sh
WARUNG=pc SHOTS=screenshots/warung-pc node journey.mjs
WARUNG=touch SHOTS=screenshots/warung-touch node journey.mjs
MOBILE_METRICS=1 node journey.mjs
METRICS=1 node journey.mjs
```

Gambar berasal dari Chromium dengan waktu simulasi terkendali. Layar PC berukuran 1184 × 708 dan emulasi sentuh 393 × 793. Gambar meja memakai posisi kamera uji. Gambar lainnya berasal dari perjalanan lewat pintasan peta, gerakan pemain dan kontrol kamera gim. Uji perangkat fisik masih diperlukan untuk menilai FPS.

[Petunjuk bermain dan unduhan](../../../README.md)

### Hasil verifikasi

- Pada PC dan emulasi sentuh, kamera bebas dari benturan perabot di 288 kombinasi per profil. Pengujian mencakup empat posisi, 24 arah dan tiga kemiringan.
- Lebar menu diperiksa pada 320, 393 dan 793 piksel. Versi sentuh juga menguji kembali ke kendaraan lewat peta.
- Pada profil Ultra ponsel, lintasan bayangan untuk mobil, jendela kereta dan kamera luar kereta masing-masing memerlukan 237 panggilan gambar dan 251.137 segitiga. Batas pengujian tetap di bawah 250 panggilan dan 260.000 segitiga.
- Uji HTML mandiri tanpa jaringan berhasil memindahkan saldo lama ke dompet v5 dan membayar es teh. Chromium cloud memblokir akses langsung lewat `file://`, sehingga Playwright menyajikan isi berkas lokal sebagai dokumen.
