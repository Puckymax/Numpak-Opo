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
Titik simpan terbaru • Tahap 2.5G • cuaca dan ripple normal map sudah tersimpan. Tahap 3 belum dimulai. Verifikasi perangkat fisik dan uji dengar masih terbuka.
Prioritas pertama akun Codex berikutnya adalah tambahan Tahap 2.5G tentang pohon dan bayangan di bagian 7. Keempat pekerjaan ini masih terbuka. Setiap laporan progres harus menyebut tahap yang selesai, yang masih diuji dan hash push terverifikasi di main.

Progres di main:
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
- Cakupan sekitar 2,31 × 1,65 km.
- Sekitar 7.680 footprint bangunan.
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
- Empat rute pekerjaan becak.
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
- Lima peron stasiun.
- Mode penumpang otomatis.
- Mode masinis manual.
- Bantuan pengereman.
- Interaksi dengan penyeberangan.
- Kamera kabin, gerbong, luar, pintu dan jendela.

Rute simulasi:

Sriwedari
→ Danar Hadi
→ Ngarsopuro
→ Pasar Pon
→ Gladag

Stasiun tersebut masih merupakan simulasi fiktif yang mengikuti cakupan peta saat ini.

Rute sebenarnya menuju Wonogiri belum dikembangkan sepenuhnya.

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
B = melayani penumpang becak
E = turun atau pesan turun di bus dan kereta
H = sirene damkar atau berganti peran di kereta atau bus
V = suara
T = preview kendaraan
R = kembali ke kendaraan atau reset
Esc = jeda

TAHAP AUDIO — SFX REKAMAN NYATA

Saat ini ada 35 file MP3 di assets/sfx/.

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

Progres terbaru:

- Build web dan HTML mandiri berhasil. Tes simulasi mencakup 36 kasus.
- Uji Web Audio di Chromium untuk web dan data di HTML mandiri mendekode dan memicu seluruh 35 MP3. Puncak sampel sekitar 0,45 dan sinyal akhir setelah mute nol. Ini belum menilai kualitas suara dengan telinga.
- Langkah, badan, lutut dan gerak idle diperbarui. Animasi masuk dan keluar kendaraan memakai transisi singkat. Indeks spasial untuk properti jalan digunakan oleh pemain dan kamera. Benturan dengan pejalan kaki terdekat juga diperiksa.
- journey.mjs lulus di Chromium. Skenario pertama menguji keluar dari mobil, lari, naik becak, berjalan ke peron Pasar Pon, naik kereta ke Gladag, turun dan kembali ke mobil. Skenario kedua mulai lewat menu BST Ngarsopuro. Sesudah turun di Pasar Pon, pemain berjalan ke pangkalan becak lalu tangga dan peron tanpa menu. Lihat docs/bst-becak-25d.jpg.
- Fungsi gerak pejalan kaki diuji di lima titik tunggu bus, sepuluh tangga dan 30 posisi pintu peron. Ini bukan uji naik kereta dari semua pintu. Di City Walk, sepeda berhenti saat terhalang dan melaju kembali saat mobil di depan bergerak. Tes akselerasi terpisah di Triwindu tetap dipertahankan.
- Uji sentuh BST offline lulus di 390 × 780 dan 780 × 390, termasuk pesan dan batal turun serta ganti peran. Lihat docs/bst-horizontal-25d.jpg.
- npm test dan OFFLINE=1 npm test lulus penuh dari awal dengan TEST_DPR=0.45 di Chromium, masing-masing 29 tes simulasi dan 39 tangkapan layar. Pengecekan mencakup lima kamera kereta, becak, sepeda dan sirene damkar. Uji terpisah node audio.test.mjs pada web dan HTML mandiri lulus. Belum ada pengukuran pada perangkat fisik.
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
TRANSFER=1 SHOTS=screenshots/transfer node journey.mjs
WEATHER=1 SHOTS=screenshots/cuaca node journey.mjs
BUS_ONLY=1 OFFLINE=1 SHOTS=screenshots/mobile node smoke.mjs

Tes simulasi saja:

