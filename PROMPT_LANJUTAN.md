# Prompt lanjutan Numpak Opo?

> Baca seluruh prompt ini dan lanjutkan dari versi terbaru cabang `main`. Bagian 7 berisi hasil pengujian, keterbatasan dan langkah berikutnya. Lihat riwayat terbaru dengan `git log -5 --oneline`.

```text
Halo Codex! Aku ingin melanjutkan pengembangan game "Numpak Opo?" yang sebelumnya dikerjakan bersama Codex di akun lain. Pekerjaan terhenti karena limit penggunaan akun.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. REPOSITORY DAN KONDISI TERAKHIR
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

GitHub
https://github.com/Puckymax/Numpak-Opo

Branch: main
Titik simpan terbaru • TAHAP 4A–4J TERUJI DI CHROMIUM. Prototipe 4A pengemudi becak dan 4B sopir BST beserta dompet bersama selesai di Chromium. Tahap 4C masinis dan rilis HTML selesai di Chromium. Tahap 4D ojek online dan HTML offline selesai di Chromium. Tahap 4E kurir dan HTML offline teruji di Chromium. Tahap 4F damkar dan HTML offline teruji di Chromium. Tahap 4G operator alat berat dan HTML offline teruji di Chromium. Tahap 4H pengiriman barang dan HTML offline teruji di Chromium. Tahap 4I misi harian dan HTML offline teruji di Chromium. Dealer dan garasi pribadi 4J teruji di Chromium. Tahap 5A–5E teruji di Chromium. Regresi 5A dan 5B beserta rilis HTML selesai di Chromium. Regresi akhir 5C dan rilis HTML offline selesai di Chromium. Tahap 5D cuaca dinamis dan HTML offline lulus regresi Chromium. Tahap 5E suara lingkungan nyata dan HTML offline lulus regresi Chromium. Tahap 6A fasad, lapak, aktivitas warga dan HTML offline teruji di Chromium. Tahap 6B Warung Sari serta 6C Laras Mart dan HTML mandiri lulus di Chromium. 6D SPBU Manahan, sistem BBM dan HTML mandiri lulus di Chromium. 6E simpang aktif Ngarsopuro dan HTML mandiri teruji di Chromium. 6F Ngarsopuro–Teuku Umar dan HTML offline lulus di Chromium. 6G kepadatan dinamis dan HTML offline teruji di Chromium. 6H perpindahan lajur di Danar Hadi dan HTML offline teruji di Chromium. 6I kembali ke lajur asal dan HTML mandiri teruji di Chromium. Tahap 6J Jawa 4–Gambir Anom serta HTML mandiri lulus di Chromium. Audit akhir Tahap 6 dan rilis HTML selesai di Chromium. Lihat AUDIT AKHIR TAHAP 6 di bagian 7. Tahap 7A Motor Bebek dan HTML offline selesai di Chromium. Tahap 7B Motor Trail aktif. Lihat TITIK LANJUT 7B di bagian 7. Prototipe 3A–3K dan 2.5A–2.5M sudah teruji di Chromium. Pemilik memprioritaskan browser PC dan menunda pengujian fisik iPhone 14 Pro.
Setelah 2.5M, kontinuitas NPC, kamera, uji performa, akses pintu BST saat terhalang parkir dan verifikasi visual parkir menyudut di kelima halte saat antrean padat selesai di Chromium. Lihat docs/verifikasi/parkir-padat dan PARKING_RUSH di bagian 7. Galeri offline 16 moda dan uji klakson selesai di Chromium. Lihat docs/armada/Galeri-Armada.html.
Lanjutkan prioritas di bagian 7. Setiap laporan progres harus menyebut tahap yang selesai, yang masih diuji dan hash push terverifikasi di main.

Progres di main:
- 0078596 • Sumber HTML pratinjau 7B dan kamera potret.
- e3e96d8 • Uji pembelian, kendali sentuh, suspensi dan simpanan lintas motor.
- dfb8ab4 • Galeri offline 16 moda dan foto Merapi 125.
- f9c29bd • Model, panel digital, pengendara dan integrasi kendaraan 7B.
- a888d2f • Enam rasio, campuran rekaman dan respons suspensi 7B.
- 473c47e • Rilis 7A Motor Bebek dan HTML offline.
- 69bec7f • Sumber rilis 7A, tampilan dan uji pengisian offline Laras 110.
- 57fdf49 • Jok berengsel, tangki dan nosel Laras 110.
- 8bac804 • Ojek dan kurir dengan Laras 110, pembelian, BBM dinas dan pemulihan simpanan.
- a32b213 • Panel penuh dan indikator gigi Laras 110 selaras dengan HUD dan audio.
- 3307345 • Galeri armada offline, 15 moda.
- 9f55fb4 • Model Laras 110, garasi, dealer dan BBM.
- 8c5b921 • Audio Tahap 7A dan pengujian campuran putaran mesin.
- 217424a • Rilis audit akhir Tahap 6.
- f5320cc • Sumber HTML hasil audit, skenario jam sibuk dan galeri. Cocokkan commit rilis berikutnya dengan git ls-remote origin refs/heads/main.
- 5c67402 • Perbaikan titik kedatangan dan posisi awal pekerjaan pada audit Tahap 6.
- 198b802 • Rilis HTML 6J sebelum audit.
- 820b01c • Sumber rilis 6J, titik tiba pejalan kaki dan galeri. Cari commit rilis HTML sesudahnya dengan git log dan cocokkan dengan git ls-remote origin refs/heads/main.
- f3d78e9 • Pintasan Jawa 4–Gambir Anom, uji dua ruas dan perbaikan titik berhenti.
- 4a40b36 • Batas dua ruas dan uji geometri 6J.
- 54652a0 • Rilis HTML 6I dan titik awal 6J.
- 7e72221 • Uji dan galeri 6I. Lihat git log untuk hash rilis HTML sesudahnya dan cocokkan dengan git ls-remote origin refs/heads/main.
- 69dfd26 • Pengemudi NPC kembali ke lajur asal di Danar Hadi.
- d1d5066 • Rilis 6H dan titik awal 6I.
- eb4a31a • Galeri dan uji 6H. Cocokkan commit rilis HTML berikutnya dengan git ls-remote origin refs/heads/main.
- 47e3d6e • Integrasi 6H dengan simulasi lalu lintas.
- bb67691 • Logika perpindahan lajur 6H dan tes unit.
- 3e883a2 • Rilis HTML 6G dan titik awal 6H.
- 3a4b2aa • Pengukuran 6G dan galeri. Lihat git log untuk hash rilis HTML sesudahnya.
- f08be05 • Integrasi arus dinamis, panel waktu dan perlindungan antrean koridor.
- 42c8861 • Kurva permintaan WIB dan target armada 6G.
- 104c39b • Rilis 6F dan awal pengembangan 6G.
- c92176f • Galeri 6F dan beban bayangan. Commit rilis HTML 6F berikutnya, cocokkan git log dengan git ls-remote origin refs/heads/main.
- 3c03897 • Integrasi gim 6F, uji antrean dua simpang dan verifikasi arah jalan.
- 1bf3a0e • Fondasi 6F dan pengamanan rel dari selatan.
- db56a78 • Rilis 6E dan awal pengembangan 6F.
- 9f35c80 • Sumber HTML 6E, perincian sudut trotoar, uji lintasan roda dan pengukuran CPU. Commit rilis HTML menyusul di riwayat main. Cocokkan git log dengan git ls-remote.
- 4bc713f • Respons saat kuning dan hujan, pengujian Batara dan galeri 6E.
- dcf660c • Integrasi simpang 6E dan uji gerak kendaraan, sein dan penyeberang.
- ae16f6a • Fondasi simpang, logika antrean dan prioritas penyeberangan.
- 3aef887 • Rilis SPBU dan HTML 6D, awal 6E.
- 7c1cb7c • Sumber HTML 6D, perincian visual dan galeri. Commit rilis ada sesudahnya, periksa git log dan git ls-remote.
- f570ce3 • Simulasi tangki dan transaksi 6D.
- 0f43361 • Model SPBU Manahan, posisi, peta dan kamera.
- 1b9e1c8 • Fondasi konsumsi dan transaksi BBM.
- 6c984be • Rilis Laras Mart 6C dan titik awal 6D.
- ccf6a51 • Sumber HTML 6C, perincian Laras Mart, uji LOD dan HTML. Lihat git log untuk commit rilis.
- 2b590c4 • Toko, kasir, pelanggan, antarmuka dan pengujian PC serta sentuh 6C.
- 84546e1 • Transaksi minimarket 6C di dompet v5.
- 0d4b7dc • Rilis Warung Sari 6B.
- 6b598b0 • Sumber HTML 6B, Warung Sari. Lihat git log untuk commit rilis.
- 86a3332 • Fondasi Warung Sari dan simpanan v5.
- 19ad5db • Rilis 6A dan galeri.
- 791f0c8 • Sumber HTML 6A, optimasi bayangan teruji. Commit rilis ada di git log.
- 022e3b9 • Gerak di lapak, pakaian dan cahaya kota pada warga.
- 5101ca2 • Sepuluh lapak dan pemeriksaan ruang pejalan kaki.
- 158278d • Rilis HTML offline 5E. Lihat c1dd656 untuk fasad awal 6A.
- be029a3 • Sumber HTML 5E, uji jeda, lebar kontrol 320 piksel dan verifikasi kredit. Lihat git log untuk hash rilis.
- e453e81 • Suara terintegrasi dengan peta, waktu, cuaca, kendaraan dan kamera. Demo stereo dan lima gambar.
- 1c66967 • Sebelas potongan CC0, pemutar lingkungan stereo dan uji 58 MP3.
- 3090961 • Rilis HTML offline 5D.
- caeb83a • Sumber HTML 5D, panel cuaca dan pengujian PC, sentuh dan Full HD. Lihat git log untuk hash rilis.
- 934d6a4 • Awan, pencahayaan, hujan, wiper dan galeri Ngarsopuro.
- af3e96a • Fondasi cuaca dinamis dan lima tes.
- 76ca78c • Rilis HTML offline 5C.
- 5d0d740 • Sumber HTML rilis 5C, galeri dan verifikasi akhir. Lihat git log untuk hash rilis.
- e838cc4 • Perbaikan pesan waktu dan uji rotasi layar 5C.
- cb5f0d5 • Catatan rotasi layar dan regresi HTML 5C.
- 8092fcc • HTML 5C versi uji identik dengan dist, sebelas gambar dan langkah uji lanjutan.
- 351c284 • Sumber gim HTML 5C versi uji, optik lampu kendaraan dan pantulan. Periksa git log untuk commit HTML berikutnya.
- 29c2086 • Logika rem dan sein kendaraan, halte serta tanggapan terhadap sirene damkar.
- 0dd6a38 • Regresi akhir HTML 5B terverifikasi.
- e32efc3 • Rilis HTML 5B, galeri 26 tampilan dan verifikasi empat tingkat grafis.
- 8240378 • Sumber gim HTML 5B, pantulan hujan, transisi dini hari dan galeri malam. Lihat git log untuk commit rilis.
- 4179c75 • Peta cahaya lokal, penerangan otomatis dan kelompok pijar 5B.
- 2db7bf5 • Penutup regresi umum 5A dan kamera uji kota.
- b2038e0 • Regresi jam dan dompet.
- 5b7b9ab • HTML 5A dan galeri waktu.
- 454c2a7 • Sumber HTML 5A, jam Solo dan panel waktu. Lihat git log untuk commit HTML dan galeri.
- 340304c • Gerak matahari, perubahan warna langit, cahaya dan bayangan 5A.
- b2911ee • Posisi matahari, jam visual Solo dan tes kalender.
- dd4227c • Penutup 4J dan titik awal 5A.
- 8445857 • HTML offline dan galeri dealer 4J, uji PC dan rotasi sentuh.
- ebaae51 • Sumber HTML 4J, dealer 360°, garasi pribadi, pinjaman kendaraan dinas dan mode bebas.
- ac93f2e • Dompet v4, kepemilikan kendaraan dan pengujian ekonomi 4J.
- a758883 • Rilis misi harian 4I.
- b990a56 • Sumber HTML 4I, panel misi PC dan sentuh. Lihat git log untuk commit rilis beserta galeri.
- 3ae5c06 • Mesin misi harian, bonus beruntun, migrasi dompet v3 dan tes 4I.
- 7ae0b9b • Rilis 4H dan titik awal misi harian 4I.
- 96e9044 • Sumber HTML 4H, animasi bongkar muat, panel progres dan kendali truk.
- ae7a330 • Kontrak truk, gudang, excavator dan uji lima pengiriman.
- 9829934 • Dua truk baru di garasi dan studio.
- 2236f00 • Lima rute OSM, beban, pengiriman dan dompet 4H.
- 5c140dd • Penutup 4G dan uji saldo gabungan.
- e342536 • HTML offline 4G dan 17 tangkapan layar. Unduhan GitHub identik dengan build.
- 70c5236 • Sumber HTML 4G, tiga lokasi excavator, kontrol PC dan sentuh.
- c15aa84 • Kontrak, tarif dan validator riwayat operator.
- 53d23ad • HTML offline dan galeri 4F.
- 27dbea2 • Sumber HTML 4F, pemadaman, evakuasi dan kontrol PC serta sentuh. Lihat git log untuk hash rilis.
- bc77d33 • Tiga panggilan darurat, air, waktu, evakuasi dan dompet damkar.
- 9647227 • Rilis HTML 4E, kurir.
- 5cbb7bd • Sumber HTML 4E, pemeriksaan benturan dan galeri kurir. Lihat git log untuk hash rilis.
- d2028b6 • Menu kurir, boks motor, daftar alamat dan uji PC serta sentuh.
- 3caae22 • Rute, kondisi muatan dan pembayaran kurir.
- f2e2521 • Rilis HTML 4D, ojek online.
- 50f66e2 • Sumber HTML 4D dengan perbaikan kamera dan galeri. Periksa git log untuk hash rilis.
- 322e638 • Menu, peta, penumpang dan uji PC serta sentuh untuk ojek.
- 6606241 • Lima order ojek dengan dua pemberhentian dan pembayaran dompet.
- d53db39 • Rilis HTML 4C, masinis.
- 23dfba5 • Sumber HTML 4C dengan Kunci Maju. Periksa git log untuk commit rilis.
- f216442 • Menu dinas, kontrol pintu, laporan dan uji masinis PC serta sentuh.
- febbbfb • Fondasi 4C, pintu dan ekonomi lima pilihan dinas.
- 89fa93e • Rilis HTML 4B dan titik awal 4C.
- b5b81a5 • Sumber gim rilis HTML 4B, laporan gaji ringkas dan galeri. Lihat git log untuk hash rilis.
- 5579306 • Waktu antrean proporsional dan uji perjalanan berbayar dengan dompet 4A.
- e3c70eb • Menu shift BST dan laporan gaji awal.
- 9c2d6b7 • Simulasi shift, 107 tes otomatis lulus sebelum integrasi UI.
- 3527ef2 • Migrasi dompet 4A dan perhitungan pendapatan BST.
- 167e36e • Rilis 4A dan awal pengembangan 4B.
- b768ca0 • Sumber HTML Tahap 4A dengan penyesuaian layar kecil. Lihat git log untuk commit rilis.
- 302f2ee • Menu Kerja becak, bukti pembayaran, delapan rute serta pengujian PC dan sentuh.
- 52f3189 • Tarif, tip, rating dan penyimpanan lokal 4A.
- 332d379 • Rilis 3K dan titik awal Tahap 4A.
- 1ea97bc • Sumber rilis HTML 3K, akses peron, lingkungan lintasan dan jarak aman palang. Periksa git log untuk hash commit rilis.
- 4d2f5a2 • Integrasi stasiun, peron, perlintasan dan perjalanan 3K di Chromium.
- 8bbac19 • Simulasi perjalanan pulang pergi dan logika palang.
- 375c3da • Ekstrak lintasan, jalan dan tes geometri 3K.
- 591a563 • Rilis HTML 3J, awal pekerjaan 3K.
- bd97de4 • Sumber gim 3J, galeri PC, kamera potret dan perbaikan lingkungan.
- 75918c0 • Empat tujuan dan pagar jembatan 3J.
- 7b791d2 • Jaringan jalan dan peta Sukoharjo–Nguter–Wonogiri.
- 97dd707 • Rilis HTML offline dan galeri 3I.
- 62a3201 • Galeri PC koridor Sukoharjo.
- 752d43f • Empat tujuan Sukoharjo, interaksi dan kamera kedatangan.
- 5140ef0 • Jaringan OSM dari Gading ke Sukoharjo dan tab peta selatan.
- 9b5b425 • Rilis HTML offline 3H Kartasura.
- 766cf57 • Galeri 22 gambar Kartasura.
- 74e0444 • Sumber gim 3H, lampu simpang, terminal dan uji bundaran.
- c399185 • Empat tujuan Kartasura, kontrol PC dan sentuh.
- 86dd62b • Simpul Gembongan, data Overpass dan uji jaringan Kartasura.
- 2cbbbea • Rilis HTML offline 3G.
- f4b2424 • Pelataran, gerbang selatan, uji akses OSM dan galeri 3G. Sumber gim HTML offline 3G.
- cebbed5 • Model pabrik dan perjalanan ke serambi dari peta.
- f5da31e • Jaringan barat dan geometri OSM Gembongan.
- ab80534 • HTML 3F dan awal pengerjaan The Heritage Palace.
- 879b2f9 • Kamera potret dan taman bundaran. Sumber gim HTML offline 3F.
- 2b76a0e • Pelataran, blok barat, aktivitas pasar, los dan galeri 3F.
- 6bb7b1c • Fasad, Tugu Jam, peta dan uji perjalanan ke pasar.
- c313d6e • Jaringan Pasar Gede dan sambungan Sangkrah.
- 4949ef8 • Rilis HTML 3E dan titik awal Pasar Gede.
- a278ce0 • Lingkungan Keraton, petunjuk jalan kaki dan galeri. Sumber gim HTML offline 3E.
- 0547529 • Keraton, dua alun-alun, gerbang, pintasan peta dan pengujian kunjungan.
- 3c679a2 • Peta dan jaringan jalan dari pusat kota ke Gading.
- 5514b40 • Rilis HTML 3D, titik awal Keraton.
- 533d1ff • Lingkungan olahraga, warga dan pelari. Sumber gim HTML offline 3D.
- fe1d0d6 • Stadion, gerbang A, akses lapangan, pintasan peta dan uji kontrol sentuh.
- 7e91765 • Jaringan jalan, batas kota, tapak dan uji akses Manahan.
- 808eba8 • Rilis HTML 3C Solo Balapan, titik awal Manahan.
- fd4f77e • Panduan dari pelataran ke peron 1 dan kontrol peta lanskap. Sumber gim HTML offline 3C.
- 1d786bf • Perbaikan lintasan NPC, batas loket dan uji geometri pejalan kaki di Balapan.
- d075328 • Peron, komuter statis, JPO, monumen, warga dan pintasan kunjungan Solo Balapan.
- 4118fb6 • Gedung awal, akses Balapan dan perjalanan kaki lewat aula.
- eaa4b36 • Peta OSM Balapan dan tes konektivitas.
- c3a86f6 • Rilis HTML 3B Solo Kota, titik awal Tahap 3C.
- 54ba173 • Marka tepi paving dan uji geometri, sumber gim HTML offline 3B.
- ba3ef69 • Klik peta memilih akses stasiun, gambar terbaru dari pelataran.
- ab6fa6a • Model gedung, peron Solo Kota, menu terminal dan uji perjalanan dari Gladag.
- d60c1ed • Tujuh perhentian, jalan dan rel ke Solo Kota. Build dan 67 tes lulus.
- b3f6ae5 • HTML dan bukti perjalanan 3A Purwosari–Sriwedari.
- fb33896 • Gedung, pelataran, petunjuk berjalan kaki dan peta Purwosari. Sumber HTML offline Tahap 3A.
- 29fc4f6 • Sambungan jalan barat, batas peta, Purwosari dan perjalanan Batara Kresna ke pusat Solo.
- 1103461 • HTML offline dan laporan terakhir sebelum perluasan peta.
- 5414b2c • Laporan kestabilan per detik, uji pergantian profil sentuh dan sumber HTML offline sebelum Tahap 3.
- eced029 • Optimasi peta bayangan kendaraan, penggabungan bodi dan verifikasi Ultra pada dua ukuran render.
- 81f8437 • Titik awal verifikasi profil Prioritaskan FPS.
- 12d821d • Optimasi penumpang, angkutan dan pengukuran beban bayangan. 61 tes dan BUS_ONLY lulus.
- f6f2bd4 • Versi Full HD sebelum optimasi angkutan dan efek ponsel.
- 4416eb5 • Latar peta kecil, optimasi SSAO dan sumber unduhan Full HD terdahulu.
- e0861c0 • HD dan Full HD, orientasi otomatis untuk kedua resolusi serta rincian muat awal.
- 0084674 • Kompresi WebP, pemuatan aset dan pengurangan kerja per frame di ponsel.
- 8a98eeb • Versi unduhan awal sebelum optimasi ponsel.
- 975d130 • Galeri armada offline dan versi sumber untuk unduhan gim lengkap di docs/Numpak-Opo.html.
- 83ffe0a • Klakson 12 moda diuji di web dan offline. Bilah tombol dirapikan pada layar kecil.
- a737ed1 • Studio angkutan umum dan empat gambar tambahan.
- d530ebc • Detail sepeda, skateboard, becak dan Sport GT. Sepuluh model garasi selesai.
- 53699b0 • Bodi dan detail tiga motor, enam gambar.
- cf0502e • Excavator, rantai dan hidraulik bergerak.
- 92f3520 • Karoseri dan kabin damkar dan truk tangki, studio serta alat uji armada.
- 735ced6 • Klakson dan bel rekaman asli untuk 12 moda berkendara.
- 453af63 • Hasil verifikasi parkir dan sentuhan sesudah 2.5M. Pengguna meminta penyempurnaan kendaraan dan klakson asli sebelum tahap 3.
- 1fd3481 • Galeri lengkap berisi 10 gambar yang sudah diperiksa, lima potret dan lima lanskap. Tahap aktif tetap verifikasi setelah 2.5M.
- bd149ac • Catatan kondisi permainan dalam unduhan hasil uji performa.
- 0fe3c9e • Galeri parkir Sport GT di lima halte dengan tampilan potret.
- e0e418d • PARKING_RUSH menguji 30 manuver di lima halte dengan kontrol sentuh, antrean dan penumpang bergerak.
- 801d266 • Perlindungan jalur penumpang dan verifikasi ulang 60 manuver. Lihat PERLINDUNGAN PENUMPANG BST SETELAH 2.5M.
- 406748f • Aturan tetap laporan akhir lintas akun di AGENTS.md dan bagian 10. Selalu sertakan pekerjaan yang selesai dan status roadmap.
- 6564af2 • Uji PARKING awal dengan 60 pendekatan terisolasi.
- 5238cf0 • Perlindungan area tunggu, bangku, tiang dan jalur pejalan kaki dari bodi kendaraan menyudut. Build dan 15 tes foot.test.mjs lulus. PARKING=1 node journey.mjs lulus 60 pendekatan di lima halte (Sport GT, damkar, truk tangki, maju dan mundur 18° dan 34°). Pengujian ini mengisolasi halte dari lalu lintas. Tindak lanjut dengan antrean dan pemeriksaan visual sudah dilakukan, lihat PARKING_RUSH.
- 0011a6c • Deteksi sudut kendaraan parkir di jalur pintu, kamera BST melewati atap kendaraan tinggi, prioritas menu Gladag dan perbaikan tombol turun setelah geser kamera.
- f78debf • Uji sentuh di Pasar Pon saat satu atau dua pintu terhalang kendaraan yang parkir sejajar.
- 309f515 • Cek jalur keluar BST sampai trotoar, prioritas tombol di pintu yang bebas, status saat bus tertahan dan titik aman untuk pintasan halte. Uji sentuh BLOCKED_DOORS dijelaskan di bagian 7.
- 48eb0a0 • Pemain bisa memakai kedua pintu BST. DOORS menguji 8 perjalanan BST dan 24 perjalanan kereta dengan antrean di dua lajur.
- d57e131 • Uji performa 30 detik dari menu Jeda dan laporan lokal yang bisa diunduh.
- b2c403f • Kamera di dekat atap, papan dan pohon. Uji 546 posisi.
- e20feae • Satu karakter NPC bergerak antara trotoar atau peron, pintu, lorong dan kursi di BST serta Batara Kresna.
- e9dd1f2 • Dokumentasi 2.5H–2.5M dan batas verifikasi Chromium.
- 9aa65fd • Uji pilihan grafis dan kokpit Sport GT di layar sempit.
- c813b1d • 2.5M • Awan bergerak, bendera, wiper, percikan ban dan jalan mengering.
- fa579bf • 2.5L • Kendaraan, lampu, pakaian dan gerak warga.
- 60eda58 • 2.5K • ACES, SSAO, bloom dan pilihan kualitas di menu Jeda.
- 6eccbda • 2.5J • Etalase, kabel, AC dan papan angkringan dua sisi.
- 577e54a • 2.5I • Relief dan detail permukaan jalan.
- 227f2c4 • 2.5H • Trembesi, akar dan angin.
- 746032f • Hasil pengujian akhir tambahan 2.5G.
- 9b10c90 • Uji antrean lima halte serta papan Sriwedari dan Gladag.
- 1e42ebc • Dokumentasi, perbandingan dan screenshot pohon di docs/pohon/.
- db9fc31 • PCSS, opsi Basic dan PCF, pengaturan lapisan shade.
- 86192c9 • Mask rumpun anak daun dan pengujian kamera dekat.
- 9d5ffae • Trembesi prosedural, percabangan rekursif, LOD dan pengujian.
- 4afb934 • Kamera tetap dan 12 screenshot awal.
- 2709ced • Dokumentasi dan screenshot cuaca serta riak sebelum tambahan pohon dan bayangan.
- 90212f4 • Ripple normal map dan perlindungan hujan di kabin. Lihat bagian 7.
- 9e82750 • Langit HDR prosedural, awan, cahaya volumetrik, daun tembus cahaya, tekstur plester dan gradasi warna. Tekan 1, 2, 3 atau ikon cuaca.
- 63b1358 • 2.5F • Saat berjalan, tombol BST, Becak dan Kereta atau Z untuk arah. Periksa bagian 7.
- dbea517 • Roughness map jalan dan paving, Fresnel etalase.
- 97349d9 • Tahap 2.5E lulus uji RUSH. Material koridor ditingkatkan sesudah pengujian tersebut.
- 8a529fb • Tahap 2.5D • Lihat hasil pengujian di bagian 7 dan perintah METRICS di bagian 8.
- 311e5f6 • Tahap 2.5C selesai, termasuk pengukuran geometri dan panggilan render.
- 1d2ffc4 • Tahap 2.5B selesai, termasuk pemeriksaan web dan offline serta kolisi pelataran museum.
- ef483fc • Tahap 2.5A selesai. Tajuk trembesi, bayangan, tekstur aspal, kerb, papan nama Latin dan Jawa serta kamera tengara. Build, 28 tes simulasi dan pengambilan delapan tampilan koridor lulus.
- c1693dc • Titik simpan awal Tahap 2.5B. Sembilan ilustrasi interior, kaca berlapis, detail Sriwedari, Radya Pustaka dan Danar Hadi, serta perubahan atap peron Sriwedari dan pembatasan lebar pohon dekat rambu. Build dan 28 tes simulasi lulus. Pemeriksaan akhir sudah dilakukan setelah titik simpan ini, lihat bagian 8.
- 7cb870e • Pengujian rekaman dan suara excavator Volvo EC55B.
- b891052 • Gerak karakter, transisi dan benturan di koridor.
- f118851 • Batik Solo Trans dengan dua peran dan lima halte.
- 50b5120 • Cegah konflik di halte dan sediakan opsi kembali saat bus terhalang.
- cdfe8d3 dan 81435fc • Tes perjalanan antarmoda dan kontrol sentuh BST.
- 16b94e7 • Panel instrumen BST, kamera luar dan papan nama jalan dua sisi.

Silakan gunakan versi terbaru dari GitHub.

Pelajari terlebih dahulu seluruh struktur project, README.md, PROMPT_LANJUTAN.md, source code dan aset.

Gunakan source code terbaru sebagai acuan kondisi aktual, termasuk perubahan setelah daftar commit di atas.

Jangan membuat ulang project dari nol.
Pertahankan semua fitur yang sudah berfungsi.
Jangan menimpa progres sebelumnya.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
2. VISI DAN KONSEP GAME
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Numpak Opo? adalah game simulator kendaraan dan kehidupan perkotaan open world berbasis browser dengan peta jalan nyata Indonesia.

Kota pertama adalah Solo (Surakarta), Jawa Tengah.

Pemain dapat menjelajahi kota menggunakan berbagai kendaraan, berjalan kaki, berinteraksi dengan NPC, menaiki transportasi umum dan melakukan berbagai pekerjaan.

Target jangka panjang:

- Visual 3D realistis dan imersif.
- Geografi berdasarkan peta nyata.
- Suasana dan identitas khas Indonesia.
- Kendaraan dengan karakteristik fisika berbeda.
- Kota yang hidup dengan aktivitas masyarakat.
- Bisa dimainkan melalui browser desktop dan mobile.
- Performa ringan dan stabil.
- Potensi viral secara global.
- Bisa menghasilkan konten menarik untuk TikTok, Instagram Reels dan YouTube Shorts.

Referensi konsep:
https://insyntive.com/tbsimatupang/

Referensi tingkat realisme lingkungan:
Google Street View Kota Solo, khususnya Jalan Slamet Riyadi.

Gunakan sebagai referensi visual dan gunakan aset yang legal untuk didistribusikan dalam game.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
3. TEKNOLOGI
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Project menggunakan:

- Three.js
- JavaScript
- WebGL 2
- Node.js
- esbuild
- OpenStreetMap
- Web Audio API
- Playwright

Game memiliki versi web dan HTML mandiri untuk dimainkan secara offline.

File penting:

- src/main.js
- src/world.js
- src/vehicles.js
- src/motor.js
- src/becak.js
- src/riders.mjs
- src/activity.js
- src/corridor.js
- src/avenue.js
- src/etalase.js
- assets/etalase.webp
- src/citywalk.js
- src/shopfronts.js
- src/pavement.js
- src/crossings.mjs
- src/signals.js
- src/transit.js
- src/transit-sim.mjs
- src/railway.js
- src/avatar.js
- src/explore.js
- src/foot.mjs
- src/space.mjs
- src/bus.js
- src/bus-sim.mjs
- src/sfx.mjs
- assets/sfx/
- assets/solo.json
- assets/CREDITS.txt
- index.html
- style.css
- build.mjs
- smoke.mjs
- journey.mjs
- audio.test.mjs
- bus.test.mjs
- foot.test.mjs
- transit.test.mjs
- README.md

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
4. FITUR YANG SUDAH TERSEDIA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

LINGKUNGAN KOTA

- Peta nyata sebagian pusat Kota Solo.
- Cakupan pusat 2,31 × 1,65 km ditambah koridor barat 1,73 × 0,90 km, timur 0,90 × 0,64 km dan utara 2,07 × 1,08 km.
- Pusat 7.680 tapak bangunan, barat 2.836 bidang bangunan simulasi dan timur 1.347 tapak di sekitar Solo Kota. Ekstrak utara mencakup 3.428 bangunan dan 615 ruas jalan di sekitar Solo Balapan. Di barat laut terdapat 2.909 tapak simulasi, 613 ruas dari ekstrak jalan dan tiga ruas kompleks Manahan.
- Jalan Slamet Riyadi.
- Jalan Diponegoro.
- Pasar Triwindu.
- Sriwedari.
- Museum Radya Pustaka.
- Museum Batik Danar Hadi.
- Ngarsopuro.
- Pasar Pon.
- Gladag.
- Pertokoan dengan tekstur dan fasad 3D.
- Trotoar, paving dan jalur pemandu.
- Pepohonan, taman dan marka jalan.
- Lampu lalu lintas dan zebra cross.
- Angkringan, halte dan motor parkir.
- Pencahayaan serta bayangan matahari.
- Rel kereta di sepanjang Slamet Riyadi.

KENDARAAN YANG SUDAH TERSEDIA

1. Sport GT
2. Motor Matic
3. Motor Balap
4. Sepeda
5. Skateboard
6. Excavator
7. Mobil Pemadam Kebakaran
8. Truk Tangki Air
9. Motor Mberr
10. Becak Solo
11. Kereta Batara Kresna melalui menu terpisah
12. Batik Solo Trans melalui menu Y atau interaksi di halte

Sport GT menggunakan model glTF berlisensi.
Sebagian besar kendaraan lainnya dibuat secara prosedural.

FITUR KOTA DAN NPC

- Mobil dan motor NPC.
- Bus kota yang berhenti di halte.
- Sembilan becak NPC.
- Pejalan kaki dan pelari.
- Pedagang dan pembeli.
- NPC menyeberang mengikuti lampu lalu lintas.
- Antrean kendaraan dan pengereman.
- Simulasi jemput antar penumpang becak.
- Delapan rute pekerjaan becak di empat pangkalan.
- Minimap dan peta interaktif.
- Garasi kendaraan.
- Preview kendaraan 360 derajat.
- Kamera pengemudi, kejar, sinematik dan bebas.
- Kontrol keyboard dan layar sentuh.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
5. KERETA BATARA KRESNA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Kereta sudah bisa dinaiki dan dikendarai.

Fitur yang tersedia:

- Tiga gerbong.
- Interior dan kursi penumpang.
- Rak bagasi.
- Pegangan tangan.
- Kabin masinis.
- Panel instrumen kecepatan dan jarak.
- Pintu geser otomatis.
- Penumpang NPC naik dan turun.
- Sepuluh peron termasuk tiga peron baru 3K.
- Mode penumpang otomatis.
- Mode masinis manual.
- Bantuan pengereman.
- Interaksi dengan penyeberangan.
- Kamera kabin, gerbong, luar, pintu dan jendela.

Rute simulasi:

Purwosari
→ Sriwedari
→ Danar Hadi
→ Ngarsopuro
→ Pasar Pon
→ Gladag
→ Solo Kota

Purwosari dan Solo Kota terinspirasi stasiun nyata. Lima perhentian di antaranya fiktif.

Sejak 3K, menu N juga menawarkan Purwosari ↔ Solo Kota ↔ Sukoharjo ↔ Pasarnguter ↔ Wonogiri, dengan pilihan pulang pergi di stasiun pertama.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
6. PEKERJAAN TERAKHIR YANG BARU DISIMPAN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TAHAP 1 — KARAKTER PEMAIN

Sudah tersedia di main:

- Karakter pemain dengan jaket kuning, topi merah dan tas.
- Animasi berjalan kaki.
- Animasi berlari.
- Gerakan tangan dan kaki.
- Kamera orang pertama dan orang ketiga.
- Masuk dan keluar kendaraan.
- Kendaraan tetap berada di lokasi parkir.
- Interaksi dengan kendaraan terdekat.
- Menjadi penumpang becak NPC.
- Duduk di bangku depan becak.
- Perjalanan becak otomatis.
- Turun dari becak.
- Berjalan menuju peron.
- Menaiki tangga peron.
- Menunggu kedatangan kereta.
- Naik melalui pintu kereta yang terbuka.
- Turun langsung ke peron tujuan.
- Kembali ke kendaraan yang diparkir.
- Tombol interaksi dan kontrol sentuh.

Kontrol utama:

WASD = berjalan atau mengemudi
Shift = berlari
X = interaksi, masuk dan keluar kendaraan
C = mengganti kamera
G = garasi
M = peta
Y = menu Batik Solo Trans
N = menu Batara Kresna
4 = pekerjaan becak, shift BST, dinas masinis, dompet dan riwayat bersama
K = tutup pintu saat dinas masinis
B = melayani penumpang becak
E = turun atau pesan turun di bus dan kereta
H = sirene damkar atau berganti peran di kereta atau bus
Z = klakson atau bel saat mengemudi, panduan saat berjalan kaki
V = suara
T = preview kendaraan
R = kembali ke kendaraan atau reset
Esc = jeda

TAHAP AUDIO — SFX REKAMAN NYATA

Saat ini ada 47 file MP3 di assets/sfx/.

Aku ingin menggunakan rekaman suara kendaraan nyata karena suara mesin sintetis sebelumnya terdengar tidak natural.

Rekaman yang sudah ditemukan dan dimasukkan antara lain:

- Lamborghini Murciélago SV V12 untuk Sport GT.
- Yamaha R6 untuk Motor Balap.
- Honda CR85 untuk Motor Mberr.
- Rekaman motor satu silinder dan skuter.
- Suara mesin dan perjalanan truk.
- Sirene mobil pemadam kebakaran.
- Mesin, kerja dan rantai karet excavator Volvo EC55B.
- Interior bus tingkat London dan pelepasan rem pneumatik. Suara pintu memakai sampel kereta.
- Suara mundur kendaraan berat.
- Rantai, roda bebas dan ban sepeda.
- Suara skateboard.
- Suara perjalanan dan pintu kereta.
- Langkah kaki di permukaan beton.

Audio menggunakan Web Audio API, AudioBufferSourceNode, perubahan playback rate dan pencampuran rekaman berdasarkan kecepatan kendaraan.

Sumber dan lisensi sudah dicatat di assets/CREDITS.txt.

Beberapa kendaraan masih menggunakan rekaman pendekatan dari kendaraan atau mesin sejenis. Tingkatkan kesesuaiannya jika menemukan rekaman yang lebih tepat.

PENTING:
Utamakan rekaman asli kendaraan.
Jangan kembali menggunakan oscillator atau suara mesin sintetis sebagai pengganti rekaman nyata.

Untuk motor sport aku menginginkan karakter suara seperti Ducati, superbike atau MotoGP.
Untuk mobil sport aku menginginkan suara seperti Lamborghini.
Untuk damkar harus ada sirene yang bisa diaktifkan.
Untuk excavator usahakan menggunakan rekaman diesel, hidrolik dan rantai roda excavator yang nyata.
Untuk becak gunakan suara kayuhan, rantai, roda dan bel yang sesuai.

Pastikan semua aset audio memiliki izin penggunaan dan redistribusi yang sesuai.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
7. HASIL PENGUJIAN DAN PEKERJAAN TERSISA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Progres terbaru • Lihat TITIK LANJUT 7B di bagian ini. Pengujian 4B mencakup 108 tes otomatis termasuk audio.

Riwayat pengujian sebelum perluasan peta

- Build web dan HTML mandiri berhasil. Rangkaian saat itu mencakup 60 tes simulasi dan resolusi serta audio.test.mjs.
- Uji Web Audio di Chromium untuk web dan data di HTML mandiri mendekode dan memicu seluruh 47 MP3. Puncak sampel sekitar 0,45 dan sinyal akhir setelah mute nol. Ini belum menilai kualitas suara dengan telinga.
- Langkah, badan, lutut dan gerak idle diperbarui. Animasi masuk dan keluar kendaraan memakai transisi singkat. Indeks spasial untuk properti jalan digunakan oleh pemain dan kamera. Benturan dengan pejalan kaki terdekat juga diperiksa.
- journey.mjs lulus di Chromium. Skenario pertama menguji keluar dari mobil, lari, naik becak, berjalan ke peron Pasar Pon, naik kereta ke Gladag, turun dan kembali ke mobil. Skenario kedua mulai lewat menu BST Ngarsopuro. Sesudah turun di Pasar Pon, pemain berjalan ke pangkalan becak lalu tangga dan peron tanpa menu. Lihat docs/bst-becak-25d.jpg.
- Fungsi gerak pejalan kaki diuji di lima titik tunggu bus, sepuluh tangga dan 30 posisi pintu peron. Uji DOORS di bawah melengkapi pemeriksaan ini dengan interaksi melalui setiap pintu. Di City Walk, sepeda berhenti saat terhalang dan melaju kembali saat mobil di depan bergerak. Tes akselerasi terpisah di Triwindu tetap dipertahankan.
- Uji sentuh BST offline lulus di 390 × 780 dan 780 × 390, termasuk pesan dan batal turun serta ganti peran. Lihat docs/bst-horizontal-25d.jpg.
- npm test dan OFFLINE=1 npm test lulus penuh dari awal dengan TEST_DPR=0.45 di Chromium, masing-masing 60 tes dan 39 tangkapan layar. Pengecekan mencakup lima kamera kereta, becak, sepeda dan sirene damkar. Uji terpisah node audio.test.mjs pada web dan HTML mandiri lulus. Uji fisik awal sudah diterima, lihat OPTIMASI PONSEL.
- Tes perjalanan membuat bundle sementara dengan jam simulasi yang dapat dikendalikan. Build produksi tidak menyertakan pengendali tersebut. Tes ini tidak mengukur FPS perangkat pengguna.

Perintah dari direktori project:

npm ci
npm run build
npm start

Di terminal terpisah dengan Chromium tersedia (atur CHROME bila lokasi berbeda):

npm test
OFFLINE=1 SHOTS=screenshots/offline npm test
node audio.test.mjs
OFFLINE=1 node audio.test.mjs
SHOTS=screenshots/journey node journey.mjs
RUSH=1 SHOTS=screenshots/rush node journey.mjs
SHELTERS=1 SHOTS=screenshots/halte node journey.mjs
SHADOWS=pcss TREES=1 SHOTS=screenshots/pcss node journey.mjs
SHADOWS=basic TREES=quick SHOTS=screenshots/basic node journey.mjs
SHADOWS=pcf TREES=quick SHOTS=screenshots/pcf node journey.mjs
METRICS=1 node journey.mjs
TRANSFER=1 SHOTS=screenshots/transfer node journey.mjs
WEATHER=1 SHOTS=screenshots/cuaca node journey.mjs
BUS_ONLY=1 OFFLINE=1 SHOTS=screenshots/mobile node smoke.mjs

Tes simulasi saja:

node --test crossings.test.mjs riders.test.mjs transit.test.mjs foot.test.mjs bus.test.mjs ripples.test.mjs trembesi.test.mjs

Periksa error console, loading aset, rendering WebGL dan screenshot secara langsung.
Rendering dengan SwiftShader bisa lambat. TEST_DPR dapat dipakai untuk mengurangi resolusi screenshot pada smoke.mjs.

2.5E • Di Ngarsopuro, uji RUSH menempatkan 24 kendaraan di tiga antrean. Setelah 18 detik parkir melintang dan 105 detik pemulihan, semua kendaraan sudah melintas. Jarak minimum satu lajur 1,10 m. Tidak terdeteksi kendaraan berhenti di zebra cross atau melintas bersamaan dengan warga dalam sampel 0,1 detik. Lihat docs/antrean-25e.jpg. Posisi awal diatur oleh pengujian.

Material • SURFACES=1 SHOTS=screenshots/material node journey.mjs mengambil empat tampilan. Aspal dan paving memakai roughness map linear. Kaca memakai Fresnel MeshStandardMaterial dengan panorama statis. METRICS sebelum dan sesudah perubahan menunjukkan 559 → 554 panggilan render di Ngarsopuro dan 519 → 515 di zebra cross. Shader lebih kompleks, periksa FPS di perangkat.

2.5F • TRANSFER lulus. Mulai dari BST Radya Pustaka. Pesan turun di Ngarsopuro, atur antrean mobil di lajur sebelah, jalan ke becak, naik sampai Pasar Pon, jalan ke pintu kedua kereta dan turun di Gladag. Lihat docs/transfer-25f.jpg dan docs/pintu-25f.jpg. Uji sentuh offline memeriksa pilihan arah dalam kedua orientasi. Arah memakai jarak lurus, belum ada perutean pejalan kaki. Bila titik turun bus terhalang, coba posisi lain di tepi halte atau tunggu sambil menjaga pintu terbuka.

2.5G • Cerah, Pagi dan Hujan. src/sky.js menggunakan panorama JPEG CC0 di repo, matahari sintetis dan integrasi volume 12 sampel. Unduhan HDRI asli Poly Haven mendapat HTTP 403. Cubemap dihitung saat cuaca dipilih, dengan HalfFloatType bila didukung. Lapisan awan pada cubemap diam di antara pergantian cuaca. Lapisan bergerak ditambahkan di 2.5M. src/weather.js menangani kabut, hamburan dengan peta bayangan, transmisi daun, warna dan partikel. src/surfaces.js menyiapkan pola plester dan genangan. src/ripples.mjs menghasilkan normal map 24 lapis 128 × 128. Riak tidak terikat satu per satu pada partikel hujan. Lihat docs/pagi-25g.jpg, docs/hujan-25g.jpg dan docs/riak-25g.jpg.

Pengujian 2.5G • Regresi awal Chromium di web dan HTML mandiri dengan TEST_DPR=.45 lulus, masing-masing 35 tes dan 39 screenshot sebelum penyempurnaan riak. Web Audio 35 MP3 lulus untuk keduanya. Pada 90212f4, build dan 36 tes simulasi lulus. WEATHER=1 RIPPLES=1 SHOTS=screenshots/rain node journey.mjs menguji ulang hujan dan dua foto berjarak 0,12 detik. Uji sentuh offline lulus pada 390 × 780 dan 780 × 390 dengan pergantian cuaca di BST dan panduan antarmoda. Lihat docs/bst-hujan-25g.jpg. Periksa performa nyata saat pergantian cuaca dan ulangi regresi penuh saat melanjutkan.

TAMBAHAN TAHAP 2.5G — POHON DAN BAYANGAN SLAMET RIYADI

1. Pohon prosedural • src/world.js mempertahankan posisi, urutan pengacakan kota dan radius tabrakan. src/trembesi.mjs menentukan bentuk dari koordinat, membuat tekstur kulit serta batang meruncing.
2. Percabangan fraktal • Delapan cabang utama membelah tiga kali hingga 64 ujung. Batang dan daun dikelompokkan per ruas 40 m. Jarak pusat ruas ke kamera menentukan pergantian model dekat dan dua bidang lama dengan ambang masuk 90 m dan keluar 100 m. Uji seed, geometri dan batas tajuk ada di trembesi.test.mjs.
3. Alpha masking • Tekstur rumpun daun digambar lokal. Warna dan bayangan memakai mask yang sama dengan alphaTest 0,5. Tepi memakai alpha-to-coverage bila antialiasing aktif. Transmisi cahaya dipertahankan di src/weather.js. Dua foto dari kamera yang bergeser 20 cm ada di docs/pohon/sesudah/dekat.jpg dan geser.jpg. Periksa kedipan saat bergerak di GPU fisik.
4. PCSS • src/shadows.js memakai 9 sampel pencari penghalang dan 16 sampel PCF dengan radius berdasarkan selisih kedalaman ortografis. Lapisan shade memudar di dekat kamera. Ulangi pemeriksaan integrasi ShaderChunk jika versi Three.js berubah. Parameter URL ?shadows=basic, ?shadows=pcf dan ?shadows=pcss memilih jalur secara manual saat memuat game.

Verifikasi Chromium dengan SwiftShader

- docs/pohon/sebelum dan docs/pohon/sesudah menyimpan 12 pasang screenshot dari mobil dan dekat tajuk di Ngarsopuro serta Sriwedari pada Cerah, Pagi dan Hujan. Periksa docs/pohon/koridor.jpg serta docs/pohon/perbandingan.jpg. Basic otomatis pada SwiftShader. Ketiga jalur dipilih dan diuji secara eksplisit pada sudut yang sama, termasuk PCSS pada ketiga cuaca.
- METRICS 390 × 780 memakai Basic. Ngarsopuro 558 → 566 panggilan render dan 534.038 → 544.322 segitiga. Zebra Cross 518 → 524 panggilan dan 479.578 → 489.809 segitiga. Ini tidak menghitung waktu GPU untuk filter PCSS.
- RUSH lulus lagi dengan 24 kendaraan di Ngarsopuro. SHELTERS menempatkan 16 kendaraan dalam dua antrean per halte dengan mobil parkir melintang selama 18 detik. Semua kendaraan melewati lokasi penghalang setelah mobil dipindahkan. Jarak minimum satu lajur selama hambatan 1,10 m. Papan samping Sriwedari dan Gladag digeser ke tiang dekat jalan agar terbaca dari arah antrean.
- TRANSFER dan perjalanan biasa lulus, termasuk pemeriksaan akses lima halte, sepuluh tangga dan 30 posisi pintu. WEATHER dengan PCSS lulus dari Cerah ke Pagi, Hujan dan kembali ke Cerah. Dua foto berselang 0,12 detik memperlihatkan perubahan riak.
- Regresi akhir 2.5G • Build lulus. npm test dan OFFLINE=1 npm test dengan TEST_DPR=.45 masing-masing lulus 38 tes dan smoke Chromium dengan 39 screenshot. Uji sentuh BST offline lulus di 390 × 780 serta 780 × 390. Kedua uji Web Audio memicu 35 MP3, puncak sekitar 0,45 dan sinyal akhir nol. Belum ada penilaian dengan headphone atau pengukuran pada ponsel fisik.

PENYEMPURNAAN VISUAL TAHAP 2.5H–2.5M

- 2.5H • src/trembesi.mjs menambahkan variasi tajuk, kemiringan batang, akar dan tanaman bawah. Gerak daun dan ranting memakai waktu simulasi serta shader kedalaman. Posisi tanam dan kolisi tetap.
- 2.5I • src/pavement.js membuat normal map aspal dan paving saat dimuat. Bekas pengereman, noda, tutup saluran dan marka aus mengikuti arah jalan.
- 2.5J • src/shopfronts.js memakai tekstur bersama untuk rak, pintu gulung, AC dan detail etalase. Ada kabel dan papan angkringan dua sisi. Semua detail tambahan dibuat di kode dengan aset yang tersedia.
- 2.5K • src/lighting.js mengatur ACES, batas resolusi dan SSAO serta bloom pada Tinggi dan Ultra bila tersedia EXT_color_buffer_float. Jeda saat eksplorasi bebas → Kualitas grafis → Terapkan & mulai ulang. Perubahan memuat ulang sesi dari awal. URL ?quality=low, medium, high atau ultra. Otomatis memilih Rendah pada SwiftShader, Sedang bila lebar awal di bawah 800 piksel pada renderer perangkat keras, selebihnya Tinggi. Parameter shadows mengesampingkan pilihan filter bayangan.
- 2.5L • Cat, detail rem dan pelek kendaraan dekat, helm, wajah, jaket dan ransel. Warga berkedip dan melirik. Satu lampu sorot mengikuti kendaraan bermotor tertentu saat pagi dan hujan mulai kualitas Sedang. Sport GT juga memakai material lampu yang menyala.
- 2.5M • src/atmosphere.js menggerakkan lapisan awan rendah dan bendera. Peta pantulan langit tetap dihitung saat cuaca berubah. Saat hujan, Sport GT memiliki tetesan dan wiper di kokpit. Percikan di belakang ban mengikuti kendaraan pemain yang melaju maju. Jalan dan paving mengering selama 36 detik simulasi. Saat renderer perangkat lunak menyimpan peta bayangan antarbingkai, gerak bayangan dapat tertinggal.
- Galeri di docs/visual/. Lihat README.md untuk perintah pengujian ulang. TREES=quick, SURFACES, SETTINGS, CAST dan STORM lulus. Periksa tangkapan layar selain hasil otomatis. STORM memeriksa posisi kamera, visibilitas efek serta tingkat kebasahan setelah hujan.
- METRICS=1 di Chromium SwiftShader 390 × 780, Rendah. Ngarsopuro 566 → 575 panggilan render dan 544.322 → 554.897 segitiga. Zebra Cross 524 → 534 panggilan dan 489.809 → 499.614 segitiga. Angka tersebut belum mengukur FPS atau biaya shader.
- Build, npm test dan OFFLINE=1 npm test dengan TEST_DPR=.45 lulus, masing-masing 38 tes simulasi dan 39 screenshot Chromium. Kedua uji Web Audio mengaktifkan 35 MP3 dengan puncak 0,449 dan sinyal akhir nol. WEATHER dengan kualitas Tinggi, SHELTERS, RUSH, TRANSFER dan perjalanan biasa lulus.
- GRAPHICS_ONLY di web dan HTML mandiri lulus pada 390 × 780 lalu 780 × 390. BUS_ONLY offline lulus dalam kedua orientasi. Kebijakan Chromium di lingkungan ini memblokir file://. Playwright memuat isi HTML mandiri dengan jaringan dimatikan. Saat menguji muat ulang menu grafis, Playwright menyajikan HTML dari disk untuk URL dokumen tersebut. Ulangi pembukaan file langsung di perangkat fisik.

VERIFIKASI SETELAH 2.5M

Jalankan setelah npm run build dan npm start. Foto tersedia di docs/verifikasi/.

- EXCHANGE=1 SHOTS=screenshots/penumpang node journey.mjs • Enam tampilan penumpang BST dan Batara Kresna lulus. Periksa src/exchange.mjs dan exchange.test.mjs jika gerak terputus.
- CAMERAS=1 SHOTS=screenshots/kamera node journey.mjs • 91 posisi per lokasi di lima halte dan satu trembesi, tanpa penghalang yang terdeteksi antara pemain dan kamera.
- DOORS=1 SHOTS=screenshots/doors node journey.mjs • Seluruh 32 perjalanan satu ruas lulus. Dua pintu BST dan enam pintu Batara Kresna diuji pada empat keberangkatan masing-masing sampai turun di pemberhentian berikutnya dan berjalan lagi. Simulasi menata ulang 16 kendaraan saat naik dan menjelang tiba. Pemain BST turun di sisi pintu yang dipakai naik. Jika area pintu terhalang, bus mencari ruang di sisi pintu lain atau menunggu. Lihat src/bus-sim.mjs, src/transfer.mjs, src/main.js dan rush.mjs.
- TRANSFER=1 node journey.mjs • Radya Pustaka → Ngarsopuro → Pasar Pon → Gladag lulus, termasuk jalan kaki, becak, BST, kereta dan pemeriksaan sepeda City Walk.
- PERF_ONLY=1 node smoke.mjs dan OFFLINE=1 PERF_ONLY=1 node smoke.mjs • Uji potret dan lanskap lulus. Jam tes dikendalikan untuk memeriksa jeda, laporan dan unduhan. Uji terpisah dengan jam asli di Chromium cloud berhasil menyelesaikan pengukuran 30 detik. SwiftShader di cloud tidak mewakili performa ponsel.
- Regresi web dan HTML mandiri di Chromium dengan TEST_DPR=.45 lulus, masing-masing 50 tes dan 39 gambar. Web Audio mengaktifkan semua 35 MP3 pada keduanya. BUS_ONLY offline dan GRAPHICS_ONLY web lulus di dua orientasi.

PENGUJIAN PINTU BST TERHALANG KENDARAAN

- BLOCKED_DOORS=1 SHOTS=screenshots/parking node journey.mjs • Delapan skenario sentuh Chromium lulus pada 390 × 780 dan 780 × 390 dari Ngarsopuro ke Pasar Pon. Lihat blocked-doors.mjs dan enam foto di docs/verifikasi/parkir-bst/. Posisi parkir, antrean dan perpindahan truk diatur oleh pengujian.
- Sport GT menutup pintu depan atau tengah. Pemain turun melalui pintu yang bebas. Petunjuk BST, tombol naik kembali, turun, tahan dan lepas tombol jalan diuji. Sebelumnya pencarian titik kosong bisa menempatkan pemain di balik mobil atau menampilkan tombol masuk mobil meski tepat di pintu yang terbuka.
- Truk tangki menutup kedua pintu. Bus menunggu dengan pintu terbuka selama 12 detik tambahan. HUD menampilkan Jalur turun terhalang. Uji mencakup geser kamera, batal, pesan ulang, turun otomatis setelah satu pintu bebas, berangkat setelah pembatalan serta pintasan Kembali ke halte terakhir dan Jalan kaki di halte. Pencarian titik di luar area pintu hanya berlaku untuk pintasan eksplisit.
- Regresi setelah perubahan • Build, npm test dan OFFLINE=1 npm test dengan TEST_DPR=.45 lulus, masing-masing 53 tes dan 39 gambar. DOORS (32 perjalanan), TRANSFER dan BUS_ONLY offline juga lulus.

PARKIR MENYUDUT DAN KAMERA BST DI LIMA HALTE

- BLOCKED_DOORS=all SHOTS=screenshots/angle-all node journey.mjs • Semua 40 skenario lulus dalam emulasi sentuh Chromium pada 390 × 780 dan 780 × 390. Lihat 13 gambar di docs/verifikasi/bst-menyudut/. Belum diuji di ponsel fisik.
- Sriwedari • Naik lewat pintu yang bebas saat Sport GT parkir 18°, petunjuk melewati halte saat kedua pintu tertutup dan pemanggilan BST ditolak saat mobil parkir 34° melintang di lajur bus.
- Radya Pustaka, Ngarsopuro, Pasar Pon dan Gladag • Uji turun saat satu pintu terhalang Sport GT atau kedua pintu terhalang truk tangki atau damkar pada sudut 8°. Periksa HUD, tunggu 12 detik, geser kamera, batalkan, pesan ulang dan buka satu jalur agar pemain turun otomatis. Setelah pembatalan di Gladag, bus tetap berhenti dengan pintu terbuka. Setelah turun, pemain dapat memilih rute baru.
- Kamera luar • 73 pemeriksaan per halte kedatangan dan orientasi (0° sampai 360° setiap 5°). Di Gladag pada layar potret, truk tangki semula menghalangi 27 dari 73 sudut. Sesudah perbaikan, tidak ada penghalang kendaraan parkir atau kamera di dalam badan BST pada seluruh 584 pemeriksaan.
- Build, npm test dan OFFLINE=1 npm test dengan TEST_DPR=.45 lulus, masing-masing 55 tes dan 39 gambar. Pengujian ulang BLOCKED_DOORS=1, CAMERAS, DOORS, TRANSFER dan BUS_ONLY offline juga lulus.

PERLINDUNGAN PENUMPANG BST SETELAH 2.5M

- Batas parkir mengikuti orientasi pintu BST saat menepi, termasuk langkah terakhir sepanjang 38 cm ke belakang di luar atap halte. Tes foot.test.mjs mengambil sampel posisi penumpang dari animasi setiap 50 ms dan memeriksa lajur untuk damkar.
- PARKING=1 node journey.mjs • Titik awal dimundurkan 2 m karena bagian depan truk pada 34° sudah terlalu dekat dengan batas baru. Tes menolak posisi awal yang bertumpang tindih.
- Build lulus. Seluruh 60 pendekatan lulus setelah perubahan, begitu juga 58 pemeriksaan node --test *.test.mjs termasuk audio web. OFFLINE=1 node audio.test.mjs lulus untuk 35 MP3. Uji dengar masih diperlukan.

- PARKING_RUSH=1 node journey.mjs • 30 manuver dengan antrean di lima halte lulus dalam emulasi Chromium. Maju 18° potret, mundur 34° lanskap. Pedal dan tombol turun memakai sentuhan. Posisi awal dan antrean diatur tes. Lihat README.md untuk batas sampel. Dalam 1.728 sampel penumpang di sisi pintu, sisa jarak minimum sesudah memperhitungkan radius 40 cm adalah 1,55 m. Bangku atau tiang minimum 0,38 m dan bagian tubuh warga sekitar minimum 1,18 m.

- Pemeriksaan visual potret • Lima gambar *-390-0.jpg di docs/verifikasi/parkir-padat diambil saat detik ke-3,9 dengan kamera uji di tepi jalan. Sport GT tidak mengenai bangku, tiang, warga di halte maupun penumpang yang sedang melintas.
- Pemeriksaan visual lanskap • Lima gambar dari atas (*-780-6.jpg untuk damkar dan *-780-7.jpg untuk tangki) menunjukkan posisi parkir 34° terhadap bangku, tiang, warga dan BST. Kesepuluh gambar ditinjau langsung. Jalankan PARKING_RUSH=1 SHOTS=screenshots/parkir-padat node journey.mjs untuk mengulang. Gambar memperlihatkan satu saat, pemeriksaan jarak mencakup banyak sampel.

PENGUJIAN ULANG KONTROL SENTUH SETELAH PERBAIKAN PARKIR

- BLOCKED_DOORS=all node journey.mjs • 40 dari 40 skenario lulus. Delapan putaran kamera masing-masing 73 sudut menghasilkan 584 pemeriksaan. Tidak ada garis pandang terhalang kendaraan parkir dan kamera tidak masuk badan bus.
- TEST_DPR=.5 OFFLINE=1 BUS_ONLY=1 SHOTS=screenshots/mobile-offline-current node smoke.mjs • Lulus di Chromium tanpa jaringan. Tujuh gambar diperiksa, termasuk menu rute, peralihan peran, pesan turun, hujan, kabin lanskap serta panduan becak dan kereta. Tes memakai isi HTML mandiri dalam browser, pembukaan berkas langsung di ponsel masih perlu diperiksa.

CATATAN UJI PERFORMA LOKAL

- Uji 30 detik kini menyertakan perubahan kondisi di berkas teks unduhan agar hasil antarsesi bisa dibandingkan. Catatan diambil dari permainan saat detik aktif berubah dan tetap lokal.
- Build, node --test *.test.mjs (58 pemeriksaan) dan PERF_ONLY=1 TEST_DPR=.6 node smoke.mjs lulus. Laporan di Chromium web memuat perpindahan potret ke lanskap, kamera Kejar ke Pengemudi dan Cerah ke Pagi. Jam dikendalikan untuk menguji unduhan, jangan gunakan hasil ini sebagai FPS ponsel.

KLAKSON DAN BEL SESUDAH 2.5M

- Z atau ikon terompet saat mengemudi untuk 10 kendaraan, BST dan kereta. H tetap untuk sirene dan alih peran, Z saat berjalan kaki tetap untuk panduan antarmoda. Bunyi pertama mengaktifkan audio. Satu bunyi per tekanan, dengan jeda minimum 130 ms.
- Ada 47 MP3 termasuk 12 potongan rekaman. Lihat assets/CREDITS.txt untuk CC0, atribusi MZ ETZ250 dan lisensi CC BY-SA 4.0 khusus potongan CC203. Rekaman mewakili jenis bunyi. Tidak semuanya berasal dari model kendaraan yang ditampilkan. Uji dengar fisik tetap perlu dilakukan.
- Build dan audio.test.mjs web serta OFFLINE=1 lulus. Seluruh 47 klip dipicu, puncak campuran 0,4495 dan ekor senyap setelah mute.

- HORNS_ONLY=1 TEST_DPR=.6 node smoke.mjs • Lulus di web dan dengan OFFLINE=1. Sebanyak 13 pemutaran klakson atau bel untuk 12 moda terdeteksi, termasuk Sport GT di dua orientasi. Klakson damkar berfungsi bersama sirene. Kontrol klakson disembunyikan saat berjalan dan sebagai penumpang BST atau kereta. Pengecekan lebar bilah tombol memakai sepuluh ukuran layar dari 320 hingga 531 piksel di Chromium. Lihat docs/verifikasi/klakson-potret.jpg dan damkar-sirene.jpg.

MODEL KENDARAAN SEBELUM TAHAP 3

- Damkar dan truk tangki • Model kabin, jok, panel instrumen, setir, ban, pelek, gandar, serta karoseri direvisi. Lampu biru mengikuti sirene H. Lihat docs/armada. Kedua kendaraan memiliki enam roda bergerak dan dua titik kemudi. Roda dan perlengkapan statis digabung per material. Adaptasi orisinal tanpa merek pabrikan.
- MODELS=6,7 node fleet-studio.mjs • Periksa gambar depan dan belakang, batas model serta jumlah roda. Empat gambar diperiksa. Di studio tanpa kota, panggilan render turun dari 324 menjadi 100 untuk damkar dan 216 menjadi 94 untuk tangki. Jumlah segitiga naik menjadi 88.946 dan 80.868. Build dan 58 pemeriksaan otomatis lulus. Periksa FPS sebenarnya di perangkat fisik.

- Excavator • Rantai 66 sepatu tiap sisi mengikuti jarak tempuh. Kabin kaca, jok, tuas, pemberat, silinder hidraulik yang memanjang saat lengan bergerak dan bucket terbuka bergigi lima. Q/E putar kabin, J/K angkat dan turunkan lengan. Belum ada penggalian. Uji MODELS=5 node fleet-studio.mjs memeriksa 21 posisi lengan dan gerak rantai maju mundur. Kedua gambar studio ditinjau, 52 panggilan render dibanding 190 sebelumnya. Build dan 19 tes foot/riders lulus.

- Tiga motor • Jok, ekor, lampu, pelindung knalpot, selang rem, spion dan bodi dibedakan. Gambar kedua sisi dari MODELS=8,1,2 node fleet-studio.mjs sudah diperiksa. Jumlah segitiga model di studio turun menjadi 83.208 untuk Mberr, 75.146 untuk skuter dan 85.834 untuk motor balap.

- Sepeda, skateboard, becak dan Sport GT • Garpu depan dan tangan pesepeda mengikuti kemudi. Roda sepeda dan becak memakai 32 jari-jari silang. Papan berlapis, empat roda berputar. Detail sayap belakang Sport GT, lampu rem, karbon dan ujung knalpot diperbarui. MODELS=3,4,9,0 node fleet-studio.mjs lulus. Total 20 gambar dari sepuluh kendaraan di docs/armada sudah diperiksa. Build, 58 pemeriksaan otomatis, uji tambahan tangan pesepeda serta uji audio offline 47 MP3 lulus.

- Studio angkutan umum • MODELS=transit SHOTS=screenshots/angkutan node fleet-studio.mjs menghasilkan tampak depan dan belakang BST serta kedua ujung Batara Kresna. Empat gambar sudah diperiksa di Chromium dan disimpan di docs/armada. Kereta menampilkan satu kereta berkabin pada tiap ujung. Gim tetap memakai tiga kereta dalam satu rangkaian.

GALERI ARMADA OFFLINE SESUDAH 2.5M

- docs/armada/Galeri-Armada.html • Berkas mandiri untuk membandingkan dua moda tanpa memuat kota. Pilih A atau B lalu kendaraan, ubah sisi dengan Depan atau Belakang. Ada 12 klakson dan bel, 12 suara mesin atau gerak serta sirene damkar dari 47 MP3 gim. Rekaman diputar bergantian. Uji campuran saat berkendara tetap dilakukan di gim.
- npm run build lalu node gallery/check.mjs • Lulus di Chromium tanpa jaringan dengan isi HTML lewat setContent. Semua 24 gambar dan 25 rekaman diuji. Lebar layar 320, 390, 780 dan 1280 piksel diperiksa. Empat gambar hasil uji ditinjau di docs/verifikasi/galeri.jpg, banding.jpg, banding-ponsel.jpg dan kereta-ponsel.jpg. Setelah perubahan galeri, perbarui juga unduhan dari dist/Galeri-Armada.html seperti di README.
- Regresi gim • 58 tes dan 39 gambar per versi web dan offline, BUS_ONLY offline lulus. Uji ulang node --test *.test.mjs lulus 59 tes termasuk audio. OFFLINE=1 node audio.test.mjs lulus untuk 47 MP3. Uji perangkat fisik dan pendengaran masih terbuka.

TITIK LANJUT 4C • TUGAS MASINIS BATARA KRESNA SELESAI DI CHROMIUM
- Fondasi • src/rail-duty.mjs, src/transit-sim.mjs dan src/economy.mjs menangani Lintas kota, dua arah antarkota dan dua pilihan PP. Setelah delapan detik pelayanan, masinis menutup pintu secara manual. Bayar sekali sesudah 4,5 detik di tujuan akhir. Pergantian kabin PP tidak memicu pembayaran. Dompet v2 mengenali jenis rail dan tarif plan 1.
- Build dan 56 tes lulus melalui node --test batara.test.mjs economy.test.mjs transit.test.mjs.
- Integrasi • 4 → Masinis atau N → Dinas masinis. K untuk menutup pintu, W untuk berangkat. N, H, E dan X membuka status. Pembatalan butuh konfirmasi. Menu bebas tetap terpisah. Tombol PP disembunyikan di Lintas kota dan di luar stasiun pertama.
- Uji • DUTY=1 node journey.mjs dari Purwosari ke Solo Kota lulus di Chromium. Gaji Rp90.000 sekali, saldo contoh dari Rp65.000 menjadi Rp155.000 dan pulih sesudah muat ulang. Riwayat berisi masinis, BST dan becak. Dinas terkunci bila pekerjaan becak aktif. DUTY=1 DUTY_TOUCH=1 node journey.mjs juga lulus, PP dari Purwosari kembali ke asal, delapan ruas, Rp500.000 sekali. Jam simulasi dipercepat di antara stasiun.

- Kontrol • L / Kunci Maju untuk ruas panjang. Kunci hanya tersedia setelah kereta bergerak dan lepas saat rem, tiba, batal atau kehilangan fokus. OFFLINE=1 node --test *.test.mjs lulus 117 tes. Regresi becak, BST, Batara bebas dan transfer lulus. Petunjuk menu diringkas agar muat di 1184 × 708.
- Uji akhir • DUTY=1 node journey.mjs dan DUTY=1 DUTY_TOUCH=1 node journey.mjs lulus dengan Kunci Maju. Durasi simulasi 8 min 23 s dan 94 min 52 s. Lihat docs/verifikasi/masinis-4c. HTML dari 23dfba5 cocok dengan dist lewat cmp dan node verify-offline.mjs docs/Numpak-Opo.html.
- OFFLINE=1 DUTY_ONLY=1 node smoke.mjs lulus pada empat ukuran layar. Chromium dengan jaringan dimatikan menerima HTML melalui Playwright karena file:// diblokir. Lihat galeri untuk batas pengujian.

TITIK LANJUT 4D • OJEK ONLINE
- src/ojek-routes.mjs menyimpan lima ID dan tarif tetap. Pertahankan urutan untuk validasi kuitansi dompet v2. src/ojek.mjs membutuhkan dua pemberhentian dalam radius 8 m dengan laju maksimal 0,15 m/s. Tip dan penalti mengikuti becak sejak naik. Pembatalan tidak dibayar.
- Build dan OFFLINE=1 node --test *.test.mjs lulus 120 tes. Menu dan model penumpang terintegrasi. Tekan 4 → Ojek online, B di lokasi jemput toska dan B di tujuan kuning. Pilih 4 untuk melihat atau membatalkan order. M menampilkan peta tanpa pintasan.
- OJEK=1 node journey.mjs lulus lima order, saldo uji Rp65.000 menjadi Rp126.500 dan pulih setelah muat ulang. OJEK=1 OJEK_TOUCH=1 lulus satu order, +Rp9.500. Kontrol berkendara disimulasikan. Regresi JOBS, SHIFT, DUTY, BATARA dan TRANSFER lulus. OFFLINE=1 OJEK_ONLY=1 node smoke.mjs lulus empat ukuran layar. Lihat docs/verifikasi/ojek-4d.
- Kamera dan penanda disesuaikan. Gas sentuh menggerakkan motor, laju turun saat dilepas. Riwayat empat jenis pekerjaan pulih pada pengujian dompet. npm test, uji umum HTML tanpa jaringan dan 120 tes termasuk audio lulus. HTML 4D dari 50f66e2 cocok dengan dist lewat cmp dan node verify-offline.mjs docs/Numpak-Opo.html. Chromium menerima berkas lewat Playwright tanpa jaringan. Pengujian file:// langsung belum dilakukan.

TITIK LANJUT 4E • KURIR
- src/courier.mjs berisi empat rute simulasi dari Sekutu, Kayu Manis, Sami Luwes dan Gramedia dengan satu sampai tiga penerima. Koordinat toko diproyeksikan dari fasad src/corridor.js ke lajur -2,05 m. Jarak dihitung setiap 5 m, dibulatkan per ruas. Pertahankan ID, jarak dan tarif plan 1 untuk kuitansi lama.
- Build dan OFFLINE=1 node --test *.test.mjs lulus 124 tes. Bayar satu kali sesudah penyerahan terakhir. Benturan mulai 2 m/s berselang minimal dua detik mengurangi kondisi muatan tersisa sebesar 20 poin. Pembatalan tidak dibayar. Menu 4 → Kurir, B atau ketuk Ambil / Antar, M untuk peta, 4 untuk memeriksa progres. Boks dan paket mengikuti motor.
- COURIER=1 node journey.mjs lulus keempat rute. Saldo Rp65.000 menjadi Rp128.500, pulih sesudah muat ulang. COURIER=1 COURIER_TOUCH=1 node journey.mjs lulus tiga alamat dari Gramedia, +Rp21.000. Kontrol arah disimulasikan. Regresi OJEK, JOBS, SHIFT, DUTY, BATARA dan TRANSFER lulus. OFFLINE=1 COURIER_ONLY=1 node smoke.mjs lulus empat ukuran layar. Lihat docs/verifikasi/kurir-4e.
- Pemeriksaan tambahan • Paket yang diterima Pasar Pon tetap 100% dan muatan kedua turun menjadi 80% sesudah menabrak mobil uji. Membatalkan sesudah benturan tidak mengubah saldo. Tes dompet membaca lima jenis transaksi bersama. npm test dan uji umum HTML tanpa jaringan lulus. HTML dari 5cbb7bd cocok dengan dist lewat cmp dan node verify-offline.mjs docs/Numpak-Opo.html. Playwright menyajikan salinan lokal ke Chromium tanpa jaringan. Akses langsung file:// dan perangkat fisik belum diuji.

TITIK LANJUT 5B • LAMPU OTOMATIS KOTA SOLO
- src/night.mjs dan src/city-lights.js mengatur cahaya menurut elevasi, hujan dan jam visual. Lampu mengikuti posisi model. Peta intensitas lokal empat kanal dan satu kelompok pijar, tanpa menambah sumber bayangan dinamis. Pertahankan seed dekorasi dan area tabrakan.
- Build dan OFFLINE=1 node --test *.test.mjs lulus 159 tes. SOLAR=city SHOTS=screenshots/city5b node journey.mjs lulus di Chromium. Sebelas tampilan awal ditinjau.
- Papan arah, pohon, sorot Keraton dan Balapan disesuaikan. Pantulan lampu memakai sudut pandang, kekasaran dan riak pada jalan dan trotoar basah. SOLAR=city lulus lagi dengan 13 gambar di docs/verifikasi/lampu-5b. Uji memastikan 966 pijar dalam satu kelompok, padam siang, menyala senja, toko dan rumah meredup dini hari. Pemain dan dompet tidak berubah. SOLAR=quick awal lulus Low hingga Ultra, satu panggilan render tambahan saat malam. Hasil build 8240378 cocok dengan docs/Numpak-Opo.html melalui cmp serta node verify-offline.mjs docs/Numpak-Opo.html. Semua 54 aset termasuk 47 MP3 dan lima font cocok.

- Verifikasi akhir 5B • OFFLINE=1 node --test *.test.mjs lulus 159 tes. OFFLINE=1 SOLAR_ONLY=1 node smoke.mjs lulus termasuk tombol 5, sentuh, rotasi, pergantian hari dan muat ulang. HTML disajikan Playwright tanpa jaringan. Perangkat fisik dan file:// belum diuji. SOLAR=quick TEST_DPR=.5 dengan QUALITY=low, medium, high dan ultra lulus lagi. Pada posisi awal 587 panggilan render siang dan 588 malam. SwiftShader 592 × 354, bukan angka FPS. Lihat galeri 26 tampilan di docs/verifikasi/lampu-5b. OFFLINE=1 TEST_DPR=.45 npm test lulus 158 tes dan regresi umum HTML 5B, 39 gambar sudah ditinjau. Salinan HTML di origin/main cocok dengan dist menurut cmp.

TITIK LANJUT 7B • MOTOR TRAIL
- Merapi 125, motor enduro dua tak orisinal, ID 13. Pondasi enam rasio, tarikan dan suspensi di src/trail-motion.mjs dan src/sfx.mjs. Tiga rekaman CR85 Olympia_94 704792 CC0 dari pustaka lokal, juga dipakai Motor Mberr. Klakson Motor Balap. OFFLINE=1 node --test trail.test.mjs bebek.test.mjs audio.test.mjs lulus 7 tes termasuk pemutaran 58 MP3 di Chromium.
- Model src/trail.js, pengendara, panel digital, garasi, dealer Rp325.000, tangki 8 L RON 92/98. Tarikan per gigi, roda depan 21 dan belakang 18 inci serta suspensi responsif. Harga dan ID lama 0–12 dipertahankan. Ojek dan kurir tetap memakai pinjaman Matic saat Trail aktif.
- MODELS=13 SHOTS=screenshots/7b/studio node fleet-studio.mjs lulus di Chromium. Dua gambar diperiksa di docs/armada. Studio terisolasi menghasilkan 37 panggilan gambar dan 66.572 segitiga. OFFLINE=1 node --test *.test.mjs lulus 257 tes pada integrasi awal.
- Galeri 7B • node gallery/build.mjs dan node gallery/check.mjs lulus. Berkas docs/armada/Galeri-Armada.html memuat 16 moda, 32 foto, 36 tombol, 29 rekaman unik. Empat ukuran layar diuji tanpa jaringan. Lihat docs/verifikasi/trail-7b.
- TRAIL=pc dan TRAIL=touch node journey.mjs lulus. Setelah pembelian, perjalanan, pembatalan dan pengisian 1 L RON 92, muat ulang memulihkan saldo Rp57.000, BBM ID 12 sebanyak 2.220 ml dan ID 13 sebanyak 5.784 ml. Rem dan akselerasi menggerakkan suspensi. Pengambilan gambar dealer memakai renderStudio saat inspeksi.
- OFFLINE=1 TRAIL_ONLY=1 node smoke.mjs lulus. HUD dan panel menunjukkan gigi 2 saat 37 km/jam. OFFLINE=1 TRAIL_ONLY=dealer lulus dengan empat ukuran dan pembelian sampai saldo nol. Lihat docs/verifikasi/trail-7b.
- OFFLINE=1 TRAIL_ONLY=panel node smoke.mjs lulus setelah kamera potret disesuaikan. Gambar 320 × 568, 390 × 780 dan 780 × 390 ditinjau. OFFLINE=1 node --test *.test.mjs lulus 257 tes. SOLAR=audit-map, audit-park, audit-courier lulus. Uji fisik belum dilakukan.
- SIMPAN SEBELUM LIMIT • HTML 7B dari 0078596 disalin ke docs/Numpak-Opo.html, 22.546.879 byte, node verify-offline.mjs lulus. Galeri dan gambar sudah di GitHub. Jangan mulai 7C sebelum menyelesaikan audit. Cek main terbaru dan bagian ini.
- Ulangi atau periksa hasil akhir OFFLINE=1 TEST_DPR=.38 npm test, TEST_DPR=.42 SOLAR=audit-fire node journey.mjs, MOBILE_METRICS=1 TEST_DPR=.5 node journey.mjs, OFFLINE=1 AUDIT6_ONLY=1 TEST_DPR=.5 node smoke.mjs. Jalankan juga FUEL=pc node journey.mjs untuk 11 kendaraan. Tinjau gambar, perbarui status di bagian 8, README dan HTML bila ada perubahan. Berikutnya 7C Sepeda Ontel sesuai arahan pemilik.

TITIK LANJUT 7A • MOTOR BEBEK
- ID 12, gigi simulasi berpindah pada 21, 40 dan 63 km/jam. src/sfx.mjs mencampur cuplikan single0 dan single1 dari richwise 361407, CC0. Rekaman asli motor satu silinder tanpa konfirmasi model. Klakson memakai klakson-matic. node --test bebek.test.mjs audio.test.mjs lulus 3 tes, 58 MP3 diputar tanpa kesalahan. Model Laras 110, posisi pengendara, garasi, studio, dealer Rp95.000 dan BBM 4,2 L sudah terpasang. ID lama dipertahankan.
- OFFLINE=1 node --test *.test.mjs lulus 253 tes. OFFLINE=1 BEBEK_ONLY=1 SHOTS=screenshots/7a/studio node smoke.mjs berhasil di Chromium. Sepuluh gambar ditinjau termasuk potret dan lanskap sentuh emulasi. Sebagian ada di docs/verifikasi/bebek-7a. SOLAR=audit-map dan SOLAR=audit-park lulus. Belum diuji di perangkat fisik.
- Pekerjaan 7A • jobBike memakai Motor Bebek ID 12 bila dipilih di mode bebas atau aktif di garasi pribadi, selain itu memakai pinjaman Matic ID 1. motorSeat mengikuti pengendara aktif dan dilepas saat selesai atau batal. Tangki dinas terpisah dari dompet v5. OJEK=1 dan COURIER=1 dengan TEST_DPR=.4 node journey.mjs lulus untuk Matic termasuk pemulihan saldo serta paket rusak.
- BEBEK=pc dan BEBEK=touch dengan node journey.mjs lulus di Chromium. Uji membeli motor lalu memakai tangki dinas saat tangki pribadi kosong. Ojek Rp8.500 dan kurir Gramedia Rp21.000, tiga paket 100%. Setelah pengisian 4,2 L di SPBU, saldo Rp32.500 dan data simpanan pulih. Lihat docs/verifikasi/bebek-7a. OFFLINE=1 node --test *.test.mjs lulus 254 tes.
- Pengisian 7A • src/bebek.js menyimpan letak leher tangki dan engsel jok di parts.filler. Selama pengisian, pengendara yang duduk disembunyikan. Belum ada animasi turun. SPBU memiringkan nosel sesuai motor dan memakai sudut normal untuk kendaraan lain. Uji PC dan sentuh memeriksa jok dan pengendara saat isi, batal dan selesai. Pembatalan mempertahankan saldo dan BBM.
- Regresi sentuh • OFFLINE=1 BEBEK_ONLY=1 TEST_DPR=.42 node smoke.mjs lulus, termasuk menerima dan membatalkan ojek dan kurir. OFFLINE=1 AUDIT6_ONLY=1 TEST_DPR=1 node smoke.mjs lulus untuk Danar Hadi dan Jawa 4 saat berkendara, berjalan di trotoar dan kembali ke kendaraan. MOBILE_METRICS=1 TEST_DPR=.5 node journey.mjs mengukur 242 panggilan gambar bayangan dan 252.757 segitiga untuk tiga kamera, sama dengan audit 6. Angka ini bukan FPS ponsel.
- OFFLINE=1 FUEL_ONLY=bebek node smoke.mjs • Uji potret 393 × 793 mengemudikan Bebek ke jalur 01, mengisi 1 L RON 90, mengecek tombol Batal, label kendaraan dan saldo Rp60.000 serta cadangan v4 tetap Rp70.000. Gambar isi-bbm-sentuh.jpg berasal dari skenario ini.
- Rilis 7A • Sumber 69bec7f. HTML di docs identik dengan dist menurut cmp dan node verify-offline.mjs docs/Numpak-Opo.html. Ada 65 aset termasuk 58 MP3 serta 5 font. Chromium memblokir file:// dengan ERR_BLOCKED_BY_ADMINISTRATOR. Pengujian offline memakai Playwright tanpa jaringan. Belum ada uji ponsel fisik.
- Regresi 7A • FUEL=pc node journey.mjs lulus untuk 10 kendaraan bermotor, pembatalan, transaksi, mogok, bantuan dan muat ulang. Sebelum penyesuaian jok dan label, OFFLINE=1 TEST_DPR=.42 npm test lulus dengan 40 gambar. SOLAR=audit-map, audit-park, audit-courier dan audit-fire di journey.mjs lulus. Gramedia Rp21.000, tiga paket utuh. Damkar merespons dalam 44 detik simulasi, menyelamatkan dua warga dan menerima Rp85.000. Catatan audit Tahap 6 di bawah merujuk rilis sebelumnya.
- Berikutnya 7B Motor Trail sesuai arahan pemilik. Pertahankan ID kendaraan 0–12, dompet v5 dan tes bebek-journey.mjs. Tambahkan model, panel, audio dengan kredit, dealer, BBM, galeri dan HTML offline. Baca AGENTS.md, cek main terbaru lebih dulu.
- Panel 7A • HUD dan dial memakai bebekIndicator, bersumber dari bebekGear. Kecepatan dibulatkan ke bawah agar angka 40 tidak muncul saat masih di gigi 2. OFFLINE=1 BEBEK_ONLY=1 SHOTS=screenshots/7a/panel node smoke.mjs lulus. Gambar menunjukkan panel penuh dan gigi 2 di kedua indikator pada 39 km/jam. Potret dan lanskap emulasi lulus.
- Galeri 7A • MODELS=12,10,11 node fleet-studio.mjs lalu npm run build dan node gallery/check.mjs. Galeri-Armada.html di docs/armada sudah memuat Bebek serta dua truk 4H. Chromium tanpa jaringan lulus untuk 15 moda, 30 foto, 32 tombol audio, 27 rekaman unik dan empat ukuran layar.

AUDIT AKHIR TAHAP 6
- SOLAR=audit-map node journey.mjs menunggu kendaraan dari arus asli masuk ke titik tujuan pada pukul 08.00. Pada 198b802 pintasan Danar Hadi menempatkan pemain di atas mobil yang sedang melintas. Perbaikan memakai arrivalSlot di kedua ruas. Uji ulang menghasilkan titik kosong 8,40 m dan 8,33 m dari tujuan. Pemain berjalan 0,925 m dalam 0,5 detik di masing-masing trotoar dan bisa kembali ke kendaraan yang diparkir.
- src/passing-zones.mjs memeriksa lajur asal dan tujuan NPC saat memulai pekerjaan becak, ojek, kurir atau damkar. OFFLINE=1 node --test *.test.mjs lulus 251 tes.
- SOLAR=audit-courier dan SOLAR=audit-fire dengan node journey.mjs lulus. Kurir Gramedia pukul 08.00 mengantarkan tiga paket 100% dan menerima Rp21.000. Damkar pukul 17.00 saat hujan merespons selama 43 detik, menyelamatkan dua warga dan menerima Rp85.000. Saldo dan riwayat kedua misi pulih setelah muat ulang. Penguji memakai gas, rem dan kemudi. Peta saat misi tidak menyediakan pintasan.
- SOLAR=audit-park mengamati 2.800 langkah per ruas saat mobil parkir dan pemain di trotoar. Celah minimum terhadap mobil 0,60 m, terhadap pejalan kaki 2,80 m dan 2,54 m. Kendaraan pengikut bergerak 1,57 m dalam 1,6 detik pada kedua ruas. BBM berkurang 58 ml setelah berkendara, saldo dan riwayat transaksi tetap.
- SOLAR=lanes, jawa, junction, corridor, spillback, density, density-reload dan street serta RUSH=1 lulus. JOBS=1, OJEK=1, COURIER=1, FIRE=1, WARUNG=pc, MARKET=pc, FUEL=pc dan perjalanan antarmoda lulus. MOBILE_METRICS=1 TEST_DPR=.5 memberi hasil sama dengan 198b802 pada tiga kamera. Lihat docs/verifikasi/audit-6 untuk 17 gambar dan hasil pengukuran.
- Rilis audit • Sumber f5320cc. OFFLINE=1 TEST_DPR=.42 npm test dan OFFLINE=1 AUDIT6_ONLY=1 TEST_DPR=1 node smoke.mjs lulus. Pemeriksaan visual mencakup 40 gambar umum dan 11 gambar sentuh. Playwright memuat isi berkas tanpa jaringan. Pembukaan langsung file:// dan iPhone 14 Pro fisik belum diuji pada rilis ini. Hasil build ulang identik dengan HTML yang diuji. cmp dan node verify-offline.mjs docs/Numpak-Opo.html lulus, 22.524.907 byte, 65 aset termasuk 58 MP3 ditambah lima font. SHA-256 323fc3de51f307b06e584dcabeb86a45f33830b9555344157bf87fb10b706de7.
- Usulan awal 7A • Motor bebek dengan rekaman mesin asli berlisensi, posisi pengendara, garasi, BBM, kontrol PC dan sentuh. Jaga ID kendaraan lama dan ulangi pengujian docs/verifikasi/audit-6.

TITIK LANJUT 6J • JAWA 4–GAMBIR ANOM
- src/passing-zones.mjs menyimpan batas dan titik tujuan kedua ruas. Danar Hadi X −505 sampai −337. Ruas timur tambahan pada Jl. Slamet Riyadi X −224 sampai −129, di antara akses X −233,4 dan −120,6 dekat Jl. Jawa 4 dan Jl. Gambir Anom. Titik tujuan X −183. Sumber assets/solo.json © kontributor OpenStreetMap. Jalan selebar 14 m dalam gim, rel sejajar di selatan, di luar halte serta zebra cross X −304 dan −24. Batas ini untuk simulasi.
- node --test lane-change.test.mjs density.test.mjs bus.test.mjs lulus 43 tes. Termasuk geometri jalan dan rel, batas kedua ruas, mobil dan motor pada tiga kecepatan serta empat interval simulasi.
- M → Jawa 4–Gambir Anom mencari ruang di lajur dalam saat berkendara atau membuka pandangan dari trotoar saat berjalan. Uji titik kedatangan dan pembulatan titik berhenti motor menaikkan jumlah tes terarah menjadi 45. OFFLINE=1 node --test *.test.mjs lulus 249 tes.
- SOLAR=jawa dan SOLAR=lanes dengan node journey.mjs lulus di Chromium. Motor diam selama 80 langkah saat pejalan kaki melintas. Di Jawa 4 motor kembali lurus di lajur semula 685 langkah setelah jalur bebas. OFFLINE=1 JAWA_ONLY=1 TEST_DPR=1 node smoke.mjs lulus dalam emulasi sentuh potret dan lanskap.
- Galeri docs/verifikasi/jawa-6j berisi 20 gambar. Saat berjalan, pilih tempat kosong dekat X −195 di trotoar utara dengan kamera orang pertama supaya pandangan bebas dari kanopi. Pemain berhasil berjalan 0,925 m dalam 0,5 detik dengan tombol W. Posisi kendaraan parkir tidak berubah.
- SOLAR=jawa mencatat jarak 12,16 m untuk mobil dan 12,25 m untuk motor saat sein kembali pertama terlihat. Setelah kembali lurus, sisa ruas di depan 6,22 m dan 9,10 m. Uji celah tertutup, prioritas BST, pembatalan dan batas akses lulus.
- SOLAR=corridor, spillback, junction, density dan density-reload lulus. Jarak minimum antrean 1,10 m dan simpang hujan 1,40 m. RUSH=1 lulus 24/24 tanpa konflik. Arus pagi, siang, dini hari dan sore 23, 16, 14 dan 19 kendaraan. Muat ulang 120× memulihkan 11 kendaraan lalu menambah 31 dengan selang minimum 1,536 detik. MOBILE_METRICS=1 TEST_DPR=.5 lulus di tiga kamera. Beban bayangan 242 panggilan dan 252.757 segitiga per kamera. Ini pengukuran beban render di Chromium, bukan FPS ponsel.
- node journey.mjs lulus untuk becak, kereta, BST, akses pangkalan dan peron serta sepeda di City Walk. Skenario sepeda sebelumnya menaruh sepeda dan mobil berjarak 2,085 m, di bawah batas tabrakan 2,37 m. Uji kini mulai di 2,376 m mengikuti arah jalan dan memeriksa jarak awal serta akhir. Ambang semula dipertahankan. Sepeda bergeser 0,004 m selama 0,8 detik dan mencapai 1,053 m dari posisi awal setelah mobil bergerak selama 1,2 detik.
- Rilis 6J • Sumber 820b01c. OFFLINE=1 TEST_DPR=.42 SHOTS=screenshots/6j/mandiri node smoke.mjs lulus, 40 gambar diperiksa. cmp dan node verify-offline.mjs docs/Numpak-Opo.html lulus. HTML berukuran 22.524.965 byte memuat 65 aset termasuk 58 MP3, ditambah lima font. SHA-256 fa1b449071d9631bba1042ecc59580cbe76a7abc27307f446dd175c6d915ffff. Playwright memuat isi HTML tanpa jaringan. Chromium Cloud memblokir file:// dengan ERR_BLOCKED_BY_ADMINISTRATOR. Uji fisik iPhone 14 Pro ditunda.
- Lingkup audit setelah 6J (selesai) • Periksa perjalanan dengan misi aktif, kendaraan parkir dan pejalan kaki saat jam sibuk di kedua ruas. Bandingkan beban render sebelum masuk Tahap 7. Manuver menyalip tetap terbatas di dua ruas timur Jl. Slamet Riyadi.

TITIK LANJUT 6I • KEMBALI KE LAJUR ASAL
- Tetap di ruas Danar Hadi. src/lane-change.mjs menyimpan lajur awal dan ujung depan hambatan saat menyalip. Sesudah ada jarak 12 m antarbadan, periksa lagi kendaraan depan dan belakang, posisi pemain, BST, sirene, cuaca dan ruang untuk sein 1,2 detik. Batalkan rencana jika ada konflik sebelum berbelok. Batas akhir untuk bemper depan X −337, dengan zebra cross di X −304. Jangan menggeser kendaraan secara mendadak setelah mulai berbelok. Saat permintaan turun, buang rencana lama ketika kendaraan dikeluarkan dari arus.
- node --test lane-change.test.mjs bus.test.mjs density.test.mjs lulus 36 tes termasuk delapan tes baru. Dua jenis kendaraan, tiga kecepatan dan empat interval simulasi. Uji lama pejalan kaki 6H sekarang memeriksa penyelesaian manuver pertama dalam 550 langkah dan penyelesaian manuver kembali secara terpisah. Sesudah pejalan kaki menepi, motor lurus di lajur sebelah pada langkah 172, memberi sein pada langkah 426, berbelok mulai langkah 501 lalu kembali lurus di lajur asal pada langkah 709.
- SOLAR=lanes SHOTS=screenshots/kembali-6i node journey.mjs lulus. Lihat docs/verifikasi/kembali-6i. Saat sein kembali pertama terlihat, jarak antarbadan mobil 12,18 m dan motor 12,15 m. Jarak bemper depan ke penyeberangan sesudah manuver masing-masing 40,36 m dan 45,20 m. Uji motor menyusul membatalkan rencana setelah 13 langkah. Uji dekat zebra cross mempertahankan lajur baru.
- OFFLINE=1 node --test *.test.mjs lulus 240 tes. SOLAR=corridor, spillback dan junction lulus. Jarak minimum antrean 1,10 m dan simpang hujan 1,40 m. RUSH=1 lulus 24/24 tanpa konflik. SOLAR=density menghitung 23, 16, 14 dan 19 kendaraan. SOLAR=density-reload memulihkan 11 kendaraan dan menambah 31 pada 120× dengan selang minimum 1,536 detik. MOBILE_METRICS=1 TEST_DPR=.5 lulus tiga kamera dengan 242 panggilan dan 252.757 segitiga untuk bayangan.
- Rilis 6I • Sumber 69dfd26. OFFLINE=1 TEST_DPR=.42 SHOTS=screenshots/mandiri node smoke.mjs lulus, 39 gambar ditinjau. node verify-offline.mjs docs/Numpak-Opo.html dan cmp lulus. Berkas 22.523.777 byte memuat 65 aset termasuk 58 MP3, ditambah lima font. Playwright menyajikan dokumen tanpa jaringan. Chromium cloud memblokir file://. Pengujian iPhone 14 Pro fisik ditunda.
- Lingkup 6J • Pilih satu ruas searah tambahan berdasarkan geometri dan jarak aman dari halte, simpang, zebra cross dan perlintasan. Pisahkan batas tiap ruas dari logika keputusan. Ulangi semua pengujian di docs/verifikasi/lajur-6h dan docs/verifikasi/kembali-6i. Pada 6I manuver hanya di Danar Hadi.

TITIK LANJUT 6H • PERPINDAHAN LAJUR NPC
- Ruas timur Slamet Riyadi di Danar Hadi, di antara penyeberangan X −548 dan −304. src/lane-change.mjs menggunakan proyeksi kendaraan parkir dari bus-sim.mjs. Sein 1,2 detik, cek ulang celah, perlindungan BST, hujan dan kemudi berdasarkan jarak tempuh. node --test lane-change.test.mjs bus.test.mjs density.test.mjs lulus 27 tes termasuk tujuh tes baru. Integrasi di main.js, explore.js dan density.mjs menjaga posisi fisik dan kedua lajur selama perpindahan, termasuk saat permintaan arus berubah.
- M → Danar Hadi, kendaraan pemain berhenti di X −394. Mobil dari armada biasa bergerak ke kiri. Motor melewati mobil parkir ke kanan dalam skenario hujan. Di Chromium jarak tepi minimum pada dua sampel masing-masing 1,28 m dan 1,86 m. Saat motor mengejar, mobil membatalkan sein dan berhenti di belakang pemain. BST mendapat prioritas. Ketika pejalan kaki ditempatkan di lajur tujuan di tengah manuver, motor menunggu tanpa bergeser selama 1,28 detik pengamatan lalu menuntaskan manuver. SOLAR=lanes SHOTS=screenshots/lajur node journey.mjs lulus. Lihat 11 gambar di docs/verifikasi/lajur-6h.
- Regresi SOLAR=corridor, spillback, junction dan density lulus dengan arus 23, 16, 14 dan 19 kendaraan. Antrean 24/24 terurai dengan jarak minimal 1,10 m. Simpang hujan 1,40 m. SOLAR=density-reload memulihkan 11 kendaraan dan menambah 31 saat fajar 120×, interval minimum 1,536 detik. RUSH=1 lulus 24/24 tanpa konflik penyeberang. MOBILE_METRICS=1 TEST_DPR=.5 lulus tiga kamera, masing-masing 242 panggilan dan 252.757 segitiga untuk bayangan. OFFLINE=1 node --test *.test.mjs lulus 232 tes. Rilis HTML memakai sumber 47e3d6e.
- OFFLINE=1 TEST_DPR=.42 SHOTS=screenshots/mandiri node smoke.mjs lulus, 39 gambar diperiksa. node verify-offline.mjs docs/Numpak-Opo.html dan cmp lulus. Berkas 22.523.056 byte dengan 65 aset termasuk 58 MP3 serta lima font tambahan. Playwright membuka dokumen tanpa jaringan. Akses file:// diblokir di Chromium cloud. iPhone 14 Pro fisik belum diuji.
- Lingkup 6I • Setelah melewati hambatan di Danar Hadi, periksa peluang kembali ke lajur semula dengan ruang depan dan belakang yang cukup. Pertahankan lajur baru bila ada antrean, celah menyempit atau sudah dekat zebra cross. Jangan menambah ruas sampai pengujian di docs/verifikasi/lajur-6h lulus. Pada 6H NPC meneruskan perjalanan di lajur baru.

TITIK LANJUT 6G • KEPADATAN LALU LINTAS
- src/density.mjs mengatur target untuk 30 kendaraan jalan utama, delapan dari Diponegoro dan empat dari Gatot Subroto. Jadwal simulasi WIB, puncak 06.30–09.00 dan 16.00–18.00, terendah 23.00–04.00. Pertahankan pola layanan BST, bus balik, becak dan Batara. node --test density.test.mjs corridor.test.mjs junction.test.mjs lulus 23 tes. Integrasi melalui src/main.js dan src/time-panel.js. Tekan 5 atau ketuk jam untuk melihat grafik. Tunda pengurangan kendaraan di X 108–402 hingga melewati simpang berikutnya. Tambahan satu tes perlindungan koridor lulus.
- Ketika jam sibuk berakhir dalam uji SOLAR=spillback, satu mobil di luar jangkauan kamera sempat hilang sebelum simpang kedua. Setelah perbaikan, 24/24 lolos dengan jarak minimum 1,10 m tanpa mengubah uji 6F. RUSH=1 lulus 24/24 tanpa konflik. SOLAR=junction saat hujan lulus dengan jarak 1,40 m. MOBILE_METRICS=1 TEST_DPR=.5 lulus tiga kamera di Chromium, 242 panggilan dan 252.757 segitiga untuk bayangan. Lihat docs/verifikasi/arus-6g untuk galeri 13 gambar dan perintah uji.
- OFFLINE=1 node --test *.test.mjs lulus 224 tes. Uji SOLAR=density melalui panel 5 menghitung arus ke timur di X 260 selama empat menit sesudah empat menit penyesuaian. Hasil 08.00, 12.00, 02.00 dan 17.00 berturut-turut 23, 16, 14 dan 19 kendaraan. Jarak antarkendaraan satu lajur dalam sampel minimal 1,10 m. SOLAR=density-reload memulihkan jam 02.00 dan 11 kendaraan. Pada 120× dari 03.59, 31 kendaraan dijadwalkan kembali dengan selang minimum 1,536 detik. OFFLINE=1 SOLAR_ONLY=1 TEST_DPR=.85 node smoke.mjs lulus empat ukuran layar di Chromium termasuk sentuh, rotasi dan tengah malam. SOLAR=corridor lulus dengan enam kendaraan masuk dari utara, empat dari selatan dan dua keluar di Teuku Umar. Perpanjangan hijau mencapai 4,816 detik.
- Rilis 6G • Sumber f08be05. OFFLINE=1 TEST_DPR=.42 node smoke.mjs lulus, 39 gambar diperiksa. node verify-offline.mjs docs/Numpak-Opo.html dan cmp lulus. Aset berjumlah 65 termasuk 58 MP3 serta lima font tambahan. Playwright menyajikan dokumen mandiri tanpa jaringan. Chromium cloud memblokir file://. Belum diuji pada iPhone 14 Pro fisik.
- Lingkup 6H yang disetujui • Perpindahan lajur NPC untuk melewati hambatan di ruas lurus. Uji celah depan dan belakang, sein serta pembatalan saat celah menutup. Hindari area belok, perlintasan, penyeberangan dan halte. Pertahankan skenario dua simpang, antrean BST, empat waktu dan batas bayangan.

TITIK LANJUT 6F • NGARSOPURO–TEUKU UMAR
- GraphML OSMnx Surakarta 5 Februari 2026 di README.md, bagian 3F. Simpul 821431266 dan 5566209568. Jalan Diponegoro 57952128 dua arah. Gatot Subroto 151233612 dan 1367621967 masuk dari selatan, Slamet Riyadi 1372974655 ke timur, Teuku Umar 542223420 keluar ke utara. Pemeriksaan OSM terkini ditolak HTTP 403. Larangan belok terkini dan waktu sinyal belum terverifikasi. Pertahankan arus balik gim.
- Fondasi • node --test corridor.test.mjs lulus lima tes. Jalur kanan memakai lampu bergantian, perlindungan rel dan lajur terpisah. Hilir dapat memperpanjang hijau hingga tujuh detik. Integrasi di main.js, signals.js, activity.js, explore.js dan world.js selesai. check_corridor.py memeriksa tujuh ruas GraphML. Delapan tes koridor, 218 tes total termasuk audio, lulus.
- SOLAR=corridor selama 240 detik • Enam masuk dari utara, empat dari selatan dan dua keluar ke Teuku Umar. Hijau diperpanjang sampai 4,816 detik. SOLAR=spillback menahan BST selama antrean, lajur dalam tetap mengalir dan 24 dari 24 kendaraan lolos setelah hambatan diangkat. Jarak minimum 1,10 m. Ukuran CPU terisolasi naik 2,64 µs per langkah. Lihat docs/verifikasi/koridor-6f. Tujuh gambar ditinjau dan disimpan. MOBILE_METRICS=1 TEST_DPR=.5 lulus tiga kamera dengan 242 panggilan dan 252.757 segitiga untuk bayangan pada profil Ultra ponsel. Regresi SOLAR=junction lulus saat hujan, jarak minimum 1,40 m. RUSH=1 lulus 24/24 tanpa konflik penyeberang.
- Rilis 6F • Sumber 3c03897. OFFLINE=1 TEST_DPR=.42 node smoke.mjs lulus tanpa jaringan, 39 gambar ditinjau. node verify-offline.mjs docs/Numpak-Opo.html dan cmp lulus. Pengujian iPhone fisik ditunda.
- Tahap 6G melanjutkan 6F dengan kepadatan berdasarkan jam di koridor ini. Pertahankan pemeriksaan jarak, keselamatan rel, penyeberang dan BST. Ulangi dua skenario di docs/verifikasi/koridor-6f sebelum memperluas jaringan.

TITIK LANJUT 6E • SIMPANG NGARSOPURO
- Simulasi satu arus Jl. Diponegoro dari utara belok kiri menuju Gladag. Geometri dari assets/solo.json © kontributor OSM, simpul [211.8, 21.3]. Ekstrak gim tidak menyimpan oneway. Akses OSM terkini ditolak HTTP 403. Arah, fase dan durasi adalah simulasi.
- src/junction.mjs dan src/crossings.mjs • Jalur belok menurut jarak, fase permintaan sesudah penyeberang, waktu pengosongan, ruang BST, rem dan sein. Tujuh tes baru lulus termasuk pelepasan bergilir delapan kendaraan.
- Integrasi Chromium • SOLAR=junction SHOTS=screenshots/simpang node journey.mjs menguji lalu lintas normal. Pada uji pertama simulasi 240 detik tercatat 13 manuver masuk dan 24 kendaraan melewati titik X 224, jarak minimum antrean samping 1,40 m. Enam gambar ditinjau. RUSH=1 lulus dengan seluruh 24 kendaraan, jarak minimum 1,10 m tanpa konflik penyeberang. Ada delapan kendaraan yang bergantian masuk dari utara, dua pejalan kaki, tiang, zebra dan lampu tambahan dalam kelompok LED lama.
- Perincian • Lampu kuning mempertimbangkan laju dan jarak henti di jalur utama. Aspal basah memengaruhi laju belok, akselerasi dan pengereman. Penambahan tiang, papan nama, marka dan penerangan sisi Diponegoro. SOLAR=junction lulus termasuk pemanggilan Batara ke Ngarsopuro dan 240 detik saat hujan. Delapan manuver masuk, 15 kendaraan melewati X 224, jarak antrean samping minimum 1,40 m. Tujuh gambar di docs/verifikasi/simpang-6e.
- OFFLINE=1 node --test *.test.mjs lulus 210 tes termasuk audio. MOBILE_METRICS=1 TEST_DPR=.5 lulus pada tiga kamera, bayangan 239 panggilan dan 251.985 segitiga. Sudut trotoar sudah dibulatkan. Sepuluh tes simpang mencakup pemeriksaan keempat roda setiap 2 cm sepanjang belokan. SOLAR=junction diulang dengan hasil sama. OFFLINE=1 AVENUE=1 TEST_DPR=.45 node smoke.mjs lulus, termasuk pintasan Zebra Cross dan layar tegak.
- node junction-bench.mjs • Tambahan median waktu CPU 9,31 µs per langkah pada pengukuran terisolasi dengan delapan kendaraan tambahan. Lihat docs/verifikasi/simpang-6e. Pengukuran ini tidak mencakup render.
- Rilis 6E • Regresi umum OFFLINE=1 TEST_DPR=.45 npm test lulus dengan 39 gambar yang sudah diperiksa pada versi sebelum pembulatan trotoar. Setelah pembulatan, 210 tes, skenario simpang dan uji koridor offline dengan delapan gambar lulus. Chromium memuat isi HTML dengan jaringan dinonaktifkan. Belum diuji membuka file langsung di PC pengguna atau di iPhone fisik. node verify-offline.mjs docs/Numpak-Opo.html dan cmp lulus. Sembilan gambar tersedia di docs/verifikasi/simpang-6e.
- Usulan 6F • Verifikasi arah jalan dan aturan belok sebelum menambah arus kedua. Uji rambatan antrean ke simpang berikutnya bersama BST dan Batara Kresna. Periksa waktu CPU dan bayangan lagi sebelum memperluas ke lokasi lain.

TITIK LANJUT 6D • SPBU MANAHAN
- Fondasi BBM di src/fuel.mjs dan src/economy.mjs. Tingkat tangki dalam ml per ID armada, harga simulasi per ml tetap. Validasi pengeluaran dari volume per jenis BBM. Pertahankan data v5 tanpa fuel dan cadangan lama. Tes dealer, warung, minimarket dan BBM lulus 23 pemeriksaan.
- Model di tapak OSM way 329257083 (SPBU 44.571.21), penempatan perkiraan, jalur 01 di u = -1,55, akses peta dan kamera. Lihat src/spbu.mjs dan src/spbu-view.js. Build dan tes geometri lulus. Visual Chromium diperiksa siang dan malam.
- Tombol 7 atau indikator BBM, peta M → SPBU Manahan → jalur 01. Isi awal 60%, peringatan 10%, mesin mati saat kosong atau mengisi, bantuan gratis sekali setiap kosong. Tangki pribadi terpisah dari tugas. Harga simulasi per ml, pembayaran setelah animasi dengan validasi volume awal serta nomor transaksi. Jangan ubah tarif plan 1 tanpa migrasi simpanan. Uji FUEL=pc atau FUEL=touch node journey.mjs dan OFFLINE=1 FUEL_ONLY=1 TEST_DPR=.33 node smoke.mjs. Build dan 198 tes otomatis lulus. Chromium PC dan emulasi sentuh lulus termasuk 9 kendaraan, pembatalan, struk, mogok, bantuan dan muat ulang.
- Perincian 6D • LCD jalur 01 diperbarui sampai 10 kali/detik, nosel mengikuti orientasi kendaraan, lampu kanopi dan kamera saat pengisian. Selama transaksi, lampu sorot kendaraan dipakai untuk menerangi sisi pengisian. Instancing untuk pompa, struktur dan selang. Jarak tampil 260 m, rincian bertingkat, antrean motor statis di jalur 02. Regresi umum OFFLINE=1 TEST_DPR=.45 npm test lulus dengan 39 gambar saat integrasi. Uji PC dan sentuh termasuk solar 714 ml saat hujan, HTML tanpa jaringan memakai Playwright dan cadangan v4 lulus. Panel pengisian dipindah ke bawah sesudah tinjauan layar lanskap. OFFLINE=1 node --test *.test.mjs lulus 200 tes. Lihat docs/verifikasi/spbu-6d untuk 11 gambar gim. Chromium di Cloud memblokir file:// dengan ERR_BLOCKED_BY_ADMINISTRATOR, jadi uji HTML memakai route.fulfill dan jaringan dinonaktifkan. Belum menguji ponsel fisik.

- Rilis 6D • Sumber 7c1cb7c. FUEL=pc dan FUEL=touch node journey.mjs lulus, termasuk posisi sembilan kendaraan, tagihan 5 L Bensin 92 sebesar Rp65.000, 714 ml Solar sebesar Rp4.998, saldo akhir Rp2, bantuan dan pemisahan tangki ojek dari motor pribadi. OFFLINE=1 FUEL_ONLY=1 TEST_DPR=.33 node smoke.mjs lulus, saldo v4 Rp70.000 tetap utuh, v5 Rp57.000 untuk pembelian 1 L. verify-offline.mjs memeriksa 65 aset termasuk 58 MP3 dan 5 font tambahan. Salinan dist dan docs cocok dengan cmp. MOBILE_METRICS=1 TEST_DPR=.5 node journey.mjs lulus untuk mobil, jendela dan luar kereta. Bayangan 238 panggilan dan 251.329 segitiga pada mode uji, bukan pengukuran FPS di perangkat fisik.
- Usulan 6E • Mulai satu persimpangan di Slamet Riyadi dengan jalan samping sesuai peta. Periksa arah lalu lintas. Uji sein, kendaraan yang menunggu celah untuk berbelok, penyeberang, ruang BST dan perlintasan kereta. Ukur biaya simulasi dan pastikan arus padat tidak buntu. Ikuti arahan terbaru pemilik.

TITIK LANJUT 6C • MINIMARKET
- Fondasi v5 • src/groceries.mjs menetapkan sembilan SKU dan harga simulasi tetap. Jangan mengubah pasangan tersebut saat menambah produk. account.checkout memeriksa jumlah barang yang sudah dibayar dan saldo sebelum menulis groceries dan saldo sekaligus. Tidak mengubah meals, daily, riwayat atau garasi. Sembilan tes minimarket dan warung lulus.
- Laras Mart, toko fiktif sisi utara Jl. Slamet Riyadi, mainAt(44, -20). M → Minimarket Laras. W untuk masuk, X di rak kiri, kanan atau kulkas. Kembali ke dekat pintu sisi kanan, X untuk membayar. Keranjang sementara dipertahankan dalam sesi. src/minimarket.mjs mengatur pintu, zona dan tiga pembeli. src/market-view.js memakai instancing, atlas, LOD dan pemangkasan jarak. src/market-panel.js untuk antarmuka.
- Build dan OFFLINE=1 node --test *.test.mjs lulus 191 tes. MARKET=pc dan MARKET=touch node journey.mjs lulus di Chromium termasuk tiga zona, empat barang, saldo kurang, struk, kembali berkendara dan muat ulang dengan Rp48.000. Kamera PC lulus 360 kombinasi. Tata letak lanskap pendek disesuaikan setelah pemeriksaan gambar. Hasil uji ulang tercatat pada rilis 6C.

- Detail 6C • Rak dinding, AC, motif kawung, botol, tanaman dan distribusi cahaya plafon. Jaga area atlas harga dan label roti saat mengubah papan. Pelanggan lorong kiri berjalan terpisah dari antrean. LOD memisahkan kemasan dari rak dan fasad. MARKET=touch lulus pada tata letak kasir dua kolom di lanskap. OFFLINE=1 node --test *.test.mjs lulus 192 tes, termasuk audio. OFFLINE=1 MARKET_ONLY=1 TEST_DPR=.33 node smoke.mjs menguji HTML mandiri dengan cadangan v4. MOBILE_METRICS=1 memeriksa jalur pembeli, LOD dan bayangan. Lihat catatan rilis untuk hasil akhir.

- Rilis 6C • MARKET=pc dan MARKET=touch lulus pada sumber ccf6a51. OFFLINE=1 MARKET_ONLY=1 TEST_DPR=.33 node smoke.mjs lulus. Dompet v4 Rp70.000 tersimpan sebagai cadangan, v5 Rp67.000 sesudah pembelian air mineral. WARUNG_ONLY lulus ulang. Regresi OFFLINE=1 TEST_DPR=.45 npm test saat integrasi lulus dengan 39 tangkapan layar. Uji khusus dan 192 tes otomatis diulang setelah perincian model. HTML memuat 65 aset termasuk 58 MP3, ditambah 5 font. Lihat docs/verifikasi/minimarket-6c untuk galeri PC dan sentuh. Pengujian Chromium tanpa jaringan melalui Playwright, belum menguji file:// atau iPhone fisik.
- MOBILE_METRICS=1 profil ponsel Ultra, tiga kamera, bayangan 238 panggilan dan 251.329 segitiga. Laras Mart memakai 14 kelompok (38.114 segitiga) pada 5 m, 9 (7.416) pada 20 m, 1 (192) pada 55 m dan hilang pada 215 m. Jalur pelanggan bebas perabot selama satu siklus. Angka ini tidak mengukur FPS fisik.
- Usulan pemilik 6D • SPBU interaktif dan sistem bahan bakar kendaraan. Lanjutkan hanya sesuai arahan pemilik dari main terbaru. Periksa migrasi dompet dan biaya BBM secara terpisah dari groceries, meals, garage serta daily. Lindungi semua versi simpanan dan uji ulang sebelum memperbarui HTML.

TITIK LANJUT 6B • WARUNG SARI
- Warung simulasi di X 106, S -20 sisi utara Slamet Riyadi. src/warung.mjs memuat proyeksi, jalur pelanggan dan menu. Dompet v5 menyalin simpanan v1–v4. Jaga urutan harga menu karena jumlah per item digunakan untuk menghitung belanja pada saat muat ulang. Belanja tidak memengaruhi misi dan lima transaksi kerja.
- src/warung-view.js memakai kelompok geometri kota dan detail petak 32 m. Penjual, dua warga duduk dan satu pelanggan berjalan berbagi model aktivitas. Pelanggan mengalah saat pemain menghalangi jalurnya. Pintu selalu terbuka untuk pejalan kaki. Kamera memakai pembatas perabot. Atap melindungi interior dari hujan.
- M → Warung Sari, W ke kasir, X untuk menu, S keluar, R lalu X untuk naik kendaraan. src/warung-panel.js memakai harga simulasi. Belum ada sistem lapar. Build dan OFFLINE=1 node --test *.test.mjs lulus 185 tes. WARUNG=pc dan WARUNG=touch node journey.mjs lulus termasuk simpan, kembali naik kendaraan dan muat ulang. Uji keyboard dan emulasi sentuh 393 × 793 memakai Chromium. Kamera lulus di 288 kombinasi per profil, menu diperiksa pada lebar 320, 393 dan 793 piksel. Galeri 13 gambar di docs/verifikasi/warung-6b.
- Rilis HTML 6B • OFFLINE=1 TEST_DPR=.45 npm test lulus 183 tes dan pemeriksaan umum dengan 39 gambar. OFFLINE=1 WARUNG_ONLY=1 TEST_DPR=.33 node smoke.mjs lulus dengan saldo simulasi v4 Rp70.000, lari ke kasir, beli es teh dan simpan v5 Rp67.000. Cadangan v4 tetap. Chromium menerima isi dist/Numpak-Opo.html tanpa jaringan. Kebijakan cloud memblokir file://. Uji iPhone 14 Pro fisik ditunda.
- node audio.test.mjs web lulus 58 MP3. TRANSFER=1 lulus akses lima halte, 20 tangga, 60 pintu serta perjalanan antarmoda. JOBS=1 lulus delapan perjalanan becak, saldo dan lima transaksi pulih. MOBILE_METRICS=1 lulus untuk tiga kamera dengan 237 panggilan dan 251.137 segitiga per lintasan bayangan. METRICS=1 Ngarsopuro 534 dan 470.579, Crossing 499 dan 426.511. Angka ini mengukur beban render di Chromium. FPS fisik masih perlu diuji.
- Usulan 6C sesuai arahan pemilik selanjutnya • Mulai dengan satu minimarket, rak, pelanggan mengantre dan kasir. Pisahkan catatan belanja baru dari indeks menu warung. Pertahankan hitungan penghasilan, misi harian, garasi, akses pejalan kaki, cuaca dan anggaran bayangan. Ukur sebelum memperluas.

TITIK LANJUT 6A • FASAD DAN KEHIDUPAN KOTA
- Optimasi 6A • Marka dan lapisan tipis fasad dilewati saat menghitung bayangan di profil ringan, mobil dan motor NPC memakai bentuk bayangan bersama di profil ponsel. MOBILE_METRICS=1 di Chromium Ultra (393 × 793, DPR 1) lulus, ketiga kamera 235 panggilan dan 250.803 segitiga untuk bayangan. METRICS=1 Ngarsopuro 534 dan 470.297, Crossing 499 dan 426.233. Jangan samakan dengan FPS fisik. OFFLINE=1 node --test *.test.mjs lulus 179 tes, node audio.test.mjs web lulus. TRANSFER, BLOCKED_DOORS=all dan PARKING_RUSH lulus.
- src/activity.js, kawung.js dan warung-poses.mjs • Enam gerak, kemeja, kerudung, tas belanja, cahaya lampu kota pada warga. Matriks dan warna diperbarui untuk bagian yang dipakai. Akses TRANSFER lulus. Uji pose tiap 0,01 detik selama delapan detik per tangan. Di c1dd656, MOBILE_METRICS=1 melebihi batas bayangan, mobil 309 panggilan dan 268.126 segitiga. Setelah optimasi, ketiga kamera memenuhi batas asli di journey.mjs.
- src/angkringan.mjs dan src/world.js • 10 menu, 5 jenis sajian, tenda, lampu sesuai jam toko, detail kecil dalam batch fine. Tiga lapak yang bertumpang tindih dengan bangunan dipindah dari X -249, -107, 411 ke -221, -103, 405. Papan toko sisi seberang tetap. STALLS=1 SOLAR=street memeriksa ruang dan mengambil 14 gambar dengan SHOTS. Build dan 178 tes offline lulus. Acuan c1dd656 dengan METRICS=1 adalah Ngarsopuro 535 panggilan dan 472.637 segitiga, Crossing 500 dan 433.717.
- Titik simpan atas permintaan pemilik sebelum limit akun. src/arcade.js, corridor.js dan etalase.js menambah ruang di balik kaca, rak buku, kain batik, mesin kopi dan ornamen. src/world.js memisahkan detail kecil per 32 m, radius pusat 52 m pada profil ponsel atau kualitas rendah dan sedang, 69 m pada PC tinggi dan ultra. Tapak dan tabrakan tetap.
- Build dan 176 tes otomatis lulus pada iterasi awal. Kamera uji SOLAR=street QUALITY=high TEST_DPR=.62 SHOTS=screenshots/6a node journey.mjs. Lima gambar fasad awal di docs/verifikasi/kota-6a. Sebelum perubahan pada 158278d, kamera batik 153 panggilan dan 113.714 segitiga, buku 155 dan 113.028, jalan 363 dan 283.997. METRICS=1 node journey.mjs sebelum perubahan memberi Ngarsopuro 532 dan 486.789, Crossing 498 dan 447.446. Angka tersebut bukan FPS perangkat fisik.
- Rilis HTML 6A • OFFLINE=1 TEST_DPR=.45 npm test lulus 177 tes dan pemeriksaan umum dengan 39 gambar. AVENUE dan BUS_ONLY offline lulus, termasuk pergantian peran, cuaca, pembatalan turun dan panduan antarmoda. Emulasi Chromium tanpa jaringan. Uji perangkat fisik iPhone 14 Pro, speaker, FPS dan file:// masih tertunda.
- docs/Numpak-Opo.html disalin dari dist setelah pengujian, sumber 791f0c8. cmp dan verify-offline.mjs memeriksa 65 aset termasuk 58 MP3, lima font dan kredit. SHA-256 4fc80383cd1dc60b1f292640007fe93287f6502e2e441b1e5e6763ede706ebdf. Gambar dan perintah uji ada di docs/verifikasi/kota-6a.
- Fasad 6A dilanjutkan dengan satu interior Warung Sari di 6B. Jaga jalur pejalan kaki, akses BST, waktu, cuaca, audio, karier, kontrol sentuh dan batas MOBILE_METRICS. Ukur lagi sebelum menambah interior lain.

TITIK LANJUT 5E • SUARA LINGKUNGAN NYATA
- Sebelas potongan CC0 tercatat di assets/CREDITS.txt. Rekaman dari luar Solo mewakili suasana setempat. Desis roda dan percikan memadukan suara kendaraan lewat dan air. src/ambience.mjs mengatur lapisan, src/sfx.mjs memuat sesuai kebutuhan.
- Pemutar diuji terpisah. OFFLINE=1 node --test *.test.mjs lulus 173 tes. node audio.test.mjs web dan offline memicu 58 MP3. Setelah integrasi, 176 tes otomatis termasuk render stereo lulus.
- Tersedia demo 29 detik, gambar dan cara uji di docs/verifikasi/suara-5e. V atau tombol audio mengaktifkan suara. Enam pasar dan enam stasiun memakai titik peta, arah kamera dan jarak. Suara lalu lintas mengikuti jalan dan kendaraan. Cuaca, waktu dan kabin mengubah campuran. Tekstur genangan Jl. Slamet Riyadi dibaca dari salinan 64 KiB di RAM, tanpa membaca GPU.
- AMBIENCE_ONLY lulus web dan offline, termasuk transisi dari hujan deras ke gerimis. HORNS_ONLY offline lulus 12 moda dan sepuluh lebar layar setelah penyesuaian bilah kontrol 320 piksel. Uji pemutar saat jeda dan dekode bersamaan lulus. verify-offline.mjs kini juga membandingkan seluruh kredit lisensi dengan sumber.
- Rilis HTML 5E • OFFLINE=1 node --test *.test.mjs lulus 176 tes termasuk dua uji audio. OFFLINE=1 TEST_DPR=.45 npm test lulus 174 tes dan regresi umum dengan 39 gambar ditinjau. Uji sentuh memakai emulasi Playwright. Belum diuji lewat file://, speaker fisik atau iPhone 14 Pro.
- docs/Numpak-Opo.html cocok dengan build be029a3 menurut cmp dan node verify-offline.mjs. Sebanyak 65 aset termasuk 58 MP3, lima font tambahan dan kredit lisensi terverifikasi. SHA-256 c2a2523807080befd95d623a80062b75b1f7e6e797332cb3438fa8ce39a80bba.
- Setelah 5E • Hasil 6A untuk fasad dan warga koridor Slamet Riyadi tercatat di atas. Jaga performa, waktu, cuaca, audio, kontrol sentuh, perjalanan dan progres karier.

TITIK LANJUT 5D • CUACA DINAMIS
- src/forecast.mjs mengatur lima kondisi, perpindahan manual, siklus otomatis dan air di permukaan. Gunakan detik permainan aktif, terpisah dari laju matahari dan kalender misi. Build dan OFFLINE=1 node --test *.test.mjs lulus 169 tes termasuk audio. SOLAR=front menguji sebelas sudut dan kondisi di Ngarsopuro. Kamera dan lalu lintas diatur oleh penguji untuk perbandingan. Uji WEATHER dan STORM lulus. Lihat docs/verifikasi/cuaca-5d.
- Sejak 5D src/sky.js menghitung peta kubus dasar sekali saat memuat gim. Awan dan atmosfer berubah di shader langit. Jangan menghitung ulang enam sisi setiap transisi. Jumlah tetes, riak, lampu, jarak pandang dan wiper menyesuaikan kondisi. SOLAR=front lulus di Low, Medium, High dan Ultra. SOLAR=city serta SOLAR=npc lulus.
- Panel cuaca lewat 6, tahan ikon 500 ms atau Jeda → Atur cuaca. Pertahankan ketukan singkat dan 1/2/3 untuk akses instan. Otomatis mengikuti waktu bermain aktif, tidak disimpan saat muat ulang. SOLAR=drive lulus di PC. OFFLINE=1 FORECAST_ONLY=1 dan OFFLINE=1 SOLAR_ONLY=1 lulus di empat ukuran layar. Uji GRAPHICS_ONLY tanpa jaringan lulus untuk Medium 1080 × 1920 serta 1920 × 1080, kokpit hujan dan Ultra otomatis dengan Prioritaskan FPS.
- Rilis HTML 5D • OFFLINE=1 node --test *.test.mjs lulus 169 tes termasuk audio. OFFLINE=1 TEST_DPR=.45 npm test lulus 168 tes serta regresi umum dengan 39 gambar ditinjau. SOLAR=quick DPR 0,5 pada 592 × 354 menghasilkan 587 → 588 panggilan render untuk Low dan Medium, 588 → 590 untuk High dan Ultra, sama dengan 5C. SOLAR=front di Ngarsopuro mengirim 836 → 2.400 tetes gerimis → deras di Low dan Medium, 1.638 → 4.700 di High dan Ultra. Belum ada hasil FPS fisik atau file://. Uji sentuh adalah emulasi Playwright.
- docs/Numpak-Opo.html cocok dengan build caeb83a menurut cmp dan node verify-offline.mjs. SHA-256 769fb59c53d0a56ad1c800d3b750198d52704e417a5443db4b2226954507c390. Lihat docs/verifikasi/cuaca-5d untuk gambar dan perintah uji.
- Suara lingkungan nyata berlisensi yang responsif terhadap cuaca sudah tersedia di 5E. Pertahankan pintasan cuaca, kontrol sentuh, sistem pekerjaan, jam visual, kalender misi dan seluruh rekaman kendaraan.

TITIK LANJUT 5C
- Tahap 5C selesai di Chromium. src/npc-lamps.mjs mengatur rem sesuai perlambatan aktual, berhenti dan pedal BST manual. Sein kiri sebelum halte dan kanan saat berangkat, 90 kedipan/menit waktu simulasi. Mobil dan motor memberi jalan pada sirene searah dari belakang dalam lajur sendiri (maks. 28 dan 46 cm). ID lajur antrean tetap. Becak kayuh tidak mendapat lampu motor.
- Build serta 29 pengujian lampu NPC, bus, persimpangan dan damkar lulus. RUSH=1 di Chromium meloloskan 24 kendaraan, jarak minimal 1,10 m, tanpa konflik penyeberang.
- src/npc-optics.js menggambar lensa dan pijar kendaraan menghadap kamera dalam satu kelompok instans. Pasang sesudah weather dan cityLights. Material avenueRoad memakai posisi dunia, normal riak dan kelembapan 5B untuk sorot dan pantulan. Batas sumber terdekat 6 di Low, Medium dan profil ponsel, 10 di High dan Ultra desktop. Tidak ada lampu Three.js tambahan per kendaraan. Jangan pisahkan jam kedipan dari langkah simulasi.
- Build dan OFFLINE=1 node --test *.test.mjs lulus 164 tes termasuk audio. Uji SOLAR=npc mengatur posisi lalu lintas di sekitar Ngarsopuro dan Pasar Pon, memeriksa lampu siang dan malam, hujan, rem, sein BST dan respons terhadap H pada damkar. Lihat docs/verifikasi/lalu-lintas-5c. Pertahankan lampu pemain, sirene, sinyal jalan dan warna lampu kereta. SOLAR=npc lulus. Sebelas screenshot sudah ditinjau.
- Titik simpan atas permintaan pemilik sebelum limit akun. HTML 5C versi uji sudah disalin dan dibandingkan dengan dist, 20.817.696 byte, 54 aset termasuk 47 MP3 serta lima font. Versi stabil 5B dapat diambil dari 0dd6a38. Low SOLAR=quick pada WebGL 592 × 354 menghasilkan 587 panggilan render siang dan 588 malam, bukan ukuran FPS.
- Uji sentuh offline 5C terhenti setelah panel-pc, panel-393 dan jalan-393 saat rotasi ke 793 × 393. Playwright kehabisan waktu 15 detik pada scrollIntoViewIfNeeded untuk #solarTime di solar-journey.mjs baris 110 saat beberapa Chromium berjalan bersamaan. Penyebab belum dipastikan. Ulangi terpisah dan periksa tombol serta ukuran canvas setelah rotasi sebelum mengubah kode.
- Uji ulang terpisah setelah cb5f0d5 • OFFLINE=1 SOLAR_ONLY=1 node smoke.mjs lulus sebelum perubahan, kegagalan waktu tunggu tidak terulang. Gambar menunjukkan pesan jam menimpa Pekerjaan pada 568 × 320 dan 320 × 568. Perbaikan CSS dan pemeriksaan tap tanpa gulir otomatis lulus. Kanvas CSS dan WebGL sesuai layar pada DPR 1 di empat ukuran. Jam beku 19.06 pulih sesudah muat ulang. Lihat docs/verifikasi/lalu-lintas-5c.
- Regresi 5C lulus • SOLAR=quick TEST_DPR=.5 memeriksa QUALITY low, medium, high dan ultra. Lampu NPC 5 → 15 elemen, panggilan render siang → malam 587 → 588 pada Low dan Medium, 588 → 590 pada High dan Ultra. WebGL 592 × 354, bukan pengukuran FPS. SOLAR=city lulus untuk 966 pijar kota, pemain dan dompet tetap. SOLAR=npc lulus, sebelas gambar identik dengan galeri. RUSH=1 meloloskan 24 kendaraan dengan jarak minimum 1,10 m tanpa konflik penyeberang.
- OFFLINE=1 TEST_DPR=.45 npm test lulus 163 tes dan 39 gambar regresi umum ditinjau. OFFLINE=1 SOLAR_ONLY=1 node smoke.mjs juga lulus dengan uji tambahan cuaca cerah → hujan → cerah sesudah muat ulang pada 19.06. Galeri docs/verifikasi/lalu-lintas-5c memuat 45 gambar dan perintah uji. Chromium Cloud memblokir file:// dengan ERR_BLOCKED_BY_ADMINISTRATOR. Playwright memuat HTML lokal dengan jaringan dimatikan. Uji fisik iPhone tetap ditunda.
- Rilis 5C • docs/Numpak-Opo.html identik dengan build dari 5d0d740 (20.817.976 byte). cmp dan node verify-offline.mjs docs/Numpak-Opo.html lulus, 54 aset termasuk 47 MP3 ditambah lima font. OFFLINE=1 node --test *.test.mjs lulus 164 tes termasuk audio. SHA-256 ac5d46ada10209b5d51d0134af1f3214e68bf23bec058b7bb5b2b532880eec21.
- Cuaca mendung dan transisi cerah, mendung dan hujan sudah tersedia di 5D. Pertahankan kontrol cuaca manual, jam visual, laju kedipan, dompet, kalender misi dan uji 5A–5C.
- Peta cahaya 5B memperkirakan penerangan permukaan statis sekitar kamera, tanpa bayangan individual dari lampu jalan. Periksa kembali apabila mengubah shader hujan atau urutan inisialisasi weather dan cityLights. Jangan gunakan jam visual untuk mengatur hari misi atau gaji.

TITIK LANJUT 5A • WAKTU DAN MATAHARI
- src/solar.mjs • Jam visual terpisah dari jam pekerjaan dan kalender 4I, proyeksi +X timur dan +Z selatan sesuai batara.py. Deklinasi dan persamaan waktu pendekatan NOAA. Build dan OFFLINE=1 node --test *.test.mjs lulus 156 tes termasuk ekuinoks, kedua solstis, tahun kabisat, simpan dan jeda. Sumber perhitungan NOAA tercantum di README.
- Langit dinamis di src/atmosphere.js, src/sky.js dan src/weather.js. Awan volume dan pantulan dihitung saat status hujan berubah. Arah cahaya, warna langit dan kabut berubah dengan jam visual. WEATHER=1 dan SOLAR=1 node journey.mjs lulus di Chromium. Setelah penyesuaian visibilitas malam, SOLAR=quick juga lulus.
- Panel Waktu Solo lewat tombol 5 atau jam di layar. Awal 08.00 WIB, laju 30×. Jam simulasi disimpan terpisah di numpak-opo:waktu:v1. Hari misi dan durasi kerja tetap independen. OFFLINE=1 SOLAR_ONLY=1 node smoke.mjs lulus di Chromium termasuk sentuh potret dan lanskap, pergantian hari dan muat ulang. SOLAR=quick TEST_DPR=.5 node journey.mjs lulus untuk QUALITY=low, medium, high dan ultra. HTML dan 20 gambar tersimpan di docs/Numpak-Opo.html dan docs/verifikasi/waktu-5a. node verify-offline.mjs docs/Numpak-Opo.html lulus.
- Regresi jam 5A • OFFLINE=1 node --test *.test.mjs lulus 157 tes. daily.test.mjs menyimulasikan 23.59 → 00.01 pada 120×, memuat ulang dompet dan sepeda karier serta menguji klaim Rp27.500 satu kali. Tanggal misi tetap mengikuti WIB perangkat. OFFLINE=1 TEST_DPR=.45 npm test lulus dengan 39 gambar ditinjau. DAILY=1 CAREER=1 node journey.mjs lulus dengan saldo Rp177.000 sesudah muat ulang. OFFLINE=1 DAILY_ONLY=1 node smoke.mjs lulus empat ukuran layar dan klaim Rp37.500. Uji fisik, FPS perangkat dan pembukaan langsung file:// belum dilakukan. Uji tambahan OFFLINE=1 DEALER_ONLY=1 node smoke.mjs lulus termasuk pembelian dan pemulihan karier.

TITIK LANJUT 4J • DEALER DAN GARASI PRIBADI
- Dompet v4, src/dealer.mjs, src/economy.mjs. Pertahankan ID armada, harga plan 1, sepeda gratis dan migrasi v1–v3. Hitung penghasilan dari saldo + belanja − hadiah yang diklaim. Mode bebas bernilai null, karier menyimpan ID kendaraan milik pemain. Build dan OFFLINE=1 node --test *.test.mjs lulus 152 tes termasuk saldo pas, pembelian ulang, pemuatan simpanan lama, misi dan kuota.

- Garasi, dealer dan konfirmasi ada di src/showroom.js, src/main.js dan style.css. G → Dealer → pilih model → Beli kendaraan → Ya, beli → Pakai di karier. G → Garasi pribadi untuk koleksi dan G → Mode bebas untuk semua model. Studio memakai renderer yang sama. Sepeda gratis. Kendaraan tugas tidak mengubah kepemilikan.
- DAILY=1 CAREER=1 node journey.mjs lulus. Setelah tiga pekerjaan dengan kendaraan dinas (becak, excavator dan truk), kendaraan pribadi kembali tiap kali dan saldo Rp177.000 setelah klaim bertahan saat dimuat ulang. OFFLINE=1 TRUCKS_ONLY=1 node smoke.mjs lulus. Lihat juga galeri docs/verifikasi/dealer-4j.
- OFFLINE=1 DEALER_ONLY=1 node smoke.mjs lulus di PC dan dengan DEALER_TOUCH=1 di empat ukuran layar. Simpanan uji v3, bonus, pembatalan pembelian, saldo kurang, beli Motor Matic, muat ulang, pembatalan pekerjaan dan kembali ke mode bebas. Saldo Rp142.500 menjadi Rp17.500. HTML mandiri identik dengan dist, 54 aset termasuk 47 MP3 dan lima font terverifikasi. Playwright memuat HTML tanpa jaringan, belum diuji di perangkat fisik atau lewat file://. Alat fleet-studio.mjs disesuaikan dengan fungsi inspect baru dan lulus uji 28 gambar, dua sisi tiap kendaraan garasi, bus dan kereta.

- Penutup 4J • OFFLINE=1 TEST_DPR=.45 npm test lulus dengan 39 tangkapan layar uji umum. Lanjutkan sesuai permintaan pemilik. Usulan 5A adalah waktu visual dinamis. Jaga hari misi WIB, cuaca manual, pewaktuan dinas dan semua simpanan v4. Lihat roadmap bagian 8.

TITIK LANJUT 4I • MISI HARIAN
- Fondasi • src/daily.mjs memakai tanggal WIB, tiga profesi dan Rp100.000. Integrasi di wallet.credit untuk delapan jenis transaksi, claimDaily menyimpan hadiah bersama saldo dalam numpak-opo:dompet:v3. Satu kali migrasi dari v2 atau v1. Pertahankan riwayat pekerjaan dan ID lama. Build dan OFFLINE=1 node --test *.test.mjs lulus 147 tes, termasuk klaim sebagian, pembatalan, pergantian hari dan batas beruntun. Bonus per profesi Rp2.500 per hari, bonus target Rp20.000, tambahan Rp5.000 per hari beruntun sejak hari kedua hingga Rp30.000. Jam perangkat, pergantian pukul 00.00 WIB. Hadiah belum diklaim tetap tersedia.

- Panel 4I di src/daily-board.js. Buka 4 → Misi harian. Uji DAILY=1 node journey.mjs untuk becak, excavator, truk dan klaim. OFFLINE=1 DAILY_ONLY=1 node smoke.mjs menguji data simulasi tiga hari, klaim, rotasi dan pergantian hari di Chromium tanpa jaringan. Tombol klaim kini terlihat tanpa menggulir pada empat ukuran termasuk 320 × 568 dan 568 × 320.

- Uji akhir 4I • OFFLINE=1 node --test *.test.mjs lulus 147 tes. OFFLINE=1 TEST_DPR=.45 npm test lulus termasuk 39 gambar uji umum. JOBS=1 node journey.mjs lulus delapan rute becak. DAILY=1 menguji seluruh pintasan, tiga pekerjaan berbayar dan klaim tanpa pengulangan setelah muat ulang.
- Rilis 4I • docs/Numpak-Opo.html identik dengan build. Verifikasi 54 aset termasuk 47 MP3 ditambah lima font. Lihat docs/verifikasi/misi-4i untuk perintah dan 10 gambar. Chromium PC menjalankan tiga pekerjaan, Rp149.500 + Rp27.500 = Rp177.000 setelah klaim dan muat ulang. Data contoh tiga hari untuk uji sentuh menghasilkan klaim Rp37.500. Emulasi tanpa jaringan memakai Playwright, belum diuji lewat file:// atau perangkat fisik.

TITIK LANJUT 4H • PENGIRIMAN BARANG
- src/freight.mjs memuat lima rute, dinamika truk, fase muat dan bongkar, bayaran serta validasi dompet v2. Pertahankan ID dan tarif plan 1. Regenerasi jalur dari peta OSM lokal dengan python3 freight_routes.py. Pekerjaan kurir motor 4E tetap terpisah.
- Build dan OFFLINE=1 node --test *.test.mjs lulus 140 tes. Truk Boks dan Truk Bak tersedia di garasi dengan ID 10 dan 11. OFFLINE=1 TRUCKS_ONLY=1 node smoke.mjs lulus di Chromium, termasuk garasi, 360°, jalan dan kabin. Rekaman mesin dan klakson memakai aset truk tangki.
- Pekerjaan → Pengiriman barang · Truk. B atau panel untuk muat dan bongkar. W/S gas dan rem, A/D geser di jalur, 4 status atau batalkan. Kemudi mengikuti jalan. Excavator otomatis mengisi truk bak, model truk boks memiliki pintu belakang. Saldo dikreditkan sekali setelah bongkar.
- FREIGHT=1 node journey.mjs lulus di Chromium PC, lima pembayaran dengan total Rp520.000 pulih setelah muat ulang. FREIGHT_TOUCH=1 bersama FREIGHT=1 lulus Gading–Solo Baru, Rp70.000, dan pembatalan saat memuat pasir. OFFLINE=1 FREIGHT_ONLY=1 node smoke.mjs lulus di empat ukuran layar. Palet meluncur lewat pintu belakang dan material jatuh saat bak terangkat. Uji ulang lima rute dan kontrol sentuh lulus. Lihat docs/verifikasi/truk-4h untuk 31 tangkapan layar dan perintah uji.
- HTML di docs identik dengan hasil build menurut cmp. node verify-offline.mjs docs/Numpak-Opo.html memeriksa 54 aset termasuk 47 MP3, ditambah lima font. Playwright memuat berkas tanpa jaringan. Pembukaan lewat file:// dan perangkat iPhone fisik belum teruji.
- OFFLINE=1 npm test lulus termasuk uji umum di Chromium. Regresi node journey.mjs lulus dengan OPERATOR, FIRE, COURIER, OJEK, JOBS, SHIFT, DUTY, BATARA dan TRANSFER bergantian. Uji TRANSFER mencakup lima halte, 20 tangga dan 60 pintu.

TITIK LANJUT 4G • OPERATOR ALAT BERAT
- src/operator.mjs mengatur tiga kontrak simulasi di Kartasura, Solo Baru dan Nguter. Tarif plan 1 dan ID kontrak dipakai validator dompet v2. Jangan ubah tarif lama saat menambah versi.
- Menu 4 → Alat berat → lokasi → Mulai kerja. Kontrak memakai excavator yang sudah ada. Q/E memutar kabin, J/K mengangkat dan menurunkan lengan, B menggali atau menuang, C kamera atas/belakang. Rantai terkunci selama bekerja. Panel lokasi atau 4 membuka status. Saat dibatalkan atau selesai, lokasi simulasi hilang dan rantai bebas. Material hanya dapat dipindah saat kontrak aktif.
- Build dan OFFLINE=1 node --test *.test.mjs lulus 134 tes termasuk lima tes operator. OPERATOR=1 node journey.mjs menguji sembilan muatan di tiga lokasi, satu pembayaran per kontrak dan pemulihan Rp270.000. Tambahkan OPERATOR_TOUCH=1 untuk Kartasura, sentuhan saat menggali dan menuang, pembatalan Solo Baru saat penuh dan pemulihan Rp70.000. Posisi kontrol lama di bawah 590 px menutupi status, diperbaiki dengan top:auto. OFFLINE=1 OPERATOR_ONLY=1 node smoke.mjs menguji area tekan dan pembatalan Nguter di empat ukuran.
- Uji regresi FIRE, COURIER, OJEK, JOBS, SHIFT, DUTY, BATARA dan TRANSFER lulus di Chromium. OFFLINE=1 npm test juga lulus, termasuk uji umum kendaraan dan kontrol kereta. Uji dompet tambahan di operator.test.mjs memulihkan Rp515.000 sesudah tiga pembayaran damkar dan tiga operator. Riwayat memuat lima transaksi terakhir. Data rusak tidak ditimpa.
- Galeri docs/verifikasi/operator-4g. HTML dari tautan unduhan GitHub identik dengan dist menurut cmp dan node verify-offline.mjs docs/Numpak-Opo.html, 54 aset termasuk 47 MP3 dan lima font terverifikasi. Playwright menyajikan dokumen lokal dengan jaringan dimatikan, file:// diblokir Chromium cloud. Uji fisik iPhone 14 Pro masih ditunda.
- Pengiriman truk 4H tercatat di atas. Pertahankan pekerjaan kurir 4E dan validasi dompet lama.

TITIK LANJUT 4F • PEMADAM KEBAKARAN
- src/fire.mjs menangani tiga panggilan simulasi, respons, tangki 360 L, pengisian ulang, penyelamatan dan satu pembayaran setelah warga terakhir. Pertahankan ID dan tarif plan 1 untuk riwayat dompet v2.
- Build dan OFFLINE=1 node --test *.test.mjs lulus 129 tes. FIRE=1 node journey.mjs lulus tiga panggilan, lima evakuasi dan pembayaran Rp245.000. FIRE=1 FIRE_TOUCH=1 node journey.mjs lulus Gladag, isi ulang dan pemulihan saldo. Tombol Lari dipindah agar tidak menutupi Semprot. Uji kontrol pada 320×568, 393×793, 568×320 dan 793×393. OFFLINE=1 FIRE_ONLY=1 node smoke.mjs lulus. COURIER, OJEK, JOBS, SHIFT, DUTY, BATARA serta TRANSFER lulus di Chromium.
- Galeri docs/verifikasi/damkar-4f. HTML offline identik dengan dist menurut cmp, 54 aset termasuk 47 MP3 dan lima font tambahan terverifikasi. Emulasi Chromium, belum diuji langsung lewat file:// atau di iPhone. Tahap 4G tercatat di atas.

TAHAP 4B • SHIFT SOPIR BATIK SOLO TRANS
- Fondasi 4B • src/shift.mjs menghitung pendapatan dan penilaian. src/economy.mjs menyalin numpak-opo:dompet:v1 ke numpak-opo:dompet:v2 satu kali. Jangan menghapus data v1 atau mengubah urutan pekerjaan becak. Build dan 17 tes ekonomi serta BST lulus saat fondasi dibuat.

- Simulasi 4B • src/bus-sim.mjs menangani shift manual dari Sriwedari sampai pertukaran terakhir di Gladag. Dua penumpang tetap dan satu penumpang per keberangkatan. Pengereman otomatis tidak mengurangi kenyamanan. Penggantian peran, turun dan kembali ke halte perlu pembatalan shift. Build dan 107 tes otomatis lulus, termasuk pembayaran tunggal, pembatalan, benturan, halte terlewat dan pergantian penumpang.

TITIK LANJUT 4B • SELESAI DI CHROMIUM
- Menu shift di src/bst-job.js, integrasi src/main.js, src/jobs.js, index.html dan style.css sudah dibuat dan npm run build berhasil. Gunakan Y → Shift sopir atau 4 → BST 01. Tahan W hingga tiba di Gladag dan tunggu 4,9 detik. Y saat shift menampilkan status, lewati halte dan batal dengan konfirmasi. H dan turun membuka menu shift sebelum kembali ke mode bebas. Lihat git log -1 untuk commit terakhir.
- Perjalanan PC • SHIFT=1 node journey.mjs di Chromium dengan lalu lintas aktif. Waktu 8 menit 35 detik dengan kompensasi 4 menit 35 detik untuk laju yang hilang dalam antrean. Durasi bersih empat menit, target 4 menit 30 detik. Saldo lama Rp10.000 menjadi Rp65.000 sesudah pertukaran terakhir, riwayat BST dan becak pulih sesudah muat ulang. Kunci v1 utuh. Sebanyak 23 tes ekonomi dan bus lulus.
- Uji PC tambahan • H dan E memerlukan konfirmasi. Batal shift, ganti peran dan turun tidak mengubah saldo. Melewatkan Radya Pustaka dan satu rem darurat menghasilkan Rp32.500 dan tiga bintang. Total akhir Rp97.500, tidak ada kredit kedua setelah menutup struk dan mengubah peran. Uji otomatis OFFLINE=1 node --test *.test.mjs lulus 108 tes termasuk 47 MP3.
- Sentuh • SHIFT=1 SHIFT_TOUCH=1 node journey.mjs lulus. Menahan Maju sampai Gladag, membuka riwayat, kembali ke struk, turun. OFFLINE=1 SHIFT_ONLY=1 node smoke.mjs menguji dua pintasan, mulai, panel, batal dan kembali ke pengemudi bebas. Empat ukuran 393 × 793, 793 × 393, 320 × 568 dan 568 × 320. Menu lebih ringkas dan struk dua kolom pada lanskap pendek. Tes resize di smoke.mjs memperhitungkan pembulatan lebar dan tinggi saat DPR pecahan. Galeri 21 gambar ada di docs/verifikasi/bst-4b.
- Rilis 4B • docs/Numpak-Opo.html dari b5b81a5 identik dengan dist menurut cmp dan node verify-offline.mjs docs/Numpak-Opo.html. Lima font dan 54 aset tertanam termasuk 47 MP3 cocok. Pengujian HTML memakai isi berkas tanpa jaringan melalui Playwright. Chromium Cloud memblokir file://. Belum diuji pada perangkat fisik.
- Regresi 4B • OFFLINE=1 BUS_ONLY=1, JOBS_ONLY=1 dan SHIFT_ONLY=1 dijalankan terpisah melalui node smoke.mjs. Lihat README untuk ukuran dan perintah. OFFLINE=1 TEST_DPR=.45 npm test lulus 107 tes dan 39 tangkapan layar sebelum penyesuaian terakhir CSS struk lanskap. Setelah itu uji ulang 108 tes termasuk audio, SHIFT_TOUCH, BUS_ONLY, JOBS_ONLY dan SHIFT_ONLY lulus. JOBS=1 memulihkan Rp110.000 sesudah delapan rute dan TRANSFER=1 memeriksa lima halte, 20 tangga dan 60 posisi pintu di Chromium.

CATATAN REGRESI 4B
- Pertahankan layanan Lintas kota dan Batara Kresna dua arah, akses peron, palang dan pertukaran penumpang. Jaga urutan delapan rute becak, tarif historis, migrasi v1 ke v2 dan riwayat campuran. Pastikan satu pembayaran hanya saat layanan selesai. Ulangi SHIFT, JOBS, BATARA dan TRANSFER saat mengubah ekonomi atau layanan.

TAHAP 4A • PENGEMUDI BECAK DAN DOMPET
- Sumber ekonomi di src/economy.mjs dan src/transit-sim.mjs. Empat pangkalan berbagi waktu tunggu 40 detik antara pilihan pendek dan jauh. Pertahankan rute taksi NPC lama. Simpan hanya hasil antar yang selesai di numpak-opo:dompet:v1. Baca aturan di README. Build dan 40 tes ekonomi serta transit lulus. Menu Kerja becak (4), pilihan jarak dekat dan jauh, rincian pembayaran, riwayat dan pembatalan tersedia di src/jobs.js. B masih menjemput untuk rute dekat.
- Uji 4A • 99 tes otomatis lulus. JOBS=1 SHOTS=screenshots/jobs node journey.mjs memakai kemudi, gas dan rem dengan jam simulasi dipercepat di Chromium. Delapan rute selesai dan total penghasilan Rp110.000 dengan tip maksimum. OFFLINE=1 JOBS_ONLY=1 SHOTS=screenshots/jobs-m node smoke.mjs lulus pada emulasi 393 × 793, 793 × 393 dan 320 × 568. Chromium memblokir navigasi file langsung. HTML mandiri diuji tanpa jaringan lewat Playwright route.fulfill. Uji muat ulang di browser PC lulus. Saldo, total bintang, jumlah perjalanan dan urutan lima transaksi terakhir sama setelah dimuat ulang.

- Perbaikan layar kecil 4A • Pada 568 × 320, tombol dompet dipindah di samping Turun dan peta diperkecil saat mengemudikan becak. JOBS_ONLY pada HTML mandiri memeriksa benturan posisi tombol, peta dan panel di keempat ukuran. Regresi OFFLINE=1 TEST_DPR=.45 npm test sebelum penyesuaian CSS layar pendek lulus 98 tes dan 39 gambar. Gunakan OFFLINE=1 node --test *.test.mjs agar tes audio juga dijalankan.

- Rilis 4A • HTML mandiri dari b768ca0 identik dengan dist menurut cmp. Seluruh 54 aset cocok dengan sumber. Galeri docs/verifikasi/becak-4a memuat 6 gambar PC dan 5 emulasi sentuh. Pembukaan langsung file:// serta perangkat fisik belum diuji. Dompet berlaku di satu browser dan asal halaman. Pindah berkas atau browser tidak menjamin dompet terbawa. Tarif dan tip hanya untuk gim.

CATATAN HISTORIS SETELAH 4A
- Catatan lama setelah 4A • Pekerjaan sopir Batik Solo Trans dan masinis sudah tersedia sejak 4B dan 4C. Pertahankan mode bebas dan penumpang, UI sentuh, interaksi halte, pemeriksaan pintu dan regresi 4A. Ikuti arahan terbaru pemilik.
- Akun v1 khusus becak menggunakan indeks delapan pekerjaan saat validasi. Jangan mengubah urutan atau merusak simpanan lama. Jika memperluas dompet, sediakan migrasi teruji ke format yang mengenali jenis pekerjaan dan tarif historis. Hindari pembayaran ganda, termasuk saat pemain pindah peran. Belum ada sinkronisasi cloud atau toko kendaraan.

TAHAP 3K • BATARA KRESNA

- Ekstrak lokal dan skrip batara.py, 335 titik rel, 10 ruas jembatan, 78 perlintasan terhubung jalan dan tiga tapak stasiun. Uji awal batara.test.mjs lulus.

- Mesin perjalanan keluar, kembali dan pulang pergi serta logika palang lulus empat tes 3K. Uji mencakup urutan stasiun, enam pintu, kendali manual dan 78 palang dalam dua arah.

- Integrasi 3K • Build dan 92 tes lulus termasuk verifikasi sinyal alarm 610/820 Hz di OfflineAudioContext. BATARA=1 di Chromium PC lulus. Jalan kaki ke ruang tunggu dan kembali di ketiga stasiun, perjalanan PP otomatis dari Purwosari dengan perpindahan kabin di Wonogiri, kamera pintu, lampu dan palang sudah diperiksa. Uji memakai jam simulasi dipercepat antarstasiun. Jangan mengklaim geometri setiap detail atau palang identik di lapangan.

- Penyempurnaan 3K • Marka berhenti, jarak aman untuk kendaraan panjang, sawah, pepohonan, penunjuk di radar dan kamera peron. Sebanyak 93 tes lulus. BATARA=1 mencakup interaksi X untuk menunggu dan naik di Sukoharjo. TRANSFER=1 dan WONOGIRI=1 juga lulus, termasuk pemeriksaan 5 halte, 20 tangga, 60 posisi pintu dan 106.050 pemeriksaan kendaraan di koridor jalan.

- Rilis 3K • HTML dari 1ea97bc cocok dengan dist menurut cmp. Seluruh 54 aset cocok dengan sumber. Regenerasi batara.py dengan Shapely 2 dari ekstrak lokal menghasilkan src/batara-data.json yang identik. Geometri 35 ruas OSM dari Sangkrah hingga ujung rel di Wonogiri sepanjang 31,81 km termasuk jalur setelah peron. Jarak antarterminal dalam gim 36,63 km sekali jalan. Segmen lama Solo mengikuti peta gim. Bangunan dan fasilitas adalah interpretasi. Sebanyak 78 titik perlintasan terhubung jalan memakai palang simulasi, status palang sebenarnya belum diverifikasi.
- Reproduksi • npm run build lalu OFFLINE=1 node --test *.test.mjs. Dengan server hidup jalankan BATARA=1 TEST_DPR=.86 SHOTS=screenshots/k3 node journey.mjs, TRANSFER=1 node journey.mjs serta WONOGIRI=1 node journey.mjs. OFFLINE=1 BATARA_ONLY=1 TEST_DPR=1 SHOTS=screenshots/k-touch node smoke.mjs lulus di Chromium tanpa jaringan via setContent. Uji layar sentuh 393 × 793 dan 793 × 393 mencakup arah, peron, peran masinis dan penumpang. Galeri docs/verifikasi/batara memuat 14 gambar PC dan 5 emulasi sentuh. Belum diuji di ponsel fisik.

CATATAN SETELAH 3K
- Pekerjaan pengemudi becak kini ada di 4A. Pertahankan perjalanan bebas, layanan Lintas kota, Batara Kresna dua arah dan lima halte BST. Detail fasad dan verifikasi fasilitas perlintasan masih terbuka.

TAHAP 3J • SUKOHARJO–NGUTER–WONOGIRI

- Jaringan • Overpass HTTP 200. Jalankan wonogiri.py setelah sukoharjo.py dengan Shapely 2. Ekstrak lokal, kueri dan cakupan ada di README. Regenerasi 3I melalui corridor.py identik. Sembilan bidang memuat 2.939 ruas, 1.842 tapak sekitar dan 2.967 bidang simulasi. Jalur 638 titik dimulai di ujung lintasan 3I (2243, 12416), melewati bundaran, sambungan (2707,1, 12900), Nguter dan jembatan (7450,4, 20222,7) hingga Jl. Pemuda (11659,3, 26981,2). Ikuti jalan raya utama sepanjang 19,30 km lewat sembilan ruas jembatan. Peta ketiga menghadap tenggara di kanan. Pertahankan lima halte BST dan tujuh pemberhentian Batara Kresna.
- Uji • Build dan 87 tes lulus. WONOGIRI=1 QUALITY=medium node journey.mjs lulus di Chromium PC. Sport GT menempuh jalur dari Veteran sampai Pemuda tanpa pindah lokasi dan pemeriksaan ruang bebas mencakup 106.050 kombinasi posisi dan kendaraan.
- Tujuan • src/wonogiri-layout.mjs dan src/wonogiri.js mengatur Pasar Nguter, Terminal Giri Adipura, Pasar Wonogiri dan Alun-Alun Giri Krida Bakti. Bus antarkota di terminal statis. Sembilan ruas jembatan pada lintasan dilengkapi pagar. Build dan 88 tes lulus termasuk 47 MP3, pemilihan penanda dan keterhubungan titik kedatangan. Uji PC dengan Sport GT meliputi empat kunjungan, turun, berjalan masuk dan kembali. Pemeriksaan ruang bebas lulus untuk sepuluh kendaraan. SUKOHARJO=1 lulus.
- Galeri • 27 gambar PC di docs/verifikasi/wonogiri. Enam papan arah dan tepian sungai di jembatan utama. Lebar air dan sawah merupakan perkiraan visual. Kamera diatur agar tulisan Pasar Wonogiri muat pada layar tegak. Pembuatan ulang data 3I dan 3J dari ekstrak lokal identik. Setelah penyesuaian, 88 tes serta perjalanan PC 3J lulus.
- Regresi • TRANSFER dan seluruh kunjungan 3A–3I lulus di Chromium. Versi web lulus 87 tes dan 39 gambar. Uji sentuh awal lulus dalam dua orientasi.
- Rilis 3J • HTML offline dari bd97de4 identik dengan dist menurut cmp. Sebanyak 54 aset tertanam sesuai dengan sumber, termasuk 47 MP3 dan data peta. OFFLINE=1 TEST_DPR=.45 npm test lulus 87 tes dan uji permainan dengan 39 gambar. OFFLINE=1 WONOGIRI_ONLY=1 SHOTS=screenshots/wg-finaltouch node smoke.mjs lulus di Chromium. Isi HTML diuji lewat setContent tanpa jaringan. Turun dan kembali ke kendaraan di keempat lokasi lulus di 393 × 793 dan 793 × 393 setelah perbaikan kamera. Galeri docs/verifikasi/wonogiri berisi total 37 gambar. Ponsel fisik belum diuji.
- Catatan akhir 3J • Sesuai arahan pemilik, lanjutkan Tahap 3. Usulan prioritas berikutnya adalah verifikasi geometri rel dan perlintasan dari Solo Kota ke Sukoharjo, Pasarnguter dan Wonogiri. Periksa letak stasiun dan akses peron di OSM. Jaga layanan simulasi tujuh pemberhentian serta lima halte BST sampai lintasan baru selesai dan teruji. Terminal Giri Adipura baru untuk kunjungan. Belum ada rute bus antarkota atau kereta baru di 3J.

TAHAP 3I • KORIDOR SUKOHARJO

- Jaringan • Overpass HTTP 200. Lihat README, sukoharjo.overpassql, sukoharjo-osm.json.gz dan sukoharjo.py. Empat bidang bersambung menambah 3.041 ruas, 1.808 tapak OSM dan 2.936 bidang simulasi. Lintasan 319 titik dari (531,4, 1800) di batas Gading lewat Grogol dan Telukan berakhir di (2243, 12416) di Jl. Veteran, Sukoharjo. Jarak 11,52 km mengikuti simpul jalan dan arah satu jalur OSM. Peta M punya dua tab, utara di kiri pada tab selatan. Jalur BST dan kereta tetap.
- Uji jaringan • Build dan 85 tes lulus. SUKOHARJO=1 QUALITY=medium node journey.mjs memeriksa 62.400 kombinasi posisi dan kendaraan serta mengemudi sepanjang jalur di Chromium.
- Tujuan • src/sukoharjo-layout.mjs mengatur orientasi, kedatangan dan pintasan. src/sukoharjo.js membangun pelataran The Park Solo Baru, Patung Jamu Gendong, Pasar Ir. Soekarno dan Alun-Alun Satya Negara. Tapak dari OSM, dekorasi dan pengunjung simulasi. Mal hanya eksterior. Kamera kedatangan menyesuaikan jarak ke fasad seberang. Build dan 86 tes termasuk 47 MP3 lulus. Regenerasi dari data 9b5b425 identik menurut cmp. Uji PC di Chromium lulus termasuk jalur utama, empat kedatangan dengan sepuluh kendaraan, turun, berjalan, kembali dan masuk lagi. Kontrol sentuh awal lulus dalam dua orientasi.
- Galeri PC • 19 gambar di docs/verifikasi/sukoharjo. Kamera uji untuk lima gambar tanpa antarmuka. TRANSFER=1 node journey.mjs lulus. Isi 54 aset tertanam, termasuk data peta dan 47 MP3, cocok dengan berkas sumber.
- Rilis 3I • HTML mandiri dari 752d43f. Galeri docs/verifikasi/sukoharjo memuat 19 gambar PC dan 10 gambar emulasi sentuh. OFFLINE=1 SUKOHARJO_ONLY=1 SHOTS=screenshots/sk-touch node smoke.mjs lulus di Chromium, potret 393 × 793 dan lanskap 793 × 393. Keempat tujuan diuji untuk turun, kembali dan masuk lagi. Dalam potret, kedua papan alun-alun tidak muat bersamaan. Gunakan lanskap untuk sudut lebih lebar. TEST_DPR=.45 npm test dan OFFLINE=1 TEST_DPR=.45 npm test masing-masing lulus 85 tes dan uji permainan dengan 39 gambar. HTML dimuat lewat setContent dengan jaringan dimatikan. Belum diuji pada ponsel fisik.
- Regresi 3I • Uji journey.mjs di Chromium lulus untuk TRANSFER dan seluruh kunjungan 3A–3H dengan PURWOSARI, SOLO_KOTA, BALAPAN, MANAHAN, KERATON, PASAR_GEDE, HERITAGE dan KARTASURA. Jalankan satu variabel per sesi, misalnya KARTASURA=1 node journey.mjs.
- TITIK LANJUT SETELAH 3I • Periksa jalur ke Wonogiri. Mulai dari jalan yang tersambung ke Jl. Veteran di Sukoharjo, telusuri simpul OSM di tepi selatan z=12900 dan periksa jembatan serta ruang bebas. Pertahankan peta selatan, empat tujuan baru, rute lima halte BST dan tujuh pemberhentian Batara Kresna. Verifikasi letak rel sebenarnya secara terpisah sebelum mengubah layanan.

TAHAP 3H • KAWASAN KARTASURA

- Jaringan • OSM dan Overpass HTTP 200. Jalankan kartasura.py setelah heritage.py, lihat README. Ada 1.259 ruas, 3.683 tapak sekitar dari OSM dan 1.227 bidang simulasi. Batas x −10380…−7400 dan z −3250…−660. GraphML lama tidak mencapai x −7780. Dua sambungan Jl. Ahmad Yani berada di (−7450,2, −1379,3) dan (−7482,6, −1406,2). Dua ruko simulasi yang menutup jalan dikeluarkan. Build dan 83 tes lulus, termasuk koneksi ke empat tujuan, kedua jalur dan penyesuaian sentuhan peta lama.
- Rilis 3H • HTML dari sumber 74e0444, salinan docs identik dengan dist menurut cmp. Build dan 84 tes lulus termasuk 47 MP3. Uji PC Ultra, emulasi sentuh dua orientasi dan 180 posisi bundaran untuk masing-masing dari sepuluh kendaraan lulus. Uji web dan offline masing-masing lulus 83 tes serta permainan dengan 39 gambar. Isi HTML dimuat melalui setContent tanpa jaringan. Belum diuji di iPhone fisik. Lampu simpang disimulasikan dari simpul OSM. Untuk peta berikutnya, cek sambungan dan ruang bebas kendaraan ke selatan sebelum memperluas kawasan Sukoharjo.
- Galeri • docs/verifikasi/kartasura berisi 22 gambar PC dan emulasi sentuh. Perjalanan 3A–G dan TRANSFER lulus.
- Tujuan • src/kartasura-layout.mjs mengatur empat titik kedatangan dan kerangka lokal. src/kartasura.js membangun tugu di tengah jalan melingkar, dua sayap pasar, terminal dan tembok bata dengan bukaan jalan. Bentuk bangunan dan dekorasi adalah interpretasi. Bus terminal statis. Jangan menyebut rute BST baru. Empat bidang simulasi di pulau bundaran dikeluarkan. Build dan 84 tes lulus, termasuk pemilihan tujuan di peta kecil. KARTASURA=1 SHOTS=screenshots/kartasura node journey.mjs dan OFFLINE=1 KARTASURA_ONLY=1 SHOTS=screenshots/ks-touch node smoke.mjs untuk uji kunjungan.

TAHAP 3G • THE HERITAGE PALACE

- Jaringan • Akses api.openstreetmap.org dan overpass-api.de berhasil dengan HTTP 200 setelah perubahan izin Cloud. Way 327001636 versi 2 bernama The Heritage Palace, versi 3 Rasamadu Heritage. Gunakan heritage.py setelah pasar_gede.py. Snapshot geometri OSM dan langkah regenerasi ada di README. Ada 1.830 ruas, 54 tapak sekitar dari OSM, enam gedung pabrik dan 1.374 bidang simulasi. API tidak dibutuhkan saat bermain.
- Verifikasi awal • Build dan 81 tes lulus, termasuk sambungan dari jalan servis timur melalui Gembongan dan Samratulangi ke peta lama. Model kini memakai koordinat lokal searah way 814825993, enam tapak dan serambi terbuka. Lihat sumber foto di README.
- Kunjungan • HERITAGE=1 SHOTS=screenshots/heritage node journey.mjs menguji tiga cuplikan berkendara, pintasan M, turun, jalan ke serambi, R lalu X. OFFLINE=1 HERITAGE_ONLY=1 SHOTS=screenshots/heritage-touch node smoke.mjs menguji peta dan naik turun di Chromium sentuh potret dan lanskap. Keduanya lulus pada model awal. Ulangi dengan QUALITY=medium serta QUALITY=ultra untuk PC.
- Halaman • Selasar, lima pot pakis, lampu bercabang, 11 pengunjung, tiga mobil koleksi, atap, akses selatan dan pepohonan. Pertahankan pemeriksaan benturan Heritage saat menilai batas Manahan. Tes memeriksa 112 posisi bebas dan lima benturan untuk masing-masing dari sepuluh kendaraan. Rute jalan tanpa penghalang diuji terpisah dari tiga cuplikan mengemudi. Uji ulang enam lokasi 3A–F dan perpindahan moda lulus. Lihat docs/verifikasi/heritage.
- Akses • python3 check_osm.py lulus, HTTP 200 untuk kedua sumber. Sampel OSM berisi 620 simpul, 10 way bertag highway dan 61 bangunan. Overpass menemukan Simpang Empat Gembongan. Pemeriksaan ini opsional dan terpisah dari build serta gim offline.
- Rilis 3G • Build dan OFFLINE=1 node --test *.test.mjs lulus 82 tes termasuk 47 MP3. npm test dan OFFLINE=1 npm test masing-masing lulus 81 tes dan uji permainan dengan 39 gambar. Isi HTML diuji melalui setContent dengan jaringan dimatikan. Kebijakan Chromium Cloud menolak file://. Emulasi sentuh potret dan lanskap lulus. OFFLINE=1 GRAPHICS_ONLY=1 TEST_DPR=2 node smoke.mjs lulus dengan dokumen dimuat dari disk melalui Playwright, buffer 1080 × 1920 dan 1920 × 1080 serta Ultra otomatis. Uji iPhone fisik tetap ditunda. Salinan HTML di docs cocok dengan dist menurut cmp.
- Batas • Arsitektur dan dimensi merupakan interpretasi dari foto serta tapak OSM. Ruang berjalan berakhir di serambi. Mobil pajangan dan gerbang merupakan simulasi. Belum ada jalan layang Purwosari. Untuk 3H, gunakan jaringan Gembongan yang sudah ada dan periksa ulang koneksi pada batas barat x = -7780.

TAHAP 3F • PASAR GEDE HARDJONAGORO

- Jaringan • API OSM masih ditolak proxy dengan HTTP 403. Gunakan pasar_gede.py setelah keraton.py dengan GraphML Surakarta di README. Kunci pasarGede meliputi x 1210…2110 dan z −880…230. Ada 283 ruas OSMnx dan 1.739 tapak simulasi. Sisakan dua blok pasar di sekitar bundaran Urip Sumoharjo. Build dan 79 tes lulus, termasuk koneksi dari bundaran ke Gladag, Solo Kota dan Gading. Titik pasar sekitar (1302, −95) divalidasi terhadap data peta pasar Surakarta.
- Kunjungan • Fasad berdasar dua foto di README, sembilan jendela lengkung, atap bertingkat dan Tugu Jam statis. Titik nol pasarPoint di pusat bundaran (1235,45, −69,8), arah −Z lokal masuk pasar. M → Pasar Gede, X turun, jalan ke dalam, R lalu X kembali. Build dan 80 tes lulus. PASAR_GEDE=1 QUALITY=medium SHOTS=screenshots/pg node journey.mjs untuk uji PC dan OFFLINE=1 PASAR_GEDE_ONLY=1 SHOTS=screenshots/pg-off node smoke.mjs untuk emulasi sentuh potret serta lanskap.
- Lingkungan • Blok barat simulasi, taman bundaran, lampu, trembesi, 12 motor, tiga becak parkir, empat gerobak dan 50 warga. Gedung utama berisi 14 los dan tiga lorong. Periksa src/pasar-layout.mjs untuk posisi, src/pasar-interior.js dan src/pasar-plaza.js untuk detail. Kontrol PC dan sentuh lulus. Uji 209 titik bundaran untuk masing-masing dari sepuluh kendaraan, 647 titik lorong dan benturan kios lulus. Lihat docs/verifikasi/pasar-gede.
- Kamera • Pastikan ujung atap terlihat ketika tiba dan taman bundaran tidak mendominasi gambar potret. Kamera dinaikkan dan tepi taman diratakan setelah meninjau tangkapan layar. Build, 80 tes termasuk 47 MP3, perjalanan PC dan HTML khusus Pasar Gede di dua orientasi lulus. Regenerasi pasar_gede.py dari data 4949ef8 menghasilkan solo.json identik.
- Regresi • PURWOSARI, SOLO_KOTA, BALAPAN, MANAHAN, KERATON dan TRANSFER lulus di Chromium. Uji web TEST_DPR=.45 npm test lulus dengan 39 gambar. Uji OFFLINE=1 TEST_DPR=.45 npm test juga lulus, dengan 39 gambar. Kedua rangkaian masing-masing mencakup 79 tes sebelum uji permainan. MOBILE_METRICS=1 TEST_DPR=.7 node journey.mjs lulus pemeriksaan beban tiga kamera. Hasil emulasi tidak mengukur FPS perangkat fisik.
- Rilis 3F • Salin dist/Numpak-Opo.html ke docs setelah pengujian, cmp identik. Galeri 20 gambar di docs/verifikasi/pasar-gede. Batas model meliputi dimensi perkiraan, tata los simulasi, blok barat hanya eksterior dan Tugu Jam dekoratif. Transaksi belum tersedia. Lokasi berikutnya The Heritage Palace. Periksa data dan sambungan jalan ke arah barat sebelum memperluas peta. Pertahankan kunjungan 3A–3F dan perjalanan antarmoda.

TAHAP 3E • KERATON SURAKARTA

- Jaringan • Proxy masih menolak api.openstreetmap.org dengan HTTP 403. Gunakan GraphML yang ditautkan di README dan jalankan keraton.py setelah manahan.py. Kunci keraton menambah 496 ruas OSMnx pada x 0…1210 dan z 770…1800. Empat ruas Alun-Alun Selatan dan 2.053 bidang bangunan adalah simulasi. Build dan 77 tes lulus. Uji graf menghubungkan Gading, dua alun-alun, Gladag dan tiga stasiun. Gunakan palacePoint dan palaceLocal di src/map.mjs untuk menyesuaikan sumbu kawasan.
- Model dan kunjungan • M → Alun-Alun Utara, Keraton Surakarta atau Alun-Alun Selatan. X untuk turun, R lalu X untuk kembali. Arsitektur Pagelaran, Kori Kamandungan Lor, Panggung Sangga Buwana dan Gapura Gading adalah interpretasi visual. Pelataran luar terbuka, bagian dalam tertutup. Gunakan KERATON=1 QUALITY=medium SHOTS=screenshots/keraton node journey.mjs dan OFFLINE=1 KERATON_ONLY=1 SHOTS=screenshots/keraton-off node smoke.mjs setelah build. 78 tes lulus, 1.697 titik ruas simulasi diperiksa, tiga pintasan dan perjalanan PC lulus. Kontrol sentuh potret dan lanskap lulus di Chromium. Regenerasi Manahan dan Keraton identik.
- Lingkungan • Gerbang Gladag, pendopo di sisi selatan kompleks, delapan gerobak, enam bangku, 54 warga dan lima becak parkir. src/keraton-layout.mjs menyatukan koordinat simulasi. Becak penumpang tetap di koridor Slamet Riyadi. Jarak ke tengara ditampilkan saat berjalan tanpa panduan aktif. Jalur mobil dari Gladag sampai Gading tersambung setelah ruas yang terhalang disaring. Uji 2.322 posisi pada 18 jalur pejalan kaki, stan dan becak lulus. Perjalanan PC Purwosari, Solo Kota, Solo Balapan, Manahan serta TRANSFER lulus. Lihat docs/verifikasi/keraton.
- Verifikasi akhir 3E • Build dan OFFLINE=1 node --test *.test.mjs lulus 78 tes, termasuk uji pemutaran 47 rekaman. Dengan TEST_DPR=.45, npm test dan OFFLINE=1 npm test masing-masing lulus 77 tes serta uji permainan dengan 39 gambar. Galeri docs/verifikasi/keraton memuat 19 gambar PC dan sembilan gambar HTML mandiri, termasuk emulasi sentuh 393 × 793 dan 793 × 393. Kontrol sentuh diuji dengan isi HTML lewat setContent dan jaringan dimatikan. Uji iPhone fisik, FPS aktual dan pembukaan langsung dari penyimpanan belum diverifikasi.
- Regresi 3E • Uji HTML mandiri PURWOSARI_ONLY, SOLO_KOTA_ONLY, BALAPAN_ONLY dan MANAHAN_ONLY juga lulus. MOBILE_METRICS=1 TEST_DPR=.7 node journey.mjs lulus untuk tiga kamera pada profil ponsel. Uji ini memeriksa beban render di Chromium dan tidak mengukur FPS iPhone. Data semua kawasan sebelum 3E identik dengan 5514b40. Berkas HTML memuat peta dan 47 MP3 yang identik dengan sumber.
- Catatan akhir 3E • Pasar Gede. Sinkronkan main dan baca dokumentasi sebelum mengubah peta. Periksa tapak di peta pusat, sambungan ke Gladag dan Sangkrah serta akses sumber OSM. Pertahankan semua tes 3A–3E, BST, becak dan Batara Kresna.

TAHAP 3D • MANAHAN

- Kunci manahan di assets/solo.json diperoleh lewat manahan.py dan sumber GraphML Purwosari. 613 ruas dari ekstrak OSMnx, tiga ruas simulasi kompleks dan 2.909 tapak simulasi. Batas x −2830…−980 dan z −2160…−1110 ditambah celah di antara tiga kawasan lama. Jalan layang belum dimodelkan. Uji graf mencapai Purwosari dan Solo Balapan dari pelataran. Build, 75 tes dan uji mobil melintasi kedua batas lama lulus. Ulangi perjalanan PC dengan MANAHAN=1 SHOTS=screenshots/manahan node journey.mjs setelah build dan npm start.
- Stadion Manahan • M → Stadion Manahan, X untuk turun, gerbang A lalu ke tengah lapangan lewat sisi gawang, R → X untuk kembali. Stadion adalah interpretasi di sekitar pusat (−1525, −1584), sisi positif z menuju Adi Sucipto. Fasad kawung, atap dan tribun visual, gerbang A hanya untuk pejalan kaki. Uji perjalanan PC dan kontrol sentuh potret/lanskap lulus di Chromium. Untuk uji HTML pakai OFFLINE=1 MANAHAN_ONLY=1 SHOTS=screenshots/m-off node smoke.mjs.
- Lingkungan • Dua loket, taman, lampu, bangku, parkir motor, lapangan latihan dan dua lapangan tenis. Delapan pelari di src/activity.js memakai jarak tempuh dan arah singgung di src/manahan-track.mjs. Kamera potret diperlebar. Build, 76 tes dan pemeriksaan 2.082 titik jalan kompleks serta 4.096 posisi pelari lulus. Bentuk fasilitas dan tapak bangunan masih perkiraan. Periksa kembali lokasi bila tersedia ekstrak tapak dari OpenStreetMap.
- Verifikasi akhir 3D • MANAHAN=1 QUALITY=medium dan OFFLINE=1 MANAHAN_ONLY=1 lulus di Chromium. Galeri docs/verifikasi/manahan memuat 17 gambar PC dan 5 gambar dari HTML mandiri. Isi berkas diuji dengan jaringan dimatikan melalui setContent. Kebijakan Chromium cloud memblokir file://. Ponsel fisik belum diuji. Perjalanan tiga stasiun dan TRANSFER=1 lulus, termasuk lima halte, 14 tangga dan 42 posisi pintu. Uji offline tiga stasiun juga lulus. Dengan TEST_DPR=.45, npm test dan OFFLINE=1 npm test masing-masing lulus dengan 39 gambar. Regenerasi dari GraphML memberikan data Manahan identik dan mempertahankan Purwosari.
- Catatan akhir 3D • Keraton Surakarta sesuai urutan roadmap. Cek tapak, akses jalan dan batas area kunjungan sebelum menambah bangunan. Pertahankan tes PC dan sentuh Manahan, tiga stasiun, BST, becak dan Batara Kresna. Saat mengerjakan 3D, proxy cloud menolak api.openstreetmap.org. Sumber jaringan jalan Manahan adalah ekstrak OSMnx Purwosari yang ditautkan di README. Pastikan sumber dan bagian simulasi tetap dibedakan.

TAHAP 3C • SOLO BALAPAN

- Data utara tersedia di assets/solo.json, kunci north. Batas x −980…1090, z −1960…−880. Ekstraksi via balapan.py setelah sangkrah.py, lihat README. Ada 615 ruas jalan, 3.428 bangunan sekitar, 123 ruas rel aktif menurut tag railway=rail, 9 poligon peron dan jejak JPO Tirtonadi. Pertahankan pemisahan dari data.rails milik Batara Kresna.
- Dua tes konektivitas lulus untuk akses dari Jl. S. Parman ke pelataran dan tiga arah jalur rel. M → Stasiun Solo Balapan untuk ke pelataran. Tekan X dan berjalan lewat pintu tengah. Gedung awal, tajuk, kanopi, parkir dan rel sudah tampil. Build, 71 tes dan BALAPAN=1 node journey.mjs lulus di Chromium PC, termasuk menyeberangi batas lama di Jl. S. Parman lalu menguji pintasan, turun dan berjalan pulang pergi melalui aula. Peron, JPO, Pasar Ayu, monumen lokomotif, listrik aliran atas dan komuter statis sudah ditambahkan. Uji perjalanan kedua dan tinjauan visual Chromium lulus sebelum revisi akhir. Build dan 72 tes lulus sebelum penambahan NPC dan koreksi akhir dinding serta bayangan.
- Pemeriksaan setelah d075328 • Balapan dibangun ulang, 72 tes awal dan kunjungan offline lulus. Lintasan barat peron 4 melewati ujung peron sampai 8,28 m, sudah dipindahkan. Empat NPC menunggu di peron 1, bayangan kaki disesuaikan dengan paving dan loket serta tiang aula memiliki batas. Build dan 73 tes offline lulus. BALAPAN=1 QUALITY=medium lulus dengan 1.548 posisi lintasan NPC dan jalur 251 m di peron 1. Sepuluh gambar PC diperiksa termasuk kolom, bangku dan sisi belakang stasiun.
- Panduan 3C • Kereta pada panel jalan kaki menandai pintu, aula, gerbang dan peron 1 di jalur tengah. M → Peron Solo Balapan di area stasiun, R → X untuk masuk kembali ke kendaraan. Peta tetap tersedia di atas Lari dalam mode lanskap pendek. N tetap khusus tujuh pemberhentian Batara Kresna. Uji PC, emulasi sentuh offline dua orientasi, PURWOSARI=1, SOLO_KOTA=1 dan TRANSFER=1 lulus. Garis panduan aula yang menyeberangi rel sudah dipangkas sampai tepi peron. Build dan 74 tes termasuk audio lulus.
- Verifikasi akhir 3C • Sumber gim fd4f77e. Jalankan npm run build dan OFFLINE=1 node --test *.test.mjs, lalu npm start dan BALAPAN=1 QUALITY=medium SHOTS=screenshots/balapan node journey.mjs. Uji isi HTML tanpa jaringan dengan OFFLINE=1 TEST_DPR=.6 BALAPAN_ONLY=1 SHOTS=screenshots/bl-off node smoke.mjs. Lihat 11 gambar PC dan 5 gambar uji HTML di docs/verifikasi/balapan. Lima gambar HTML memakai TEST_DPR=1 pada pengujian ulang isi docs/Numpak-Opo.html. Pemeriksaan akhir mencakup sentuhan potret dan lanskap, kembali ke kendaraan, akses kedua stasiun lama dan perpindahan moda. npm test dan OFFLINE=1 npm test dengan TEST_DPR=.45 lulus, masing-masing 39 tangkapan layar. Chromium cloud memblokir file:// sehingga pengujian memuat isi HTML dengan setContent. Belum diuji langsung di iPhone.
- Catatan akhir 3C • Berikutnya Manahan sesuai arahan pemilik. Periksa sumber geografi, cakupan dan sambungan jalan sebelum memperluas peta. Pertahankan uji perjalanan ketiga stasiun dan TRANSFER=1 node journey.mjs. Di Balapan, JPO ke Tirtonadi baru berupa eksterior, komuter statis dan rel terpisah dari tujuh perhentian Batara Kresna. Model stasiun masih berupa pendekatan visual.

TAHAP 3B • SOLO KOTA, SANGKRAH

- Sambungan timur selesai untuk sumber gim. M → Stasiun Solo Kota atau N → Gladag untuk perjalanan terakhir. Tujuh perhentian simulasi, enam asal, Solo Kota terminal kereta. BST tetap berakhir di Gladag. Indeks lama dipertahankan. Uji transit memeriksa konektivitas jalan dari batas lama x = 1210, posisi ketiga jalur, semua peron dan perjalanan otomatis. Rujukan data dan regenerasi sangkrah.py ada di README.
- Gedung Solo Kota di src/solo-kota.js menggunakan sumbu lokal sejajar rel, dua sayap dengan lorong terbuka, ventilasi, papan nama, loket, palem dan parkir. Kanopi baja serta papan jalur 2 di src/railway.js. Lihat foto acuan di README. Peron akhir bisa dikunjungi lewat N → Solo Kota → Jalan kaki di peron. Keberangkatan paling timur dari Gladag.
- SOLO_KOTA=1 QUALITY=medium SHOTS=screenshots/sk-pass node journey.mjs lulus di Chromium PC. Pemain meninggalkan mobil di pelataran, melewati loket dan tangga, berangkat dari Gladag sebagai masinis, berganti peran, turun di Solo Kota dan berjalan kembali ke jalan. Setelah peninjauan, pohon yang menutup tampak depan dihilangkan, genteng dan batu diperinci, serta arah tulisan papan dalam lorong dibedakan.
- Peta PC • Klik dekat pintu awalnya memilih jalan lokal di sisi stasiun. stationShortcut di src/map.mjs mengarahkan label, tanda dan akses pendek ke tombol stasiun. Uji otomatis pada empat ukuran peta lulus. Tampak depan terbaru ada di docs/verifikasi/solo-kota/stasiun.jpg. Pemeriksaan mobil dari x 1186 menyeberangi batas x 1210 lulus.
- Koreksi visual • Marka tepi di sisi gedung dipindah dari sumbu sepur samping ke tepi paving pada jarak lokal 8,2 m. stationPoint dan stationApronEdge di src/map.mjs dipakai bersama model dan tes. Uji 69 pemeriksaan lulus. Klik nama Solo Kota pada peta, pemilihan peron dan pembukaan kabin lulus pada uji offline setelah perbaikan peta.
- Verifikasi akhir • OFFLINE=1 node --test *.test.mjs lulus 69 tes termasuk 47 MP3. TRANSFER=1 node journey.mjs lulus untuk lima halte, 14 tangga, 42 posisi pintu, BST, becak, City Walk dan turun di Gladag. SOLO_KOTA=1 memeriksa jalur mobil, akses pejalan kaki serta perjalanan dari Gladag. OFFLINE=1 TEST_DPR=.45 SOLO_KOTA_ONLY=1 node smoke.mjs lulus untuk peta, pemilihan peron dan kabin. Bukti ada di docs/verifikasi/solo-kota. Lihat perintah di README. HTML 3B disertakan.
- Catatan akhir 3B • Stasiun Solo Balapan menurut urutan roadmap. Periksa sumber geografi sebelum memperluas peta. Solo Balapan bukan kelanjutan langsung segmen Gladag–Solo Kota. Jangan menyambung rute secara fiktif tanpa penjelasan. Fitur perjalanan balik belum ada. Periksa juga operasi di perlintasan baru, kepadatan warga dan lalu lintas jalan samping Sangkrah. Pengujian fisik iPhone masih ditunda.

TAHAP 3A • KORIDOR BARAT DAN PURWOSARI

- M → Stasiun Purwosari membawa kendaraan ke pelataran. N → Purwosari untuk langsung naik atau jalan kaki di peron. Tahap 3A memiliki enam perhentian hingga Gladag. Sejak 3B kereta berlanjut ke Solo Kota. Indeks Ngarsopuro tetap 3.
- Jalankan npm run build dan npm start. PURWOSARI=1 SHOTS=screenshots/purwosari node journey.mjs menguji perjalanan PC dari pelataran ke tangga timur, menunggu kereta, naik dan turun di Sriwedari. Lulus di Chromium. Struktur dan atribusi data baru ada di README.md dan extend.py. Jangan menyatakan geometri rel, bangunan atau posisi peron barat terverifikasi di lapangan.
- Gedung dan pelataran Purwosari di src/purwosari.js memakai geometri statis per blok. Penunjuk Kereta mengarahkan pemain ke pintu masuk dan lorong di antara loket sebelum ke tangga. Tampilan dan lokasi peron adalah interpretasi gim. Peta M menandai cakupan jalan dan rel simulasi. Jalan layang dan perpanjangan lalu lintas NPC ke barat belum dibuat.
- node --test *.test.mjs lulus 66 tes, OFFLINE=1 node audio.test.mjs lulus 47 MP3. Regenerasi extend.py menghasilkan data identik. OFFLINE=1 PURWOSARI_ONLY=1 SHOTS=screenshots/stasiun-pc node smoke.mjs lulus di Chromium PC untuk klik peta, batas area, reset, pintasan, kabin masinis dan ganti peran. Lihat docs/verifikasi/purwosari/. TRANSFER=1 node journey.mjs lulus, termasuk 5 halte BST, 12 tangga, 36 posisi pintu kereta dan perjalanan antarmoda ke Gladag.
- PURWOSARI=1 QUALITY=ultra SHOTS=screenshots/purwosari node journey.mjs lulus di Chromium PC. Uji juga mengemudikan Sport GT melewati batas lama x = −1100, memeriksa petunjuk saat melewati loket dan mengikuti Batara Kresna di koridor barat hingga turun di Sriwedari. Gambar Ultra di docs/verifikasi/purwosari/ultra.
- Regresi fb33896 lulus di Chromium. TEST_DPR=.45 npm test dan OFFLINE=1 TEST_DPR=.45 npm test masing-masing 65 tes dan 39 tangkapan layar. DOORS=1 node journey.mjs lulus 8 kombinasi pintu BST dan 24 pintu kereta pada empat ruas lama dalam antrean padat. Purwosari → Sriwedari diuji terpisah melalui PURWOSARI=1.
- Catatan akhir 3A • Tahap 3B menuju Stasiun Solo Kota. Validasi geometri jalur dan lokasi stasiun dengan data berlisensi sebelum menyebutnya akurat. Pertahankan akses Purwosari dan rute lama. Perbarui pengujian yang memakai indeks saat menambah stasiun. Pengukuran iPhone tetap ditunda atas arahan pemilik.

UNDUHAN HTML OFFLINE PC DAN PONSEL

- Gunakan tautan unduh gim di awal README.md. docs/Numpak-Opo.html adalah salinan hasil npm run build dari 0078596 (pratinjau 7B, 22.546.879 byte) dengan Merapi 125, Laras 110, manuver menyalip dan kembali di Danar Hadi dan Jawa 4–Gambir Anom, kepadatan dinamis, grafik arus, simpang Ngarsopuro dan Teuku Umar, belok kanan Gatot Subroto, SPBU Manahan, BBM, Laras Mart, Warung Sari, dompet v5, variasi lapak, gerak warga, pencahayaan, fasad dan etalase, suara lingkungan stereo, cuaca otomatis dan manual, lampu kendaraan NPC, rem, sein, lampu kota otomatis, pantulan di permukaan basah, waktu dan matahari dinamis, dealer dan garasi pribadi, misi harian, pengiriman truk, kontrak operator alat berat, panggilan damkar, pengiriman kurir, order ojek, dinas masinis, shift sopir BST, pekerjaan becak, dompet bersama, Batara Kresna pulang pergi, Wonogiri, Nguter, Sukoharjo, Kartasura, The Heritage Palace, Pasar Gede, Keraton Surakarta, kedua alun-alun, Manahan, Solo Balapan, Solo Kota, Purwosari, Prioritaskan FPS dan pencatatan kestabilan per detik. Berkas memuat peta dan aset. Salinan di docs identik dengan dist menurut cmp. Untuk menerbitkan versi uji baru, uji dist/Numpak-Opo.html, salin ke docs/Numpak-Opo.html, cocokkan dengan cmp dan perbarui versi sumber pada README.md.
- Riwayat versi sebelum Tahap 3 • Uji HTML offline pada Ultra Full HD lanskap, viewport 793 × 393, DPR 3, WebGL 1920 × 1080 dan Prioritaskan FPS aktif. Laporan unduhan memuat ambang 30 FPS. Bukti visual di docs/verifikasi/fps/offline. Pengujian memakai Chromium dengan jaringan dimatikan dan respons dokumen dari dist/Numpak-Opo.html. Kebijakan Chromium cloud memblokir file://. Pembukaan langsung dari penyimpanan iPhone masih perlu diperiksa.
- OFFLINE=1 PERF_ONLY=1 TEST_DPR=.6 node smoke.mjs lulus di Chromium. Menu uji, rotasi layar dan unduhan laporan berfungsi dengan waktu simulasi. Angkanya tidak mewakili performa ponsel.

OPTIMASI PONSEL

- DITUNDA OLEH PEMILIK • Uji pada iPhone 14 Pro ketika perangkat tersedia. Ambil dua laporan privat 30 detik dengan Ultra dan Prioritaskan FPS aktif. Ubah hanya resolusi antara Full HD dan Otomatis. Gunakan Sport GT, kamera Kejar, cerah, orientasi dan status suara yang sama. Mulai di Jl. Slamet Riyadi, bandingkan saat diam, lalu saat berkendara pada rute yang sama. Unduh masing-masing hasil sebelum memuat ulang. Jika ada penurunan, periksa riwayat kondisi dan P95 sebelum memilih optimasi berikutnya.
- Sejak 81f8437, uji Ultra Prioritaskan FPS di Chromium memakai bentuk bayangan ringan pada Sport GT, becak NPC dan gerbong, penggabungan bagian bodi Sport GT dan penyaringan pejalan kaki di luar pandangan. Panggilan render Sport GT 1082 → 731, jendela 856 → 502, luar 805 → 439. Setelah npm run build dan npm start, jalankan MOBILE_METRICS=1 TEST_DPR=3 RESOLUTION=1080p SHOTS=screenshots/fps-full node journey.mjs dan ulangi tanpa RESOLUTION dengan SHOTS berbeda. WebGL 1080 × 1920 dan 628 × 1268 pada viewport 393 × 793. Enam gambar ada di docs/verifikasi/fps/ponsel-fhd dan ponsel-auto. Gunakan PROFILE=quality untuk detail penuh. Penghitungan SwiftShader dengan bayangan dinamis paksa tidak mengukur FPS iPhone.
- Regresi sumber 5414b2c • TEST_DPR=.45 npm test dan OFFLINE=1 TEST_DPR=.45 npm test lulus, masing-masing 63 tes dan 39 gambar. Tinjau juga gambar menu dan kokpit di docs/verifikasi/fps/offline.
- Pengujian setelah eced029 • node --test *.test.mjs lulus 64 tes termasuk audio. OFFLINE=1 node audio.test.mjs lulus untuk 47 MP3. PERF_ONLY=1 TEST_DPR=.6 node smoke.mjs lulus di web dan OFFLINE=1. GRAPHICS_ONLY=1 TEST_DPR=2 node smoke.mjs lulus di web dan OFFLINE=1 termasuk mematikan dan mengaktifkan kembali Prioritaskan FPS.
- Uji performa mencatat FPS minimum per detik aktif penuh dan jumlah detik di bawah 30 FPS untuk Full HD atau 45 FPS untuk Otomatis. Nilai per detik tersedia di berkas unduhan. Detik tanpa frame bernilai nol. Abaikan detik yang tidak lengkap untuk minimum. Periksa juga FPS rata-rata dan P95. Uji waktu sintetis termasuk 30, 45, 60 FPS, jeda dan frame macet ada di performance.test.mjs.
- Sasaran profil ponsel adalah 30 FPS stabil pada Full HD dan 45–60 FPS pada Otomatis. Dua pengujian fisik awal memakai moda, resolusi dan kamera berbeda. Jangan menyimpulkan perubahan FPS dari perbandingan tersebut. Ulangi pengukuran dengan skenario yang sama. Laporan asli tetap privat.
- Optimasi angkutan. MOBILE_METRICS=1 PROFILE=quality node journey.mjs memeriksa Sport GT, jendela dan luar Batara Kresna di Ngarsopuro termasuk bayangan dinamis. Panggilan render turun dari 1298 ke 1082, 1101 ke 856 dan 1085 ke 805. Enam gambar sebelum dan sesudah ditinjau di docs/verifikasi/fps, 61 tes lulus. Perincian di README.md.
- Pilihan Resolusi terpisah dari Grafis di menu Jeda. Otomatis mempertahankan batas lama. Parameter resolution=720p dan resolution=1080p memaksa ukuran WebGL tetap dan mengikuti rotasi. Gunakan ?quality=medium&resolution=1080p untuk uji Full HD pertama. Bandingkan dengan Sedang Otomatis pada rute yang sama. Rincian waktu muat ada di berkas hasil.
- GRAPHICS_ONLY=1 node smoke.mjs dan versi OFFLINE=1 TEST_DPR=2 lulus di Chromium. Uji memeriksa drawingBufferWidth dan drawingBufferHeight WebGL untuk potret 1080 × 1920 dan lanskap 1920 × 1080. Empat tangkapan layar versi offline di docs/verifikasi/ponsel. Regresi web 60 tes dan 39 gambar lulus.
- Laporan awal 30 detik di ponsel fisik diterima sebelum optimasi. Simpan laporan pengguna dan tautan pratinjau pribadi di luar repositori publik.
- Kompresi WebP untuk ruko dan trembesi dari 6.192.417 ke 1.287.976 byte. Muat awal aset penting dimajukan untuk web. Optimasi pencarian ruas, matriks statis, indikator dan tekstur panel. Di Chromium lokal 393 × 793 DPR 1 Ultra, satu langkah Sport GT saat berhenti menghasilkan 0 perubahan DOM dibanding 61 sebelumnya (MutationObserver). Bukti visual di docs/verifikasi/ponsel. Lulus 59 tes termasuk audio dan PERF_ONLY=1 OFFLINE=1 TEST_DPR=.5 node smoke.mjs.
- Regresi web dan offline pada versi Full HD lulus 60 tes dan 39 gambar per versi. PERF_ONLY web dan offline memeriksa pembagian waktu muat dalam unduhan. Setelah optimasi lanjutan, node --test *.test.mjs lulus 61 tes termasuk audio. OFFLINE=1 node audio.test.mjs lulus untuk 47 MP3.
- Latar peta kecil disimpan dengan margin 128 piksel. RADAR_ONLY=1 node smoke.mjs memeriksa bahwa penanda diperbarui tanpa menggambar ulang jalan saat diam, latar berubah setelah pindah ke Sriwedari lalu digunakan lagi. Rendering SSAO di atas 55 meter melewati empat pembacaan kedalaman untuk normal. Tampilan Ultra dan peta sudah diperiksa di Chromium.
- Ulangi perjalanan yang sama dengan orientasi, grafis, kamera, cuaca dan suara yang sama sebelum menyimpulkan perubahan FPS. Bedakan hasil pertama kali memuat gim dan saat aset sudah tersimpan di browser.

Pemeriksaan lanjutan perangkat dan audio yang masih terbuka

1. Uji ulang pada ponsel fisik melalui Jeda → Uji performa → Mulai uji 30 dtk. Buka Jeda → Hasil uji → Unduh hasil sebelum memuat ulang. Catat model ponsel dan browser. File unduhan kini menyertakan riwayat orientasi, resolusi render, moda, jalan atau halte, kamera, cuaca dan status suara saat detik aktif berubah. Perubahan singkat di antara sampel dapat terlewat. Gunakan kondisi yang sama saat membandingkan kualitas grafis. Heap JS hanya perkiraan memori JavaScript jika tersedia. Periksa juga kontrol sentuh dan pembukaan langsung Numpak-Opo.html serta Galeri-Armada.html dari penyimpanan ponsel.
2. Verifikasi potret dan lanskap lima halte dengan antrean selesai di Chromium. Untuk pemeriksaan lanjutan gunakan PARKING_RUSH dan bandingkan dengan parkir manual di ponsel, terutama Sriwedari. Uji BLOCKED_DOORS=all menempatkan kendaraan secara langsung dan beberapa model dapat bertumpang tindih, terutama di Sriwedari. Uji ini khusus memaksa kondisi pintu tertutup dan melewati pemeriksaan posisi berkendara.
3. Uji dengar dengan headphone untuk semua kendaraan, idle, akselerasi, deselerasi, perpindahan gigi, volume, sambungan loop, klakson atau sirene, pintu, langkah dan pergantian moda. Pertahankan lisensi serta atribusi aset.
4. Cari data rute dan rekaman asli armada BST berlisensi. Lanjutkan perluasan peta setelah stabil.

Pertahankan pengujian regresi berikut:

A. PENGUJIAN DAN PENYEMPURNAAN AUDIO

- Pastikan semua 47 file audio bisa dimuat dan diputar.
- Pastikan versi HTML offline menyertakan audio.
- Uji suara setiap kendaraan satu per satu.
- Periksa suara idle, akselerasi, deselerasi dan kecepatan tinggi.
- Periksa perubahan RPM dan perpindahan gigi.
- Pastikan loop terdengar halus.
- Hilangkan suara patah, klik dan distorsi.
- Seimbangkan volume seluruh kendaraan.
- Pastikan suara berhenti dengan benar saat kendaraan ditinggalkan.
- Pastikan tidak ada suara kendaraan sebelumnya yang tertinggal.
- Uji sirene damkar dengan tombol H.
- Uji suara langkah kaki.
- Uji suara kereta dan pintu otomatis.
- Cari rekaman berlisensi yang lebih sesuai jika diperlukan.

B. PENYEMPURNAAN KARAKTER

- Tingkatkan anatomi karakter.
- Perbaiki proporsi tubuh.
- Haluskan animasi berjalan dan berlari.
- Tambahkan animasi idle yang natural.
- Perbaiki gerakan tangan, kaki dan lutut.
- Tambahkan animasi masuk dan keluar kendaraan secara bertahap.
- Hindari perpindahan posisi yang terasa seperti teleport.
- Perbaiki collision dengan kendaraan, bangunan, pohon, tiang, kursi dan NPC.
- Pastikan karakter tidak menembus tanah atau peron.
- Pastikan kendaraan yang diparkir tetap tersimpan dengan posisi benar.
- Perbaiki kamera agar tidak menembus objek.
- Uji kontrol mobile.

C. PENYEMPURNAAN BECAK DAN KERETA

- Pastikan pemain dapat mendekati becak secara langsung.
- Pastikan posisi duduk pemain sesuai bangku becak.
- Perbaiki animasi naik dan turun.
- Pastikan becak tidak menembus lalu lintas.
- Pastikan tangga dan seluruh pintu peron dapat diakses.
- Pastikan pemain hanya bisa naik saat kereta berhenti dan pintu terbuka.
- Pastikan pemain dapat turun langsung ke peron.
- Tambahkan petunjuk interaksi yang jelas.
- Pertahankan menu perjalanan cepat yang sudah ada.

Lakukan pengujian perjalanan lengkap:

Keluar dari mobil
→ Berjalan kaki
→ Berlari menuju pangkalan
→ Naik becak sebagai penumpang
→ Turun dari becak
→ Berjalan menuju stasiun
→ Menaiki tangga peron
→ Menunggu kereta
→ Masuk ke gerbong
→ Menikmati perjalanan
→ Turun di stasiun berikutnya
→ Melanjutkan perjalanan dengan berjalan kaki.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
8. ROADMAP PENGEMBANGAN SELANJUTNYA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Setelah tahap karakter dan audio selesai serta stabil, berikut rencana pengembangan selanjutnya.

TAHAP 2 — BATIK SOLO TRANS (PROTOTIPE SUDAH BISA DIMAINKAN)

Menu Y membuka rute satu arah Sriwedari → Radya Pustaka → Ngarsopuro → Pasar Pon → Gladag.
Jalur, model dan estimasi jadwal adalah simulasi. W dan S mengatur laju, Spasi mengerem darurat, H mengganti peran dan C berpindah kamera. Kemudi mengikuti jalur tetap. X mempercepat waktu tunggu di halte atau naik setelah pintu terbuka. E atau X memesan turun. Ikon bus tersedia pada perangkat sentuh. Pemeriksaan ruang parkir mencegah pemanggilan bus di atas kendaraan sendiri. Menu Y juga bisa mengembalikan pemain ke halte terakhir saat jalur macet.

Cakupan tahap ini:

- Bus kota yang bisa dikendarai.
- Mode penumpang.
- Interior lengkap.
- Kabin pengemudi.
- Pintu otomatis.
- Halte bus.
- Penumpang naik turun.
- Rute dan jadwal perjalanan.
- Suara mesin bus nyata.
- Pengereman angin dan suara pintu.
- Perpindahan antarmoda dengan becak dan kereta.

TAHAP 2.5 — REALISME VISUAL JALAN SLAMET RIYADI (2.5A–2.5M TERUJI DI CHROMIUM)

- 2.5A selesai. Tampilan antara tersimpan di docs/slamet-riyadi-25a.jpg.
- 2.5B selesai. AVENUE=1 lulus di web dan HTML tanpa jaringan. Delapan sudut per versi diperiksa, termasuk papan arah Mangkunegaran dan Gladag, tulisan gerbang Sriwedari, etalase, Pasar Pon, City Walk dan potret. Lihat docs/sriwedari-25b.jpg. Batas papan, alas patung dan pagar Radya Pustaka disesuaikan untuk pejalan kaki dan kamera. Tes geometri mencakup kedua celah masuk.
- 2.5C selesai. Mobil dan motor NPC memakai tiga tingkat detail dan geometri bersama dengan lampu rem independen. Detail wajah dan pakaian warga hanya tampil dari dekat. Lihat docs/lalu-lintas-25c.jpg. METRICS=1 node journey.mjs memakai Chromium 390 × 780. Panggilan render turun dari 587 ke 559 di Ngarsopuro dan dari 538 ke 519 di Zebra Cross. Lihat README untuk batas pengukuran.
- 2.5D selesai untuk pengujian Chromium web, offline, perpindahan moda, audio dan beban render. Jalankan METRICS=1 node journey.mjs untuk mengulang pengukuran. Hasil ini belum membuktikan target FPS pada perangkat fisik. Lihat prioritas terbaru di bagian 7.
- 2.5E dan 2.5F mencakup antrean padat, material jalan dan etalase serta panduan antarmoda.
- 2.5G • Cuaca, riak, trembesi prosedural, percabangan fraktal, alpha masking dan PCSS selesai di Chromium. Lihat batas pengujian di bagian 7.
- 2.5H–2.5M • Detail vegetasi, permukaan, toko, pencahayaan, kendaraan, warga dan cuaca selesai untuk pengujian Chromium. Lihat bagian 7 dan docs/visual/.
- Gunakan foto publik sebagai referensi visual. Etalase adalah ilustrasi orisinal. Belum ada verifikasi satu per satu terhadap kondisi setiap toko di lapangan.

TAHAP 3 — PERLUASAN PETA (PROTOTIPE 3A–3K TERUJI DI CHROMIUM)

- Stasiun Purwosari • 3A, prototipe dapat dimainkan dari peta dan menu kereta.
- Stasiun Solo Kota • 3B, prototipe selesai di Chromium PC.
- Stasiun Solo Balapan • 3C, prototipe kunjungan dan HTML offline lulus uji Chromium.
- Manahan • 3D, prototipe kunjungan Stadion Manahan dan HTML offline teruji di Chromium.
- Keraton Surakarta • 3E, prototipe kunjungan dan HTML offline teruji di Chromium.
- Pasar Gede • 3F, prototipe kunjungan dan HTML offline teruji di Chromium.
- The Heritage Palace • 3G, prototipe kunjungan dan HTML offline teruji di Chromium.
- Kawasan Kartasura • 3H, jaringan, empat tujuan dan HTML offline teruji di Chromium.
- Koridor Sukoharjo • 3I, jaringan Gading–Sukoharjo, empat tujuan dan HTML offline teruji di Chromium.
- Sukoharjo–Nguter–Wonogiri • 3J, jaringan, empat tujuan dan HTML offline teruji di Chromium.
- 3K • Batara Kresna Purwosari–Wonogiri pulang pergi, tiga stasiun baru, palang, alarm dan HTML offline teruji di Chromium.

TAHAP 4 — SISTEM PEKERJAAN DAN EKONOMI (4A–4J TERUJI DI CHROMIUM)

- 4A • Prototipe pengemudi becak dan dompet selesai di Chromium.
- 4B • Shift sopir BST, dompet bersama dan HTML offline teruji di Chromium.
- 4C • Dinas masinis dan HTML offline selesai di Chromium.
- 4D • Lima order ojek online dan HTML offline teruji di Chromium.
- 4E • Kurir dan HTML offline teruji di Chromium.
- 4F • Pemadam kebakaran dan HTML offline teruji di Chromium.
- 4G • Operator alat berat dan HTML offline teruji di Chromium.
- 4H • Pengiriman barang dan HTML offline teruji di Chromium.
- Sistem uang dan tarif sudah tersedia untuk becak, BST, masinis, ojek, kurir, damkar, operator dan truk.
- 4I • Misi harian delapan profesi, hadiah beruntun, dompet v3 dan HTML offline teruji di Chromium.
- Penyimpanan progres ekonomi lokal tersedia untuk becak, BST, masinis, ojek, kurir, damkar, operator dan truk.
- 4J • Dealer, garasi pribadi, mode karier, mode bebas dan HTML offline teruji di Chromium.

TAHAP 5 — WAKTU, CUACA, PENCAHAYAAN DAN SUARA LINGKUNGAN (5A–5E TERUJI DI CHROMIUM)

5A • Siklus waktu, arah matahari dan transisi langit teruji khusus di Chromium pada empat tingkat grafis. Regresi umum, karier dan misi harian lulus.
5B • Lampu jalan, toko dan bangunan otomatis serta HTML offline teruji di Chromium.
5C • Lampu depan dan belakang NPC, rem, sein dan pantulan aspal basah. Regresi dan HTML offline teruji di Chromium.
5D • Cuaca dinamis, panel PC dan sentuh serta HTML offline teruji di Chromium.
5E • Suara lingkungan stereo, kontrol sentuh dan HTML offline teruji di Chromium.

- Siklus pagi, siang, sore dan malam.
- Matahari dinamis.
- Lampu jalan otomatis.
- Lampu kendaraan.
- Lampu toko dan bangunan.
- Cuaca cerah, mendung dan hujan.
- Jalanan basah.
- Refleksi cahaya.
- Suara lingkungan nyata.

TAHAP 6 — REALISME KOTA DAN NPC (6A–6J TERUJI DI CHROMIUM)

6A • Fasad, etalase, sepuluh lapak, gerak dan pakaian warga, optimasi bayangan dan HTML offline teruji di Chromium.
6B • Warung Sari, transaksi dompet v5 dan HTML mandiri teruji di Chromium.
6C • Laras Mart, kasir, sembilan produk, tiga pembeli, pintu otomatis dan HTML offline teruji di Chromium.
6D • SPBU Manahan, BBM, transaksi dan HTML mandiri teruji di Chromium.
6E • Simpang Ngarsopuro, fase sinyal, kendaraan dari Jl. Diponegoro dan HTML mandiri teruji di Chromium.
6F • Koridor Ngarsopuro–Teuku Umar, belok kanan dari Gatot Subroto, kendali antrean dan HTML offline teruji di Chromium.
6G • Kepadatan sesuai jam sibuk dan jam sepi, grafik waktu dan HTML offline teruji di Chromium.
6H • Mobil dan motor NPC berpindah lajur di Danar Hadi. Regresi lalu lintas dan HTML mandiri lulus di Chromium.
6I • NPC kembali ke lajur asal jika aman. Regresi dan HTML mandiri lulus di Chromium.
6J • Pintasan Jawa 4–Gambir Anom dan manuver di kedua ruas lulus di Chromium. Galeri dan pengujian HTML mandiri selesai.
Audit akhir Tahap 6 • Dua ruas, misi jam sibuk, jarak parkir, pemulihan antrean, tiga kamera acuan dan HTML mandiri lulus di Chromium.

- Peningkatan fasad bangunan.
- Bangunan khas Solo yang lebih akurat.
- Interior sejumlah toko.
- Minimarket.
- SPBU.
- Warung makan.
- Pedagang kaki lima.
- Aktivitas warga.
- Sistem lalu lintas yang lebih cerdas.
- Persimpangan aktif.
- Kendaraan dari jalan samping.
- Variasi NPC dan pakaian khas Indonesia.

TAHAP 7 — KENDARAAN TAMBAHAN

- 7A Motor Bebek Laras 110 • Selesai dan teruji di Chromium, termasuk HTML offline.
- 7B Motor Trail • Model, fitur, galeri dan HTML pratinjau tersimpan. Regresi akhir belum ditutup.
- Sepeda ontel.
- Delman.
- Angkot.
- Bus antarkota.
- Truk muatan • Boks dan bak sudah tersedia sejak 4H.
- Truk trailer.
- Forklift.
- Bulldozer.
- Unic crane.
- Crane 25 ton.
- Traktor.
- Kendaraan unik dan lucu lainnya.

TAHAP 8 — FITUR LANJUTAN

- Kustomisasi kendaraan.
- Kustomisasi karakter.
- Multiplayer online.
- Mode foto.
- Kamera drone.
- Replay perjalanan.
- Perekaman video sinematik.
- Berbagi momen permainan.
- Perluasan ke kota-kota lain di Indonesia.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
9. OPTIMASI PERFORMA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Pertahankan performa meskipun kualitas visual meningkat.

Gunakan teknik yang sesuai:

- Level of Detail (LOD).
- InstancedMesh.
- Frustum culling.
- Spatial partitioning.
- Chunk loading.
- Texture compression.
- Optimasi draw calls.
- Lazy loading audio dan model.
- Pengaturan grafis Low, Medium, High dan Ultra.

Target jangka panjang:

- Desktop 60 FPS pada perangkat yang memadai.
- Mobile 30 FPS pada perangkat yang memadai.

Ukur performa jika lingkungan pengujian memungkinkan.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
10. CARA KERJA YANG AKU INGINKAN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

- Kerjakan secara bertahap dan mandiri.
- Langsung lakukan implementasi setelah memeriksa repository.
- Jangan hanya memberikan saran atau contoh kode.
- Jangan menghapus fitur lama yang sudah berfungsi.
- Pertahankan identitas visual Numpak Opo?.
- Pertahankan kompatibilitas desktop dan mobile.
- Pertahankan versi HTML offline.
- Gunakan aset legal dan catat sumbernya.
- Gunakan bahasa Indonesia dalam komunikasi dan antarmuka game.
- Periksa screenshot hasil rendering secara langsung.
- Lakukan pengujian sebelum menyatakan fitur selesai.
- Perbarui README.md dan PROMPT_LANJUTAN.md sesuai progres aktual.
- Buat catatan pekerjaan yang belum selesai agar mudah dilanjutkan di sesi berikutnya.

SANGAT PENTING:

Lakukan commit dan push ke GitHub secara berkala setiap satu bagian pekerjaan yang sudah stabil selesai.

Jangan menunggu seluruh roadmap selesai untuk menyimpan progres.

Aku sering mengalami kehabisan limit Codex sehingga pekerjaan yang belum di-commit berisiko hilang.

Pastikan setiap push berhasil dan verifikasi commit terbaru sudah tersedia di branch main GitHub.

Aturan tetap lintas akun • Baca juga AGENTS.md. Setiap laporan akhir, termasuk saat berhenti sementara, wajib memuat dua bagian berikut.

1. Pekerjaan selesai dalam sesi ini

- Fitur yang selesai.
- Hasil pengujian.
- Screenshot terbaru jika tersedia.
- Kendala yang masih ada.
- Commit hash terbaru.
- Prioritas pekerjaan berikutnya.

2. Progres roadmap
- Ringkas status tahap 1, 2, 2.5 dan 3–8 sesuai bagian 8. Tahap dengan status sama boleh dikelompokkan.
- Sebutkan subtahap yang sudah selesai, tahap aktif, pekerjaan yang masih diuji, kendala dan langkah berikutnya. Bedakan emulasi dan perangkat fisik. Jangan menebak persentase.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
11. MULAI PEKERJAAN SEKARANG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Periksa main terbaru, TITIK LANJUT 7B dan VERIFIKASI SETELAH 2.5M di bagian 7. Baca hasil PENGUJIAN PINTU BST TERHALANG KENDARAAN, PERLINDUNGAN PENUMPANG BST SETELAH 2.5M dan CATATAN UJI PERFORMA LOKAL. Periksa hasil uji 4A–4J di bagian 7 dan lanjutkan sesuai arahan pemilik. Untuk 4C baca juga TAHAP 3K dan TAHAP 4A sebelum mengubah perjalanan atau dompet. Utamakan browser PC dan simpan verifikasi iPhone untuk nanti. Pertahankan pengujian yang sudah lulus di bagian 7. Jangan mengklaim hasil ponsel fisik dari emulasi Chromium.

Simpan progres setelah tiap perubahan stabil dengan commit dan push ke main, lalu verifikasi hash di GitHub. Perbarui README.md dan prompt ini sesuai pengujian yang benar-benar sudah dilakukan.

Kerjakan dengan kualitas terbaik dan tetap perhatikan performa.
```
