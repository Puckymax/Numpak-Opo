# Tahap 6J • Jawa 4–Gambir Anom

Dari peta **M**, pilih **Jawa 4–Gambir Anom**. Saat berkendara, [kamera menghadap arus dari belakang](tiba.jpg). Coba saat pukul 08.00 dan biarkan kendaraan berhenti. Putar kamera untuk melihat sein kedua setelah mobil melewati pemain. Keputusan pengemudi bergantung pada arus di kedua lajur.

| Mobil pukul 08.00 | Motor saat hujan pukul 19.00 |
| --- | --- |
| [![Mobil mulai pindah ke kiri](mobil-pindah.jpg)](mobil-sein.jpg) | ![Motor mulai pindah ke kanan](motor-pindah.jpg) |
| ![Mobil melewati pemain](mobil-lewat.jpg) | ![Motor melewati kendaraan parkir](motor-lewat.jpg) |
| ![Mobil kembali ke kanan](mobil-kembali-depan.jpg) | ![Motor kembali ke kiri](motor-kembali.jpg) |

[Lihat mobil setelah lurus](mobil-lurus.jpg) · [Lihat motor dari depan](motor-kembali-depan.jpg)

## Batas dan pengukuran

Pada peta gim, ruas searah ke timur di Jl. Slamet Riyadi selebar 14 m. Dua akses samping berada di X −233,4 dan −120,6 m. Manuver dibatasi di antara X −224 dan −129 m, sepanjang 95 m. Penyeberangan berikutnya berada di X −24 m. Geometri bersumber dari `assets/solo.json` © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright). Batas tersebut dipilih untuk simulasi.

| Sampel setiap 16 ms | Mobil | Motor |
| --- | ---: | ---: |
| Sein sebelum mulai berbelok | 1,20 detik | 1,20 detik |
| Jarak samping minimum saat berdampingan | 1,28 m | 1,86 m |
| Jarak antarbadan saat sein kembali pertama terlihat | 12,16 m | 12,25 m |
| Sisa ruas dari bemper depan setelah kembali lurus | 6,22 m | 9,10 m |
| Jarak tersisa ke penyeberangan | 111,22 m | 114,10 m |

Mobil berasal dari arus awal gim dengan urutan acak yang dibuat berulang untuk pengujian. Untuk motor dan kasus konflik, penguji mengatur posisi serta kecepatan awal. Gim mengendalikan kemudi, sein dan rem. Angka pada tabel hanya berlaku untuk dua lintasan uji. Gambar manuver memakai kamera pengujian dengan antarmuka disembunyikan.

## Saat jalur terhalang

| [BST tetap mendapat prioritas](prioritas-bst.jpg) | [Motor menunggu pejalan kaki](pejalan-kaki.jpg) |
| --- | --- |
| ![Mobil memberi ruang untuk bus](prioritas-bst.jpg) | ![Lampu rem motor menyala](pejalan-kaki.jpg) |

- Saat [celah menutup](batal.jpg), mobil mengerem. Saat [motor menyusul dari belakang](batal-kembali.jpg), mobil membatalkan rencana kembali setelah 13 langkah. Tidak ada percobaan ulang selama 258 langkah berikutnya.
- Saat [mendekati akses samping](dekat-akses.jpg), mobil tetap di lajur baru karena ruang untuk kembali terlalu pendek.
- Motor berhenti di tengah manuver selama 80 langkah atau 1,28 detik tanpa perubahan posisi. Sesudah pemain menepi, motor kembali lurus di lajur semula pada langkah ke-685.

## Dari trotoar dan layar sentuh

[Peta potret](peta-potret.jpg) · [Peta lanskap](peta-lanskap.jpg) · [Berkendara potret](potret.jpg) · [Berkendara lanskap](lanskap.jpg)

![Pandangan pemain di trotoar](trotoar.jpg)

Saat berjalan, pintasan menempatkan pemain di trotoar di sebelah barat titik kedatangan mobil. Kendaraan yang diparkir tetap di tempatnya. Tekan **C** untuk berganti kamera. Gambar antarmuka berasal dari HTML mandiri dalam emulasi sentuh Chromium 390 × 780 dan 780 × 390.

## Mengulang pengujian

Jalankan `npm run build` lalu `npm start`. Jalankan perintah berikut di terminal kedua dengan Chromium tersedia.

```sh
OFFLINE=1 node --test *.test.mjs
node journey.mjs
SOLAR=jawa SHOTS=screenshots/6j/jawa node journey.mjs
SOLAR=lanes SHOTS=screenshots/6j/danar node journey.mjs
OFFLINE=1 JAWA_ONLY=1 TEST_DPR=1 SHOTS=screenshots/6j/touch node smoke.mjs
OFFLINE=1 TEST_DPR=.42 SHOTS=screenshots/6j/mandiri node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
```

Pada tiga kamera, pengujian bayangan mencatat 242 panggilan dan 252.757 segitiga per kamera seperti pada 6I. Chromium memakai SwiftShader dengan profil Ultra dan ukuran render 196 × 396. Hasil ini tidak mengukur FPS perangkat fisik.

Lihat juga [regresi koridor, simpang, kepadatan dan bayangan](../lajur-6h/#mengulang-pengujian) serta [pembanding Danar Hadi](../kembali-6i).