node --test crossings.test.mjs riders.test.mjs transit.test.mjs foot.test.mjs bus.test.mjs ripples.test.mjs

Periksa error console, loading aset, rendering WebGL dan screenshot secara langsung.
Rendering dengan SwiftShader bisa lambat. TEST_DPR dapat dipakai untuk mengurangi resolusi screenshot pada smoke.mjs.

2.5E • Di Ngarsopuro, uji RUSH menempatkan 24 kendaraan di tiga antrean. Setelah 18 detik parkir melintang dan 105 detik pemulihan, semua kendaraan sudah melintas. Jarak minimum satu lajur 1,10 m. Tidak terdeteksi kendaraan berhenti di zebra cross atau melintas bersamaan dengan warga dalam sampel 0,1 detik. Lihat docs/antrean-25e.jpg. Posisi awal diatur oleh pengujian.

Material • SURFACES=1 SHOTS=screenshots/material node journey.mjs mengambil empat tampilan. Aspal dan paving memakai roughness map linear. Kaca memakai Fresnel MeshStandardMaterial dengan panorama statis. METRICS sebelum dan sesudah perubahan menunjukkan 559 → 554 panggilan render di Ngarsopuro dan 519 → 515 di zebra cross. Shader lebih kompleks, periksa FPS di perangkat.

2.5F • TRANSFER lulus. Mulai dari BST Radya Pustaka. Pesan turun di Ngarsopuro, atur antrean mobil di lajur sebelah, jalan ke becak, naik sampai Pasar Pon, jalan ke pintu kedua kereta dan turun di Gladag. Lihat docs/transfer-25f.jpg dan docs/pintu-25f.jpg. Uji sentuh offline memeriksa pilihan arah dalam kedua orientasi. Arah memakai jarak lurus, belum ada perutean pejalan kaki. Bila titik turun bus terhalang, coba posisi lain di tepi halte atau tunggu sambil menjaga pintu terbuka.

2.5G • Cerah, Pagi dan Hujan. src/sky.js menggunakan panorama JPEG CC0 di repo, matahari sintetis dan integrasi volume 12 sampel. Unduhan HDRI asli Poly Haven mendapat HTTP 403. Cubemap dihitung saat cuaca dipilih, dengan HalfFloatType bila didukung. Awan diam di antara pergantian cuaca. src/weather.js menangani kabut, hamburan dengan peta bayangan, transmisi daun, warna dan partikel. src/surfaces.js menyiapkan pola plester dan genangan. src/ripples.mjs menghasilkan normal map 24 lapis 128 × 128. Riak tidak terikat satu per satu pada partikel hujan. Lihat docs/pagi-25g.jpg, docs/hujan-25g.jpg dan docs/riak-25g.jpg.

Pengujian 2.5G • Regresi awal Chromium di web dan HTML mandiri dengan TEST_DPR=.45 lulus, masing-masing 35 tes dan 39 screenshot sebelum penyempurnaan riak. Web Audio 35 MP3 lulus untuk keduanya. Pada 90212f4, build dan 36 tes simulasi lulus. WEATHER=1 RIPPLES=1 SHOTS=screenshots/rain node journey.mjs menguji ulang hujan dan dua foto berjarak 0,12 detik. Uji sentuh offline lulus pada 390 × 780 dan 780 × 390 dengan pergantian cuaca di BST dan panduan antarmoda. Lihat docs/bst-hujan-25g.jpg. Periksa performa nyata saat pergantian cuaca dan ulangi regresi penuh saat melanjutkan.

TAMBAHAN TAHAP 2.5G — POHON DAN BAYANGAN SLAMET RIYADI (BELUM SELESAI)

Mulai dari tree() di src/world.js dan canopy() di src/avenue.js. Pohon saat ini memakai dua bidang bersilang dan tajuk tambahan di tepi jalan. Material trees dan canopy sudah memakai alphaTest 0.48. src/main.js memilih BasicShadowMap atau PCFShadowMap. Periksa juga transmisi cahaya daun dan lightShafts() di src/weather.js.

