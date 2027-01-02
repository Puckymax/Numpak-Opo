# Numpak Opo? • Solo

Jelajahi Solo, Kartasura dan koridor Sukoharjo–Nguter–Wonogiri di browser dengan mobil sport, motor bebek, motor trail, matic, motor balap, Motor Mberr, sepeda, becak, skateboard, excavator, mobil pemadam, truk tangki, truk boks, truk bak, bus Batik Solo Trans atau kereta Batara Kresna. Kamu juga bisa turun dan menjelajahi trotoar dengan berjalan kaki.

**[Unduh HTML offline Numpak Opo? • Pratinjau Tahap 7B Motor Trail](https://github.com/Puckymax/Numpak-Opo/raw/refs/heads/main/docs/Numpak-Opo.html)** (22,55 MB, versi gim dari [`0078596`](https://github.com/Puckymax/Numpak-Opo/commit/007859650c2fa8cc65f4c8d9aaf029f2bba5ee29)). Simpan `Numpak-Opo.html` lalu buka di browser PC dengan JavaScript dan WebGL 2 aktif. Peta, model, tekstur, dan audio sudah ada di dalam berkas. Pratinjau berkas di beberapa ponsel tidak menjalankan gim. Lihat [cara mengukur performa](#uji-performa-di-perangkat).

Untuk melanjutkan pengembangan di sesi Codex baru, baca [prompt lanjutan Numpak Opo?](PROMPT_LANJUTAN.md).

[Galeri armada offline](#galeri-armada-offline) · [Galeri 2.5H–2.5M](docs/visual) · [Kualitas grafis dan efek hujan](#detail-koridor-dan-pilihan-grafis)

![Tampilan dari Jl. Slamet Riyadi di Numpak Opo?](docs/solo.jpg)

## Tahap 7B • Motor Trail

**Dalam pengembangan** • Merapi 125 adalah motor enduro dua tak orisinal dengan enam gigi simulasi. Tiga rekaman Honda CR85 dari Olympia_94 (Freesound 704792, CC0) mengikuti putaran, beban gas dan gigi. Klakson berbagi rekaman dengan Motor Balap. HTML di atas memuat Motor Trail. Uji khusus 7B dan 257 tes otomatis lulus. Regresi umum dan audit akhir masih perlu diverifikasi sebelum menutup 7B. [Galeri armada](#galeri-armada-offline) sudah memuat Trail.

Tekan **G → Motor Trail** untuk bermain bebas. **T** membuka studio dan **C** menampilkan panel digital. Harga dealer Rp325.000. Tangki 8 L menerima RON 92 dan 98. Kecepatan puncak simulasi 116 km/jam. Garpu depan memendek saat direm, lengan ayun belakang bergerak, dan tangan mengikuti posisi setang. Motor ini berpelana tunggal. Untuk ojek atau kurir, sistem tetap menyediakan pinjaman Matic saat Trail aktif.

[![Merapi 125 di studio, klik untuk melihat sisi rantai](docs/armada/13-depan.jpg)](docs/armada/13-belakang.jpg)

[Galeri dan hasil uji 7B](docs/verifikasi/trail-7b) · [Dealer](docs/verifikasi/trail-7b/dealer-1360.jpg) · [Panel digital](docs/verifikasi/trail-7b/gas.jpg) · [Pengisian BBM](docs/verifikasi/trail-7b/spbu.jpg)

[Panel Trail 320 × 568](docs/verifikasi/trail-7b/panel-320.jpg) · [390 × 780](docs/verifikasi/trail-7b/panel-390.jpg) · [780 × 390](docs/verifikasi/trail-7b/panel-780.jpg)

## Tahap 7A • Motor Bebek

Tekan **G** dan pilih Motor Bebek di urutan ke-13. Tekan T untuk mengamati Laras 110 dari berbagai sudut dan C saat berkendara untuk melihat speedometer. Model memakai mesin horizontal bersirip, pelek jari-jari, dua peredam belakang dan pelindung kaki krem. Harga di dealer Rp95.000 dengan tangki 4,2 L untuk RON 90 atau 92. Kecepatan maksimum simulasi 105 km/jam.

Panel analog dan indikator HUD menunjukkan N saat berhenti, R saat mundur dan gigi 1–4 saat maju. Perpindahan otomatis terjadi pada 21, 40 dan 63 km/jam mengikuti putaran audio. [Lihat panel saat melaju](docs/verifikasi/bebek-7a/gas.jpg).

**Untuk bekerja**, aktifkan Motor Bebek di mode bebas atau garasi pribadi, lalu tekan **4 → Ojek online** atau **4 → Kurir**. Kartu pekerjaan menampilkan nama motor. Penumpang naik saat dijemput. Saat mengantar paket, boks mengikuti motor dan jumlah paket berkurang di tiap alamat. Tangki dinas tersedia walau tangki pribadi kosong. Setelah pekerjaan selesai atau dibatalkan, indikator kembali ke tangki pribadi.

**Untuk mengisi BBM**, buka peta dengan **M**, tuju SPBU Manahan lalu berhenti di jalur 01 dan tekan **7**. Saat pengisian, jok terbuka dan nosel terhubung ke tangki di bawahnya. Tombol **Batal** menutup jok tanpa memotong saldo. Pada [layar potret](docs/verifikasi/bebek-7a/isi-bbm-sentuh.jpg), nama kendaraan disembunyikan sementara agar panel pengisian mudah dibaca.

![Motor Bebek di studio](docs/verifikasi/bebek-7a/depan.jpg)

[Galeri pengujian Chromium](docs/verifikasi/bebek-7a) • [Ojek](docs/verifikasi/bebek-7a/boncengan.jpg) · [Kurir](docs/verifikasi/bebek-7a/paket.jpg) · [Isi BBM](docs/verifikasi/bebek-7a/isi-bbm.jpg)

Rilis 7A lulus 254 tes otomatis. Uji PC dan emulasi sentuh dilakukan di Chromium. HTML diuji dengan jaringan dimatikan melalui Playwright. Pembukaan langsung lewat `file://` diblokir di Chromium Cloud. Belum ada uji ponsel fisik. Suara mesin memakai dua cuplikan rekaman CC0 motor satu silinder dari richwise. Model motor dalam rekaman belum terkonfirmasi. Klakson memakai rekaman Motor Matic.

Suara mesin memakai dua cuplikan [rekaman motor satu silinder oleh richwise](https://freesound.org/s/361407/) berlisensi CC0. Gim mencampur putaran rendah dan tinggi sesuai bukaan gas dan empat gigi simulasi. Model kendaraan dalam rekaman belum teridentifikasi. Klakson memakai rekaman Motor Matic. Lihat [kredit audio](assets/CREDITS.txt).

## Audit akhir Tahap 6

[Galeri audit, hasil pengukuran dan cara mengulang uji](docs/verifikasi/audit-6)

| Kurir di Danar Hadi pukul 08.00 | Damkar dekat Jawa 4 pukul 17.00 |
| --- | --- |
| ![Kurir berhenti di titik antar](docs/verifikasi/audit-6/kurir-danar.jpg) | ![Petugas memadamkan api saat hujan](docs/verifikasi/audit-6/selang.jpg) |

Semua 251 tes otomatis lulus. Pada uji jam sibuk, ketiga paket tiba utuh dan dua warga berhasil dievakuasi. Dompet menyimpan pembayaran masing-masing misi satu kali. Jarak kendaraan terdekat ke Sport GT yang diparkir mencapai 0,60 m di kedua ruas. Saat pemain berangkat, antrean bergerak lagi. Beban render tiga kamera acuan sama dengan 6J.

Coba **M → Danar Hadi** atau **M → Jawa 4–Gambir Anom**. Saat berkendara, kedua pintasan memilih titik kosong jika kendaraan lain menempati lokasi tujuan. Saat berjalan, kamu tiba di trotoar dengan pandangan ke arah lalu lintas. Tekan **R** untuk kembali ke dekat kendaraan yang diparkir, lalu **X** untuk masuk.

HTML offline telah diuji di Chromium dengan jaringan dimatikan, termasuk kontrol sentuh dalam emulasi potret dan lanskap. Pengujian perangkat fisik masih tertunda.

## Tahap 6J • Jawa 4–Gambir Anom

[Galeri 6J dan pengujian](docs/verifikasi/jawa-6j) · [Dari trotoar](docs/verifikasi/jawa-6j/trotoar.jpg) · [Prioritas BST](docs/verifikasi/jawa-6j/prioritas-bst.jpg)

| Mobil melewati pemain pada pagi hari | Motor menunggu pejalan kaki saat hujan |
| --- | --- |
| ![Mobil merah menyalip di Jl. Slamet Riyadi](docs/verifikasi/jawa-6j/mobil-lewat.jpg) | ![Pengendara mengerem di belakang pejalan kaki](docs/verifikasi/jawa-6j/pejalan-kaki.jpg) |

Mobil dan motor NPC dapat menyalip lalu kembali di ruas kedua Jl. Slamet Riyadi arah timur. Ruas ini terletak di antara akses Jl. Jawa 4 dan Jl. Gambir Anom, sebelah timur simpang Gajah Mada. Batas manuver ditentukan dari data peta gim. Aturan sein, hak jalan BST dan pemeriksaan celah mengikuti Danar Hadi.

Coba saat bebas dari pekerjaan. Pilih pukul **08.00** di panel waktu (**5**), lalu buka **M → Jawa 4–Gambir Anom** dan biarkan kendaraan berhenti. Kamera menghadap ke arus yang datang dari belakang. Putar kamera untuk mengikuti kendaraan yang sudah lewat. Jika celah menutup atau ujung ruas terlalu dekat, pengemudi tetap di lajur baru.

Saat berjalan kaki, pilih tujuan yang sama untuk mengamati jalan dari trotoar dengan kamera orang pertama. Tekan **C** untuk berganti kamera. Kendaraanmu tetap di tempat parkir. Saat berkendara, pintasan mencari ruang kosong di sekitar titik tujuan. Jika lajur penuh, coba lagi setelah arus bergerak.

**Rilis 6J** • 249 tes otomatis lulus. Uji Chromium mencakup kedua ruas, pembatalan saat celah menutup, prioritas BST, pejalan kaki, antrean dan simpang saat hujan. Perjalanan dengan becak, kereta dan BST serta uji sepeda di City Walk juga lulus. HTML mandiri lulus pengujian tanpa jaringan dengan kontrol PC serta emulasi sentuh potret dan lanskap. Chromium Cloud memblokir pembukaan langsung melalui `file://`. Pengujian fisik iPhone 14 Pro masih tertunda.

## Tahap 6I • Kembali ke lajur asal

[Galeri 6I dan hasil pengujian](docs/verifikasi/kembali-6i) · [Motor menyusul dari belakang](docs/verifikasi/kembali-6i/batal-kembali.jpg) · [Menjelang zebra cross](docs/verifikasi/kembali-6i/dekat-zebra.jpg)

| Mobil kembali ke kanan | Motor kembali ke kiri |
| --- | --- |
| ![Mobil kembali ke lajur asal](docs/verifikasi/kembali-6i/mobil-kembali-depan.jpg) | ![Motor kembali ke lajur tepi ketika hujan](docs/verifikasi/kembali-6i/motor-kembali.jpg) |

Coba **M → Danar Hadi** dan biarkan kendaraan berhenti. Setelah menyalip, mobil dan motor NPC dapat kembali ke lajur sebelumnya. Amati sein kedua yang mengarah ke sisi sebaliknya. Pengemudi menunggu sampai ada ruang setidaknya 12 meter antara bagian belakang kendaraannya dan ujung depan kendaraan yang disalip.

NPC memeriksa kembali celah selama sein menyala. Jika ada kendaraan yang mengejar atau antrean di depan menutup celah, pengemudi membatalkan rencana kembali. Pengemudi juga tetap di lajur baru jika sisa ruas terlalu pendek untuk menyelesaikan manuver sebelum zebra cross. Pada tahap 6I perilaku ini diuji di arah timur dekat Danar Hadi.

**Rilis 6I** • 240 tes otomatis lulus. Pengujian Chromium mencakup kendaraan yang menyusul dari belakang, hujan malam, penyeberangan, BST, dua simpang dan perubahan kepadatan lalu lintas. HTML mandiri lulus uji Playwright tanpa jaringan. Chromium cloud memblokir akses langsung melalui `file://`. Uji fisik iPhone 14 Pro masih tertunda.

## Tahap 6H • Perpindahan lajur NPC

[Galeri dan hasil pengujian](docs/verifikasi/lajur-6h) · [Saat celah menutup](docs/verifikasi/lajur-6h/batal.jpg) · [Prioritas BST](docs/verifikasi/lajur-6h/prioritas-bst.jpg)

| Mobil pindah ke kiri di Danar Hadi | Motor melewati mobil parkir saat hujan |
| --- | --- |
| ![Mobil berpindah lajur](docs/verifikasi/lajur-6h/mobil-pindah.jpg) | ![Motor melintas di malam hari](docs/verifikasi/lajur-6h/motor-lewat.jpg) |

Tekan **M → Danar Hadi** dan biarkan kendaraan berhenti. Amati lalu lintas dari belakang dengan memutar kamera. Jika ada ruang, mobil atau motor NPC yang mendekat dari barat menyalakan sein sekurangnya 1,2 detik sebelum bergeser. Saat celah menutup sebelum berbelok, pengemudi mematikan sein dan mengerem jika perlu. Pengendara juga bisa melewati kendaraan yang kamu tinggalkan saat berjalan kaki.

Uji awal ini berlaku di dua lajur ke timur pada satu ruas Jl. Slamet Riyadi. NPC memeriksa kedua arah sepanjang lajur tujuan, memperhitungkan ukuran kendaraan parkir dan menambah jarak aman saat hujan atau ketika BST mendekat dari belakang. Gerak setir mengikuti jarak yang ditempuh. Selama manuver, kendaraan di belakang menjaga ruang di kedua lajur. Mulai 6I, NPC dapat kembali ke lajur semula setelah ada cukup ruang.

BST, becak dan kendaraan dari simpang tetap mengikuti jalur layanan masing-masing. NPC tidak memulai manuver di halte, zebra cross atau perlintasan rel. Antrean lampu merah dan pejalan kaki tidak memicu aksi menyalip.

**Rilis 6H** • 232 tes otomatis lulus. Di Chromium, mobil menjaga jarak samping minimum 1,28 m dan motor 1,86 m dalam dua lintasan uji. Motor juga berhenti ketika pejalan kaki memasuki lajur tujuan. HTML mandiri lulus pengujian tanpa jaringan melalui Playwright. Akses langsung lewat `file://` diblokir di Chromium cloud. Pengujian iPhone 14 Pro fisik masih tertunda.

## Tahap 6G • Kepadatan lalu lintas

[Galeri dan pengukuran empat waktu](docs/verifikasi/arus-6g) · [Grafik jam sibuk](docs/verifikasi/arus-6g/jam-sibuk.jpg) · [Panel sentuh](docs/verifikasi/arus-6g/panel-393.jpg)

| Ngarsopuro pukul 08.00 | Ngarsopuro pukul 02.00 |
| --- | --- |
| ![Arus pagi](docs/verifikasi/arus-6g/pagi.jpg) | ![Arus dini hari](docs/verifikasi/arus-6g/sepi.jpg) |

Tekan **5** atau ketuk jam di layar. Geser waktu dan lihat titik kuning pada grafik arus lalu lintas. Untuk membandingkan kedua periode, pilih **08.00** atau **02.00**, bekukan jam dengan tombol jeda lalu tekan **Terapkan**. Di luar perjalanan aktif, buka **M → Zebra Cross** untuk mengamati simpang Ngarsopuro. Beri waktu agar kendaraan yang sudah di jalan melewati simpang.

Pola simulasi memakai dua jam sibuk, pukul **06.30–09.00** dan **16.00–18.00 WIB**. Arus paling sepi terjadi pukul **23.00–04.00**. Waktu dan jumlah kendaraan merupakan pilihan desain gim. Grafik menunjukkan target kepadatan sesuai jam, sedangkan panjang antrean di jalan juga bergantung pada lampu, kereta, hujan dan hambatan.

Di koridor Slamet Riyadi, target armada mobil dan motor NPC berubah bertahap dari 11 kendaraan pada dini hari menjadi 27 saat siang dan 42 pada jam sibuk. Angka ini mencakup kedua jalan masuk di simpang Ngarsopuro. Kendaraan yang sedang berbelok menyelesaikan manuvernya. Pengemudi di antara kedua simpang tetap mengikuti antrean hingga keluar koridor. Kendaraan yang dinonaktifkan tidak menghalangi lajur atau menyalakan lampu.

Membekukan jam mempertahankan target arus. Kendaraan tetap bergerak dan penyesuaian armada berjalan. Mengubah jam tidak mempercepat kendaraan, jadwal BST, Batara Kresna, hitungan waktu pekerjaan atau kalender misi harian.

Dalam pengamatan empat menit per periode di Chromium, 23 kendaraan melintas ke timur pukul 08.00, 16 pukul 12.00, 14 pukul 02.00 dan 19 pukul 17.00. Jalankan `SOLAR=density node journey.mjs` untuk mengulang perbandingan serta `SOLAR=density-reload node journey.mjs` untuk memeriksa pemulihan jam dan pergantian armada pada 120×.

**Rilis 6G** • 224 tes otomatis lulus. Pengujian di Chromium mencakup dua simpang, antrean 24 kendaraan dengan BST, perlintasan Batara, hujan, waktu 120×, panel sentuh dan HTML tanpa jaringan. Berkas mandiri diuji lewat Playwright. Akses langsung melalui `file://` diblokir di Chromium cloud. Pengujian pada iPhone 14 Pro fisik masih tertunda.

## Tahap 6F • Ngarsopuro–Teuku Umar

[Galeri, arah jalan dan hasil uji](docs/verifikasi/koridor-6f) · [Antrean dua simpang](docs/verifikasi/koridor-6f/padat.jpg) · [Batara melintas](docs/verifikasi/koridor-6f/batara.jpg) · [Hujan malam](docs/verifikasi/koridor-6f/malam.jpg)

![Antrean belok kanan dari Gatot Subroto](docs/verifikasi/koridor-6f/gatot.jpg)

Tekan **M → Zebra Cross** di luar perjalanan aktif. Perhatikan motor dan mobil yang menyeberangi rel dari Jl. Gatot Subroto, lalu belok kanan ke lajur dalam. Dari seberang, kendaraan Jl. Diponegoro mendapat giliran sendiri. Ikuti kendaraan di lajur kiri menuju Gladag melewati halte Pasar Pon. Sebagian berbelok ke utara di Jl. Teuku Umar. Bila lajur tujuan penuh, kendaraan menunggu sebelum simpang. Lampu Teuku Umar bisa memperpanjang hijau hingga tujuh detik untuk membantu mengurai antrean atau melayani BST.

**Rilis 6F** • 218 tes otomatis dan regresi HTML offline di Chromium lulus. Pada uji kepadatan, seluruh 24 kendaraan termasuk BST melewati simpang kedua setelah hambatan dibuka. Jarak minimum antrean 1,10 meter.

## Tahap 6E • Simpang Ngarsopuro

[Galeri simpang dan hasil uji](docs/verifikasi/simpang-6e) · [Antrean Diponegoro](docs/verifikasi/simpang-6e/antrean.jpg) · [Penyeberang](docs/verifikasi/simpang-6e/penyeberang.jpg)

![Kendaraan berbelok kiri di Ngarsopuro saat hujan](docs/verifikasi/simpang-6e/hujan.jpg)

Mobil dan motor dari Jl. Diponegoro berbelok kiri ke Jl. Slamet Riyadi arah Gladag. Dari posisi awal, maju sekitar 50 meter sampai mendekati zebra cross. Di luar perjalanan aktif, kamu juga bisa menekan **M → Zebra Cross** untuk langsung ke lokasi. Perhatikan sein, kendaraan yang mulai bergerak bergiliran dan lampu simpang saat penyeberang selesai melintas. Untuk melihat dari samping, gunakan kamera bebas atau berjalan ke trotoar utara.

Lampu samping meminta giliran saat ada antrean. Kendaraan menunggu ruang keluar termasuk untuk BST. Saat hujan, mobil dan motor memperlambat belokan dari maksimal 15 menjadi sekitar 13 km/jam. Arah arus dan pengaturan sinyal adalah simulasi berdasarkan geometri peta gim. [Arsip OSMnx Surakarta, 5 Februari 2026](https://raw.githubusercontent.com/gardasvara/Green-VRPTW-Heterogeneous-OSM/5ab9fa9a6b0ca8322ac576375db6ab615766ab4f/Dataset/surakarta_drive.graphml) oleh Gardasvara Mistortoify mencatat dua arah di Diponegoro, Gatot Subroto dan Teuku Umar ke utara serta arus utama Slamet Riyadi ke timur. Data © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL. Arsip ini tidak menetapkan larangan belok atau waktu lampu terkini.

**Rilis 6E** • 210 tes otomatis lulus. Selama 240 detik simulasi hujan, delapan kendaraan bergabung dengan jarak minimum antrean samping 1,40 m. Uji terpisah tiga lajur padat meloloskan 24 dari 24 kendaraan. Jalankan `SOLAR=junction SHOTS=screenshots/simpang node journey.mjs` dengan server aktif untuk mengulang pengujian.

## Tahap 6D • SPBU Manahan

[Galeri SPBU Manahan di Chromium](docs/verifikasi/spbu-6d) • [Pengisian malam](docs/verifikasi/spbu-6d/pengisian.jpg) • [Panel sentuh](docs/verifikasi/spbu-6d/lanskap.jpg)

![SPBU Manahan dan papan harga di Solo](docs/verifikasi/spbu-6d/harga.jpg)

Peta **M → SPBU Manahan** membawa kendaraan ke jalur 01 di dekat Jl. Mayor Jenderal MT. Haryono. Tapak mengikuti [OpenStreetMap way 329257083](https://www.openstreetmap.org/way/329257083) © kontributor OpenStreetMap. Arsitektur, tata pompa, petugas dan antrean motor merupakan interpretasi untuk gim.

**Cara mengisi** • Ikuti panah, lalu rem sampai indikator di atas speedometer menampilkan **Isi BBM**. Ketuk indikator atau tekan **7**, pilih produk dan volume, kemudian tekan **Isi dan bayar**. Saldo baru dipotong saat pengisian selesai. Tombol **Batal** melepas selang tanpa membebankan biaya. Tombol **Saldo** menyesuaikan volume dengan uang yang tersedia dan ruang tangki. Minimum 0,5 L kecuali sisa ruang lebih kecil.

**Di perjalanan** • Tekan **7** untuk melihat tangki dan perkiraan jangkauan. Pada 10% muncul peringatan. Saat kosong, kendaraan meluncur hingga berhenti. Rem dan buka menu BBM untuk meminta bantuan gratis 0,5 L atau 2 L untuk kendaraan berat. BBM kendaraan dinas ditanggung pemberi kerja. Sepeda, skateboard dan becak tidak memakai BBM.

Sebelas kendaraan bermotor memiliki tangki masing-masing. Isi awal tangki 60%. Harga dan kapasitas merupakan simulasi. Data tangki dan biaya BBM memakai bagian `fuel` opsional di dompet v5. Jalankan `node --test fuel.test.mjs` untuk memeriksa transaksi, konsumsi dan bantuan darurat.

Konsumsi mengikuti laju, akselerasi dan muatan. Untuk excavator, gerak rantai dan kerja hidraulik dihitung per waktu. Kendaraan yang diam tanpa aktivitas tidak memakai BBM. Pengisian dipercepat untuk gim. Selang dan nosel tersambung selama transaksi. Layar dispenser di jalur 01 mengikuti volume dan biaya. Antrean motor jalur 02 merupakan dekorasi statis.

| Kendaraan | Kapasitas | Pilihan BBM |
| --- | --- | --- |
| Sport GT, Motor Balap, Motor Mberr | 65, 17, 7 L | Bensin 92 / 98 |
| Motor Matic | 5 L | Bensin 90 / 92 |
| Motor Bebek | 4,2 L | Bensin 90 / 92 |
| Motor Trail | 8 L | Bensin 92 / 98 |
| Excavator, Damkar, Truk Tangki | 300, 160, 180 L | Solar / Diesel 51 |
| Truk Boks, Truk Bak | 120, 140 L | Solar / Diesel 51 |

Setelah `npm run build` dan `npm start`, jalankan `FUEL=pc node journey.mjs` atau `FUEL=touch node journey.mjs` di terminal lain. Uji HTML tanpa jaringan dengan `OFFLINE=1 FUEL_ONLY=1 TEST_DPR=.33 node smoke.mjs`. Tambahkan `LOCAL_FILE=1` hanya di lingkungan yang mengizinkan Chromium membuka berkas lokal.

Rilis 6D diuji dengan Chromium PC dan emulasi sentuh. Sebanyak 200 tes otomatis lulus. HTML diuji tanpa jaringan melalui Playwright. Kebijakan Chromium di Cloud memblokir pembukaan langsung lewat `file://`. Belum ada uji ponsel fisik.

## Tahap 6C • Minimarket

[![Laras Mart di Jl. Slamet Riyadi](docs/verifikasi/minimarket-6c/depan.jpg)](docs/verifikasi/minimarket-6c)

[Galeri dan pengukuran](docs/verifikasi/minimarket-6c) · [Antrean](docs/verifikasi/minimarket-6c/antrean.jpg) · [Toko saat malam](docs/verifikasi/minimarket-6c/malam.jpg) · [Kasir layar sentuh](docs/verifikasi/minimarket-6c/sentuh/keranjang-793.jpg)

**Laras Mart** adalah minimarket fiktif di sisi utara Jl. Slamet Riyadi, sekitar 65 m di barat Warung Sari. Buka **M → Minimarket Laras** di versi web atau HTML mandiri. Maju melewati pintu otomatis, tekan **C** untuk tampilan orang pertama. Dekati rak camilan di kiri, sembako di kanan atau kulkas di belakang. Tekan **X** atau ketuk nama bagian, pilih jumlah dengan **+** dan **−**, lalu pilih **Lanjut belanja**. Kembali ke kasir di kanan pintu masuk. Tekan **X**, periksa total dan pilih **Bayar**. Keranjang belum dibayar hanya bertahan selama sesi. **R** lalu **X** untuk kembali naik kendaraan.

 Sembilan produk memakai harga simulasi. Dompet v5 mencatat jumlah pembelian per kode barang secara terpisah dari menu Warung Sari. Keranjang menampung hingga 12 barang. Jalankan `node --test minimarket.test.mjs warung.test.mjs` untuk memeriksa saldo, pembayaran ulang dan pemulihan data.

Tiga pembeli mengitari lorong dan dua di antaranya bergiliran di kasir. Pintu dan pembeli merespons posisi pemain. Keranjang tidak menjadi inventaris karakter. Transaksi mengurangi saldo dan menghasilkan struk. Harga dan lokasi toko adalah bagian dari simulasi.

Model, tekstur kemasan dan papan nama dibuat untuk gim ini. Produk dan perlengkapan berulang memakai instancing. Label harga dan merek digambar dengan satu atlas. Pada profil ponsel atau grafis Low dan Medium, detail kecil hilang pada 16 m dan interior pada 42 m. Batas desktop lainnya 25 m dan 68 m. Bangunan disembunyikan pada 210 m. Cahaya plafon memakai pendekatan sebaran cahaya dan peta pencahayaan kota.

Ulangi dari direktori proyek setelah `npm run build` dengan server `npm start` aktif.

```sh
MARKET=pc SHOTS=screenshots/minimarket node journey.mjs
MARKET=touch SHOTS=screenshots/minimarket-sentuh node journey.mjs
MOBILE_METRICS=1 node journey.mjs
OFFLINE=1 MARKET_ONLY=1 TEST_DPR=.33 node smoke.mjs
```

## Tahap 6B • Warung Sari

[![Warung Sari di dekat Ngarsopuro](docs/verifikasi/warung-6b/depan.jpg)](docs/verifikasi/warung-6b)

[Galeri PC dan kontrol sentuh](docs/verifikasi/warung-6b) · [Ruang makan saat malam](docs/verifikasi/warung-6b/meja.jpg) · [Menu dan harga](docs/verifikasi/warung-6b/menu.jpg)

Buka **M → Warung Sari** atau ikuti trotoar sisi utara Jl. Slamet Riyadi sekitar 26 m ke barat dari Ngarsopuro. Masuk lewat pintu tengah dengan **W** atau tombol maju. Tekan **C** untuk melihat dari mata pemain. Di depan kasir, tekan **X** atau ketuk **Pesan makanan**, pilih hidangan lalu konfirmasi harga. Keluar lewat pintu yang sama. **R** membawa pemain kembali ke samping kendaraan. Tekan **X** untuk naik.

Warung ini fiktif. Nasi liwet Rp12.000, timlo Solo Rp10.000, serabi Rp5.000 dan es teh Rp3.000 dibayar dari hasil pekerjaan di gim. Pembelian menghasilkan konfirmasi dan mengurangi saldo. Belum ada efek lapar atau stamina.

Dompet v5 menyalin simpanan v1–v4 saat pertama kali dibuka, lalu mencatat jumlah setiap makanan yang dibeli. Saldo berkurang sesuai harga, penghasilan misi, rating, garasi dan riwayat perjalanan tetap. Simpanan lama tidak dihapus. Lanjutkan bermain di versi terbaru agar progres konsisten.

Jalankan `WARUNG=pc SHOTS=screenshots/warung-pc node journey.mjs` dan `WARUNG=touch SHOTS=screenshots/warung-touch node journey.mjs` setelah build dan server aktif. Keduanya memeriksa pintu, perabot, kasir, saldo kurang, pembatalan, pembayaran, keluar, kembali ke kendaraan dan muat ulang di Chromium. Uji HTML mandiri dengan `OFFLINE=1 WARUNG_ONLY=1 TEST_DPR=.33 node smoke.mjs`. Chromium menerima HTML dari hasil build melalui Playwright dengan jaringan dimatikan. Kebijakan cloud memblokir pembukaan langsung lewat `file://`. iPhone 14 Pro fisik belum diuji.

## Tahap 6A • Fasad dan kehidupan kota

![Pembeli di bawah lampu angkringan](docs/verifikasi/kota-6a/lapak/malam.jpg)

Coba **M → City Walk** untuk melihat koridor pertokoan. Dari Ngarsopuro, ikuti trotoar menuju Pasar Pon. Atur jam ke 18.40 untuk melihat suasana saat lampu menyala.

Versi web dan HTML offline memuat etalase berlapis, rak buku, pajangan kain batik, perlengkapan kedai, ornamen kayu dan detail jendela di Jl. Slamet Riyadi. Interior terlihat dari luar. Detail kecil dikelompokkan dalam petak 32 m dengan jangkauan lebih pendek pada profil ponsel dan kualitas rendah. Desain merupakan ilustrasi berdasarkan tapak yang sudah ada di gim.

Sepuluh lapak di koridor menyajikan soto, serabi, es dawet, sate buntel, wedang, nasi kucing, timlo, nasi liwet, jadah bakar dan leker. Papan menu menggunakan satu tekstur bersama. Lampu gantung mengikuti jam lampu toko. Nama dan posisi lapak merupakan ilustrasi.

Pedagang mengaduk isi mangkuk atau menyiapkan bungkusan. Pengunjung memesan, melihat ponsel, minum atau menikmati sate. Di dekat kamera, beberapa warga mengenakan kemeja bermotif kawung, kerudung atau membawa tas belanja. Lampu toko dan jalan juga menerangi warga saat malam. Semua motif dan gerak tambahan dibuat di kode.

[Pratinjau Danar Hadi](docs/verifikasi/kota-6a/batik.jpg) · [Pratinjau toko buku](docs/verifikasi/kota-6a/buku.jpg) · [Gambar sebelum dan sesudah serta tabel performa](docs/verifikasi/kota-6a)

Jalankan `npm run build`, `npm start` dan di terminal lain `SOLAR=street QUALITY=high TEST_DPR=.62 SHOTS=screenshots/6a node journey.mjs`. Pratinjau ini memakai kamera uji. Tambahkan `STALLS=1` untuk memeriksa sepuluh lapak, pembeli, penyajian dan lampu malam. Di profil ponsel, mobil dan motor NPC memakai bentuk sederhana untuk bayangan. Marka dan detail tipis di dinding tetap terlihat tanpa menggandakan bayangan permukaan. Uji Ultra di Chromium untuk mobil dan dua kamera kereta lulus dengan 235 panggilan dan 250.803 segitiga untuk bayangan pada setiap kamera. Pengukuran ini tidak menunjukkan FPS ponsel fisik.

## Tahap 5E • Suara lingkungan nyata

Sebelas potongan [rekaman CC0 dan kredit sumber](assets/CREDITS.txt) menambah suara angin di pepohonan, kicau burung, serangga, lalu lintas, pasar, stasiun, gerimis, hujan deras, hujan di kabin, jalan basah dan percikan. Rekaman berasal dari berbagai negara, termasuk suasana pasar di Sri Lanka dan Stasiun Euston di London. Desis ban dan percikan memadukan rekaman kendaraan lewat saat hujan dengan suara air.

**Tekan V atau ikon pengeras suara** untuk mengaktifkan audio. Coba **2 → M → Pasar Gede**, putar kamera dan bandingkan dengan **Stasiun Solo Balapan** saat malam. Volume mengikuti jarak dan arah kamera di enam pasar dan enam stasiun. Burung lebih aktif saat pagi, serangga muncul saat gelap, keramaian pasar mereda menjelang malam. Posisi kendaraan sekitar turut mengatur suara lalu lintas.

Tekan **3** lalu **C** di Sport GT untuk mendengar hujan di dalam kabin. Suara luar lebih redup di kabin tertutup, termasuk BST dan Batara Kresna. Desis ban mengikuti kecepatan dan sisa air di jalan. Di ruas utama Jl. Slamet Riyadi, percikan mengikuti tekstur genangan.

[Dengarkan demo stereo 29 detik](https://raw.githubusercontent.com/Puckymax/Numpak-Opo/main/docs/verifikasi/suara-5e/demo.mp3) · [Panduan, gambar dan hasil uji](docs/verifikasi/suara-5e)

**Rilis 5E** • Sebanyak 176 tes otomatis lulus, termasuk dua uji audio Chromium. Regresi umum HTML tanpa jaringan lulus dan 39 gambar ditinjau. Berkas 22.431.105 byte cocok dengan hasil build, termasuk 65 aset yang memuat 58 MP3, lima font tambahan dan kredit lisensi.

Uji web dan HTML tanpa jaringan di Chromium mengonfirmasi pemutaran rekaman di Pasar Gede, Solo Balapan dan Sport GT saat hujan. Uji klakson 12 moda lulus setelah penyesuaian [bilah kontrol 320 piksel](docs/verifikasi/suara-5e/kontrol-320.jpg). Penilaian dengan speaker atau headphone fisik masih diperlukan.

## Tahap 5D • Cuaca dinamis

Tekan **6**, pilih **Jeda → Atur cuaca** atau tahan ikon cuaca selama setengah detik. Pilih **Cerah**, **Berawan**, **Mendung**, **Gerimis**, **Hujan deras** atau **Otomatis**, lalu tekan **Terapkan**.

- **Manual** mengubah cuaca secara bertahap. Dari cerah ke hujan deras memerlukan 12 detik. Awan datang lebih dulu, lalu jarak pandang berkurang dan air mulai menggenang.
- **Otomatis** ditandai huruf **A** pada ikon cuaca. Satu langkah perubahan berlangsung 12 detik dengan jeda acak 8–24 detik. Setelah hujan deras cuaca berangsur cerah. Cuaca mengikuti waktu bermain aktif, termasuk ketika jam visual dibekukan.
- **Pintasan cepat** tetap tersedia. Ketuk singkat ikon cuaca atau tekan **1** untuk cerah, **2** untuk pagi dan **3** untuk hujan langsung dengan jalan basah. Pintasan menghentikan siklus otomatis. Gim mulai dengan cuaca cerah saat halaman dimuat ulang.

Coba **5 → Malam → Terapkan** kemudian pilih **Hujan deras** lewat panel **6**. Perhatikan sorot lampu di genangan, lalu pilih **Cerah**. Air di jalan surut hingga 36 detik setelah hujan berhenti. Indikator hujan dan jalan basah menunjukkan nilai simulasi. Di Sport GT, tekan **C** untuk melihat wiper menyesuaikan intensitas hujan.

[Galeri dan hasil pengujian cuaca](docs/verifikasi/cuaca-5d) · [Panel PC](docs/verifikasi/cuaca-5d/panel-pc.jpg) · [Panel sentuh](docs/verifikasi/cuaca-5d/panel-393.jpg)

![Hujan malam di Ngarsopuro](docs/verifikasi/cuaca-5d/malam.jpg)

**Rilis 5D** • 169 tes otomatis termasuk audio lulus. Regresi umum HTML offline dan rotasi sentuh lulus di Chromium. HTML 20.827.261 byte identik dengan build, dengan 54 aset termasuk 47 MP3 ditambah lima font. Perubahan cuaca menggunakan satu peta dasar langit dan menyesuaikan jumlah tetes. Pengukuran siang dan malam menunjukkan jumlah panggilan render yang sama dengan 5C pada Low hingga Ultra. Hasil Full HD dan sentuhan berasal dari emulasi. FPS ponsel fisik dan pembukaan langsung melalui `file://` belum terverifikasi.

## Tahap 5C • Lalu lintas

**Rilis 5C teruji di Chromium** • 164 tes otomatis termasuk audio, empat tingkat grafis, rotasi sentuh dan regresi umum HTML tanpa jaringan sudah diperiksa. Lihat [45 gambar dan pengukuran](docs/verifikasi/lalu-lintas-5c). Berkas 20.817.976 byte identik dengan build. Seluruh 54 aset, termasuk 47 MP3, serta lima font telah diverifikasi. Uji sentuh memakai emulasi. Pembukaan langsung lewat `file://` diblokir Chromium Cloud dan iPhone fisik belum diuji. [Unduh rilis 5B sebelumnya](https://github.com/Puckymax/Numpak-Opo/raw/0dd6a3891db7992858b8e910f29ef8d876ee3c37/docs/Numpak-Opo.html).

Coba **5 → Malam → Terapkan**, lalu **3** untuk hujan di Jalan Slamet Riyadi. Sorot mobil dan bus menyala bertahap menjelang malam dan saat hujan. Lampu depan motor tetap redup pada siang cerah. Pantulan di aspal mengikuti posisi lampu, arah pandang, riak dan sisa air setelah hujan.

Lampu rem mobil, motor dan bus NPC merespons perlambatan dan antrean. Bus memberi sein kiri saat mendekati halte dan kanan sebelum berangkat. Ketika damkar mendekat dari belakang dengan sirene aktif (**H**), mobil dan motor searah memberi isyarat sebelum bergeser sedikit ke kiri dalam lajur, kemudian kembali setelah sirene menjauh.

[Galeri 5C dan cara menguji](docs/verifikasi/lalu-lintas-5c) · [Lampu rem](docs/verifikasi/lalu-lintas-5c/rem.jpg) · [Sein saat memberi jalan kepada damkar](docs/verifikasi/lalu-lintas-5c/sein-kiri.jpg)

![Sorot dan pantulan di dekat Ngarsopuro](docs/verifikasi/lalu-lintas-5c/hujan.jpg)

## Tahap 5B • Lampu malam Kota Solo

Tekan **5 → Malam → Terapkan**. Tekan **3** untuk mencoba hujan. Coba juga senja dengan laju **120×**. Lampu di Slamet Riyadi, City Walk, Keraton, Pasar Gede, Manahan, The Heritage Palace dan sejumlah stasiun mengikuti ketinggian matahari. Saat hujan lampu mulai menyala lebih awal. Lampu etalase dan jendela meredup larut malam. Jadwal dan intensitas merupakan simulasi.

[Galeri malam dan cara menguji 5B](docs/verifikasi/lampu-5b) · [Pasar Gede](docs/verifikasi/lampu-5b/pasar-gede.jpg) · [Keraton](docs/verifikasi/lampu-5b/keraton.jpg) · [Hujan di Ngarsopuro](docs/verifikasi/lampu-5b/hujan-ngarsopuro.jpg)

![Jalan Slamet Riyadi pukul 21.00](docs/verifikasi/lampu-5b/malam.jpg)

Warna pantulan mengikuti sumber cahaya di sekitar permukaan basah. Arah pandang, kekasaran dan riak hujan memengaruhi bentuknya. Peta cahaya lokal dan satu kelompok pijar menggantikan kebutuhan menghitung ratusan lampu dinamis per permukaan. Bayangan tiap lampu tidak dihitung secara terpisah.

**Rilis 5B** • 159 tes otomatis termasuk audio lulus. Regresi umum HTML offline lulus dengan 39 tangkapan layar yang ditinjau. HTML mandiri 20.808.826 byte, 54 aset termasuk 47 MP3 dan lima font terverifikasi. Pada posisi awal di Chromium, jumlah panggilan render naik dari 587 saat siang menjadi 588 saat malam di Low, Medium, High dan Ultra. Lihat [26 tampilan dan hasil pengukuran](docs/verifikasi/lampu-5b). Uji sentuh dilakukan lewat emulasi tanpa jaringan. Pembukaan langsung melalui `file://` dan performa ponsel fisik belum diuji.

## Tahap 5A • Waktu dan matahari di Solo

[Galeri 20 tampilan dan hasil uji 5A](docs/verifikasi/waktu-5a)

![Matahari terbenam di Solo](docs/verifikasi/waktu-5a/terbenam-langit.jpg)

Tekan **5** atau ketuk jam untuk memilih pagi, siang, senja, malam atau menit tertentu. Pilih laju 0× (beku), 1×, 15×, 30×, 60× atau 120×. Permainan baru dimulai pukul 08.00 pada laju 30× sehingga satu hari berlangsung 48 menit bermain aktif. Pilihan WIB sekarang mengambil waktu saat ini dan mengatur laju 1×. Jam visual tersimpan terpisah dari dompet, misi harian dan waktu dinas.

Jam visual memakai WIB dan koordinat acuan peta Solo (7,57° LS, 110,82° BT). Rumus pendekatan [NOAA](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) memperkirakan arah matahari, elevasi, terbit, tengah hari surya dan terbenam dari tanggal simulasi. Waktu terbit dan terbenam memakai horizon datar. Bangunan, pepohonan dan kondisi atmosfer bisa memengaruhi kapan matahari terlihat.

Cahaya langsung, bayangan, kabut, pantulan, warna langit dan bintang mengikuti jam visual. Lampu depan kendaraan bermotor pemain mulai menyala saat matahari rendah atau hujan. Sejak 5D, panorama dasar disiapkan sekali dan lapisan awan bergerak mengikuti cuaca.

Uji pergantian hari di `daily.test.mjs` memeriksa bahwa melintasi tengah malam pada 120× dan memuat ulang gim mempertahankan kendaraan karier serta bonus yang belum diklaim.

Regresi 5A lulus di Chromium dengan 39 gambar HTML offline. Uji karier dan misi harian mengonfirmasi saldo Rp177.000 sesudah muat ulang dan klaim tunggal. Gunakan `SOLAR=city SHOTS=screenshots/kota node journey.mjs` untuk membandingkan lokasi dengan sudut kamera tetap.

## Tahap 4J • Dealer kendaraan dan garasi pribadi

Sejak 6B, dompet v5 menyalin data versi sebelumnya tanpa menghapusnya. Saldo, hadiah misi, bintang dan lima transaksi terakhir tetap tersedia. Harga simulasi mengikuti skala upah di dalam gim. Sepeda menjadi kendaraan awal gratis. Pembelian menyimpan kepemilikan dan memotong saldo dalam satu penulisan tanpa mengurangi penghasilan misi.

Buka **G** atau ketuk **Garasi**. Ada tiga pilihan.

- **Mode bebas** menyediakan semua kendaraan. Pilih satu untuk kembali berkendara tanpa syarat kepemilikan. Koleksi tetap tersimpan.
- **Garasi pribadi** menampilkan kendaraan milikmu. Pilih kendaraan untuk mengaktifkan mode karier. Gim mengingat pilihan ini saat dimuat ulang. Kendaraan dinas tersedia selama bekerja.
- **Dealer** menampilkan model dari harga termurah. Buka satu model, seret untuk memutar, gulir untuk memperbesar, gunakan A/D atau panah layar untuk membandingkan. Periksa harga, kecepatan maksimum, akselerasi dan saldo. Tekan **Beli kendaraan**, periksa sisa saldo lalu pilih **Ya, beli**. Pilih **Pakai di karier** untuk langsung berkendara. Jika uang belum cukup, tombol menampilkan kekurangannya.

| Kendaraan | Harga gim | Kendaraan | Harga gim |
| --- | ---: | --- | ---: |
| Sepeda | Gratis | Truk Bak | Rp460.000 |
| Skateboard | Rp25.000 | Truk Tangki | Rp540.000 |
| Becak Solo | Rp60.000 | Motor Balap | Rp650.000 |
| Motor Bebek | Rp95.000 | Damkar | Rp850.000 |
| Motor Matic | Rp125.000 | Excavator | Rp980.000 |
| Motor Mberr | Rp285.000 | Sport GT | Rp1.250.000 |
| Motor Trail | Rp325.000 | Truk Boks | Rp390.000 |

Gunakan browser dan alamat gim yang sama untuk melanjutkan simpanan lokal. Jika penyimpanan diblokir, perubahan hanya berlaku selama sesi berjalan. Semua harga dan spesifikasi merupakan nilai permainan.

**[Galeri 19 tangkapan layar dan pengujian 4J](docs/verifikasi/dealer-4j)** • Lihat katalog, konfirmasi, koleksi pribadi dan perbandingan tampilan PC dengan emulasi sentuh.

![Motor Matic di dealer 360°](docs/verifikasi/dealer-4j/pc/matic.jpg)

## Tahap 4I • Misi harian

Hari berganti pukul 00.00 WIB sesuai jam perangkat. Selesaikan pekerjaan berbayar dari tiga profesi berbeda dan kumpulkan Rp100.000 dari pekerjaan untuk mendapat bonus Rp20.000. Masing-masing dari delapan profesi memberi Rp2.500 untuk penyelesaian pertama hari itu. Pekerjaan berulang tetap menambah penghasilan. Mulai hari kedua berturut-turut, bonus tambahan naik Rp5.000 per hari hingga Rp30.000. Hadiah yang belum diambil tetap tersedia setelah pergantian hari.

Dompet v5 menyalin saldo, jumlah perjalanan, bintang dan lima transaksi terakhir dari versi lama tanpa menghapusnya. Transaksi lama tidak dihitung sebagai misi baru. Hadiah tidak menambah penghasilan misi, jumlah perjalanan atau bintang.

Tekan **4 → Misi harian** atau ketuk **Pekerjaan → Misi harian**. Pilih profesi dari panel. Tanda centang menunjukkan profesi yang sudah menghasilkan uang hari ini. Titik kuning di tombol Pekerjaan menandakan ada hadiah. **Klaim** memindahkan seluruh bonus yang tersedia ke saldo. Kamu boleh mengambil sebagian hadiah lebih awal dan kembali setelah menyelesaikan pekerjaan lain.

Setoran upah dan klaim tersimpan otomatis di browser yang sama. Jika penyimpanan ditolak, panel memberi peringatan dan progres baru hanya berlaku selama sesi berjalan. Gunakan jam perangkat yang benar.

**[Galeri 10 tangkapan layar dan hasil uji 4I](docs/verifikasi/misi-4i)** • Di Chromium PC, becak, excavator dan pengiriman truk menghasilkan Rp149.500. Klaim Rp27.500 membuat saldo menjadi Rp177.000 dan tetap tersimpan setelah muat ulang. Emulasi sentuh menggunakan data contoh tiga hari dan jam simulasi untuk menguji pergantian hari.

![Panel misi harian setelah menyelesaikan tiga jenis pekerjaan](docs/verifikasi/misi-4i/target.jpg)

## Tahap 4H • Pengiriman barang

Garasi **G** menyediakan Truk Boks dan Truk Bak untuk perjalanan bebas. Gunakan **T** untuk melihat model 360° dan **C** untuk berpindah ke kabin. Keduanya memakai rekaman mesin, roda dan klakson truk tangki yang sudah tersedia.

1. Pilih **4 → Pengiriman barang · Truk**, rute lalu **Ke gudang**. Tekan **B** atau ketuk panel pengiriman untuk memuat. Excavator otomatis mengisi bak pasir atau kerikil.
2. Tahan **W / ▲** untuk maju dan **S / ▼** untuk mengerem. Selama kontrak, kemudi mengikuti jalur di radar. **A/D** atau panah samping menggeser posisi truk hingga 1,25 m. Lepaskan untuk kembali ke tengah jalur. Beban lebih berat memperlambat akselerasi dan memperpanjang pengereman.
3. Rem saat petunjuk muncul. Berhenti dalam 6 meter terakhir lalu tekan **B** atau ketuk panel untuk membongkar. Upah masuk sekali setelah bongkar selesai. **4** atau tombol Pekerjaan membuka status dan pembatalan tanpa bayaran.

Bilah di bawah panel menunjukkan jarak yang sudah ditempuh. Saat bongkar muat, panel menampilkan persentase pekerjaan. Palet bergerak melalui pintu belakang truk boks. Bak truk terangkat untuk menumpahkan pasir atau kerikil di depot.

Upah dasar ditambah Rp200 per persen kondisi dan Rp15.000 jika selesai tepat waktu. Benturan pada kecepatan mulai 2 m/dtk mengurangi kondisi 10 poin, mulai 7 m/dtk mengurangi 20 poin. Menabrak batas akhir gudang juga dapat merusak barang. Gunakan versi 4H atau lebih baru untuk membaca transaksi truk.

| Koridor simulasi | Barang | Truk | Beban | Jarak | Target waktu | Maksimum |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Gading → Solo Baru | Batik | Boks | 1,2 t | 1.655 m | 2:45 | Rp70.000 |
| Kartasura → Kerten | Mebel | Boks | 2,4 t | 5.680 m | 7:50 | Rp95.000 |
| Solo Baru → Sukoharjo | Pasir | Bak | 5 t | 9.060 m | 13:10 | Rp120.000 |
| Sukoharjo → Nguter | Sembako | Boks | 3,2 t | 8.385 m | 11:20 | Rp110.000 |
| Nguter → Wonogiri | Kerikil | Bak | 6 t | 9.350 m | 14:10 | Rp125.000 |

Jarak diukur sepanjang garis tengah jalan. Jalur berasal dari data [© kontributor OpenStreetMap](https://www.openstreetmap.org/copyright) yang sudah ada di `assets/solo.json` (ODbL). `python3 freight_routes.py` menghasilkan ulang `src/freight-paths.json` tanpa internet. Lokasi gudang, arah perjalanan, beban dan tarif adalah simulasi.

**[Galeri 31 tangkapan layar dan hasil uji 4H](docs/verifikasi/truk-4h)** • Kelima pengiriman sejauh 34,13 km selesai tepat waktu tanpa kerusakan di Chromium PC. Setelah gim dimuat ulang, saldo Rp520.000 dan kelima transaksi tetap tersimpan. Emulasi sentuh Gading–Solo Baru menghasilkan Rp70.000. HTML offline diuji di empat ukuran layar. Uji fisik iPhone masih tertunda.

![Excavator memuat pasir di Solo Baru](docs/verifikasi/truk-4h/excavator.jpg)

## Tahap 4G • Operator alat berat

Buka **Pekerjaan** dengan tombol **4** atau ketuk ikon dompet. Pilih **Alat berat → lokasi → Mulai kerja**. Excavator langsung berada di lokasi simulasi dan rantainya terkunci selama kontrak. Ikuti tombol kuning di layar.

1. Tahan **Q** untuk memutar kabin ke kiri atau **E** ke kanan sampai lengan mengarah ke tumpukan. Di Solo Baru, tumpukannya di kanan.
2. Tahan **K** untuk menurunkan lengan. Tekan **B** sekali saat petunjuk **Gali material** muncul.
3. Tahan **J** untuk mengangkat muatan. Putar ke bak biru dengan **E** atau **Q**, lalu tekan **B** sekali untuk menuang. Ulangi sampai target terpenuhi.

Tekan **C** atau ketuk ikon kamera untuk beralih ke pandangan atas. Tekan **4** atau ketuk panel lokasi untuk memeriksa target, melanjutkan, atau membatalkan. Setelah kontrak selesai atau dibatalkan, kamu bisa mengemudikan excavator kembali. Penggalian hanya berlaku pada tumpukan kontrak. Permukaan peta tetap sama.

| Lokasi simulasi | Material | Muatan | Upah dasar | Target waktu | Maksimum |
| --- | --- | ---: | ---: | ---: | ---: |
| Kartasura | Pasir | 2 | Rp40.000 | 40 dtk | Rp70.000 |
| Solo Baru | Tanah merah | 3 | Rp55.000 | 55 dtk | Rp90.000 |
| Nguter | Kerikil | 4 | Rp70.000 | 70 dtk | Rp110.000 |

Dompet menerima upah setelah tuangan terakhir. Setiap muatan bernilai Rp5.000 di atas upah dasar. Selesai tepat waktu dan memakai B tanpa salah masing-masing memberi Rp10.000 dan satu bintang tambahan dari tiga bintang dasar. Pembatalan tidak menghasilkan upah. Dompet menyimpan transaksi selesai secara lokal. Gunakan versi 4G atau lebih baru untuk membaca transaksi operator.

**[Galeri dan hasil uji 4G](docs/verifikasi/operator-4g)** • Di Chromium PC, sembilan muatan menghasilkan Rp270.000 dan tiga transaksi bintang lima. Emulasi sentuh Kartasura menghasilkan Rp70.000. Uji dompet dengan enam transaksi damkar dan operator memulihkan saldo Rp515.000 dan lima transaksi terakhir. HTML mandiri diuji tanpa jaringan pada empat ukuran layar. Pengujian fisik iPhone masih tertunda.

![Excavator menuang pasir di Kartasura](docs/verifikasi/operator-4g/tuang.jpg)

## Tahap 4F • Pemadam kebakaran

Tekan **4 → Pemadam kebakaran** atau buka menu **Pekerjaan** di layar sentuh. Pilih salah satu panggilan simulasi di koridor Jl. Slamet Riyadi.

1. Ikuti penanda menuju lokasi. Tekan **H** untuk sirene. Berhenti dalam radius 8 m lalu tekan **X** atau ketuk **Turun**.
2. Dekati api hingga 18 m, paling jauh 22 m dari mobil. Tahan **B** atau **Semprot**. Jika tangki 360 L kosong, kembali hingga 6 m dari mobil dan tahan tombol yang sama selama 3 detik.
3. Setelah api padam, dekati setiap warga hingga 4 m. Tekan **X** atau ketuk **Evakuasi**. Gaji masuk ke dompet setelah semua warga aman. Tekan **4** untuk melihat status atau membatalkan tanpa bayaran.

| Panggilan simulasi | Warga | Air | Target respons | Gaji maksimum |
|---|---:|---:|---:|---:|
| Gerobak Sriwedari | 1 | 210 L | 35 dtk | Rp60.000 |
| Lapak kayu Slamet Riyadi | 2 | 330 L | 65 dtk | Rp85.000 |
| Kios Gladag | 2 | 540 L | 95 dtk | Rp100.000 |

Di luar gaji pokok, kamu mendapat Rp10.000 per warga, Rp12.000 jika turun tepat waktu dan Rp6.000 jika selesai selambatnya 60 detik setelah target respons. Pastikan memakai versi 4F atau lebih baru untuk membaca transaksi damkar.

**[Galeri dan hasil uji 4F](docs/verifikasi/damkar-4f)** • Tiga panggilan di Chromium menghasilkan Rp245.000 untuk lima warga selamat. Uji sentuh Gladag memakai emulasi Chromium. Rilis 4F saat itu berukuran 20.697.406 byte.

![Petugas menyemprot api di Sriwedari](docs/verifikasi/damkar-4f/selang.jpg)

## Tahap 4E • Kurir

Tekan **4 → Kurir** atau ketuk **Pekerjaan → Kurir**. Pilih rute, periksa urutan alamat, lalu pilih **Mulai kirim**. Boks oranye terpasang pada Motor Bebek jika aktif. Untuk kendaraan lain, kamu mendapat pinjaman Motor Matic.

1. Ikuti garis toska menuju toko. Berhenti dalam radius 8 m dan tekan **B** atau ketuk **Ambil** untuk memuat semua paket.
2. Ikuti garis kuning ke alamat aktif. Berhenti dan tekan **B** atau ketuk **Antar** di tiap alamat. Jumlah paket di motor berkurang setelah serah terima.
3. Gunakan **M** untuk melihat peta dan **4** untuk memeriksa daftar tujuan serta kondisi paket. Membatalkan rute, termasuk setelah sebagian paket diserahkan, tidak menghasilkan bayaran.
4. Sesudah alamat terakhir, periksa laporan dan **Riwayat dompet**. Saldo tersimpan di browser bila penyimpanan tersedia. Rute yang belum selesai hilang saat memuat ulang halaman. Gunakan versi 4E atau lebih baru untuk membaca transaksi kurir.

| Toko dan tujuan | Barang | Jarak | Maksimum |
| --- | --- | ---: | ---: |
| Sekutu → Bobopod | Kopi | 137 m | Rp8.500 |
| Kayu Manis → Pasar Pon → Masdon Library | Makan siang | 321 m | Rp12.500 |
| Sami Luwes → Ngarsopuro → Gladag | Belanjaan | 1.226 m | Rp21.500 |
| Gramedia → Danar Hadi → Ngarsopuro → Masdon Library | Buku | 977 m | Rp21.000 |

Tarif gim Rp5.000 ditambah Rp500 per 50 m jarak rute yang dibulatkan ke atas. Bonus Rp2.000 per paket utuh berkurang Rp400 untuk setiap penurunan kondisi sebesar 20 poin akibat benturan mulai 2 m/s, maksimal sekali tiap dua detik. Paket yang telah diterima tidak terkena benturan berikutnya. Jarak mengikuti lajur pengiriman di Jl. Slamet Riyadi. Kilat Solo, pesanan dan tarif adalah simulasi.

**[Galeri dan hasil uji 4E](docs/verifikasi/kurir-4e)** • Empat rute dengan delapan paket utuh menghasilkan Rp63.500 dalam uji Chromium PC. Uji terpisah dengan mobil berhenti di lajur mengonfirmasi bahwa benturan hanya menurunkan kondisi muatan yang masih dibawa.

Seluruh 124 tes otomatis lulus, termasuk audio offline. Uji web dan HTML tanpa jaringan lulus di Chromium. Kontrol sentuh diuji lewat emulasi. HTML 4E identik dengan build 20.671.954 byte dan memuat 54 aset termasuk 47 MP3 serta lima font tambahan.

![Motor Matic Kilat Solo membawa tiga paket buku dari Gramedia](docs/verifikasi/kurir-4e/muatan.jpg)

## Tahap 4D • Ojek online

Tekan **4 → Ojek online** atau ketuk **Pekerjaan → Ojek online**. Pilih salah satu dari lima order di Jl. Slamet Riyadi. Motor Bebek yang aktif ikut ke lokasi jemput. Untuk kendaraan lain, kamu mendapat pinjaman Motor Matic. Tarif tetap Rp7.500–Rp16.500 berlaku dalam gim dan semua order dapat dimainkan tanpa internet.

1. Ikuti garis toska di peta mini. Berhenti dalam radius 8 m dari lingkaran jemput lalu tekan **B** atau ketuk **Jemput**.
2. Setelah penumpang naik, ikuti garis kuning. Berhenti di tujuan dan tekan **B** atau ketuk **Antar**. Penilaian dimulai sejak penumpang naik. Benturan dan memutar lebih dari 35% menurunkan nilai. Tip Rp2.000 untuk lima bintang dan Rp1.000 untuk empat.
3. Tekan **4** untuk melihat status atau membatalkan tanpa bayaran. **M** membuka peta tanpa pindah lokasi selama order aktif. Selesaikan atau batalkan order sebelum berganti moda.
4. Periksa **Riwayat** untuk lima transaksi terbaru. Saldo disimpan di browser jika penyimpanan tersedia. Gunakan versi 4D atau lebih baru untuk membaca transaksi ojek. Order yang belum selesai tidak diteruskan saat halaman dimuat ulang.

**[Galeri dan hasil uji 4D](docs/verifikasi/ojek-4d)** • Kelima order lulus di Chromium PC. Emulasi sentuh juga lulus dari Ngarsopuro ke Masdon Library. HTML mandiri diuji tanpa jaringan pada empat ukuran layar. Pengujian iPhone fisik masih ditunda. Salinan offline 4D identik dengan build 20.660.315 byte. Verifikasi mencakup 54 aset termasuk 47 MP3 dan lima font tambahan.

![Motor Matic dengan penumpang ojek di Ngarsopuro](docs/verifikasi/ojek-4d/melaju.jpg)

## Tahap 4C • Masinis Batara Kresna

Tekan **4 → Masinis** atau **N → Dinas masinis**. Pilih arah dan jenis perjalanan. Dinas selalu dimulai dari stasiun pertama pada rute yang dipilih. Selesaikan pekerjaan becak lebih dulu.

Tunggu delapan detik sampai penumpang naik. Tekan **K** atau ketuk **Tutup pintu**, lalu tahan **W / Maju**. Pintu memerlukan satu detik untuk menutup. Setelah kereta bergerak, tekan **L / Kunci Maju** untuk melepas tombol Maju di ruas panjang. Tekan L lagi untuk melepas kunci. Mengerem, tiba di peron, membatalkan dinas atau berpindah jendela juga melepasnya. Kereta berhenti otomatis di peron. Ulangi di setiap keberangkatan. Untuk pulang pergi, kabin aktif berganti setelah 12 detik di ujung lintasan. Tunggu sampai tombol pintu aktif kembali.

Tekan **N** atau ketuk **Dinas** untuk memeriksa waktu, ruas yang selesai dan perkiraan gaji. **H**, **E** dan **X** juga membuka status. Untuk beralih peran atau turun lebih awal, batalkan dinas dan konfirmasi. Pembatalan atau memuat ulang halaman saat dinas berlangsung tidak menghasilkan gaji.

Gaji dibayarkan satu kali setelah penumpang turun selama 4,5 detik di stasiun akhir. Saat pulang pergi, gaji baru dibayarkan setelah kembali ke asal. Buka **Riwayat** untuk melihat lima transaksi terakhir dari semua pekerjaan. Gunakan versi terbaru setelah menerima gaji masinis karena versi lama belum mengenali transaksi ini.

| Tugas | Perjalanan | Target simulasi | Gaji maksimum |
| --- | --- | --- | --- |
| Lintas kota | Purwosari → Solo Kota | 10 menit | Rp90.000 |
| Antarkota | Purwosari → Wonogiri atau sebaliknya | 50 menit | Rp250.000 |
| Pulang pergi | Mulai dari Purwosari atau Wonogiri | 100 menit | Rp500.000 |

Gaji simulasi terdiri dari gaji pokok, Rp5.000 per ruas antarstasiun, bonus tepat waktu dan bonus kenyamanan. Setiap penggunaan rem darurat mulai 4 m/s mengurangi satu bintang hingga minimum satu. Bonus kenyamanan penuh untuk lima bintang, separuh untuk empat dan nol di bawahnya. Rem biasa dan bantuan rem otomatis tidak mengurangi bintang.

**[Galeri dan panduan uji 4C](docs/verifikasi/masinis-4c)** • 117 tes otomatis lulus. Perjalanan PC menghasilkan Rp90.000 dan simulasi pulang pergi dengan kontrol sentuh menghasilkan Rp500.000 sekali setelah kembali. Jam simulasi dipercepat. HTML mandiri versi 4C berukuran 20.648.905 byte, identik dengan hasil build. Sebanyak 54 aset termasuk 47 MP3 serta lima font telah diverifikasi.

## Tahap 4B • Shift sopir Batik Solo Trans

[Galeri 21 gambar](docs/verifikasi/bst-4b) · [Mulai shift](docs/verifikasi/bst-4b/shift.jpg) · [Gaji](docs/verifikasi/bst-4b/gaji.jpg) · [Potongan](docs/verifikasi/bst-4b/potongan.jpg) · [Lanskap kecil](docs/verifikasi/bst-4b/gaji-568.jpg)

![BST 01 menuju Radya Pustaka](docs/verifikasi/bst-4b/jalan.jpg)

Dompet pemain v2 menyatukan pendapatan becak dan BST. Saat pertama kali dibuka dengan asal halaman yang sama, saldo, jumlah perjalanan, bintang dan lima transaksi terakhir dari v1 disalin. Kunci lama dipertahankan. Setiap transaksi menyimpan jenis pekerjaan dan nilai saat perjalanan selesai.

Aturan simulasi BST 01 memakai gaji pokok Rp25.000, Rp2.500 per penumpang, bonus Rp10.000 untuk rute lengkap dalam 4 menit 30 detik dan bonus kenyamanan Rp5.000 atau Rp2.500 untuk lima atau empat bintang. Dua penumpang sudah duduk, satu lagi naik di setiap halte keberangkatan yang dilayani. Satu shift penuh mengantar enam orang dan menghasilkan maksimal Rp55.000.

Melewatkan halte mengurangi pendapatan Rp5.000, satu bintang dan bonus ketepatan waktu. Benturan mengurangi Rp7.500 dan dua bintang. Pengereman keras mengurangi satu bintang. Penghasilan tidak bisa negatif. Uji dengan `node --test bus.test.mjs economy.test.mjs exchange.test.mjs`.

**Mulai shift** • Tekan **Y → Shift sopir** atau **4 → BST 01**, lalu pilih **Mulai shift dari Sriwedari**. Tahan **W / Maju** untuk berangkat. Gunakan **Y** untuk melihat status, melewati halte antara atau membatalkan shift tanpa bayaran. Tunggu penumpang turun di Gladag agar laporan gaji muncul. Mode pengemudi bebas dan penumpang tetap tersedia. Selesaikan pekerjaan becak dan pastikan kendaraanmu tidak menghalangi lajur BST sebelum memulai.

**Waktu antrean** • Saat kamu menahan Maju dan kendaraan di depan atau lampu lalu lintas membatasi laju bus, target bertambah menurut waktu yang hilang. Sepuluh detik mengantre pada separuh kecepatan maksimum memberi tambahan lima detik. Berhenti di halte, melepas Maju dan mengerem sendiri tidak menambah waktu.

Setelah build dan `npm start`, jalankan `SHIFT=1 SHOTS=screenshots/shift node journey.mjs`. Uji Chromium dengan jam simulasi dipercepat mencakup perjalanan lima halte, pembayaran sesudah penumpang turun, riwayat campuran dan pemulihan saldo setelah memuat ulang halaman.

**Pilihan selama shift** • Tekan **Y** atau ketuk **Shift**. Halte antara bisa dilewati ketika bus sedang berjalan dan masih lebih dari 25 meter dari halte itu. Pilihan ini perlu konfirmasi. **H**, **E** dan **X** membuka status. Batalkan shift terlebih dahulu untuk berganti peran atau turun. Shift yang dibatalkan atau ditinggalkan saat memuat ulang tidak dibayar.

**Hasil uji PC** • Enam penumpang dan lima halte menghasilkan Rp55.000. Durasi 8 menit 35 detik dikurangi kompensasi antrean 4 menit 35 detik memberi waktu bersih 4 menit. Saldo uji dari 4A sebesar Rp10.000 menjadi Rp65.000. Pembatalan tidak mengubah saldo. Melewati Radya Pustaka dan mengerem keras sekali pada shift berikutnya menghasilkan tiga bintang dan Rp32.500. Saldo akhir Rp97.500 tetap sama setelah menutup laporan dan berganti peran.

**Uji sentuh** • Jalankan `SHIFT=1 SHIFT_TOUCH=1 SHOTS=screenshots/shift-touch node journey.mjs` untuk perjalanan web hingga turun di Gladag. Jalankan `OFFLINE=1 SHIFT_ONLY=1 SHOTS=screenshots/shift-off node smoke.mjs` untuk menu, panel perjalanan dan pembatalan pada HTML mandiri tanpa jaringan. Chromium mengemulasikan 393 × 793, 793 × 393, 320 × 568 dan 568 × 320. Hasil ini belum mengukur kinerja ponsel fisik.

**Rilis 4B** • HTML mandiri berukuran 20.636.634 byte dan identik dengan hasil build. Semua 54 aset termasuk 47 MP3 cocok dengan sumber. Lima font juga tertanam. Chromium Cloud memblokir `file://`, sehingga Playwright memuat isi berkas dengan jaringan dimatikan. Saldo terkait dengan browser dan asal halaman. Memindahkan HTML atau membuka versi web dapat membuat dompet tampak berbeda.

Untuk mengulang pemeriksaan setelah `npm run build`, jalankan perintah berikut. Perintah terakhir membandingkan rilis di `docs` dengan hasil build dan memeriksa aset tertanam.

```sh
OFFLINE=1 node --test *.test.mjs
OFFLINE=1 BUS_ONLY=1 TEST_DPR=.55 SHOTS=screenshots/bst node smoke.mjs
OFFLINE=1 JOBS_ONLY=1 TEST_DPR=.7 SHOTS=screenshots/becak node smoke.mjs
OFFLINE=1 SHIFT_ONLY=1 SHOTS=screenshots/shift-off node smoke.mjs
node verify-offline.mjs docs/Numpak-Opo.html
```

## Tahap 4A • Pengemudi becak dan dompet

[Galeri 11 gambar](docs/verifikasi/becak-4a) · [Rute dekat](docs/verifikasi/becak-4a/pekerjaan.jpg) · [Rute jauh](docs/verifikasi/becak-4a/jauh.jpg) · [Struk](docs/verifikasi/becak-4a/struk.jpg) · [Riwayat](docs/verifikasi/becak-4a/riwayat.jpg)

![Mengantar penumpang ke Pasar Pon](docs/verifikasi/becak-4a/antar.jpg)

Tekan **4** atau ketuk **Kerja becak** saat mengemudi. Pilih **Jarak dekat** atau **Jarak jauh**, lalu pilih baris perjalanan. Kamu langsung pindah ke pangkalan dengan penumpang di becak. Ikuti garis kuning, berhenti paling jauh 8 meter dari penanda **TURUN** dan tekan **B** atau ketuk **Antar**. Setelah menerima bayaran, pilih **Cari penumpang** atau **Jalan bebas**. Buka **Riwayat** untuk memeriksa saldo dan rata-rata penilaian. Saat mengantar, menu ini memungkinkan pembatalan tanpa bayaran.

Tarif simulasi terdiri dari Rp5.000 ditambah Rp500 per 25 meter rute yang dibulatkan ke kelipatan terdekat. Harga ditentukan sebelum berangkat. Rating awal lima bintang berkurang satu untuk setiap benturan mulai 2 m/s dengan jeda dua detik, dan satu jika jarak kayuh melebihi 135% rute. Nilai minimum satu. Tip lima bintang Rp2.000 dan empat bintang Rp1.000. Menunggu di jalan tidak mengurangi nilai.

Saldo rupiah gim, jumlah perjalanan, total bintang dan lima transaksi terakhir disimpan di localStorage setelah penumpang turun. Pekerjaan aktif tidak dipulihkan saat dimuat ulang. Jika penyimpanan diblokir, penuh atau rusak, hasil baru hanya berlaku selama sesi itu. Uji dengan `node --test economy.test.mjs transit.test.mjs`.

Setelah build, jalankan server lokal lalu `JOBS=1 SHOTS=screenshots/jobs node journey.mjs` untuk menguji pembatalan, delapan perjalanan dan pemulihan saldo setelah memuat ulang. Untuk HTML mandiri, gunakan `OFFLINE=1 JOBS_ONLY=1 SHOTS=screenshots/jobs-m node smoke.mjs`. Penyimpanan mengikuti browser dan asal halaman. Gunakan browser dan lokasi berkas yang sama. Membuka salinan baru atau menghapus data browser dapat membuat dompet tampak kosong.

**Hasil 4A** • Delapan perjalanan selesai di Chromium PC dengan kemudi, gas dan rem pada jam simulasi dipercepat. Saldo Rp110.000 dengan tip maksimum dan riwayat bertahan setelah pemuatan ulang. HTML mandiri lulus uji pemilihan rute dan pembatalan tanpa jaringan di Chromium dengan emulasi sentuh. Ukuran yang diperiksa meliputi 393 × 793, 793 × 393, 320 × 568 dan 568 × 320. Lingkungan uji memblokir pembukaan langsung melalui file:// sehingga Playwright menyajikan isi berkas. Ponsel fisik belum diuji.

## Tahap 3K • Batara Kresna

[Galeri 19 gambar PC dan sentuh](docs/verifikasi/batara) · [Sukoharjo](docs/verifikasi/batara/sukoharjo.jpg) · [Pasarnguter](docs/verifikasi/batara/pasarnguter-peron.jpg) · [Wonogiri](docs/verifikasi/batara/wonogiri.jpg) · [Palang otomatis](docs/verifikasi/batara/palang.jpg)

![Batara Kresna saat berhenti di Sukoharjo](docs/verifikasi/batara/kereta.jpg)

**N → Ke Wonogiri** memilih Purwosari → Solo Kota → Sukoharjo → Pasarnguter → Wonogiri, sekitar 36,63 km sekali jalan. **Ke Purwosari** menempuh arah sebaliknya. Pilih **Pulang pergi** di stasiun pertama lalu **Naik sebagai penumpang** atau **Jadi masinis**. Setelah 12 detik di ujung lintasan, kabin aktif berpindah. Masinis tetap perlu menahan **W** atau **Maju**. Tekan **E** untuk turun atau memesan pemberhentian. Untuk layanan lama, pilih **Lintas kota**.

Pilih stasiun dan **Jalan kaki di peron**. Turun melalui tangga di ujung peron menuju ruang tunggu. Di Wonogiri, ruang tunggu ada di seberang rel. Perhatikan kereta sebelum menyeberang. Gunakan **X** di dekat pintu untuk menunggu atau naik. Di perlintasan, tunggu lampu merah padam dan palang naik. Aktifkan suara dengan **V** untuk mendengar alarm.

Bangunan, akses, peron dan jembatan merupakan interpretasi visual. Jadwal, durasi, palang otomatis dan bunyi alarm disimulasikan. Segmen lama di Solo mengikuti penyesuaian peta gim. Dua arah memakai rel dan peron yang sama. Infrastruktur persinyalan lapangan belum diverifikasi.

Data © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0. [Rel](batara.overpassql) dan [akses jalan](batara-roads.overpassql) diambil lewat Overpass. Jalankan `python batara.py` dengan Shapely 2 setelah `wonogiri.py` untuk mengolah kedua ekstrak `batara*-osm.json.gz`. Dari ujung rel lama di Sangkrah sampai ujung rel di selatan Wonogiri, 35 ruas tersambung melalui ID simpul OSM sepanjang 31,81 km. Jarak ini mencakup rel di luar titik berhenti. Dua penanda perlintasan tanpa jalan penghubung dikecualikan.

Simulasi jarak dan pengereman diuji dengan `node --test batara.test.mjs`. Kereta berbalik dengan bertukar kabin di ujung lintasan. Sisi peron dan urutan fisik ketiga gerbong tetap sama.

Uji 3K dengan `BATARA=1 TEST_DPR=.82 SHOTS=screenshots/batara node journey.mjs` setelah build dan menjalankan server. Uji waktu simulasi memakai langkah dipercepat di antara stasiun. Untuk berkas mandiri, gunakan `OFFLINE=1 BATARA_ONLY=1 SHOTS=screenshots/rail-touch node smoke.mjs`.

Marka berhenti membantu menjaga jarak dari palang. Simulasi memperhitungkan panjang, lebar, dan sudut kendaraan saat mendekati palang. Kendaraan yang sudah di tengah perlintasan dapat keluar ketika palang mulai menutup.

**Hasil uji 3K** • 93 tes otomatis lulus. Chromium PC menyelesaikan perjalanan pulang pergi dan pengujian antarmoda. HTML tanpa jaringan lulus uji sentuh dalam emulasi 393 × 793 dan 793 × 393. Seluruh 54 aset tertanam cocok dengan berkas sumber. Performa ponsel fisik belum diuji.

## Tahap 3J • Sukoharjo–Nguter–Wonogiri

[Galeri 37 gambar PC dan sentuh](docs/verifikasi/wonogiri) · [Peta](docs/verifikasi/wonogiri/peta.jpg) · [Pasar Nguter](docs/verifikasi/wonogiri/pasar-nguter.jpg) · [Jembatan](docs/verifikasi/wonogiri/sungai.jpg) · [Pusat kota](docs/verifikasi/wonogiri/lapangan.jpg)

![Pasar Wonogiri](docs/verifikasi/wonogiri/pasar-kota.jpg)

Buka **M → Sukoharjo → Wonogiri**. Garis kuning mengikuti 19,30 km jalan dari Jl. Veteran di Sukoharjo, melewati Nguter, jembatan di jalan raya utama dan Terminal Giri Adipura, hingga Jl. Pemuda di utara Alun-Alun Giri Krida Bakti. Di tab ini tenggara berada di kanan. Sentuh jalan untuk berpindah dan membatalkan perjalanan aktif.

Pilih penanda atau tombol tujuan, lalu gunakan **X** atau **Turun** untuk berjalan. Tekan **R** lalu **X** atau pilih **Peta → Kendaraan saya** dan **Masuk** untuk kembali.

- **Pasar Nguter** punya los jamu, jahe, kunir dan rempah.
- **Terminal Giri Adipura** punya ruang tunggu dan tiga bus antarkota statis.
- **Pasar Wonogiri** punya lorong pejalan kaki, los kebutuhan harian dan pengunjung.
- **Alun-Alun Giri Krida Bakti** bisa dijelajahi dari Jl. Pemuda sampai pendopo.

Enam papan arah membantu perjalanan. Sembilan ruas jembatan pada jalur utama memiliki pagar pembatas. Di sekitar jembatan terpanjang, bentuk tepian air mengikuti aliran sungai di OSM dengan lebar perkiraan dan petak sawah simulasi.

Sembilan bidang peta menambah 2.939 ruas jalan, 1.842 tapak bangunan sekitar dari OSM serta 2.967 bidang simulasi. Cakupannya terbatas pada koridor dan pusat kota. Lebar jalan, tinggi bangunan, vegetasi, permukaan air dan tampilan lingkungan merupakan perkiraan. Jalur BST dan Batara Kresna tetap sama.

Data © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright) berlisensi [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Lihat [kueri Overpass](wonogiri.overpassql) dan [ekstrak](wonogiri-osm.json.gz). Dengan Shapely 2, jalankan `python3 wonogiri.py` setelah `sukoharjo.py`. Keduanya memakai [corridor.py](corridor.py). Berikan respons JSON mentah sebagai argumen pertama untuk menyegarkan ekstrak. Periksa kembali sambungan dan arah jalan saat mengganti data.

Jalankan `WONOGIRI=1 QUALITY=medium SHOTS=screenshots/wg node journey.mjs` setelah build dengan server lokal aktif untuk menguji perjalanan. Uji sentuh memakai `OFFLINE=1 WONOGIRI_ONLY=1 SHOTS=screenshots/wg-touch node smoke.mjs`.

**Uji 3J** • Sport GT berhasil dikemudikan di Chromium PC dari ujung rute 3I hingga Jl. Pemuda tanpa berpindah melalui peta. Pemeriksaan ruang bebas mencakup 106.050 kombinasi posisi dan kendaraan sepanjang jalur, ditambah sepuluh kendaraan pada setiap titik kedatangan. Pemain turun, berjalan masuk, kembali dan naik mobil di empat lokasi. Uji ulang perjalanan 3A–3I serta perpindahan antarmoda lulus. Build dan 88 tes otomatis lulus, termasuk pemeriksaan 47 rekaman MP3. Pengujian sentuh menggunakan emulasi Chromium dalam dua orientasi dengan jaringan dimatikan. Perangkat fisik belum diuji.

## Tahap 3I • Koridor Sukoharjo

[Galeri 29 gambar PC dan sentuh](docs/verifikasi/sukoharjo) · [Peta](docs/verifikasi/sukoharjo/peta.jpg) · [Patung Jamu Gendong](docs/verifikasi/sukoharjo/patung.jpg) · [Pasar Ir. Soekarno](docs/verifikasi/sukoharjo/pasar.jpg)

![Alun-Alun Satya Negara di Sukoharjo](docs/verifikasi/sukoharjo/alun.jpg)

Buka **Peta** dengan **M**, lalu pilih **Solo → Sukoharjo**. Utara ada di kiri. Garis kuning menandai perjalanan 11,52 km dari batas Gading di Jl. Brigjen Sudiarto melalui Grogol, Telukan dan Bulakrejo hingga Jl. Veteran di utara Alun-Alun Satya Negara. Ketuk jalan untuk berpindah atau pilih **Solo & Kartasura** untuk kembali ke peta lama. Perpindahan lewat peta membatalkan perjalanan aktif.

Pilih penanda, nama pada peta atau tombol tujuan. Turun dengan **X** atau **Turun**. Kembali lewat **R**, lalu **X**, atau lewat **Peta → Kendaraan saya** dan **Masuk**.

- **The Park Solo Baru** punya pelataran, kanopi dan fasad kaca. Bagian dalam mal belum tersedia.
- **Patung Jamu Gendong** berada di taman segitiga di Bulakrejo.
- **Pasar Ir. Soekarno** punya lorong pejalan kaki di antara dua deret los dan pengunjung.
- **Alun-Alun Satya Negara** bisa dijelajahi lewat jalur tengah, sisi lapangan dan empat gazebo.

Koridor ini memuat 3.041 ruas, 1.808 tapak bangunan sekitar dari OSM dan 2.936 bidang bangunan simulasi. Lebar jalan, ketinggian, fasad, vegetasi dan air disederhanakan. Cakupan terbatas pada empat bidang yang saling terhubung. Layanan BST dan Batara Kresna masih mengikuti rute sebelumnya.

Data © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright) dengan lisensi [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Lihat [kueri Overpass](sukoharjo.overpassql) dan [ekstrak lokal](sukoharjo-osm.json.gz). Setelah tahap Kartasura, jalankan `python3 sukoharjo.py` dengan Shapely 2 untuk membangun kembali bagian selatan di `assets/solo.json`. Untuk menyegarkan ekstrak, berikan berkas respons JSON mentah sebagai argumen pertama dan periksa kembali simpul sambungan. Jalankan `SUKOHARJO=1 SHOTS=screenshots/sk node journey.mjs` dengan server lokal aktif untuk menguji perjalanan. Uji sentuh dua orientasi memakai `OFFLINE=1 SUKOHARJO_ONLY=1 SHOTS=screenshots/sk-touch node smoke.mjs` setelah build.

**Uji 3I** • Build dan 86 tes otomatis lulus, termasuk pemeriksaan 47 MP3. Perjalanan antarmoda serta kunjungan 3A–3H lulus uji ulang. Chromium PC menjalankan Sport GT dari Gading sampai Jl. Veteran tanpa pindah lokasi lewat peta. Uji ruang bebas mencakup 62.400 kombinasi posisi dan kendaraan di sepanjang garis tengah, ditambah sepuluh kendaraan di tiap titik kedatangan. Kontrol sentuh diuji dalam emulasi potret dan lanskap dengan jaringan dimatikan. Pada layar sempit, putar ke lanskap untuk melihat kedua papan nama alun-alun sekaligus. Uji perangkat fisik masih tertunda.

## Tahap 3H • Kawasan Kartasura

[Galeri 22 gambar](docs/verifikasi/kartasura) · [Bundaran](docs/verifikasi/kartasura/bundaran.jpg) · [Pasar](docs/verifikasi/kartasura/pasar.jpg) · [Terminal](docs/verifikasi/kartasura/terminal.jpg) · [Petilasan](docs/verifikasi/kartasura/gerbang.jpg)

Pilih **Peta** atau tekan **M**, lalu pilih salah satu dari empat tujuan Kartasura. Tekan **X** atau **Turun** untuk berjalan. Untuk kembali ke mobil, gunakan **R** lalu **X** atau pilih **Kendaraan saya** di peta.

| Tujuan | Yang bisa dijelajahi |
| --- | --- |
| [Bundaran Kartasura](https://www.openstreetmap.org/node/3337125716) | Tugu, taman dan percabangan jalan ke Solo, Boyolali dan Jogja |
| [Pasar Kartasura](https://www.openstreetmap.org/way/326477949) | Lorong los, kios tepi jalan dan gerobak makanan |
| [Terminal Kartasura](https://www.openstreetmap.org/way/326494227) | Jalur servis, ruang tunggu dan empat bus pajangan |
| [Petilasan Kartasura](https://www.openstreetmap.org/way/326477942) | Gapura, jalur masuk dan tembok bata di antara pepohonan |

OSM menjadi acuan posisi, jaringan jalan dan batas tapak. Bentuk visual tugu, gerbang, fasad, isi los dan bangunan terminal merupakan simulasi. Pusat pulau mengikuti lingkar enam ruas bundaran, sekitar enam meter dari penanda tugu. Tembok memiliki bukaan di jalur yang sekarang dilalui warga. Terminal belum melayani perjalanan baru dalam gim.

Jalur barat menyambung di dua titik OSM pada Jl. Jenderal Ahmad Yani, sebelum batas peta lama. Kedua jalur menuju [Bundaran Kartasura](https://www.openstreetmap.org/node/11552906247), dengan cabang ke arah Boyolali dan Jogja. Peta mencakup bagian pusat Kartasura dan sekitarnya.

**Uji 3H** • Build dan 84 tes otomatis lulus. Di Chromium, sepuluh kendaraan melewati pemeriksaan 180 posisi per kendaraan di bundaran. Uji PC mencakup lorong pasar, ruang tunggu dan gapura. Uji sentuh di dua orientasi memakai emulasi Chromium. Uji permainan web dan HTML mandiri masing-masing menghasilkan 39 gambar. Tujuh tujuan 3A–G dan perpindahan moda lulus. Playwright memuat isi HTML di Chromium tanpa jaringan melalui `setContent`. Pengujian pada iPhone fisik masih terbuka.

**Sumber peta** • [Kueri Overpass](kartasura.overpassql) dan [ekstrak OSM dalam meter lokal](kartasura-osm.json.gz) © kontributor OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). Hasilnya memuat 1.259 ruas, 3.683 tapak bangunan sekitar dari OSM, 17 bidang hijau dan aliran sungai. Bentuk 1.227 bidang pelengkap, tinggi bangunan tanpa data tingkat dan lebar jalan adalah perkiraan. Dua ruko simulasi 3G di atas lanjutan jalan telah disingkirkan.

**Regenerasi** • Dengan Shapely 2, jalankan `python3 kartasura.py` setelah `heritage.py`. Untuk memperbarui data, simpan hasil kueri sebagai JSON dan jalankan `python3 kartasura.py hasil.json`. Periksa ulang simpul sambungan, geometri tujuan dan hasil uji bila OSM berubah. Gim tidak memerlukan API saat dimainkan.

## Tahap 3G • The Heritage Palace

[Galeri 3G](docs/verifikasi/heritage) · [Halaman](docs/verifikasi/heritage/halaman.jpg) · [Cerobong](docs/verifikasi/heritage/pabrik.jpg) · [Tiba dengan Sport GT](docs/verifikasi/heritage/tiba.jpg)

Buka **Peta → The Heritage Palace** (M di PC). Gunakan X atau **Turun** di ponsel untuk masuk ke serambi. Kembali ke mobil dengan R lalu X di PC.

Rekonstruksi memakai [foto pelataran dan sayap museum](https://github.com/ivonabawi/tempat_wisata_solo/tree/b349f74645dbbcf14dd5ac34503064ae3470823b/images) dan [tampak muka](https://github.com/rizalanggoro/wisata_solo/blob/0410638f4f10575649712cc9fc7f38e5af6b504f/images/The_Heritage_Palace.jpg) sebagai referensi visual. Pilar, kisi-kisi, permukaan plester tua, tulisan emas dan cerobong dibuat secara prosedural. Detail dan tinggi bangunan merupakan perkiraan. Eksplorasi dalam gedung terbatas sampai serambi.

Dari Jl. Samratulangi menuju barat, ikuti koridor Brigjen Slamet Riyadi dan Jenderal Ahmad Yani. Belok ke utara di Simpang Empat Gembongan, lalu ambil akses sisi timur kompleks. Peta ini untuk eksplorasi dalam gim. Akses pengunjung di lapangan bisa berbeda.

[Riwayat bangunan 327001636](https://www.openstreetmap.org/way/327001636/history) mencatat The Heritage Palace di versi 2 dan Rasamadu Heritage di versi 3. [Batas bekas pabrik gula](https://www.openstreetmap.org/way/327001630) mencakup enam tapak bangunan. Jalur [timur](https://www.openstreetmap.org/way/814825993) dan [selatan](https://www.openstreetmap.org/way/1273238430) mengikuti jalan servis OSM. Koridor baru mencakup 1.830 ruas jalan, 54 tapak bangunan sekitar dari OSM serta 1.374 bidang bangunan simulasi. Tinggi dan lebar jalan diperkirakan. Jalan layang Purwosari belum dibuat.

**Pelataran** • Amati selasar lengkung, lampu besi bercabang, pot pakis, bendera Merah Putih, sebelas pengunjung dan tiga mobil klasik pajangan. Jalur tengah tetap bebas untuk berkendara.

**Akses data** • Jalankan `python3 check_osm.py` bila perlu memeriksa API OSM dan Overpass. Skrip membaca sampel kecil Gembongan, memeriksa referensi simpul dan mencari nama lokasi tanpa menulis ke peta. Gim dan build biasa berjalan tanpa permintaan ke kedua API.

**Uji kunjungan 3G** • Di Chromium PC, Sport GT melewati sambungan peta lama. Tes terpisah memeriksa jaringan jalan dengan ruang bebas 1,2 m dari garis tengah, 112 posisi jalur halaman per kendaraan, lima penghalang dan perjalanan kaki ke serambi. [Petunjuk pengujian dan galeri 20 gambar](docs/verifikasi/heritage) mencakup PC dan emulasi sentuh.

**Rilis 3G** • Build dan 82 tes lulus, termasuk 47 MP3. Uji permainan web dan HTML mandiri menghasilkan masing-masing 39 gambar. Perjalanan ke enam lokasi 3A–F dan perpindahan moda lulus. Chromium Cloud memblokir navigasi langsung melalui `file://`. Playwright menguji isi HTML tanpa jaringan. Belum ada uji fisik iPhone 14 Pro untuk versi ini.

**Reproduksi peta** • Setelah `pasar_gede.py`, jalankan `python heritage.py surakarta_drive.graphml` dengan Shapely 2 dan GraphML yang ditautkan di bagian 3F. `heritage-osm.json` menyimpan geometri terpilih dalam meter lokal dari Overpass. Data © kontributor OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). Untuk memperbarui geometri, simpan hasil kueri berikut sebagai JSON dan masukkan jalurnya sebagai argumen kedua. Periksa ulang bentuk dan sambungan bila data berubah.

```overpass
[out:json][timeout:35];
(way["building"](-7.565,110.744,-7.553,110.760);
 way["highway"](-7.565,110.744,-7.553,110.760);
 way["landuse"](-7.565,110.744,-7.553,110.760););
out geom;
```

## Tahap 3F • Pasar Gede Hardjonagoro

![Tugu Jam dan Pasar Gede](docs/verifikasi/pasar-gede/tugu.jpg)

[Galeri dan uji perjalanan 3F](docs/verifikasi/pasar-gede) · [Pelataran](docs/verifikasi/pasar-gede/atap.jpg) · [Los buah](docs/verifikasi/pasar-gede/los.jpg) · [Dawet telasih](docs/verifikasi/pasar-gede/dawet.jpg)

Tekan **M → Pasar Gede** untuk tiba menghadap pintu utama. Turun dengan **X**, lewati patok hijau, lalu masuk ke lorong tengah. **R** mengembalikanmu ke kendaraan. Tekan **X** untuk naik. Di layar sentuh, gunakan tombol peta dan tombol aksi.

Di dalam gedung utama ada tiga lorong dan 14 los. Perhatikan penjual buah, es dawet telasih, lenjongan dan timlo. Ada 50 warga, empat gerobak, 12 motor dan tiga becak parkir di kawasan pasar. Transaksi dan layanan penumpang di pasar belum tersedia. Blok barat dimodelkan dari luar.

Dari Gladag, ikuti Jl. Jenderal Sudirman hingga simpang Balai Kota, lalu belok ke timur menuju bundaran Tugu Jam. Jl. Jenderal Urip Sumoharjo dan Jl. R.E. Martadinata mengapit blok pasar. Dari Jl. R.E. Martadinata kamu bisa menuju Sangkrah lewat Jl. Kapten Mulyadi.

**Sumber dan batas akurasi** • Setelah `keraton.py`, jalankan `python pasar_gede.py surakarta_drive.graphml` dengan Shapely 2 dan [GraphML OSMnx Surakarta](https://raw.githubusercontent.com/gardasvara/Green-VRPTW-Heterogeneous-OSM/5ab9fa9a6b0ca8322ac576375db6ab615766ab4f/Dataset/surakarta_drive.graphml). Data © kontributor OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). Kunci `pasarGede` di `assets/solo.json` memuat 283 ruas jalan dan 1.739 bidang bangunan simulasi. Posisi pasar dicocokkan dengan [titik Pasar Gede dalam peta pasar Surakarta](https://github.com/OctaviaCesa/Persebaran-Pasar-Kota-Surakarta/blob/40ad16ee09d06820e59b71528580fa1789cb16d8/qgis2web_2024_03_16-11_59_25_422490/data/KotaSurakarta_2.js) sekitar 7,56914° LS dan 110,83180° BT. Sumber titik ini tidak memuat batas dinding bangunan.

Fasad mengacu pada [foto tampak depan](https://github.com/OctaviaCesa/Persebaran-Pasar-Kota-Surakarta/blob/40ad16ee09d06820e59b71528580fa1789cb16d8/qgis2web_2024_03_16-11_59_25_422490/images/C__Users_octav_Downloads_Pasar%20Gede%20Hardjonagoro.jpg) dan [foto dari samping](https://github.com/mibnusofyan/explore-solo/blob/54544333ddb612da1eab1ff05e69b53c4adcaf1c/frontend/public/images/pasar-gede-1.jpg). Perhatikan sembilan jendela lengkung, ventilasi bundar, pita merah dan atap bersusun. Model dibuat dengan geometri dan tekstur prosedural. Bentuk blok barat, dimensi bangunan, lorong dan Tugu Jam merupakan interpretasi visual. Jarum jam dekoratif menunjukkan pukul 10.10.

**Uji kunjungan 3F** • Di Chromium PC, Sport GT melintasi dua sambungan jalan dan pemain bisa menjelajahi gedung utama lalu kembali ke mobil. Pemeriksaan benturan menguji 209 titik per kendaraan di bundaran dan 647 titik di tiga lorong. Kamera [potret](docs/verifikasi/pasar-gede/potret.jpg) lebih tinggi agar taman bundaran tidak menghalangi pandangan. Lihat juga [lanskap](docs/verifikasi/pasar-gede/lanskap.jpg). Kedua orientasi lulus uji sentuh pada HTML mandiri di Chromium tanpa jaringan. Pengujian fisik iPhone masih tertunda.

**Rilis 3F** • Build dan 80 tes lulus, termasuk pemutaran 47 rekaman kendaraan. Uji permainan web dan HTML mandiri masing-masing menghasilkan 39 gambar di Chromium. Perjalanan ke tiga stasiun, Manahan, Keraton serta perpindahan moda juga lulus. Salinan HTML di awal halaman identik dengan hasil build yang diuji. Tujuan berikutnya dalam roadmap Tahap 3 adalah The Heritage Palace.

## Tahap 3E • Keraton Surakarta Hadiningrat

![Menara Panggung Sangga Buwana di balik Kori Kamandungan Lor](docs/verifikasi/keraton/menara.jpg)

[Galeri dan pengujian 3E](docs/verifikasi/keraton) · [Peta](docs/verifikasi/keraton/peta.jpg) · [Pagelaran](docs/verifikasi/keraton/pagelaran.jpg) · [Gerobak jajanan](docs/verifikasi/keraton/jajan.jpg) · [Gapura Gading](docs/verifikasi/keraton/gading.jpg)

Buka **M** atau ketuk ikon peta. Pilih salah satu tujuan berikut, atau ketuk namanya di peta.

- **Alun-Alun Utara** menghadap Pagelaran. Ikuti jalur tengah ke utara untuk melihat sepasang beringin berpagar.
- **Keraton Surakarta** menghadap Kori Kamandungan Lor. Turun dengan **X** dan dekati pintu biru untuk melihat ornamen dan menara Panggung Sangga Buwana. Kunjungan terbatas pada pelataran luar.
- **Alun-Alun Selatan** menghadap lapangan. Berbalik ke selatan untuk melewati Gapura Gading menuju Jl. Veteran.

Tekan **R** lalu **X** untuk kembali ke mobil. Di layar sentuh, pilih **Peta → Kendaraan saya → Masuk**. Pindah lokasi lewat peta membatalkan perjalanan aktif. Bangunan adalah interpretasi visual dengan bentuk, warna, ornamen dan ukuran perkiraan. Pagelaran menggunakan tapak yang sudah ada di peta pusat.

Saat berjalan tanpa panduan transit, lihat jarak lurus ke tengara sekitar. Delapan gerobak menampilkan jajanan khas Solo. Ada 18 pejalan kaki, 24 pedagang dan pengunjung di gerobak serta 12 pengunjung di bangku. Lima becak di kawasan ini diparkir. Pilih **Garasi → Becak Solo** untuk mengayuh sendiri atau **Peta → Pangkalan becak Ngarsopuro** untuk naik sebagai penumpang.

Peta diperluas sampai Jl. Veteran dan Gading. Dari Gladag, ikuti jalan ke Alun-Alun Utara. Gunakan jalan di sisi timur kompleks untuk menuju selatan. Sambungan jalan dari dua alun-alun ke tiga stasiun diuji pada graf tanpa memperhitungkan arah lalu lintas.

Setelah `manahan.py`, jalankan `python keraton.py surakarta_drive.graphml` dengan Shapely 2 dan [ekstrak OSMnx Surakarta](https://raw.githubusercontent.com/gardasvara/Green-VRPTW-Heterogeneous-OSM/5ab9fa9a6b0ca8322ac576375db6ab615766ab4f/Dataset/surakarta_drive.graphml) oleh Gardasvara Mistortoify. Data © kontributor OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). Kunci `keraton` memuat 496 ruas dari ekstrak. Jalan keliling Alun-Alun Selatan dan tiga akses bernama `Alun-Alun Selatan` serta 2.053 bidang bangunan merupakan simulasi.

**Status pengujian 3E** • Build dan 78 tes otomatis lulus, termasuk pemutaran 47 MP3. Uji permainan web dan HTML mandiri menghasilkan 39 gambar per versi di Chromium. Uji Keraton mencakup tiga tujuan, dua lintasan mobil, turun dan kembali ke mobil, kontrol sentuh potret serta lanskap. [Galeri](docs/verifikasi/keraton) berisi 19 gambar PC dan sembilan gambar HTML mandiri. Chromium memuat isi HTML tanpa jaringan melalui `setContent`. Pembukaan langsung dari berkas lokal dan performa di iPhone fisik belum diverifikasi.

## Tahap 3D • Manahan

![Stadion Manahan dari jalan lingkar di depan gerbang A](docs/verifikasi/manahan/stadion.jpg)

[Galeri 3D](docs/verifikasi/manahan) · [Dari Adi Sucipto](docs/verifikasi/manahan/jalan.jpg) · [Lapangan dari atas](docs/verifikasi/manahan/udara.jpg) · [Pelari](docs/verifikasi/manahan/pelari.jpg) · [Taman](docs/verifikasi/manahan/taman.jpg) · [Lapangan latihan](docs/verifikasi/manahan/latihan.jpg) · [Layar potret](docs/verifikasi/manahan/potret.jpg)

Peta kini tersambung dari Purwosari melalui Jl. Samratulangi dan dari Solo Balapan melalui Jl. Mayor Jenderal MT. Haryono. Jl. Adi Sucipto dan Jl. Menteri Supeno mengapit kompleks olahraga.

Gunakan **M → Stadion Manahan** atau ketuk oval hijau di peta. Tekan **X** untuk turun, ikuti garis kuning melewati gerbang A dan lintasan, lalu lewati sisi gawang untuk mencapai lapangan. **R → X** mengembalikan pemain ke kendaraan. Di layar sentuh, buka peta dan pilih **Kendaraan saya**, lalu ketuk **Masuk**.

Stadion dibuat sebagai interpretasi visual dengan fasad kawung, atap terbuka, tribun, lintasan delapan lajur, lapangan dan dua gawang. Pengunjung bisa berjalan ke lapangan melalui lorong selatan. Tribun hanya untuk tampilan. Delapan pelari mengelilingi lintasan. Di luar gerbang ada dua loket, taman, bangku dan parkir motor. Ikuti jalan lingkar ke barat untuk melihat lapangan latihan dan dua lapangan tenis.

Uji PC mencakup kedua batas peta lama, lebar jalan di kompleks, gerbang untuk sepuluh jenis kendaraan, jalur pelari, perjalanan ke titik tengah dan kembali ke mobil. Uji sentuh memakai HTML mandiri di Chromium tanpa jaringan dan memeriksa pintasan, turun, serta kembali ke mobil pada layar 393 × 793 dan 793 × 393. Chromium cloud memuat isi HTML dengan `setContent` karena kebijakan browser memblokir `file://`. Pengujian ponsel fisik masih tertunda.

Sesudah `npm run build` dan `npm start`, jalankan perintah berikut di terminal lain.

```sh
OFFLINE=1 node --test *.test.mjs
MANAHAN=1 QUALITY=medium SHOTS=screenshots/manahan node journey.mjs
OFFLINE=1 MANAHAN_ONLY=1 SHOTS=screenshots/manahan-off node smoke.mjs
```

Setelah `balapan.py`, jalankan `python manahan.py surakarta_drive.graphml` dengan Shapely 2 dan [ekstrak OSMnx Surakarta yang sama dengan Purwosari](https://raw.githubusercontent.com/gardasvara/Green-VRPTW-Heterogeneous-OSM/5ab9fa9a6b0ca8322ac576375db6ab615766ab4f/Dataset/surakarta_drive.graphml) oleh Gardasvara Mistortoify. Data © kontributor OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). Bagian `manahan` menambah 613 ruas jalan permukaan. Jalan lingkar stadion, dua akses dan 2.909 tapak bangunan dibuat untuk simulasi. Jalan layang belum dimodelkan.

## Tahap 3C • Solo Balapan

![Stasiun Solo Balapan dari pelataran selatan, tampilan PC](docs/verifikasi/balapan/stasiun.jpg)

[Galeri 3C](docs/verifikasi/balapan) · [Aula](docs/verifikasi/balapan/aula.jpg) · [Peron 1](docs/verifikasi/balapan/dinding.jpg) · [Penumpang](docs/verifikasi/balapan/penumpang.jpg) · [Komuter](docs/verifikasi/balapan/komuter.jpg) · [Jembatan](docs/verifikasi/balapan/jpo.jpg) · [Monumen](docs/verifikasi/balapan/monumen.jpg) · [Potret](docs/verifikasi/balapan/peron-potret.jpg) · [Lanskap](docs/verifikasi/balapan/lanskap.jpg)

**M → Stasiun Solo Balapan** membuka pelataran di selatan stasiun. Tekan **X** untuk turun. Pilih **Kereta** di panel pejalan kaki dan ikuti panah dari zebra cross melalui pintu tengah, aula, lalu gerbang peron. Garis kuning berakhir di peron 1. Panduan ini berlaku di jalur tengah gedung. **N** tetap khusus Batara Kresna.

Di area stasiun, **M → Peron Solo Balapan** membuka kunjungan jalan kaki. Tekan **R** untuk kembali ke dekat kendaraan dan **X** untuk masuk. Di layar sentuh, ketuk peta kecil atau tombol **Peta** di atas **Lari** pada layar lanskap pendek, lalu pilih **Kendaraan saya**.

**Prototipe kunjungan 3C teruji di Chromium.** Model mencakup atap tajuk, sembilan bidang peron, kanopi, jembatan ke arah Tirtonadi, Pasar Ayu, monumen lokomotif dan warga. Rangkaian komuter delapan kereta masih statis. Jembatan baru berupa eksterior. Rel stasiun terpisah dari lintas Batara Kresna.

Penumpang menunggu di sisi dinding peron 1 dan duduk di empat bangku peron 2–3. Dua belas NPC berjalan bolak-balik di peron 2–3 dan 4. Uji `BALAPAN=1` memeriksa 1.548 posisi terhadap bangku, tiang, bangunan dan komuter, serta jalur pejalan kaki sepanjang 251 meter di peron 1.

Pengujian Chromium mencakup perjalanan PC lewat aula sampai peron 1 dan kembali ke kendaraan. Pengujian sentuh memakai emulasi 393 × 793 dan 793 × 393 dengan isi HTML dimuat tanpa jaringan. Kebijakan Chromium di cloud memblokir pembukaan langsung lewat `file://`. Pengujian perangkat fisik masih tertunda.

Ulangi pemeriksaan setelah `npm run build` dan `npm start`. Tes pertama mengemudi dari Jl. S. Parman melewati batas lama, lalu memakai peta untuk menguji akses pejalan kaki di stasiun. Tes kedua membaca HTML mandiri tanpa jaringan, mengetuk pintasan peron dan kembali ke mobil dalam kedua orientasi.

```sh
BALAPAN=1 QUALITY=medium SHOTS=screenshots/balapan node journey.mjs
OFFLINE=1 TEST_DPR=.6 BALAPAN_ONLY=1 SHOTS=screenshots/bl-off node smoke.mjs
```

Referensi visual berupa [fasad tahun 2025](https://commons.wikimedia.org/wiki/File:Stasiun_Solo_Balapan_2025.jpg), [jembatan](https://commons.wikimedia.org/wiki/File:Skybridge_Solo_Balapan_2019.jpg), [peron](https://commons.wikimedia.org/wiki/File:Stasiun_Solo_Balapan_Dalam.jpg) dan [monumen](https://commons.wikimedia.org/wiki/File:Stasiun_Solo-Balapan.jpg). Semua model dibuat dengan kode. Proporsi, nomor jalur, posisi monumen, bentang atap dan lebar peron merupakan pendekatan visual.

Peta utara memakai [ekstrak OpenStreetMap](https://api.openstreetmap.org/api/0.6/map?bbox=110.811,-7.5622,110.830,-7.5522) © kontributor OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). Setelah `sangkrah.py`, jalankan `python balapan.py balapan.osm` dengan Shapely 2 dan XML dari tautan tersebut. Data `north` memisahkan jalur Balapan dari lintas Batara Kresna. Batas ekstrak memotong jalur barat, timur dan utara. Panjang seluruh ruas rel di dalamnya sekitar 16,98 km termasuk sepur simpan, wesel dan depo.

## Tahap 3B • Solo Kota, Sangkrah

![Solo Kota dari pelataran, tampilan PC](docs/verifikasi/solo-kota/stasiun.jpg)

**M → Stasiun Solo Kota** membuka akses dari sisi jalan. Menekan nama atau penanda stasiun di peta juga membawa pemain ke pelataran Solo Kota atau Purwosari. **N → Gladag → Naik sebagai penumpang** menempuh 1,07 km terakhir. Pilih **Jadi masinis** untuk mengemudi. Batara Kresna menempuh 4,76 km dari Purwosari di dalam simulasi. Solo Kota menjadi tujuan akhir kereta. Terminal BST tetap Gladag.

**N → Solo Kota → Jalan kaki di peron** membuka peron akhir. Untuk melihat loket dari jalan, pilih **M → Stasiun Solo Kota**, turun dengan **X** dan berjalan melalui pintu tengah. Keluar ke sisi rel, ikuti tepi kuning-hitam sampai ujung peron, lalu gunakan tangga. Tunggu kereta lewat sebelum menyeberang.

Bentuk atap, ventilasi bulat, papan SOLO-KOTA, kaki dinding batu dan pepohonan mengacu pada [foto depan 2024](https://commons.wikimedia.org/wiki/File:Stasiun_Solo_Kota_2024_2.jpg) dan [foto sisi rel](https://commons.wikimedia.org/wiki/File:Stasiun_Solo_Kota_2024.jpg). Model dan tekstur digambar secara prosedural. Tata ruang loket, furnitur, ukuran peron dan kanopi disesuaikan untuk gim.

Data jalan, tapak stasiun, bangunan sekitar, dan jalur utama timur bersumber dari [OpenStreetMap](https://www.openstreetmap.org/way/329892496), © kontributor OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). Simpan [ekstrak XML](https://api.openstreetmap.org/api/0.6/map?bbox=110.8308,-7.578,110.8400,-7.572) lalu jalankan `python sangkrah.py sk.osm` setelah `extend.py` dengan Shapely 2. Data saat pengembangan memuat way 120068061 v58 dan 1133379807 v5. Ekstrak daring dapat berubah.

Koridor Sangkrah menambah 176 ruas jalan serta 1.347 tapak bangunan sekitar. Tinggi, warna, dan tampak bangunan merupakan interpretasi. Kereta menggunakan jalur tengah. Dua sepur samping ditampilkan secara visual. Sepur selatan digeser untuk memberi ruang bagi peron gim. Tepi jalur pejalan kaki sisi gedung berada 8,2 meter dari sumbu jalur utama dalam model. Tes geometri memeriksa jarak tepi ini dari sepur samping dan empat titik fasad terhadap tapak stasiun.

[Peta](docs/verifikasi/solo-kota/peta.jpg) · [Menu kereta](docs/verifikasi/solo-kota/rute.jpg) · [Kabin masinis](docs/verifikasi/solo-kota/masinis.jpg) · [Peron](docs/verifikasi/solo-kota/peron.jpg) · [Turun dari kereta](docs/verifikasi/solo-kota/tiba.jpg) · [Sisi rel](docs/verifikasi/solo-kota/sisi-rel.jpg)

**Pengujian 3B di Chromium PC** mencakup berkendara melewati batas lama, berjalan lewat loket dan tangga, menjalankan kereta dari Gladag, berganti peran, turun di Solo Kota dan kembali ke jalan. Uji HTML mandiri memeriksa klik peta, kunjungan peron akhir dan pembukaan kabin tanpa jaringan. Setelah build dan server lokal siap, jalankan perintah ini untuk mengulanginya.

```sh
SOLO_KOTA=1 QUALITY=medium SHOTS=screenshots/solo-kota node journey.mjs
OFFLINE=1 TEST_DPR=.45 SOLO_KOTA_ONLY=1 SHOTS=screenshots/solo-kota-offline node smoke.mjs
```

## Tahap 3A • Purwosari

Buka **M → Stasiun Purwosari** untuk memulai di pelataran. Tekan **X** untuk turun, ikuti petunjuk **Kereta** ke tangga, lalu tekan **X** di dekat pintu untuk menunggu dan naik. Untuk langsung berangkat, gunakan **N → Purwosari**. Tekan **E** selama perjalanan untuk turun di Sriwedari.

Perluasan barat terhubung ke Jl. Slamet Riyadi. Jalur kendaraan, akses pejalan kaki, peta, radar dan tujuh peron kereta memakai sistem koordinat yang sama. Uji perjalanan di Chromium dengan `PURWOSARI=1 SHOTS=screenshots/purwosari node journey.mjs` setelah build dan server aktif.

![Purwosari dari pelataran stasiun di browser PC](docs/verifikasi/purwosari/ultra/stasiun.jpg)

[Galeri Ultra di Chromium PC](docs/verifikasi/purwosari/ultra) · [Tampilan HTML offline](docs/verifikasi/purwosari/purwosari-pc.jpg)

[Peta PC](docs/verifikasi/purwosari/peta-pc.jpg) · [Pilih rute](docs/verifikasi/purwosari/rute-pc.jpg) · [Peron](docs/verifikasi/purwosari/peron.jpg) · [Kabin masinis](docs/verifikasi/purwosari/masinis-pc.jpg) · [Berangkat](docs/verifikasi/purwosari/berangkat.jpg) · [Turun di Sriwedari](docs/verifikasi/purwosari/sriwedari.jpg)

Di PC gunakan **N → Purwosari → Jadi masinis**, tahan **W** setelah pertukaran penumpang dan tekan **H** untuk menyerahkan kendali. Jarak ke Sriwedari sekitar 2,05 km dalam simulasi. Gedung dan pelataran merupakan interpretasi artistik. Panah panduan mengarahkan pejalan kaki dari depan stasiun melalui lorong tengah, lalu ke tangga terdekat.

**Verifikasi 3A di Chromium.** Uji Ultra melintasi batas lama dengan Sport GT, memeriksa petunjuk jalan di stasiun dan mengikuti perjalanan Purwosari → Sriwedari. Uji HTML mandiri tanpa jaringan memeriksa klik peta, reset kendaraan, kabin dan perpindahan peran. Regresi web dan offline masing-masing lulus 65 tes dan menghasilkan 39 tangkapan layar. Uji pintu saat antrean padat mencakup empat ruas lama. Performa iPhone akan diukur terpisah.

## Resolusi HD dan Full HD

Saat menjelajah bebas, buka **Jeda → Resolusi**, pilih ukuran lalu tekan **Terapkan & mulai ulang**. Pilihan grafis dan resolusi terpisah. Pilihan berlaku di URL saat ini dan permainan dimulai lagi dari awal.

| Pilihan | Lanskap | Potret | Parameter URL |
| --- | --- | --- | --- |
| Otomatis | Mengikuti layar dan batas grafis | Mengikuti layar dan batas grafis | Tanpa parameter resolusi |
| HD 720p | 1280 × 720 | 720 × 1280 | `?resolution=720p` |
| Full HD 1080p | 1920 × 1080 | 1080 × 1920 | `?resolution=1080p` |

Ukuran tetap menentukan jumlah piksel yang digambar WebGL dan mengesampingkan batas otomatis. Kamera mengikuti rasio layar agar bentuk kendaraan tetap proporsional. Browser menyesuaikan gambar ke area yang tersedia. Teks dan tombol sentuh mengikuti ukuran layar. Resolusi screenshot browser dapat berbeda dari resolusi render.

Untuk mencoba Full HD di ponsel, mulai dari `?quality=medium&resolution=1080p`. Full HD memproses 2,25 kali jumlah piksel HD. Jika gerak tersendat, pilih Otomatis atau HD. Simpan hasil uji sebelum mengganti pengaturan.

[Menu resolusi](docs/verifikasi/ponsel/grafis-potret.jpg) · [Potret](docs/verifikasi/ponsel/full-hd-potret.jpg) · [Lanskap 1920 × 1080](docs/verifikasi/ponsel/full-hd-lanskap.jpg) · [Kokpit saat hujan](docs/verifikasi/ponsel/kokpit-lanskap.jpg)

## Optimasi ponsel

**Profil ponsel dalam pengujian.** Pilihan **Jeda → Prioritaskan FPS** aktif secara bawaan untuk layar sentuh dengan sisi pendek hingga 900 piksel CSS. Parameter `performance=mobile` mengaktifkannya dan `performance=quality` memulihkan detail penuh. Pada Ultra, profil ini memakai bayangan 1536 piksel, PCSS 5 + 8 sampel, SSAO dan bloom 8 sampel serta perataan tepi saat komposisi gambar. Resolusi Full HD tetap 1920 × 1080 atau 1080 × 1920. Sasaran 30 FPS stabil di Full HD dan 45–60 FPS di Otomatis masih perlu diuji pada perangkat fisik. [Ultra Full HD di HTML offline](docs/verifikasi/fps/offline/ultra-lanskap.jpg) · [Menu profil Ultra](docs/verifikasi/fps/offline/prioritas-fps.jpg) · [Kokpit saat hujan](docs/verifikasi/fps/offline/kokpit-lanskap.jpg)

**Perbandingan dengan `81f8437` pada profil Prioritaskan FPS.** Sport GT, becak NPC dan gerbong memakai bentuk sederhana khusus untuk peta bayangan. Pintu geser dan bogie tetap bergerak dan menghasilkan bayangan sendiri. Pejalan kaki di luar pandangan tetap diperiksa untuk interaksi. Bagian bodi Sport GT yang tidak bergerak digabung berdasarkan material untuk semua profil.

| Tampilan Ultra | Panggilan render | Khusus bayangan | Segitiga total |
| --- | ---: | ---: | ---: |
| Sport GT | 1.082 → 731 | 492 → 180 | 1.062.084 → 693.655 |
| Jendela Batara Kresna | 856 → 502 | 546 → 187 | 975.171 → 597.346 |
| Luar Batara Kresna | 805 → 439 | 546 → 187 | 861.471 → 472.874 |

Ulangi dengan `MOBILE_METRICS=1 TEST_DPR=3 RESOLUTION=1080p SHOTS=screenshots/fps-full node journey.mjs`, lalu tanpa `RESOLUTION` dengan folder gambar berbeda. Di Chromium dengan SwiftShader, viewport 393 × 793 dan DPR 3, WebGL menggambar pada [Full HD 1080 × 1920](docs/verifikasi/fps/ponsel-fhd) atau [Otomatis 628 × 1268](docs/verifikasi/fps/ponsel-auto). Kedua ukuran menghasilkan jumlah panggilan dan segitiga yang sama. Beban piksel berbeda. Uji ini memaksa bayangan dinamis dan menghitung satu gambar per kamera. Angka tersebut tidak mengukur FPS di iPhone.

**Riwayat optimasi angkutan sebelum profil ponsel.** Model penumpang memakai geometri bersama yang lebih sederhana. Bagian berwarna dengan bahan yang sama pada kereta, peron dan BST digabung dengan menyimpan warna di titik geometri. Kaca, papan tujuan, animasi penumpang dan gerak pintu tetap terpisah. Panel perjalanan hanya mengganti teks yang berubah.

| Tampilan Ultra | Panggilan render sebelum → sesudah | Segitiga sebelum → sesudah |
| --- | ---: | ---: |
| Sport GT | 1.298 → 1.082 | 1.295.856 → 1.062.084 |
| Jendela Batara Kresna | 1.101 → 856 | 1.245.879 → 975.171 |
| Luar Batara Kresna | 1.085 → 805 | 1.148.367 → 861.471 |

`MOBILE_METRICS=1 PROFILE=quality node journey.mjs` mengukur satu gambar per kamera di Chromium, 393 × 793 DPR 1, termasuk peta bayangan dinamis dan komposisi akhir. Kode uji memaksa jalur bayangan perangkat keras di SwiftShader. Jangan bandingkan dengan `METRICS` yang melewatkan bayangan. Bandingkan [versi awal](docs/verifikasi/fps/awal) dan [setelah optimasi angkutan](docs/verifikasi/fps/angkutan). FPS harus diukur di ponsel.

Tekstur ruko dan trembesi menggunakan WebP kualitas 90 pada dimensi asli. Kanal alfa daun tetap identik. Sumber PNG tetap tersedia di `assets/`. Versi web mulai memuat peta, Sport GT dan kedua tekstur saat browser membaca halaman. HTML mandiri tetap menanam aset di dalam berkas.

Pada satu pengukuran Chromium lokal dengan Sport GT, Ultra dan layar 393 × 793 (DPR 1), jumlah `decodedBodySize` dari Resource Timing saat adegan siap turun dari 14,48 MB ke 9,58 MB. Ini ukuran sumber daya yang dimuat, bukan ukuran memori GPU. Bandingkan [sebelum](docs/verifikasi/ponsel/awal.jpg) dan [sesudah](docs/verifikasi/ponsel/ringan.jpg).

Spidometer memperbarui bagian yang berubah. Gim juga menghindari penghitungan ulang matriks bangunan statis dan membuat objek hasil pencarian jalan hanya untuk ruas terdekat. Peta kecil menyimpan latar jalan, taman, dan rel dengan margin 128 piksel. Penanda tetap bergerak dan latar diperbarui ketika pemain melewati margin atau berpindah jauh. [Contoh setelah pindah ke Sriwedari](docs/verifikasi/ponsel/radar-sriwedari.jpg).

Pada kualitas Tinggi dan Ultra, shader melewati empat pembacaan kedalaman untuk menghitung normal permukaan di luar jangkauan SSAO (55 meter). Jumlah sampel dan pencahayaan di area dekat tetap sama. Perlu pengukuran ulang di perangkat fisik untuk menilai perubahan FPS dan waktu muat.

Untuk memeriksa peta kecil, jalankan `RADAR_ONLY=1 node smoke.mjs` setelah build dan server aktif. Tes memeriksa pemakaian ulang latar serta perpindahan ke Sriwedari. Tambahkan `OFFLINE=1` untuk versi HTML mandiri.

## Uji performa di perangkat

Buka **Jeda → Uji performa → Mulai uji 30 dtk**. Mainkan rute yang ingin diukur. Angka pada ikon jeda menunjukkan sisa waktu. Menu, studio kendaraan dan tab tersembunyi menghentikan penghitung sementara. Buka **Jeda → Hasil uji → Unduh hasil** untuk menyimpan laporan teks sebelum memuat ulang. Tombol **Akhiri uji** menyelesaikan pengukuran lebih awal.

**Cara membandingkan di iPhone 14 Pro**

1. Di Jeda pilih **Ultra**, centang **Prioritaskan FPS**, pilih **Full HD** lalu tekan **Terapkan & mulai ulang**. Gunakan orientasi yang sama selama kedua pengujian.
2. Jalankan uji 30 detik. Sebagai pembanding awal, gunakan Sport GT di posisi awal Jl. Slamet Riyadi, kamera Kejar, cerah, suara mati. Unduh hasil sebelum memuat ulang. Ulangi dengan resolusi **Otomatis**. Lakukan pasangan uji terpisah saat berkendara di rute yang sama untuk menilai beban saat bergerak.
3. Bandingkan FPS rata-rata, minimum per detik dan waktu antarframe P95. Catat browser, suhu perangkat dan mode daya rendah. Hindari membandingkan hasil saat orientasi, kondisi lalu lintas atau kamera berbeda.

Laporan menghitung jumlah interval frame yang berakhir pada setiap detik aktif penuh. Detik tanpa frame dihitung nol, sedangkan detik terakhir yang belum lengkap dilewati untuk perhitungan minimum. Menu menunjukkan berapa detik yang berada di bawah **30 FPS** pada Full HD atau **45 FPS** pada Otomatis. Berkas teks memuat semua nilai per detik secara berurutan. Sasaran Otomatis 45–60 FPS memakai 45 sebagai batas bawah. Nilai di atas 60 tetap dilaporkan. Angka ini menggambarkan jadwal frame browser dan bisa terpengaruh oleh pengaturan perangkat.

Berkas hasil membagi waktu muat menjadi tiga bagian. Bagian pertama mencakup navigasi hingga aset utama siap, termasuk unduhan dan dekode. Bagian kedua mencakup penyiapan adegan. Bagian terakhir mencakup pembaruan awal dan pemanggilan render pertama, tanpa menunggu GPU selesai menggambar.

Laporan menampilkan waktu sejak awal navigasi hingga pemanggilan render pertama selesai, FPS rata-rata, waktu antarframe persentil ke-95, durasi aktif, jumlah interval, resolusi render dan kualitas grafis. Perkiraan heap JavaScript akhir hanya tersedia di sebagian browser dan tidak mencakup seluruh memori perangkat atau GPU. Hasil tetap lokal. Bandingkan rute, kamera, cuaca dan orientasi yang sama di tiap perangkat.

File teks unduhan juga memuat riwayat kondisi saat pengujian. Sekali tiap pergantian detik aktif, permainan mencatat perubahan orientasi, resolusi render, moda, jalan atau halte, kamera, cuaca dan status suara. Perubahan singkat di antara sampel bisa terlewat. Lokasi berasal dari peta gim. Catat model perangkat dan browser secara terpisah.

Jalankan `GRAPHICS_ONLY=1 TEST_DPR=2 node smoke.mjs` untuk memeriksa pergantian profil, resolusi dan rotasi. Jalankan `PERF_ONLY=1 node smoke.mjs` di Chromium setelah build dan server aktif. Tambahkan `OFFLINE=1` untuk HTML mandiri. Tes ini memakai waktu simulasi untuk memeriksa tombol, jeda, perhitungan dan unduhan. Pengukuran pada ponsel fisik masih perlu dilakukan.

## Tahap 2.5 — Realisme Jalan Slamet Riyadi

**2.5A selesai.** Tajuk trembesi yang lebih rapat, bayangan, sambungan aspal, tepi trotoar dan papan nama dua aksara sudah tersedia.

**2.5B selesai.** Etalase memakai sembilan ilustrasi interior orisinal di balik bingkai kaca. Gunakan **M** untuk memeriksa gerbang Sriwedari, Museum Radya Pustaka dan Danar Hadi. Model dan isi gerai merupakan interpretasi artistik berdasarkan data peta dan referensi publik.

Delapan tampilan koridor diperiksa di web dan HTML offline. Di pelataran Radya Pustaka, batas untuk pejalan kaki dan kamera mengikuti sisi papan nama, undakan monumen dan kedua ruas pagar. Kedua celah di sisi papan bisa dilewati.

![Gerbang Sriwedari dari jalan di depan peron](docs/sriwedari-25b.jpg)

Setelah build dan server aktif, jalankan `AVENUE=1 SHOTS=screenshots/avenue node smoke.mjs` untuk memotret delapan tampilan. Tambahkan `OFFLINE=1` untuk HTML mandiri.

**2.5C** Mobil dan motor NPC berganti tingkat detail pada jarak 32 dan 64 meter dari kamera. Dari dekat, perhatikan pelek, pilar, sambungan pintu, spion motor, sepatu dan pengikat boks kurir. Warga di dekat pemain memiliki detail wajah, kacamata dan pakaian. Warga yang jauh memakai geometri lebih sederhana.

![Antrean kendaraan dan warga menyeberang di Ngarsopuro](docs/lalu-lintas-25c.jpg)

Jalankan `METRICS=1 node journey.mjs` setelah server aktif. Pengujian menggunakan Chromium 390 × 780 dengan urutan lalu lintas tetap, lalu membaca statistik Three.js setelah satu render pemanasan.

| Tampilan | Panggilan render 2.5B → 2.5C | Segitiga 2.5B → 2.5C |
| --- | --- | --- |
| Ngarsopuro | 587 → 559 | 585.721 → 534.401 |
| Zebra Cross | 538 → 519 | 503.753 → 479.929 |

Angka ini menggambarkan dua sudut kamera di lingkungan pengujian. FPS, penggunaan memori dan waktu muat pada ponsel fisik masih perlu diukur.

**2.5D • Regresi Chromium lulus.** Setelah turun dari BST di Pasar Pon, ikuti tepi trotoar menuju pangkalan. Saat tombol **Naik becak** muncul, kamu bisa naik atau melanjutkan perjalanan. Tunggu jalan dan rel aman sebelum menyeberang ke tangga ujung timur peron Batara Kresna.

![Berjalan dari halte Pasar Pon menuju pangkalan](docs/bst-becak-25d.jpg)

[Kontrol bus saat layar diputar horizontal](docs/bst-horizontal-25d.jpg)

**2.5E • Antrean di Ngarsopuro.** Kendaraan menunggu di depan zebra cross jika ruang keluar belum cukup. Sudut parkir memengaruhi lebar jalur yang terhalang. Jalankan `RUSH=1 SHOTS=screenshots/rush node journey.mjs` untuk mengulang simulasi 24 kendaraan di tiga lajur dengan sebuah mobil melintang.

![Antrean BST, motor, becak dan mobil di Ngarsopuro](docs/antrean-25e.jpg)

**Material Slamet Riyadi.** Dua roughness map 512 × 256 membedakan bekas roda, tambalan jalan, paving dan ubin pemandu. Kaca etalase memakai Fresnel bawaan Three.js dengan panorama lingkungan statis. Kendaraan bergerak tidak ikut terpantul. Jalankan `SURFACES=1 SHOTS=screenshots/material node journey.mjs` untuk mengambil empat sudut kamera tetap.

![Aspal setelah penerapan roughness map](docs/aspal-25e.jpg)

[Lihat trotoar dari dekat](docs/trotoar-25e.jpg) · [Kaca etalase](docs/etalase-25e.jpg)

**2.5F • Petunjuk antarmoda.** Saat berjalan, pilih **BST**, **Becak** atau **Kereta**. Tekan **Z** untuk berpindah pilihan atau ketuk ulang untuk mematikan panduan. Panah mengikuti kamera dan titik kuning menunjukkan tujuan. Jarak dihitung lurus. Perhatikan kendaraan dan rel sebelum menyeberang. Kereta mengarahkanmu ke tangga, lalu ke pintu terdekat.

![Tiba di pangkalan Ngarsopuro setelah naik BST dari Radya Pustaka](docs/transfer-25f.jpg)

[Lanjut ke pintu kereta di Pasar Pon](docs/pintu-25f.jpg)

Ulangi perjalanan dari Radya Pustaka sampai Gladag dengan `TRANSFER=1 SHOTS=screenshots/transfer node journey.mjs`. Uji ini mengatur antrean mobil di samping halte Ngarsopuro. Setelah memilih BST awal, pemain berjalan ke becak dan melanjutkan dengan kereta tanpa pintasan peta.

**2.5G • Cuaca di Slamet Riyadi.** Ketuk ikon cuaca atau tekan **1** untuk cerah, **2** untuk cahaya pagi dari timur, atau **3** untuk hujan. Peralihan cuaca mempertahankan posisi dan perjalanan.

![Cahaya pagi di Ngarsopuro](docs/pagi-25g.jpg)

Langit HDR prosedural menggabungkan panorama JPEG yang sudah ada, matahari sintetis dan awan dengan 12 sampel volume. Sejak 5A, posisi matahari dan warna langit diperbarui terpisah dari peta pantulan. Perangkat tanpa dukungan render float menggunakan rentang warna biasa. Cahaya pagi menggunakan peta bayangan untuk menghitung hamburan cahaya di udara. Dedaunan meneruskan sebagian cahaya dari belakang. Warna tampilan disesuaikan per suasana.

Tekstur prosedural memberi variasi pada plester dan permukaan basah. Saat hujan, perhatikan genangan, riak dan butir air yang tertiup angin. Cuaca hanya memengaruhi tampilan. Jalankan `WEATHER=1 SHOTS=screenshots/cuaca node journey.mjs` untuk membandingkan ketiga suasana.

**Riak saat hujan.** Normal map prosedural 128 × 128 memakai 24 frame berulang selama 1,6 detik. Shader menggabungkan dua frame berdekatan agar gerak tetap halus. Kamera rendah memperlihatkan perubahan pantulan di aspal dan paving yang basah. Posisi riak disimulasikan terpisah dari partikel yang jatuh.

![Riak hujan di permukaan jalan](docs/riak-25g.jpg)

[Sudut sama 0,12 detik kemudian](docs/riak-lanjut-25g.jpg) · [Tampilan saat berkendara](docs/hujan-25g.jpg) · [Kabin BST](docs/bst-hujan-25g.jpg)

### Trembesi dan bayangan • 2.5G

![Ngarsopuro dan Sriwedari sebelum di kiri, sesudah di kanan](docs/pohon/koridor.jpg)

Kiri adalah versi sebelumnya dengan Basic. Kanan memakai trembesi baru dan PCSS. Bandingkan [12 gambar awal](docs/pohon/sebelum) dengan [hasil untuk tiga cuaca](docs/pohon/sesudah) pada posisi kamera yang sama. Papan petunjuk di Ngarsopuro membatasi lebar tajuk di sebelahnya.

Pohon tepi Jalan Slamet Riyadi memakai batang meruncing dan tekstur kulit prosedural. Delapan cabang utama membelah tiga kali hingga mencapai 64 rumpun daun. Bentuknya ditentukan oleh koordinat, terpisah dari pengacakan kota. Setiap ruas sepanjang 40 m berganti ke model detail saat pusat ruas mendekati kamera dalam radius 90 m dan kembali ke dua bidang pohon lama saat menjauh melewati 100 m. Lokasi batang dan radius tabrakan tetap.

Peta warna dan bayangan memakai mask daun yang sama dengan ambang alfa 0,5. Jika antialiasing tersedia, tepi daun memakai alpha-to-coverage. Lihat [kamera dekat](docs/pohon/sesudah/dekat.jpg) dan [setelah bergeser 20 cm](docs/pohon/sesudah/geser.jpg).

![Potongan bayangan di Sriwedari dari kiri ke kanan Basic, PCF, PCSS](docs/pohon/perbandingan.jpg)

Dari kiri ke kanan, [Basic](docs/pohon/basic.jpg), [PCF](docs/pohon/pcf.jpg), [PCSS](docs/pohon/sesudah/bayangan.jpg). PCSS mencari penghalang dengan 9 sampel. Jarak rata-rata dari penghalang ke penerima mengatur radius 16 sampel PCF. Lapisan teduh tambahan baru muncul di kejauhan. Berkas cahaya pagi tetap membaca kedalaman langsung.

Tambahkan `?shadows=basic`, `?shadows=pcf` atau `?shadows=pcss` pada URL sebelum memuat game. Secara otomatis, renderer perangkat lunak yang terdeteksi memilih Basic. Pada renderer lain, jendela di bawah 800 piksel saat dimuat memilih PCF, sisanya PCSS.

Setelah build dan server aktif, jalankan dari direktori proyek.

    SHADOWS=pcss TREES=1 SHOTS=screenshots/pcss node journey.mjs
    SHADOWS=pcf TREES=quick SHOTS=screenshots/pcf node journey.mjs
    SHADOWS=basic TREES=quick SHOTS=screenshots/basic node journey.mjs
    METRICS=1 node journey.mjs

Ketiga jalur diuji di Chromium dengan SwiftShader. Angka berikut memakai Basic otomatis pada 390 × 780 sebelum dan sesudah perubahan, setelah pemanasan.

| Kamera | Panggilan render | Segitiga |
| --- | ---: | ---: |
| Ngarsopuro | 558 → 566 | 534.038 → 544.322 |
| Zebra Cross | 518 → 524 | 479.578 → 489.809 |

Angka ini tidak mengukur biaya shader PCSS, FPS atau memori ponsel. Periksa juga transisi antarjenis pohon dan kestabilan tepi daun saat berkendara pada perangkat fisik.

### Detail koridor dan pilihan grafis

![Sport GT melintas di Ngarsopuro pada kualitas Tinggi](docs/visual/tinggi.jpg)

- **2.5H** • [Trembesi](docs/visual/trembesi.jpg) memiliki variasi batang, tajuk, akar, semak dan serasah. Hembusan angin menggerakkan daun dan ranting. Saat hujan, gerakannya lebih kuat.
- **2.5I** • [Aspal dan paving](docs/visual/aspal.jpg) memakai normal map yang dibuat saat memuat game. Di dekat kerb dan marka tampak bekas ban, noda, tutup saluran dan cat yang aus.
- **2.5J** • [Angkringan dan pertokoan](docs/visual/angkringan.jpg) mendapat papan dua sisi, barang di etalase, pintu gulung, unit AC dan kabel. Detail toko merupakan ilustrasi.
- **2.5K** • ACES mengatur rentang terang dan gelap. Pada kualitas Tinggi dan Ultra, SSAO mempergelap pertemuan permukaan dan bloom menambah cahaya tipis di sekitar bagian terang jika GPU mendukung target HDR.
- **2.5L** • Periksa lapisan cat, pelek dan rem kendaraan dari dekat. [Lampu kendaraan](docs/visual/lampu.jpg) menyala saat pagi dan hujan. Sorot ke jalan aktif mulai kualitas Sedang pada kendaraan bermotor tertentu. [Warga](docs/visual/warga.jpg) berkedip dan melirik. [Karakter pemain](docs/visual/pejalan.jpg) memiliki detail tangan, jaket dan ransel.
- **2.5M** • Lapisan awan rendah dan bendera bergerak. Saat mengendarai Sport GT, tekan **3** untuk melihat [percikan ban](docs/visual/percikan.jpg), lalu **C** dari kamera belakang untuk melihat wiper menyapu kaca. Tekan **1** untuk menghentikan hujan. [Jalan dan paving](docs/visual/reda.jpg) mengering dalam 36 detik simulasi. Wiper aktif khusus kokpit Sport GT. Percikan mengikuti kendaraan yang dikendalikan pemain saat melaju maju.

![Wiper Sport GT saat melintasi Ngarsopuro](docs/visual/wiper.jpg)

**Mengatur grafis.** Saat eksplorasi bebas, buka [Jeda](docs/verifikasi/ponsel/grafis-potret.jpg), pilih **Grafis** dan **Resolusi**, lalu **Terapkan & mulai ulang**. Permainan dimulai lagi dari awal. Pilihan berlaku di URL tersebut. Mode Otomatis memilih Rendah pada renderer perangkat lunak yang terdeteksi, Sedang pada jendela dengan lebar di bawah 800 piksel dan Tinggi untuk perangkat lainnya. Pilihan `?shadows=` tetap bisa digunakan untuk menguji bayangan secara terpisah.

| Kualitas | Parameter URL | Bayangan | Batas piksel gambar | Sampel SSAO dan bloom |
| --- | --- | --- | ---: | ---: |
| Rendah | `?quality=low` | Basic | 595.000 | 0 |
| Sedang | `?quality=medium` | PCF | 1.100.000 | 0 |
| Tinggi | `?quality=high` | PCSS | 1.800.000 | 10 |
| Ultra | `?quality=ultra` | PCSS | 2.600.000 | 16 |

Tanpa `EXT_color_buffer_float`, game melewati SSAO dan bloom. Sejak 5D, peta dasar pantulan dihitung saat pemuatan dan intensitasnya menyesuaikan cuaca. Pada renderer perangkat lunak, peta bayangan dapat tertinggal saat angin bertiup karena pembaruannya dibatasi.

**Beban visual.** Hasil `METRICS=1` di Chromium SwiftShader, 390 × 780, kualitas Rendah setelah pemanasan.

| Kamera | Panggilan render 2.5G → 2.5M | Segitiga 2.5G → 2.5M |
| --- | ---: | ---: |
| Ngarsopuro | 566 → 575 | 544.322 → 554.897 |
| Zebra Cross | 524 → 534 | 489.809 → 499.614 |

Jumlah segitiga meningkat sekitar 2% pada kedua kamera. Biaya shader, FPS, memori dan suhu pada ponsel fisik masih perlu diukur.

Pengujian Chromium untuk web dan HTML mandiri lulus, masing-masing dengan 38 tes simulasi dan 39 screenshot. Uji grafis memeriksa [menu potret](docs/visual/grafis-potret.jpg) dan [kokpit lanskap](docs/visual/kokpit-lanskap.jpg). Chromium di lingkungan pengujian memblokir pembukaan langsung lewat `file://`. Untuk memeriksa muat ulang tanpa jaringan, Playwright membaca HTML mandiri dari disk dan menjawab permintaan dokumen dengan isinya.

Untuk mengulang pemeriksaan, jalankan perintah berikut setelah build dan server aktif.

    TREES=quick QUALITY=high SHOTS=screenshots/angin node journey.mjs
    SURFACES=1 SHOTS=screenshots/toko node journey.mjs
    SETTINGS=1 QUALITY=low SHOTS=screenshots/grafis node journey.mjs
    CAST=1 QUALITY=high SHOTS=screenshots/warga node journey.mjs
    STORM=1 QUALITY=high SHOTS=screenshots/hujan node journey.mjs
    GRAPHICS_ONLY=1 OFFLINE=1 SHOTS=screenshots/grafis-mobile node smoke.mjs

## Menjalankan prototipe

Gunakan Node.js 22+, npm, Python 3 dan browser dengan WebGL 2.

    npm ci
    npm run build
    npm start

Buka http://localhost:3000. Untuk hosting statis, gunakan isi folder dist. Semua aset dimuat dari server yang sama.

## Batik Solo Trans

![Bus melintasi koridor Jalan Slamet Riyadi menuju Pasar Pon](docs/bst-slamet-riyadi.jpg)

Tekan **Y** atau ketuk ikon bus. Pilih halte keberangkatan, lalu pilih **Jalan kaki di halte**, **Naik sebagai penumpang** atau **Jadi pengemudi**. Rute simulasi 01 berjalan satu arah dari Sriwedari melalui Radya Pustaka, Ngarsopuro dan Pasar Pon sampai Gladag. Waktu di menu dihitung dari Sriwedari tanpa antrean. Rute, jadwal dan desain bus merupakan interpretasi untuk permainan.

- Di halte, tekan **X** untuk mempercepat waktu tunggu. Dekati [pintu depan](docs/verifikasi/bst-depan.jpg) atau [pintu tengah](docs/verifikasi/bst-tengah.jpg) dari trotoar. Saat nama pintu muncul, tekan **X** lagi untuk naik. Petunjuk BST mengarah ke pintu terdekat yang tidak tertutup kendaraan parkir.
- Jika kendaraan parkir menutup jalur dari pintu ke trotoar, pemain turun melalui pintu lain. Tepat di depan pintu yang bebas, tombol **Naik BST** tetap tersedia meskipun mobil sendiri dekat.
- Jika kedua pintu terhalang saat kamu memesan turun, bus menunggu dengan pintu terbuka. Layar menampilkan **Jalur turun terhalang · Menunggu**. Pemain turun otomatis saat ada jalan keluar. Di halte antara, ketuk **Batal turun** untuk melanjutkan perjalanan ke halte berikutnya. Jika kendaraanmu sendiri menutup kedua pintu, gunakan **Y → Kembali ke halte terakhir** untuk mencari tempat aman di sekitar halte.
- **Gladag adalah halte akhir.** Jika kamu membatalkan turun, bus tetap berhenti dengan pintu terbuka. Sesudah turun, ketuk **Halte akhir • Pilih rute** untuk memilih keberangkatan baru dari salah satu dari empat halte sebelumnya.
- Sebagai penumpang, tekan **E** atau **X** saat bergerak untuk memesan turun di halte berikutnya. Tekan lagi untuk membatalkan. Saat pintu terbuka kamu bisa langsung turun.
- Tekan **H** untuk berganti peran. Pengemudi dapat menahan **W** untuk berangkat setelah penumpang selesai naik turun. Gunakan **S** untuk mengerem atau **Spasi** untuk rem darurat. Kemudi mengikuti jalur tetap. Bus membatasi laju hingga 40 km/jam dan membantu pengereman menjelang halte, antrean serta penyeberangan.
- **C** berpindah antara kabin, interior, luar dan jendela. Pada layar sentuh gunakan tombol di bagian bawah layar. Jika kendaraan parkir yang tinggi menghalangi kamera luar, kamera naik melewati atap kendaraan dan kembali perlahan ketika pandangan bebas.
- Pastikan kendaraan yang diparkir tidak menutupi halte. Jika jalur tersumbat, buka **Y → Kembali ke halte terakhir**. Kamu kembali ke trotoar dan bus tetap di jalan.
- Coba turun di Pasar Pon dan berjalan ke peron Batara Kresna. Ikuti petunjuk jarak tangga, tunggu di peron dan dekati pintu terbuka. Tekan **R** saat berjalan untuk kembali ke kendaraan yang diparkir.

![Dari kabin pengemudi di halte Ngarsopuro](docs/bst-kabin.jpg)
![Penumpang turun di pintu tengah BST Ngarsopuro](docs/bst-interior.jpg)

[Lihat kamera penumpang dan kontrol sentuh dalam mode potret](docs/bst-ponsel.jpg)

## Jalan kaki dari Ngarsopuro

Berhenti dengan mobil awal dan tekan **X**. Gunakan **WASD** untuk melangkah, tahan **Shift** untuk berlari dan putar kamera dengan menyeret layar. Dekati pangkalan becak di dekat Ngarsopuro. Saat muncul pilihan **Naik becak**, tekan **X** dan biarkan pengayuh mengantar ke Pasar Pon. Seberangi jalan saat aman, masuk lewat tangga di ujung peron dan dekati pintu kereta. Tekan **X** saat muncul **Naik Batara Kresna**.

![Tokoh berlari dekat simpang Ngarsopuro](docs/lari-ngarsopuro.jpg)
![Siap naik Batara Kresna di Pasar Pon](docs/peron-pasar-pon.jpg)

## Naik Becak Solo

Pilih **G → Becak Solo**, lalu **M → City Walk** untuk melihat deretan ruko di dekat Pasar Pon. Tekan **W** untuk mengayuh, **A/D** untuk mengarahkan bangku depan beserta kedua rodanya dan **S** untuk mengerem atau mundur. Kecepatan maksimum dalam permainan 23 km/jam. Tekan **C** untuk melihat jalan dari belakang kap atau **T** untuk memeriksa detail becak tanpa pengayuh.

![Becak Solo di depan deretan ruko dan jalur pemandu City Walk](docs/city-walk.jpg)

Model tiga roda ini memiliki bangku beralur, kap merah berpenyangga lipat, roda berjari-jari, dan panel lukis bertema pegunungan. Panel dan model dibuat lewat kode. Bentuk dan hiasannya merupakan interpretasi artistik. Sembilan becak lain berkeliling di koridor Slamet Riyadi, mengikuti antrean dan lampu penyeberangan. Sebagian membawa penumpang.

### Jemput dan antar

1. Pilih **G → Becak Solo** dan **M → Ngarsopuro**. Cari penumpang yang melambaikan tangan di dekat papan BECAK.
2. Berhenti dalam jarak 8 meter dari titik jemput. Tekan **B** atau ketuk panel **Jemput** di kiri atas.
3. Kayuh ke timur mengikuti garis kuning di peta kecil. Jarak yang tertera adalah jarak lurus. Beri jalan kepada penyeberang.
4. Dekati penanda **TURUN** di Pasar Pon, rem dengan **Spasi**, lalu tekan **B** atau ketuk **Antar**. Penghitung perjalanan bertambah satu. Penumpang baru tersedia di pangkalan asal setelah 40 detik simulasi.

| Pangkalan | Jarak dekat | Jarak jauh melalui menu pekerjaan |
| --- | --- | --- |
| Sriwedari | Museum Radya Pustaka | Danar Hadi |
| Radya Pustaka | Danar Hadi | Ngarsopuro |
| Ngarsopuro | Pasar Pon | Masdon Library |
| Pasar Pon | Masdon Library | Gladag |

Membuka peta menjeda simulasi. Pindah lokasi, reset atau mengganti kendaraan membatalkan perjalanan aktif. Pembatalan tidak menghasilkan uang dan tidak menghapus saldo.

![Penumpang duduk di becak menuju Pasar Pon](docs/penumpang.jpg)

![Detail Becak Solo di studio](docs/becak.jpg)

Gerakan pedal sepeda dan becak mengikuti jarak tempuh. Lutut menekuk mengikuti posisi pedal, sementara tangan pengayuh mengikuti kemudi. Pada ketiga motor, pengendara menoleh dan memiringkan badan secara bertahap saat berbelok. Posisi lengan mengikuti setang saat kemudi berputar.

## Batara Kresna

Tekan **N** atau ketuk ikon kereta di bagian atas. Pilih stasiun awal, lalu **Naik sebagai penumpang** untuk perjalanan otomatis atau **Jadi masinis** untuk mengendalikan kereta. Coba **Ngarsopuro → Pasar Pon** untuk perjalanan pendek. Naik kereta membatalkan perjalanan becak aktif.

**Purwosari → Sriwedari → Danar Hadi → Ngarsopuro → Pasar Pon → Gladag → Solo Kota**

Purwosari dan Solo Kota terinspirasi stasiun nyata. Lima perhentian di antaranya fiktif. Layanan Lintas kota berjalan satu arah ke Solo Kota. Layanan antarkota melewati lima perhentian fiktif tanpa berhenti. Nama stasiun, model kereta dan waktu perjalanan merupakan interpretasi untuk gim.

![Panel instrumen dan pandangan ke Slamet Riyadi dari kabin masinis](docs/batara-kabin.jpg)

| Kontrol kereta | Fungsi |
| --- | --- |
| W / ↑ atau Maju | Tahan untuk menutup pintu setelah penumpang naik dan mempercepat kereta |
| S / ↓ atau Rem | Rem biasa |
| Spasi | Rem darurat |
| H | Berganti peran dalam mode bebas atau membuka status dinas |
| K | Tutup pintu setelah pelayanan peron saat dinas masinis |
| C | Beralih antara kabin, gerbong, luar, pintu dan jendela |
| Seret | Menoleh dari posisi kamera saat ini |
| E | Turun saat pintu terbuka, atau minta turun di perhentian berikutnya. Tekan lagi untuk membatalkan permintaan |
| K / L | Tutup pintu / aktifkan atau lepaskan Kunci Maju selama dinas masinis |
| N / Esc | Jeda dan panduan perjalanan atau status dinas |

Di kabin, perhatikan kecepatan, nama stasiun berikutnya dan sisa jarak. Lepaskan **W** untuk meluncur. Bantuan rem membatasi kecepatan hingga 48 km/jam dan menghentikan kereta di peron. Kereta memberi jalan kepada pejalan kaki yang sudah menyeberang. Jika berhenti di tengah lintasan sebagai masinis, tahan **W** untuk melanjutkan saat jalur kosong.

![Kursi, rak bagasi dan pegangan tangan di gerbong](docs/batara-gerbong.jpg)

Di tiap pemberhentian, pintu geser di sisi peron membuka. Penumpang turun lebih dulu. Di stasiun antara, penumpang berikutnya berjalan masuk dan duduk. Kereta baru bergerak setelah pintu menutup. Gunakan kamera **Pintu** untuk melihat pergantian penumpang.

![Penumpang naik dari peron Ngarsopuro](docs/batara-peron.jpg)

Tekan **X** untuk keluar dari kendaraan yang berhenti di luar rel. Berjalan dengan **WASD**, tahan **Shift** untuk berlari, lalu tekan **X** di samping becak pangkalan atau kendaraan sendiri. Tombol interaksi, arah dan Lari juga tersedia di layar sentuh. **M** menyediakan pintasan ke pangkalan dan peron. Naiki tangga di ujung peron, dekati pintu, lalu tekan **X** untuk menunggu atau naik ketika pintu terbuka. Tekan **E** untuk turun di peron atau memesan turun. Gunakan **R** saat berjalan untuk kembali ke dekat kendaraan yang diparkir, lalu **X** untuk masuk. Pilih **N** lagi untuk memulai perjalanan baru. Saat pemain berkendara di jalan, rangkaian tiga gerbong tetap melintas dan berhenti di stasiun. Titik merah di peta menunjukkan kepala kereta dan titik krem menunjukkan peron.

## Usulan pengembangan berikutnya

**Tahap 7A selesai di Chromium.** Tahap 7B Motor Trail sedang dikerjakan. Pertahankan [uji Motor Bebek](docs/verifikasi/bebek-7a) dan simpanan kendaraan sebelumnya. Pertahankan [uji jam sibuk Tahap 6](docs/verifikasi/audit-6) saat menambah armada.

1. **Jalan kaki dan pindah moda.** Lanjutkan pemeriksaan jalur pejalan kaki, penempatan properti dan animasi interaksi di lokasi lain.
2. **Batik Solo Trans.** Ulangi perjalanan di ponsel dengan uji performa aktif. Verifikasi jalur dan jadwal serta cari rekaman asli armada dengan lisensi yang sesuai.
3. **Kereta.** Perbaiki detail fasad tiap stasiun, keberadaan palang di lapangan dan lingkungan sekitar jalur. Periksa performa di ponsel fisik.
4. **Misi dan progres tersimpan.** Pertahankan riwayat delapan pekerjaan dan progres misi harian serta koleksi kendaraan saat mengubah waktu simulasi. Uji kembali saat menambahkan perubahan cuaca.

## Pertokoan dan trotoar

Cahaya matahari yang lebih miring membentuk bayangan di bawah teritis. Dinding samping ruko di koridor memiliki kisi ventilasi, talang, ambang jendela, tirai dan bekas air hujan. Coba **M → City Walk** untuk melihat area ini dari dekat.

Di koridor Slamet Riyadi, beberapa etalase memiliki lapisan pantulan kaca, kanopi kain, rak batik, konter minuman atau balkon berpagar. Permukaan jalan memakai tekstur aspal yang sudah tersedia dengan tambahan jejak roda, sambungan tambalan, retak halus dan kisi drainase. Trotoar memiliki pola paving, jalur pemandu kuning dan ubin di ambang toko.

Bentuk detail toko, dagangan, dekorasi dan kondisi permukaan jalan merupakan ilustrasi. Nama generik seperti Batik Solo dan Es Teh Solo tidak menunjukkan lokasi usaha yang telah diverifikasi.

## Menyeberang di Slamet Riyadi

Tekan **M → Zebra Cross** untuk berhenti di dekat simpang Ngarsopuro. Coba segera setelah permainan dimuat untuk melihat penyeberang. Perhatikan lampu di atas lajur, kurir berjaket hijau dan lampu rem kendaraan di depan. Pemain tetap memegang kendali. Gunakan **S** atau **Spasi** untuk berhenti sebelum garis putih.

![Lampu merah, kurir dan warga menyeberang di dekat Ngarsopuro](docs/crossing.jpg)

Sembilan titik penyeberangan memakai siklus lampu yang berbeda waktu mulainya. Kendaraan simulasi dari kedua arah mengerem saat kuning atau merah. Kendaraan yang telanjur melewati garis boleh melanjutkan perjalanan. Warga menunggu jalur kosong dan lampu tetap merah sampai mereka tiba di seberang. Jika pemain berhenti di atas zebra cross, kosongkan area itu agar penyeberang bisa melanjutkan perjalanan.

Tiang lampu berornamen dan umbul-umbul bermotif kawung menghiasi kedua sisi jalan. Penempatan dekorasi, penyeberangan dan waktu lampu merupakan interpretasi untuk permainan. Simulasi hanya mengatur arus sepanjang koridor, tanpa lalu lintas dari jalan samping.

## Galeri armada offline

[Unduh Galeri-Armada.html dari GitHub](https://github.com/Puckymax/Numpak-Opo/raw/refs/heads/main/docs/armada/Galeri-Armada.html) (5,5 MiB). Simpan dan buka berkas HTML di browser yang mendukung JavaScript. Galeri memuat seluruh 14 kendaraan garasi, BST dan Batara Kresna. Tersedia 32 gambar studio dan 36 tombol untuk 29 rekaman berbeda. [Merapi 125](docs/verifikasi/trail-7b/galeri.jpg) punya klakson dan tiga putaran mesin. [Motor Bebek](docs/verifikasi/bebek-7a/galeri.jpg) punya pilihan klakson, mesin dan langsam.

1. Pilih kendaraan, lalu tekan **Bandingkan**. Ketuk foto A atau B untuk memilih kolom yang ingin diganti. Pilih kendaraan lain di bawahnya.
2. **Depan** dan **Belakang** mengubah kedua gambar sekaligus. Setiap gambar disesuaikan dengan bingkai sehingga perbandingan ukuran antarkendaraan tidak berskala.
3. Putar klakson, bel, mesin, bunyi gerak atau sirene damkar. Ketuk lagi untuk berhenti. Tombol **←** dan **→** mengganti kendaraan, **Z** membunyikan klakson atau bel dan **Esc** menghentikan suara.

Galeri memutar satu rekaman per giliran. Untuk mendengar campuran suara pada berbagai kecepatan, jalankan gim. Sebagian rekaman berasal dari kendaraan sejenis. Sumber dan lisensi tersedia di **Kredit**.

[Tampak tunggal](docs/verifikasi/galeri.jpg) · [Perbandingan desktop](docs/verifikasi/banding.jpg) · [Perbandingan ponsel](docs/verifikasi/banding-ponsel.jpg) · [Batara Kresna di ponsel](docs/verifikasi/kereta-ponsel.jpg)

Setelah mengubah sumber di `gallery/`, foto studio atau audio, jalankan `npm run build` lalu `node gallery/check.mjs`. Uji ini membuka isi HTML di Chromium dengan jaringan dimatikan. Salin `dist/Galeri-Armada.html` ke `docs/armada/Galeri-Armada.html` untuk memperbarui unduhan.

## Armada Solo

Di studio **T**, putar kendaraan dan perbesar untuk melihat detail. Pilih **C** saat mengemudi untuk melihat kabin dari balik kemudi sebelah kanan. Sport GT memakai model dasar CarConcept yang dimodifikasi. Sembilan model lain dibuat secara prosedural.

| Kendaraan | Tampak depan | Tampak belakang |
| --- | --- | --- |
| Sport GT | [Profil mobil](docs/armada/0-depan.jpg) | [Sayap, lampu rem dan knalpot](docs/armada/0-belakang.jpg) |
| Sepeda | [Garpu depan, bel dan kabel rem](docs/armada/3-depan.jpg) | [Rantai dan gir](docs/armada/3-belakang.jpg) |
| Skateboard | [Papan cekung dan baut](docs/armada/4-depan.jpg) | [Lapisan kayu dan roda](docs/armada/4-belakang.jpg) |
| Becak Solo | [Jari-jari dan jahitan kap](docs/armada/9-depan.jpg) | [Bel dan setang](docs/armada/9-belakang.jpg) |
| Skuter | [Lampu proyektor dan kisi depan](docs/armada/1-depan.jpg) | [Jok dan pegangan krom](docs/armada/1-belakang.jpg) |
| Motor balap | [Fairing dan sayap samping](docs/armada/2-depan.jpg) | [Jok bertingkat dan lampu](docs/armada/2-belakang.jpg) |
| Mberr | [Tangki dan sirip mesin](docs/armada/8-depan.jpg) | [Jok dan knalpot](docs/armada/8-belakang.jpg) |
| Excavator | [Kabin dan lengan](docs/armada/5-depan.jpg) | [Rantai dan bucket](docs/armada/5-belakang.jpg) |
| Damkar | [Kabin dan roda](docs/armada/6-depan.jpg) | [Pompa, manometer dan sambungan selang](docs/armada/6-belakang.jpg) |
| Truk tangki | [Tangki oval dan sabuk pengikat](docs/armada/7-depan.jpg) | [Katup, tangga dan pipa](docs/armada/7-belakang.jpg) |

Gunakan `MODELS=transit node fleet-studio.mjs` untuk membuat empat gambar tambahan. Studio menampilkan satu kereta berkabin di tiap ujung rangkaian agar detailnya terlihat. Di gim, akses angkutan umum tetap melalui menu **Y** dan **N**.

- Batik Solo Trans • [Depan](docs/armada/bus-depan.jpg) dan [belakang](docs/armada/bus-belakang.jpg)
- Batara Kresna • [Ujung depan](docs/armada/rail-depan.jpg) dan [ujung belakang](docs/armada/rail-belakang.jpg)

Rantai excavator bergerak saat maju dan mundur. Tekan **Q/E** untuk memutar kabin serta **J/K** untuk melihat silinder mengikuti sudut lengan.

Gunakan `node fleet-studio.mjs` untuk mengambil gambar studio tanpa memuat geometri kota. Untuk seluruh 14 kendaraan garasi gunakan `MODELS=0,1,2,3,4,5,6,7,8,9,10,11,12,13 node fleet-studio.mjs`. Gunakan `MODELS=transit node fleet-studio.mjs` untuk bus dan kereta. Pengujian memakai model dan pencahayaan studio yang sama dengan gim. Angka panggilan render berlaku untuk studio terisolasi.

## Eksplorasi visual

Pilih **Garasi → Lihat 360°** atau tekan **T**. Seret untuk memutar kamera, gulir untuk memperbesar, dan pakai A atau D untuk membandingkan kendaraan. Enter memakai kendaraan yang tersedia atau membuka konfirmasi jika kendaraan perlu dibeli dan saldo cukup. Escape kembali tanpa mengubah pilihan.

![Sport GT di studio](docs/studio.jpg)

Kamera pengemudi Sport GT berada di dalam model kabin. Setir dan layar kecepatan mengikuti masukan dan laju pemain.

![Kabin Sport GT](docs/kabin.jpg)

## Geografi

[Data jalan, bangunan, taman dan rel © OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Data turunan di [assets/solo.json](assets/solo.json) tersedia berdasarkan [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Format koordinat lokal [timur, selatan] dalam meter, titik acuan 110.82 BT dan 7.57 LS. Peta mencakup pusat Solo, koridor barat hingga Kartasura, Solo Kota dan Pasar Gede di timur, Solo Balapan dan Manahan di utara serta jalur Gading–Sukoharjo–Nguter–Wonogiri di selatan. Buat ulang area pusat dengan Python 3 dan Shapely 2 dari [ekstrak OSM](https://api.openstreetmap.org/api/0.6/map?bbox=110.81,-7.577,110.831,-7.562) yang disimpan sebagai solo.osm menggunakan `python extract.py solo.osm`. Hasil mengikuti pembaruan OSM.

Untuk perluasan barat, unduh [surakarta_drive.graphml](https://raw.githubusercontent.com/gardasvara/Green-VRPTW-Heterogeneous-OSM/5ab9fa9a6b0ca8322ac576375db6ab615766ab4f/Dataset/surakarta_drive.graphml) dari ekstrak OSMnx oleh Gardasvara Mistortoify, 5 Februari 2026. Jalankan `python extend.py surakarta_drive.graphml` setelah `extract.py` atau langsung pada peta yang disertakan. Data jalan © OpenStreetMap contributors, ODbL 1.0. Area barat memakai 563 ruas jalan permukaan dari ekstrak serta satu akses pelataran simulasi. Jalan layang tidak dimodelkan. Geometri rel tambahan, letak peron, bangunan dan 2.836 bidang bangunan prosedural adalah perkiraan untuk permainan.

Bentuk dan posisi mengikuti data yang tersedia. Lebar jalan, sebagian besar tinggi, tampilan toko, vegetasi, rambu, arus lalu lintas dan detail lingkungan adalah interpretasi untuk gim. Medan datar. Tidak untuk navigasi.

Foto di [galeri Jalan Slamet Riyadi](https://id.wikipedia.org/wiki/Jalan_Slamet_Riyadi_(Surakarta)#Galeri) menjadi acuan visual untuk pohon, marka dan rambu. Enam belas tekstur etalase, pepohonan, halte, bangku dan gerobak menggambarkan suasana setempat. Detail ini belum diverifikasi per alamat. Permainan tidak memakai panorama Google Street View.

Tekan **M → Pasar Triwindu** untuk melihat pintu masuk dari Jl. Diponegoro. Bentuk atap pelana, kisi-kisi kayu dan serambi diadaptasi dari [foto Pasar Triwindu](https://commons.wikimedia.org/wiki/File:Pasar_Triwindu_3.jpg). Ukuran, tulisan papan serta isi kios merupakan perkiraan. Model hanya mencakup luar bangunan.

![Tampak depan Pasar Triwindu di dalam gim](docs/triwindu.jpg)

## Aset

- [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) oleh Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mesh dioptimalkan, emblem dan pelat asli dilepas, material diubah dan kontrol, pelat AD, aksesori bodi serta instrumen ditambahkan. Model mobil konsep ini tidak mewakili tipe produksi tertentu.
- Tekstur ruko dan trembesi dibuat dengan generator gambar OpenAI untuk proyek ini. Lihat [kredit aset](assets/CREDITS.txt).

- Poly Haven, CC0, [asphalt_04](https://polyhaven.com/a/asphalt_04) dan [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), diubah ukuran atau warnanya.
- Three.js dan meshoptimizer (MIT), Lucide (ISC dan MIT), Barlow, Barlow Condensed, Russo One dan Noto Sans Javanese (OFL). Lisensi disalin ke dist/assets saat build.

## Bermain

Mulai di Jl. Slamet Riyadi, menghadap simpang Ngarsopuro. Coba lurus ke Gladag atau belok kiri ke Jl. Diponegoro. Klik peta kecil untuk berpindah lokasi.

| Tombol | Fungsi |
| --- | --- |
| W A S D atau panah | Gas, belok, rem dan mundur |
| Spasi | Rem tangan |
| X | Turun, masuk kendaraan, tunggu atau naik di halte dan peron |
| Shift | Berlari saat berjalan kaki |
| 1 / 2 / 3 | Pintasan cerah, pagi, hujan |
| 6 | Panel cuaca manual dan otomatis |
| Z | Klakson atau bel saat mengemudi. Saat berjalan kaki, arah BST, becak, kereta, lalu nonaktif |
| Y | Pilih halte dan peran BST, mulai shift atau periksa status |
| H | Beralih peran di bus atau kereta, atau nyalakan sirene damkar |
| E | Turun atau pesan turun dari angkutan umum |
| N | Pilih stasiun dan peran di Batara Kresna |
| 4 | Becak, sopir BST, masinis, ojek, kurir, damkar, operator alat berat, pengiriman truk dan dompet bersama |
| B | Jemput atau antar penumpang, ambil atau antar paket, semprot air damkar, gali atau tuang material, muat atau bongkar truk |
| T | Lihat kendaraan 360° |
| G | Pilih salah satu dari 14 kendaraan |
| M | Peta, pilih ruas, stasiun, stadion, Keraton, alun-alun atau Pasar Gede |
| C | Kamera kejar, pengemudi, sinematik dan bebas. Saat kontrak excavator, beralih antara sudut belakang dan atas |
| Seret dan gulir | Putar kamera dan atur jarak |
| I J K L dan U O | Bergerak dan mengatur tinggi kamera bebas |
| Q E dan J K | Putar kabin dan gerakkan lengan excavator di luar kamera bebas |
| R | Kembali ke jalan terdekat |
| V dan F | Suara mesin dan layar penuh |
| Esc | Jeda, panduan atau kembali ke awal |

Perangkat sentuh memiliki tombol kemudi dan pedal. Disarankan memakai browser dengan akselerasi grafis aktif. Build juga menghasilkan **dist/Numpak-Opo.html**, salinan mandiri berisi peta dan aset yang dapat disimpan untuk dimainkan tanpa server.

![Sepuluh kendaraan di garasi](docs/garasi.jpg)

## Batas prototipe

Area pusat berukuran sekitar 2,31 × 1,65 km, ditambah koridor barat 1,73 × 0,90 km, timur 0,90 × 0,64 km dan utara 2,07 × 1,08 km. Perluasan ke Manahan, Keraton dan Pasar Gede menambah kawasan di barat laut, selatan dan timur. Peta belum mencakup seluruh Solo. Tabrakan, gerak kendaraan, interior selain Sport GT dan lalu lintas masih sederhana. Model selain Sport GT dibangun secara prosedural. Kendaraan NPC di jalan masih beroperasi di koridor lama Slamet Riyadi. Sebagian properti jalan belum memiliki deteksi benturan. Excavator dapat memindahkan material di tiga lokasi kontrak. Crane, Unic crane dan buldoser belum tersedia.

## Pengujian

Jalankan `npm test` setelah menjalankan server, atau `OFFLINE=1 npm test` untuk menguji isi file HTML mandiri tanpa jaringan. Gunakan variabel lingkungan CHROME bila letak Chromium berbeda dari /usr/bin/chromium. Playwright menjalankan langkah per frame, menguji akselerasi, kunjungan ke Pasar Triwindu, kamera, penampil 360°, pergantian kendaraan, kontrol sentuh kereta, perpindahan peran dan lima kamera kereta, serta menyimpan tangkapan layar untuk pemeriksaan visual. Tes ini tidak mengukur FPS.

Perintah tambahan untuk perpindahan moda dan kontrol sentuh setelah build:

    FREIGHT=1 SHOTS=screenshots/truk node journey.mjs
    FREIGHT=1 FREIGHT_TOUCH=1 SHOTS=screenshots/truk-sentuh node journey.mjs
    OFFLINE=1 FREIGHT_ONLY=1 SHOTS=screenshots/truk-offline node smoke.mjs
    OFFLINE=1 TRUCKS_ONLY=1 SHOTS=screenshots/truk-garasi node smoke.mjs
    OPERATOR=1 SHOTS=screenshots/operator node journey.mjs
    OPERATOR=1 OPERATOR_TOUCH=1 SHOTS=screenshots/operator-sentuh node journey.mjs
    OFFLINE=1 OPERATOR_ONLY=1 SHOTS=screenshots/operator-offline node smoke.mjs
    SHOTS=screenshots/journey node journey.mjs
    SHELTERS=1 SHOTS=screenshots/halte node journey.mjs
    DOORS=1 SHOTS=screenshots/doors node journey.mjs
    BLOCKED_DOORS=1 SHOTS=screenshots/parking node journey.mjs
    PARKING=1 node journey.mjs
    PARKING_RUSH=1 SHOTS=screenshots/parkir-padat node journey.mjs
    BLOCKED_DOORS=all SHOTS=screenshots/angle-all node journey.mjs
    CAMERAS=1 SHOTS=screenshots/kamera node journey.mjs
    EXCHANGE=1 SHOTS=screenshots/penumpang node journey.mjs
    PURWOSARI=1 QUALITY=ultra SHOTS=screenshots/purwosari node journey.mjs
    OFFLINE=1 PURWOSARI_ONLY=1 SHOTS=screenshots/stasiun-pc node smoke.mjs
    TRANSFER=1 node journey.mjs
    BUS_ONLY=1 OFFLINE=1 SHOTS=screenshots/mobile node smoke.mjs

Uji [antrean di lima halte](docs/pohon/halte) menempatkan bus, tujuh motor dan delapan mobil di dua lajur. Mobil pemain diparkir melintang selama 18 detik. Dalam simulasi ini jarak minimum satu lajur selama hambatan adalah 1,10 m. Semua kendaraan melewati titik parkir dalam 35 detik setelah penghalang dipindahkan. Kamera uji menghadap papan halte dari belakang antrean.

Tes perjalanan menggunakan server lokal dan jam simulasi terkontrol dalam bundle sementara. Pemeriksaan akses menjalankan fungsi gerak pejalan kaki di sekitar lima titik tunggu BST dan melintasi 20 tangga serta 60 posisi pintu pada sepuluh peron. Uji `DOORS` menempatkan 16 kendaraan di dua lajur saat naik dan saat mendekati tujuan. Pemain berjalan ke pintu, naik dengan **X**, memesan turun dengan **E**, lalu berjalan lagi setelah tiba. Seluruh 32 kombinasi lulus di Chromium, mencakup dua pintu BST dan enam pintu Batara Kresna pada masing-masing empat ruas antarpemberhentian. [Lihat pintu terakhir di Ngarsopuro](docs/verifikasi/kereta-akhir.jpg).

Uji `BLOCKED_DOORS=1` menjalankan empat skenario Ngarsopuro → Pasar Pon di Chromium pada 390 × 780 dan 780 × 390. Antrean berisi BST, tujuh motor dan delapan mobil. Pengujian menempatkan Sport GT atau truk tangki di tepi halte tanpa menghalangi lajur bus. Posisi kendaraan dan pembukaan kembali jalur diatur oleh pengujian. Pemain memakai kontrol sentuh.

| Kendaraan parkir | Hasil yang diperiksa |
| --- | --- |
| Sport GT di pintu depan | Turun melalui pintu tengah, ikuti panduan BST dan naik kembali |
| Sport GT di pintu tengah | Turun melalui pintu depan, ikuti panduan BST dan naik kembali |
| Truk tangki di kedua pintu | Bus menunggu 12 detik tambahan, permintaan bisa dibatalkan dan diulang, pemain turun otomatis saat satu pintu bebas |
| Truk tangki di kedua pintu, permintaan dibatalkan | Pintu menutup, bus berangkat dan kedua pintasan halte menempatkan pemain di luar truk |

Kedelapan skenario lulus, termasuk menahan dan melepas tombol jalan sesudah turun serta menggeser kamera luar saat bus tertahan. Lihat [enam tangkapan layar potret dan lanskap](docs/verifikasi/parkir-bst). Hasil ini berasal dari emulasi sentuh Chromium. Uji ulang di ponsel fisik masih diperlukan.

### Parkir menyudut di lima halte

Saat berkendara, kendaraan berhenti sebelum bodinya memasuki area tunggu halte atau jalur penumpang di kedua pintu. Batas mengikuti arah bus, termasuk langkah terakhir penumpang pintu tengah sejauh 38 cm ke belakang. Lajur bus tetap bisa dilalui kendaraan yang sejajar dengan jalan. Uji `PARKING=1` menjalankan 60 pendekatan maju dan mundur pada sudut 18° dan 34° dengan Sport GT, damkar dan truk tangki. Pengujian mengosongkan lalu lintas untuk memeriksa batas halte dan memastikan pemain bisa turun.

Uji `PARKING_RUSH=1` mengatur posisi awal kendaraan di depan BST, tujuh motor dan delapan mobil. Di tiap halte, Sport GT, damkar dan truk tangki bergerak sekitar dua meter dengan pedal sentuh sampai berhenti di batas halte. Pengemudi kemudian turun lewat tombol interaksi. Semua 30 kasus lulus di Chromium dengan gerak maju 18° pada 390 × 780 dan mundur 34° pada 780 × 390.

Sesudah parkir, pengujian memeriksa jarak terhadap bangku dan empat tiang, bagian tubuh warga di dekat kendaraan serta penumpang BST hingga detik ke-7,99. Sampel diambil setiap 0,1 detik. Jarak minimum terhadap batas kendaraan termasuk ruang spion, dibulatkan ke bawah, adalah 38 cm untuk bangku atau tiang, 118 cm untuk warga dan 155 cm untuk penumpang di luar pintu. Pemeriksaan penumpang memakai radius 40 cm. Hasil ini berlaku untuk posisi uji tersebut. Di Sriwedari penumpang hanya naik dan di Gladag hanya turun.

Kamera uji merekam posisi pada detik ke-3,9. Potret memperlihatkan jalur di tepi jalan dan lanskap memperlihatkan sudut parkir dari atas.

| Halte | Potret · maju 18° | Lanskap · mundur 34° |
| --- | --- | --- |
| Sriwedari | [Sport GT](docs/verifikasi/parkir-padat/sri-390-0.jpg) | [Truk tangki](docs/verifikasi/parkir-padat/sri-780-7.jpg) |
| Radya Pustaka | [Sport GT](docs/verifikasi/parkir-padat/radya-390-0.jpg) | [Damkar](docs/verifikasi/parkir-padat/radya-780-6.jpg) |
| Ngarsopuro | [Sport GT](docs/verifikasi/parkir-padat/ngar-390-0.jpg) | [Truk tangki](docs/verifikasi/parkir-padat/ngar-780-7.jpg) |
| Pasar Pon | [Sport GT](docs/verifikasi/parkir-padat/market-390-0.jpg) | [Damkar](docs/verifikasi/parkir-padat/market-780-6.jpg) |
| Gladag | [Sport GT](docs/verifikasi/parkir-padat/glad-390-0.jpg) | [Truk tangki](docs/verifikasi/parkir-padat/glad-780-7.jpg) |

`BLOCKED_DOORS=all` menjalankan empat skenario per halte pada masing-masing orientasi. Sport GT diparkir 18° terhadap trotoar. Truk tangki pada layar potret dan damkar pada layar lanskap diparkir 8° hingga menutup kedua pintu. Pengujian mengatur posisi kendaraan dan menggeser truk untuk membuka satu pintu. Kendaraan uji bisa bertumpang tindih dengan properti halte atau warga.

- Di [Sriwedari](docs/verifikasi/bst-menyudut/sri-naik-390.jpg), uji dimulai dari trotoar. Periksa akses melalui pintu bebas, pengalihan petunjuk saat kedua pintu tertutup dan penolakan pemanggilan bus ketika mobil diparkir 34° hingga masuk ke lajur BST.
- Di Radya Pustaka, Ngarsopuro dan Pasar Pon, periksa pintu pengganti, naik kembali, menunggu, pembatalan dan kedua pintasan halte.
- Di [Gladag](docs/verifikasi/bst-menyudut/glad-kamera-780.jpg), periksa menu rute setelah turun, berhenti di terminal setelah pembatalan dan tempat aman saat kembali ke halte.

Semua 40 skenario sentuh lulus dalam emulasi Chromium. Uji kamera luar memutar pandangan 360° dengan langkah 5° di keempat halte kedatangan. Pemeriksaan menghitung perpotongan garis pandang dengan kotak kendaraan parkir dan memeriksa posisi kamera terhadap badan bus. Dari 584 pemeriksaan, tidak ada garis pandang yang terhalang kendaraan parkir dan kamera selalu berada di luar bus. Di Gladag pada layar potret, truk tangki sebelumnya menghalangi 27 dari 73 sudut yang diuji. Setelah perbaikan, seluruh 73 sudut bebas. Lihat [tangkapan layar pengujian](docs/verifikasi/bst-menyudut).

Uji `CAMERAS` memeriksa 546 posisi di lima halte dan dekat trembesi. [Kamera di bawah atap](docs/verifikasi/atap.jpg) dan [di dekat pohon](docs/verifikasi/pohon.jpg) mendekat ketika pandangan terhalang. Uji `EXCHANGE` mengikuti penumpang dari [pintu BST](docs/verifikasi/naik.jpg) melalui [lorong](docs/verifikasi/lorong.jpg) ke [kursi](docs/verifikasi/duduk.jpg), saat [turun](docs/verifikasi/turun.jpg), serta di [pintu](docs/verifikasi/pintu.jpg) dan [kursi kereta](docs/verifikasi/kursi.jpg).

Skenario pertama meliputi jalan kaki, lari, becak, tangga Pasar Pon, kereta ke Gladag dan kembali ke mobil. Skenario bus dimulai melalui menu halte Ngarsopuro. Setelah turun di Pasar Pon, karakter berjalan ke pangkalan dan peron tanpa menu. Terakhir, simulasi sepeda di City Walk memeriksa bahwa sepeda berhenti saat terhalang dan bisa maju saat mobil di depan bergerak.

Uji sentuh BST memakai HTML mandiri pada layar 390 × 780 dan 780 × 390. Untuk menjalankan tes audio, lihat bagian Suara rekaman.

## Progres koridor Slamet Riyadi

Tekan **M** untuk langsung melihat gerbang Sriwedari, Museum Radya Pustaka, Danar Hadi atau Pasar Pon. Model gerbang dan teras menggunakan referensi visual dari [Sriwedari](https://id.wikipedia.org/wiki/Taman_Sriwedari), [Radya Pustaka](https://id.wikipedia.org/wiki/Museum_Radya_Pustaka) dan [Danar Hadi](https://id.wikipedia.org/wiki/Museum_Batik_Danar_Hadi). Nama serta posisi usaha mengacu pada OpenStreetMap. Sebagian titik ditempatkan di fasad terdekat. Bentuk, papan nama, ukuran, gerakan warga dan perjalanan bus merupakan perkiraan.

Coba **T** untuk melihat Motor Matic, Motor Balap dan Motor Mberr. Ketiganya memakai model prosedural dengan suspensi, rem cakram, panel instrumen dan kemudi. Tekan **C** saat berkendara untuk melihat dari posisi pengemudi.

Di studio, perhatikan garis dekoratif di bodi Motor Matic, tangki bergaris pada Motor Balap dan Motor Mberr, serta pola tapak ban yang ikut berputar bersama roda. Tekstur dekorasi dan ban dibuat lewat kode.

![Motor Mberr di studio](docs/mberr-studio.jpg)

Untuk menguji siklus lampu, jarak berhenti, penyeberangan, kayuhan, kemudi, perjalanan becak dan kereta tanpa membuka browser, jalankan `node --test crossings.test.mjs riders.test.mjs transit.test.mjs foot.test.mjs bus.test.mjs ripples.test.mjs`. Perintah `npm test` menjalankan pengujian ini sebelum Playwright. Gunakan `OFFLINE=1 SHOTS=screenshots/offline npm test` agar hasil offline tersimpan terpisah.

## Suara rekaman

Tekan **Z** atau ketuk ikon terompet untuk membunyikan klakson sekali. Tombol ini tersedia saat mengemudi, termasuk sebagai pengemudi BST dan masinis. Ketukan pertama mengaktifkan audio bila sedang mati. Sirene damkar tetap memakai **H** dan bisa digunakan bersamaan. Saat berjalan kaki, **Z** tetap mengatur panduan antarmoda.

Jalankan `HORNS_ONLY=1 TEST_DPR=.6 node smoke.mjs` dan ulangi dengan `OFFLINE=1`. Tes ini mengamati sumber audio yang diputar oleh gim setelah tombol disentuh atau Z ditekan, termasuk [Sport GT di layar potret](docs/verifikasi/klakson-potret.jpg) dan [klakson damkar saat sirene aktif](docs/verifikasi/damkar-sirene.jpg). Pada layar hingga 420 piksel, bilah kontrol memakai lebar penuh.

Ada 58 file MP3 termasuk 12 potongan rekaman klakson dan bel. Ketiga motor menggunakan potongan berbeda dari klakson MZ ETZ250. Sepeda, becak dan skateboard memakai bel sepeda. Excavator menggunakan klakson industri, damkar memakai Whelen, BST memakai klakson bus sekolah dan Batara Kresna memakai rekaman lokomotif CC203. Ini pendekatan bunyi untuk gim. Atribusi dan lisensi tiap berkas ada di [kredit rekaman](assets/CREDITS.txt).

Suara bus berasal dari rekaman bus tingkat London, pelepasan tekanan udara kendaraan lain dan pintu kereta.

Tekan **V** atau ikon pengeras suara untuk mengaktifkan audio, dan **H** untuk sirene damkar. Mesin, putaran roda dan suara rel memakai rekaman yang dicampur berdasarkan laju dan input. Suara excavator memakai rekaman mesin, aktivitas alat dan gerak rantai karet Volvo EC55B. Pergantian moda memudarkan lapisan audio dan membatalkan pemutaran yang masih menunggu proses dekode. Lihat [sumber dan lisensi](assets/CREDITS.txt).

Setelah build, jalankan `node audio.test.mjs` saat server aktif dan `OFFLINE=1 node audio.test.mjs` untuk salinan HTML. Chromium merender berbagai laju, rem, mundur, sirene, langkah, kereta dan pintu melalui Web Audio. Tes memeriksa rekaman yang benar-benar dipicu, sambungan loop, puncak sinyal dan keheningan setelah audio dimatikan. Penilaian karakter suara dengan speaker atau headphone tetap memerlukan uji dengar.
