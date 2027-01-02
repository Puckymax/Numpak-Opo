# Tahap 6H • Perpindahan lajur di Danar Hadi

Di luar tugas, tekan **M → Danar Hadi**. Biarkan mobil berhenti dan putar kamera ke arah belakang. Kendaraan yang mendekat bisa menunggu atau pindah lajur, sesuai ruang yang tersedia. Jam permainan memengaruhi kepadatan. Pilih **5 → 08.00** untuk mencoba saat jam sibuk.

## Mobil dari arus biasa

![Mobil putih melintasi garis lajur di sebelah kiri mobil pemain](mobil-pindah.jpg)

| Sebelum berbelok | Kemudi mengikuti lintasan | Melewati kendaraan pemain |
| --- | --- | --- |
| ![Lampu sein kiri dan rem](mobil-sein.jpg) | ![Posisi terhadap garis marka dari atas](mobil-atas.jpg) | ![Mobil putih di samping mobil kuning](mobil-lewat.jpg) |

Skenario pertama memakai pintasan peta dan susunan kendaraan awal gim. Penguji membekukan jam pagi, menyembunyikan antarmuka dan mengatur kamera untuk memperlihatkan gerak. Mobil putih menyalakan sein sebelum bergeser ke lajur kiri, lalu melanjutkan perjalanan di lajur tersebut.

## Ketika lajur tujuan terisi

| Motor menyusul dari belakang | BST mendapat prioritas |
| --- | --- |
| ![Mobil putih menunggu di belakang pemain setelah membatalkan sein](batal.jpg) | ![Mobil tetap di lajurnya saat bus melintas](prioritas-bst.jpg) |

Untuk mengulang situasi dengan tepat, penguji mengatur posisi awal kendaraan dan kecepatan jelajah. Saat motor mendekat, mobil mematikan sein, tetap di lajur awal dan berhenti dengan lampu rem menyala. Pada uji berikutnya, BST dari Radya Pustaka melaju di samping mobil dengan kecepatan simulasi 11,11 m/detik.

## Motor pada malam hujan

| Sein kanan | Mulai bergeser |
| --- | --- |
| ![Sein kanan saat mendekati mobil parkir](motor-sein.jpg) | ![Motor berbelok menjauhi tepi jalan](motor-pindah.jpg) |
| ![Motor melintasi marka](motor-atas.jpg) | ![Motor di samping kendaraan parkir](motor-lewat.jpg) |

Mobil pemain diparkir di lajur kiri dan pemain berdiri di trotoar. Dalam uji terpisah, penguji menempatkan pemain di lajur tujuan setelah motor mulai bergeser. Motor mengerem, mempertahankan posisi selama 1,28 detik pengamatan dan menyelesaikan manuver setelah pemain kembali ke trotoar.

![Motor berhenti sebelum mencapai pejalan kaki](pejalan-kaki.jpg)

## Hasil simulasi

Sampel diambil setiap 16 milidetik waktu simulasi di Chromium. Jarak tepi dihitung dari lebar badan yang dipakai simulasi saat kedua kendaraan berdampingan. Angka ini berlaku untuk dua lintasan uji.

| Kendaraan | Waktu sein sebelum setir berbelok | Pergeseran samping maksimum per langkah | Jarak tepi minimum |
| --- | ---: | ---: | ---: |
| Mobil | 1,20 detik | 2,77 cm | 1,28 m |
| Motor | 1,20 detik | 2,38 cm | 1,86 m |

Manuver dibatasi pada arah timur antara dua zebra cross di Slamet Riyadi. Pengemudi menilai jarak ke kendaraan di depan dan belakang, kecepatan relatif, kondisi basah dan ruang untuk BST. Pemain berhenti atau kendaraan yang diparkir dapat memicu manuver. Kendaraan layanan tetap di lajur masing-masing. Pengujian ini belum mencakup perpindahan lajur di simpang atau kembali otomatis ke lajur semula.

## Mengulang pengujian

Jalankan `npm run build` dan `npm start` di terminal pertama. Di terminal kedua jalankan perintah berikut dengan Chromium tersedia.

```sh
node --test lane-change.test.mjs bus.test.mjs density.test.mjs
SOLAR=lanes SHOTS=screenshots/lajur node journey.mjs
SOLAR=corridor node journey.mjs
SOLAR=spillback node journey.mjs
SOLAR=junction node journey.mjs
SOLAR=density node journey.mjs
SOLAR=density-reload node journey.mjs
RUSH=1 node journey.mjs
MOBILE_METRICS=1 TEST_DPR=.5 node journey.mjs
OFFLINE=1 node --test *.test.mjs
OFFLINE=1 TEST_DPR=.42 SHOTS=screenshots/mandiri node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
```
