# Website FMS Projects

Website promosi untuk enam karya: Muslim Core, FMS Admin Pro, Blau Laundry, DompetPro, Kadaku, dan FMS Design System.
HTML, CSS, dan JavaScript murni. Tidak ada framework, pustaka, atau permintaan ke server lain.

## Memasang di fmsprojects.cafeweb.in

Unggah isi folder ini ke `public_html`, di samping folder `themes` yang sudah ada.

- **Jangan hapus folder `themes`.** Demo FMS Admin Pro dan Blau Laundry ada di dalamnya, dan website ini menautkannya.
- Berkas halaman "Segera hadir" yang lama (`index.html`, `index.php`, atau `default.php`) diganti atau dihapus, supaya `index.html` yang baru yang terbuka.
- Halaman 404 memakai `404.html`. File `.htaccess` di paket ini sudah mengaturnya. Kalau `public_html` sudah punya `.htaccess`, salin saja barisnya ke sana, jangan ditimpa.
- `src`, `tools`, dan tiga berkas `.md` tidak perlu diunggah.

Kalau alamatnya bukan `https://fmsprojects.cafeweb.in`, ubah `url` di `src/content.mjs`, lalu jalankan pembuat halaman di bawah. Alamat itu dipakai untuk canonical, sitemap, dan gambar saat tautan dibagikan.

## Mengubah isi

Semua teks dan tautan karya ada di `src/content.mjs`. Teks pembuka, tentang, dan kontak ada di `src/home.mjs`.

```
node tools/build.mjs
```

Perintah itu menulis ulang delapan halaman HTML, `sitemap.xml`, dan `robots.txt`. Cukup Node 18 atau yang lebih baru, tanpa `npm install`.

| Yang diubah | Tempatnya |
|---|---|
| Nama, kalimat, tombol, dan fakta karya | `src/content.mjs` |
| Kontak dan kalimat tentang FMS | bagian `end` di `src/home.mjs` |
| Warna tiap jam | bagian "the six hours" di `assets/css/site.css` |
| Gambar layar | `assets/img/screens` dan `assets/img/phones`, nama berkasnya sama |
| Gambar di dalam bayangan logo | `assets/img/plaza`, 1024 x 1280 px |

## Isi folder

```
index.html                    halaman utama
muslim-core.html ...          satu halaman untuk tiap karya
404.html
assets/css/components.css     bagian FMS Design System 2.1.0 yang dipakai
assets/css/site.css           enam jam, huruf, tombol, menu, kaki halaman
assets/css/home.css           halaman utama
assets/css/work.css           halaman karya dan 404
assets/js/site.js             satu jam untuk semua gerak, tombol Hentikan gerak, menu
assets/js/plaza.js            logo 3D dan bayangannya (WebGL 2)
assets/js/home.js             matahari, pergantian jam, dan guliran
assets/js/scenes.js           bagian yang bisa dicoba di tiap babak
assets/js/work.js             bayangan layar di halaman karya
assets/js/clothesline.js      jemuran dari template Blau Laundry
```

## Perilaku yang perlu diketahui

- Jam pembuka mengikuti jam perangkat pengunjung. Untuk membuka jam tertentu, tambahkan `?jam=0` sampai `?jam=5`.
- Di layar lebar, tiap babak berhenti di tempatnya selama digulir. Di ponsel dan tablet tegak, babaknya mengalir biasa.
- Gerak berhenti kalau perangkat memintanya (reduced motion) atau tombol "Hentikan gerak" ditekan. Pilihannya diingat di browser itu.
- Tanpa WebGL 2, pembuka memakai gambar diam di `assets/img/plaza/still-*.webp`.
- Jam shalat di halaman ini adalah jadwal Kota Tangerang tanggal 30 Desember 2026. Itu bagian dari cerita halamannya, bukan jadwal yang diperbarui tiap hari.

## Lisensi

- Website dan gambarnya: (c) 2026 FMS Projects.
- `components.css`, `components.js`, `theme.js`, `clothesline.js`, dan `garments.js`: MIT, dari FMS Design System dan Blau Laundry.
- Plus Jakarta Sans: SIL Open Font License, salinannya di `assets/fonts/OFL.txt`.
