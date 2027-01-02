# Tahap 4J • Dealer dan garasi pribadi

![Studio Motor Matic di PC](pc/matic.jpg)

## Skenario pembelian

Chromium memuat HTML mandiri dengan jaringan dimatikan melalui Playwright. Skenario diawali dengan sepeda gratis dan saldo nol. Dua kontrak operator dari data uji dompet v3 menghasilkan Rp140.000. Pemain mengambil bonus profesi Rp2.500 sebelum membeli Motor Matic seharga Rp125.000. Kasus ini menguji pembacaan data lama tanpa mengubah tarif di dalam gim.

| Skenario | PC | Sentuh |
| --- | --- | --- |
| Saldo belum cukup untuk Sport GT | [Lihat](pc/belum-cukup.jpg) | [Lihat](sentuh/belum-cukup.jpg) |
| Katalog 12 kendaraan | [Lihat](pc/dealer.jpg) | [Lihat](sentuh/dealer.jpg) |
| Harga dan spesifikasi Motor Matic | [Lihat](pc/matic.jpg) · [Tampak belakang](pc/putar.jpg) | [Lihat](sentuh/matic.jpg) |
| Konfirmasi dan sisa saldo | [Lihat](pc/konfirmasi.jpg) | [Lihat](sentuh/konfirmasi.jpg) |
| Hasil pembelian | [Lihat](pc/terbeli.jpg) | [Lihat](sentuh/terbeli.jpg) |
| Berkendara di mode karier | [Lihat](pc/karier.jpg) | [Lihat](sentuh/karier.jpg) |
| Koleksi pribadi | [Lihat](pc/pribadi.jpg) | [Lihat](sentuh/pribadi.jpg) |

Batal menjaga saldo tetap Rp142.500. Setelah pembelian, saldo Rp17.500 dan Motor Matic tetap terpilih saat dimuat ulang. Riwayat kerja dan misi harian tidak berubah. Pembatalan pekerjaan becak mengembalikan Motor Matic. Pemain tetap bisa mengendarai Sport GT dalam mode bebas tanpa membelinya.

## Rotasi dan sentuhan

![Tampilan lanskap](sentuh/layar-793.jpg)

Pilih dan batalkan pembelian setelah rotasi pada [393 × 793](sentuh/layar-393.jpg), [793 × 393](sentuh/layar-793.jpg), [320 × 568](sentuh/layar-320.jpg) dan [568 × 320](sentuh/layar-568.jpg). Uji ini menggunakan emulasi sentuh Chromium dan WebGL perangkat lunak. Belum ada hasil untuk ponsel fisik atau pembukaan langsung lewat `file://`.

## Mengulang pengujian

Jalankan `npm run build` dan `npm start` dari direktori proyek. Gunakan terminal kedua untuk perintah berikut.

```sh
OFFLINE=1 node --test *.test.mjs
OFFLINE=1 DEALER_ONLY=1 SHOTS=screenshots/jpc node smoke.mjs
OFFLINE=1 DEALER_ONLY=1 DEALER_TOUCH=1 SHOTS=screenshots/jtouch node smoke.mjs
DAILY=1 CAREER=1 node journey.mjs
OFFLINE=1 TRUCKS_ONLY=1 SHOTS=screenshots/jtrucks node smoke.mjs
OFFLINE=1 TEST_DPR=.45 SHOTS=screenshots/jgeneral npm test
node verify-offline.mjs docs/Numpak-Opo.html
```

Skenario karier dimulai dari sepeda, lalu menjalankan pekerjaan becak, excavator dan pengiriman barang dengan waktu simulasi dipercepat. Setiap pekerjaan mengembalikan sepeda. Penghasilan Rp149.500 dan bonus Rp27.500 menghasilkan saldo Rp177.000 setelah muat ulang.