1. Procedural trees — Buat trembesi 3D dengan batang meruncing, kulit bertekstur dan tajuk lebar khas koridor Solo. Gunakan seed stabil per pohon agar bentuk bervariasi tanpa mengubah tata letak kota. Pertahankan posisi batang, batas tabrakan, ruang berjalan dan visibilitas rambu serta halte.
2. Fractal branching — Bangun cabang secara rekursif dari batang hingga ranting. Kurangi panjang dan diameter pada tiap tingkat, variasikan arah dan sudut tumbuh, lalu tempatkan rumpun daun di ujung cabang. Batasi kedalaman dan kurangi detail menurut jarak kamera. Manfaatkan kembali bidang pohon lama untuk tampilan jauh bila sesuai.
3. Alpha masking — Sempurnakan potongan siluet daun dan celah antarumpun. Gunakan mask yang konsisten saat menggambar daun dan saat membuat peta bayangan agar cahaya menembus celah. Pertahankan efek daun tembus cahaya. Periksa tepi putih, bayangan persegi dan kedipan daun saat kamera bergerak.
4. Soft shadows (PCSS, Percentage-Closer Soft Shadows) — Cari penghalang di peta bayangan matahari, perkirakan lebar penumbra dari jarak penghalang ke permukaan penerima, lalu gunakan radius filter PCF yang berubah sesuai jarak tersebut. Bayangan dekat pangkal batang harus lebih tajam daripada bayangan tajuk tinggi. Sesuaikan lapisan shade agar bayangan tidak berlipat. Batasi sampel dan pertahankan jalur Basic/PCF untuk perangkat yang membutuhkan opsi ringan.

Verifikasi sebelum menyatakan tambahan 2.5G selesai
- Simpan screenshot sebelum dan sesudah dari kamera yang sama di Ngarsopuro dan Sriwedari. Periksa batang, percabangan, siluet dan bayangan dari bawah tajuk serta dari kendaraan pada cuaca Cerah, Pagi dan Hujan.
- Bandingkan PCSS dan fallback pada sudut yang sama. Pastikan berkas cahaya pagi, genangan dan riak hujan tetap terlihat. Catat jalur bayangan yang benar-benar diuji, terutama bila Chromium memakai SwiftShader.
- Bandingkan panggilan render dan jumlah segitiga dengan METRICS=1 node journey.mjs. Ulangi build serta pengujian web dan HTML offline di atas. Laporkan hasil, screenshot dan batas pengujian perangkat sesuai bagian 10.

Prioritas lanjutan sebelum Tahap 3

1. Perluas uji Ngarsopuro dan Pasar Pon ke Sriwedari, Radya Pustaka serta Gladag dalam lalu lintas padat. Periksa kendaraan parkir yang menghalangi jalur bus, akses naik/turun di pintu yang berbeda dan kamera dekat pohon atau atap halte.
2. Uji pada ponsel fisik. Ukur waktu muat, FPS dan memori pada beberapa perangkat. Periksa ulang kontrol di layar sempit dan horizontal.
3. Uji dengar dengan headphone untuk semua kendaraan, idle, akselerasi, deselerasi, perpindahan gigi, volume, sambungan loop, klakson atau sirene, pintu, langkah dan pergantian moda. Pertahankan lisensi serta atribusi aset.
4. Perbaiki kontinuitas gerakan NPC dari trotoar ke kursi. Saat ini gerak di pintu dan posisi duduk masih terpisah. Cari data rute dan rekaman asli armada BST berlisensi. Lanjutkan perluasan peta setelah stabil.

Pertahankan pengujian regresi berikut:

A. PENGUJIAN DAN PENYEMPURNAAN AUDIO

- Pastikan semua 35 file audio bisa dimuat dan diputar.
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

TAHAP 2.5 — REALISME VISUAL JALAN SLAMET RIYADI (AKTIF)

