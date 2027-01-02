# Tahap 6I • Kembali ke lajur asal di Danar Hadi

Buka **M → Danar Hadi** saat tidak menjalankan tugas. Biarkan kendaraan berhenti di lajur dalam, lalu putar kamera ke arah kendaraan yang mendekat dari belakang. Setelah mobil melewati pemain di sisi kiri, lihat sein kanan dan arah setirnya. Mobil hanya kembali jika ada ruang di lajur asal dan jarak ke zebra cross berikutnya masih cukup.

## Dua lintasan

| Gerakan | Mobil pada pagi hari | Motor saat hujan malam |
| --- | --- | --- |
| Menyalakan sein | ![Sein kanan mobil](mobil-sein-kembali.jpg) | ![Sein kiri motor](motor-sein-kembali.jpg) |
| Melintasi marka | ![Mobil kembali ke kanan](mobil-kembali.jpg) | ![Motor kembali ke kiri](motor-kembali.jpg) |
| Dari sisi depan | ![Gerak kemudi mobil](mobil-kembali-depan.jpg) | ![Gerak kemudi motor](motor-kembali-depan.jpg) |
| Melanjutkan perjalanan | ![Mobil di lajur dalam](mobil-lurus.jpg) | ![Motor di lajur tepi](motor-lurus.jpg) |

Pada uji pagi, mobil berasal dari arus awal gim. Pada uji malam, penguji menempatkan motor di belakang mobil parkir dan pemain di trotoar. Kamera uji menyembunyikan antarmuka. Pengemudi NPC mengendalikan sein, kemudi dan rem di kedua skenario.

| Ukuran simulasi | Mobil | Motor |
| --- | ---: | ---: |
| Jarak antarbadan saat sein kembali pertama terlihat | 12,18 m | 12,15 m |
| Durasi sein sebelum kemudi mulai berbelok | 1,20 detik | 1,20 detik |
| Jarak bemper depan ke zebra cross saat kembali lurus | 40,36 m | 45,20 m |

Penguji mencatat posisi setiap 16 milidetik. Jarak diukur pada sumbu timur peta gim menggunakan ukuran badan kendaraan yang dipakai simulasi. Angka tersebut mewakili dua lintasan ini. Pengemudi memerlukan ruang bebas sedikitnya 12 m di belakang dan harus bisa menuntaskan manuver sedikitnya 33 m sebelum zebra cross. Jarak aman terhadap kendaraan yang melaju dari belakang juga bergantung pada kecepatan, kondisi jalan dan jenis kendaraan.

## Saat pengemudi tetap di lajur baru

| Motor menyusul dari belakang | Mendekati penyeberangan |
| --- | --- |
| ![Mobil membatalkan rencana kembali](batal-kembali.jpg) | ![Mobil tetap lurus menjelang zebra cross](dekat-zebra.jpg) |

- **Celah menutup.** Dalam skenario terkontrol, penguji memindahkan mobil pemain dari jalan setelah disalip lalu menempatkan motor yang lebih cepat 36 m di belakang NPC. Sein kembali menyala selama 13 langkah simulasi. Pengemudi membatalkan rencana sebelum berbelok dan tetap di lajur kiri tanpa mengulang sein selama 258 langkah berikutnya.
- **Ruas terlalu pendek.** Dengan kendaraan pemain berhenti lebih dekat ke penyeberangan, NPC tetap di lajur kiri setelah menyalip. Sein kembali tidak menyala.
- **Pejalan kaki.** Dalam [skenario 6H](../lajur-6h/pejalan-kaki.jpg), motor berhenti saat menyalip. Setelah pemain menepi, motor meluruskan kemudi di lajur sebelah pada langkah 172, menyalakan sein kiri pada langkah 426, mulai kembali pada langkah 501 dan lurus lagi pada langkah 709.

## Menjalankan ulang

Jalankan `npm run build` lalu `npm start`. Dengan server aktif di port 3000, jalankan dari terminal kedua dengan Chromium tersedia.

```sh
node --test lane-change.test.mjs density.test.mjs bus.test.mjs
SOLAR=lanes SHOTS=screenshots/kembali-6i node journey.mjs
```

Perintah kedua menjalankan skenario 6H dan 6I dalam satu sesi. Lihat juga [perintah regresi simpang, BST, kepadatan, bayangan dan HTML mandiri](../lajur-6h/#mengulang-pengujian).
