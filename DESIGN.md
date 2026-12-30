# FMS Projects: arah desain

## Brief
- Untuk: calon pengguna aplikasi (Kadaku, DompetPro, Muslim Core) dan pembeli template (FMS Admin Pro, Blau Laundry).
- Tugas situs: memperkenalkan enam karya, membuat orang mencobanya, lalu membuka aplikasinya atau demonya.
- Alamat: https://fmsprojects.cafeweb.in (halaman depannya masih "Segera hadir"; demo template sudah ada di /themes/).
- Design Read: website promosi studio untuk calon pengguna aplikasi dan pembeli template, gaya bidang warna rata khas FMS.
- Dial: ENERGY 3 / RHYTHM 3 / MOTION 3.

## Kartu konsep
- **Ide:** enam karya FMS Projects menemani satu hari, dari Subuh sampai malam.
- **Dunia yang dipinjam:** jam matahari. Logo FMS berdiri di tanah lapang, bayangannya menunjuk karya untuk jam itu.
- **Signature:** matahari di pembuka bisa digeser. Bayangan logo ikut menyapu, dan di dalam bayangan itu terlihat layar asli produknya.
- **Rasa tiga detik pertama:** terang, lapang, percaya diri.
- **Kata kerja gerak:** menyapu, seperti bayangan. Pergantian jam selalu berupa tepi miring yang lewat dari kanan ke kiri.
- **Gambar yang akan dibagikan orang:** logo FMS putih di bidang biru, bayangannya berisi jemuran Blau.

### Kenapa hanya cocok untuk FMS
- Warna keenam produk, kalau diurutkan, memang membentuk satu hari: biru malam dan emas (Muslim Core), biru muda (FMS Admin Pro), biru terang (Blau), kuning oranye (DompetPro), koral (Kadaku), biru tua (Design System).
- Jamnya jadwal shalat asli Kota Tangerang, 30 Desember 2026, dari Muslim Core: 04.18, 11.59, 15.25, 18.13, 19.29. Hanya 08.00 yang jam kantor.
- Di FMS Design System, FMS dibaca Form, Motion, Shade: bentuk, gerak, warna. Pembukanya memakai ketiganya: logo yang berdiri, hari yang bergerak, bayangan yang menunjuk.

### Konsep lain yang tidak dipakai
| Konsep | Jangkar | Orisinal | Pas | Bisa dibuat | Bisa dipindah |
|---|---|---|---|---|---|
| Papan keberangkatan bandara (Tangerang rumah Soekarno-Hatta, FMS juga flight management system) | tempat | 4 | 3 | 5 | 3 |
| Logo dibongkar menjadi dua batang yang bisa disusun | bentuk logo | 3 | 4 | 4 | 3 |
| **Satu hari, logo sebagai jam matahari** | warna produk dan jadwal shalat | 5 | 5 | 4 | 1 |

## Warna
Satu bidang rata per jam, tanpa gradasi. Tidak pernah lebih dari dua bidang di layar, dan pertemuannya selalu tepi miring.

| Jam | Bidang | Tanah | Tinta | Aksi |
|---|---|---|---|---|
| 04.18 | #0a1628 | #16304f | #ffffff | #f2c06b |
| 08.00 | #dce8ff | #b7cfff | #091639 | #2454f5 |
| 11.59 | #2340e0 | #3f5bf8 | #ffffff | #ffffff |
| 15.25 | #ffb31a | #ffc95e | #1c1404 | #1c1404 |
| 18.13 | #f2585b | #ff8579 | #1a0712 | #1a0712 |
| 19.29 | #091639 | #17296a | #ffffff | #8bb5f5 |

Biru #2454f5, malam #091639, dan putih adalah warna resmi logo. Sisanya warna produknya sendiri.

## Huruf
Plus Jakarta Sans saja. Huruf ini dibuat untuk Jakarta dan sudah dipakai di FMS Design System, Blau, DompetPro, dan Muslim Core, jadi semua karya bersuara sama. 800 untuk judul (jarak -0.055em, baris .92), 600 untuk tombol dan label, 500 untuk isi.

## Bentuk dan gerak
- Radius 14 px untuk tombol dan kartu, 30 px hanya untuk layar ponsel.
- Kemiringan 2:1 diambil dari potongan ujung logo. Dipakai untuk tepi pergantian jam, tepi bayangan di dasbor, dan sapuan tombol. Tidak dipakai untuk memiringkan ikon atau teks.
- Satu jam untuk semua animasi (assets/js/site.js). Yang tidak terlihat berhenti. Ada tombol "Hentikan gerak".
- Gerak saat diam: bayangan logo bergoyang pelan, lingkaran titik berputar, jemuran tertiup angin, struk berayun, papan hitung mundur berjalan.
- Halaman karya ikut aturan yang sama: setiap layar menjatuhkan bayangan rata, dan bayangannya berputar dari kanan ke kiri selama halaman digulir.
- Di ponsel dan tablet tegak babaknya tidak berhenti di tempat. Tepi miringnya merebah selama naik, jadi pergantian jamnya tetap terasa menyapu.
- Tanpa gerak, semua isi langsung terlihat dan setiap babak dipotong miring secara diam.

## Tata letak tiap babak
1. Pembuka: judul kiri, logo 3D kanan, bilah enam jam di bawah.
2. Muslim Core: teks kiri, lingkaran titik di kanan. Banyaknya titik adalah angka asli: 518 kota, 114 surah, 33 hitungan. Emas hanya untuk milikmu: Kota Tangerang, Al-Fatihah, hitungan yang sudah diketuk.
3. FMS Admin Pro: dasbor selebar layar, separuhnya di dalam bayangan.
4. Blau Laundry: jemuran asli dari templatenya di atas, kata raksasa di bawah.
5. DompetPro: struk di tengah yang terpotong sesuai jumlah orang.
6. Kadaku: satu baris besar untuk nama tamu, empat undangan berdiri di bawahnya.
7. FMS Design System: dinding komponen asli dengan tiga pengatur Form, Motion, Shade.
8. Penutup: logo dari atas, tentang, dan kontak.

## Uji "terlihat buatan AI"
Yang diubah setelah diuji: tanpa kartu fitur berderet, tanpa gradasi, tanpa label kecil di atas judul (jam ditulis sebagai bagian isi), tanpa angka buatan, tanpa testimoni, dan setiap gambar produk adalah layar aslinya.