- 2.5A selesai. Tampilan antara tersimpan di docs/slamet-riyadi-25a.jpg.
- 2.5B selesai. AVENUE=1 lulus di web dan HTML tanpa jaringan. Delapan sudut per versi diperiksa, termasuk papan arah Mangkunegaran dan Gladag, tulisan gerbang Sriwedari, etalase, Pasar Pon, City Walk dan potret. Lihat docs/sriwedari-25b.jpg. Batas papan, alas patung dan pagar Radya Pustaka disesuaikan untuk pejalan kaki dan kamera. Tes geometri mencakup kedua celah masuk.
- 2.5C selesai. Mobil dan motor NPC memakai tiga tingkat detail dan geometri bersama dengan lampu rem independen. Detail wajah dan pakaian warga hanya tampil dari dekat. Lihat docs/lalu-lintas-25c.jpg. METRICS=1 node journey.mjs memakai Chromium 390 × 780. Panggilan render turun dari 587 ke 559 di Ngarsopuro dan dari 538 ke 519 di Zebra Cross. Lihat README untuk batas pengukuran.
- 2.5D selesai untuk pengujian Chromium web, offline, perpindahan moda, audio dan beban render. Jalankan METRICS=1 node journey.mjs untuk mengulang pengukuran. Hasil ini belum membuktikan target FPS pada perangkat fisik. Lanjutkan prioritas bagian 7 sebelum Tahap 3.
- 2.5E dan 2.5F mencakup antrean padat, material jalan dan etalase serta panduan antarmoda.
- 2.5G masih aktif. Setelah cuaca dan riak, kerjakan pohon prosedural, percabangan fraktal, alpha masking dan PCSS sesuai bagian 7.
- Gunakan foto publik sebagai referensi visual. Etalase adalah ilustrasi orisinal. Belum ada verifikasi satu per satu terhadap kondisi setiap toko di lapangan.

TAHAP 3 — PERLUASAN PETA

- Stasiun Purwosari.
- Stasiun Solo Kota.
- Stasiun Solo Balapan.
- Manahan.
- Keraton Surakarta.
- Pasar Gede.
- The Heritage Palace.
- Kawasan Kartasura.
- Perluasan bertahap menuju Sukoharjo dan Wonogiri.
- Jalur Batara Kresna yang sesuai geografi sebenarnya.

TAHAP 4 — SISTEM PEKERJAAN DAN EKONOMI

- Pengemudi becak.
- Sopir bus.
- Masinis.
- Ojek online.
- Kurir.
- Pemadam kebakaran.
- Operator alat berat.
- Pengiriman barang.
- Sistem uang dan tarif.
- Misi harian.
- Penyimpanan progres.
- Pembelian kendaraan.

TAHAP 5 — WAKTU, CUACA DAN PENCAHAYAAN

- Siklus pagi, siang, sore dan malam.
- Matahari dinamis.
- Lampu jalan otomatis.
- Lampu kendaraan.
- Lampu toko dan bangunan.
- Cuaca cerah, mendung dan hujan.
- Jalanan basah.
- Refleksi cahaya.
- Suara lingkungan nyata.

TAHAP 6 — REALISME KOTA DAN NPC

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

- Motor bebek.
- Motor trail.
- Sepeda ontel.
- Delman.
- Angkot.
- Bus antarkota.
- Truk muatan.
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

Berikan laporan singkat mengenai:

- Fitur yang selesai.
- Hasil pengujian.
- Screenshot terbaru jika tersedia.
- Kendala yang masih ada.
- Commit hash terbaru.
- Prioritas pekerjaan berikutnya.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
11. MULAI PEKERJAAN SEKARANG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Periksa main terbaru. Kerjakan dahulu empat tambahan Tahap 2.5G di bagian 7. Ambil gambar dan ukur beban render sebelum mengubah pohon. Setelah implementasi dan pengujian, lanjutkan verifikasi lapangan dan uji lalu lintas padat sebelum masuk Tahap 3. Pertahankan pengujian yang sudah lulus di bagian 7. Jangan mengklaim hasil ponsel fisik dari emulasi Chromium.

Simpan progres setelah tiap perubahan stabil dengan commit dan push ke main, lalu verifikasi hash di GitHub. Perbarui README.md dan prompt ini sesuai pengujian yang benar-benar sudah dilakukan.

Kerjakan dengan kualitas terbaik dan tetap perhatikan performa.
```
