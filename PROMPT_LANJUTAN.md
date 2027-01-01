# Prompt lanjutan Numpak Opo?

> Baca seluruh prompt di bawah ini, lalu lanjutkan dari versi terbaru di cabang `main`. Lihat [usulan pengembangan berikutnya](README.md#usulan-pengembangan-berikutnya) untuk tahapan setelah Batara Kresna.

```text
Halo Codex! Aku ingin melanjutkan pengembangan project game
bernama "Numpak Opo?" yang sebelumnya dikerjakan bersama
Codex di akun lain.

REPOSITORY GITHUB
https://github.com/Puckymax/Numpak-Opo

Branch: main
Gunakan versi terbaru dari repository tersebut.

Silakan pelajari seluruh struktur project, README, source code,
dan aset terlebih dahulu. Jangan membuat ulang project dari nol.
Pertahankan semua fitur yang sudah berfungsi.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. VISI DAN KONSEP GAME
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Numpak Opo? adalah game simulator berkendara open world berbasis
browser yang menggunakan peta jalan nyata kota-kota di Indonesia.

Kota pertama adalah Solo (Surakarta), Jawa Tengah.

Pemain bisa menjelajahi kota secara bebas menggunakan berbagai
kendaraan, mulai dari kendaraan sehari-hari hingga alat berat
dan kendaraan yang unik serta menghibur.

Target jangka panjangnya adalah game yang:
- Memiliki visual 3D realistis dan imersif.
- Memiliki identitas serta suasana khas Indonesia.
- Menggunakan geografi jalan berdasarkan peta nyata.
- Mudah dimainkan melalui browser desktop maupun mobile.
- Memiliki potensi viral secara global.
- Memungkinkan pemain membuat konten lucu dan menarik untuk
  TikTok, Instagram Reels, dan YouTube Shorts.

Referensi konsep:
https://insyntive.com/tbsimatupang/

Referensi tingkat kemiripan lingkungan:
Google Street View kota Solo, khususnya Jalan Slamet Riyadi.

Gunakan referensi tersebut sebagai acuan visual dan gunakan
aset yang legal untuk didistribusikan dalam game.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
2. KONDISI PROJECT SAAT INI
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Project menggunakan Three.js, JavaScript, WebGL 2, esbuild,
Node.js dan data OpenStreetMap.

Fitur yang sudah tersedia:

- Peta nyata sebagian wilayah pusat kota Solo.
- Cakupan sekitar 2,31 × 1,65 km.
- Sekitar 7.680 footprint bangunan.
- Jalan, persimpangan, rel kereta, pepohonan dan trotoar.
- Marka jalan dan papan petunjuk berbahasa Indonesia.
- Pertokoan dengan tekstur dan fasad 3D.
- Pasar Triwindu.
- Gerbang Taman Sriwedari.
- Museum Radya Pustaka.
- Museum Batik Danar Hadi.
- Sejumlah pertokoan berdasarkan nama lokasi nyata.
- Angkringan, halte, bangku dan motor parkir.
- Pejalan kaki, pelari, pedagang dan pembeli.
- Bus kota dengan simulasi berhenti di halte.
- Lalu lintas kendaraan.
- Minimap dan peta interaktif.
- Garasi kendaraan.
- Preview kendaraan 360 derajat.
- Kamera kejar, pengemudi, sinematik dan bebas.
- Speedometer dan suara mesin.
- Kontrol keyboard dan layar sentuh.
- Versi HTML mandiri yang dapat dimainkan offline.

Sepuluh kendaraan di garasi:
1. Sport GT
2. Motor Matic
3. Motor Balap
4. Sepeda
5. Skateboard
6. Excavator
7. Mobil Pemadam Kebakaran
8. Mobil Tangki Air
9. Motor Mberr
10. Becak Solo

Tekan N untuk naik Batara Kresna sebagai penumpang atau masinis.

Sport GT menggunakan model glTF berlisensi.
Kendaraan lainnya sebagian besar masih dibuat secara prosedural.

Struktur file penting:
- src/main.js
- src/world.js
- src/vehicles.js
- src/motor.js
- src/activity.js
- src/corridor.js
- src/transit-sim.mjs
- src/transit.js
- src/railway.js
- transit.test.mjs
- assets/solo.json
- index.html
- style.css
- build.mjs
- smoke.mjs
- README.md

Pelajari fungsi masing-masing file sebelum melakukan perubahan.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
3. STATUS PEKERJAAN TERAKHIR
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Codex sebelumnya baru saja menyelesaikan dan menyimpan
peningkatan berikut:

- Fasad bangunan dan pertokoan Jalan Slamet Riyadi.
- Penambahan landmark bersejarah.
- Perombakan tiga model sepeda motor.
- Penambahan detail mesin, suspensi, rem cakram, fairing,
  knalpot, lampu, spion dan panel instrumen motor.
- Animasi aktivitas masyarakat.
- Penambahan simulasi bus kota.
- Lampu penyeberangan, becak NPC, empat rute jemput antar,
  pencahayaan dan detail dinding samping ruko.
- Batara Kresna dengan dua peran, kabin dan interior, lima
  perhentian simulasi satu arah, pintu geser dan penumpang NPC.
  Pemain masih naik melalui menu dan belum bisa berjalan bebas.

Mulailah dengan melakukan pemeriksaan dan pengujian ulang.

Gunakan:
npm ci
npm run build
npm start
npm test

Lakukan juga pengujian versi offline jika memungkinkan.

Periksa screenshot hasil rendering secara langsung untuk
menilai kualitas visual. Jangan hanya mengandalkan keberhasilan
build atau tidak adanya error pada console.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
4. PRIORITAS PENGEMBANGAN SELANJUTNYA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PRIORITAS A — REALISME KOTA SOLO

Tingkatkan kualitas visual Jalan Slamet Riyadi agar semakin
mendekati kondisi aslinya.

Fokus pada:
- Bentuk dan proporsi bangunan nyata.
- Fasad pertokoan berdasarkan referensi foto publik.
- Papan nama toko dan lokasi usaha yang benar.
- Arsitektur kolonial dan bangunan khas Solo.
- Koridor pedestrian City Walk.
- Rel kereta di sepanjang Slamet Riyadi.
- Material aspal, paving, kaca, beton dan genteng.
- Lampu jalan, kabel listrik, rambu dan lampu lalu lintas.
- Pepohonan trembesi yang lebih natural.
- Bayangan, pencahayaan dan atmosfer tropis realistis.

Hindari penggunaan tekstur bangunan yang terlalu berulang.
Bedakan lokasi yang terverifikasi dengan detail yang masih
merupakan perkiraan artistik.

PRIORITAS B — REALISME KENDARAAN

Tingkatkan seluruh kendaraan agar memiliki kualitas visual
yang mendekati kendaraan asli.

Jika tersedia, gunakan model 3D GLB atau glTF berkualitas
tinggi dengan lisensi yang sesuai untuk penggunaan game.

Fokus pada:
- Proporsi kendaraan.
- Material PBR.
- Detail mesin dan rangka.
- Ban, velg dan suspensi.
- Interior dan dashboard.
- Animasi roda dan kemudi.
- Lampu rem dan lampu sein.
- Animasi pengendara yang lebih natural.
- Posisi tubuh ketika berbelok.
- Suara mesin yang berbeda untuk setiap kendaraan.
- Karakteristik handling dan fisika yang berbeda.

PRIORITAS C — KOTA YANG HIDUP

Tambahkan aktivitas masyarakat khas Indonesia secara bertahap:

- Pengendara motor dengan helm.
- Pesepeda dan pejalan kaki.
- Becak dan kendaraan tradisional.
- Ojek online.
- Pedagang kaki lima.
- Orang menyeberang di zebra cross.
- Penumpang naik dan turun bus.
- Aktivitas parkir.
- Kendaraan berhenti di lampu merah.
- Lalu lintas yang saling menghindari.
- Perpindahan penumpang antara becak, kereta dan bus.
- Suara lingkungan perkotaan.

Pastikan NPC tidak berjalan menembus bangunan atau kendaraan.

PRIORITAS D — OPTIMASI

Pertahankan performa game meskipun visual semakin realistis.

Gunakan teknik yang sesuai seperti:
- Level of Detail (LOD).
- InstancedMesh.
- Frustum culling.
- Spatial partitioning.
- Chunk loading.
- Texture compression.
- Optimasi draw calls.
- Pengaturan grafis Low, Medium, High dan Ultra.

Target performa 60 FPS pada perangkat desktop yang memadai
dan 30 FPS pada perangkat mobile yang memadai.

Ukur performanya jika lingkungan pengujian memungkinkan.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
5. ROADMAP JANGKA PANJANG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Setelah kualitas lingkungan dan kendaraan sudah memadai,
aku ingin mengembangkan fitur berikut:

- Perluasan peta ke seluruh Kota Solo.
- Siklus siang dan malam.
- Cuaca cerah, mendung dan hujan.
- Jalanan basah dengan refleksi.
- Sistem kustomisasi kendaraan.
- Simulator pekerjaan dan misi.
- Multiplayer online.
- Mode foto dan perekaman sinematik.
- Sistem berbagi momen unik.
- Perluasan ke kota-kota lain di Indonesia.

Kendaraan tambahan yang direncanakan:
- Sepeda ontel.
- Skuter listrik.
- Motor bebek.
- Motor trail.
- Motor modifikasi.
- Delman.
- Angkot.
- Bus.
- Truk muatan.
- Unic crane.
- Crane 25 ton.
- Bulldozer.
- Forklift.
- Traktor.
- Kendaraan unik khas Indonesia lainnya.

Roadmap ini adalah rencana jangka panjang. Kerjakan secara
bertahap berdasarkan prioritas dan kualitas hasil.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
6. CARA KERJA YANG AKU INGINKAN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

- Gunakan bahasa Indonesia untuk berkomunikasi denganku.
- Bertindak sebagai game developer, technical artist dan
  3D environment artist yang berpengalaman.
- Berikan rekomendasi berdasarkan kualitas dan kelayakan teknis.
- Langsung implementasikan pekerjaan yang sudah jelas.
- Jangan menghapus fitur yang sudah berfungsi.
- Jangan mengganti seluruh teknologi project tanpa alasan kuat.
- Jangan menggunakan aset tanpa memperhatikan lisensinya.
- Gunakan pendekatan modular agar project mudah dikembangkan.
- Selalu lakukan build dan pengujian setelah perubahan.
- Tampilkan screenshot hasil implementasi yang sebenarnya.
- Sediakan preview game yang bisa aku mainkan.
- Perbarui README ketika ada perubahan penting.
- Simpan progress secara berkala dengan git commit.
- Push progress ke repository GitHub milikku jika akses tersedia.
- Jelaskan secara jujur apabila ada fitur yang belum selesai.
- Jangan mengklaim visual sudah fotorealistis apabila hasilnya
  belum mencapai kualitas tersebut.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
7. MULAI PEKERJAAN SEKARANG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Silakan akses repository GitHub yang sudah aku berikan,
pelajari kondisi project terbaru, jalankan game, lakukan
pengujian yang sebelumnya belum selesai, dan periksa kualitas
visual dari berbagai sudut kamera.

Setelah itu lanjutkan peningkatan realisme lingkungan Jalan
Slamet Riyadi, kualitas model motor, dan aktivitas masyarakat.

Aku ingin setiap pembaruan memberikan peningkatan visual yang
benar-benar terlihat ketika game dimainkan.

Mari kita lanjutkan pengembangan Numpak Opo? menjadi game
simulator berkendara khas Indonesia yang membanggakan dan
berpotensi dikenal secara global.
```
