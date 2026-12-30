# Laporan pemeriksaan website FMS Projects

30 Desember 2026. Arah desain: `DESIGN.md`. Dial: ENERGY 3 / RHYTHM 3 / MOTION 3.
Design Read: website promosi studio untuk calon pengguna aplikasi dan pembeli template, gaya bidang warna rata khas FMS.

## Yang dijalankan

| Pemeriksaan | Hasil |
|---|---|
| Klik semua kendali, desktop 1440 px dan ponsel 390 px (49 langkah) | 49 berhasil, tanpa galat JavaScript |
| Sentuhan ponsel: geser matahari, tepi gelap, jemuran, undangan, dinding komponen | semua bergerak, usapan ke atas tetap menggulir halaman |
| Papan ketik di halaman utama, maju dan mundur (73 perhentian) | semua terjangkau dan garis fokusnya terlihat |
| Lebar layar 360, 390, 412, 768, 820, 1024, 1280, 1366, 1440, 1920 px | tidak ada yang melebar ke samping |
| axe-core 4, delapan halaman, desktop dan ponsel | 0 pelanggaran |
| Pemeriksa HTML W3C (Nu), delapan halaman | 0 galat |
| WebKitGTK 2.52 (mesin Safari), 1440 dan 447 px | tampilan sama, 0 galat |
| Chrome di Mac dengan kartu grafis asli, lewat pratinjau | berjalan, tautan antar halaman bekerja |
| Tanpa gerak (reduced motion) dan tanpa WebGL | semua isi terlihat, pembuka memakai gambar diam |
| Halaman utama di ponsel tiruan (CPU 4x lebih lambat, 4G lambat) | LCP 1,0 detik, CLS 0 |
| Berat halaman utama sebelum kompresi | 0,8 MB saat dibuka, 1,3 MB setelah digulir sampai bawah |

Angka LCP dan CLS diukur di laboratorium, bukan dari pengunjung sungguhan. FPS di kartu grafis asli, iPhone, dan Android sungguhan belum diukur. Firefox belum dicoba.

## Gerbang 1: wajib

| Aturan | Status | Bukti |
|---|---|---|
| R-02 tanda pisah panjang | LULUS | pembuat halaman berhenti kalau menemukannya |
| R-03 ponsel | LULUS | tabel di atas, semua sasaran sentuh setinggi 44 px atau lebih |
| R-17 angka | LULUS | 518 kota, 38.102 hadits, 149 komponen, 112 halaman diambil dari produknya sendiri |
| R-18 testimoni | LULUS | tidak ada |
| R-23 aset | LULUS | logo resmi FMS, gambar adalah layar asli produk |
| R-24 navigasi | LULUS | semua tujuan ada dan sudah diklik |
| R-25 kontras | LULUS | teks biasa paling rendah 4,59:1. Placeholder nama tamu 3,24:1 pada huruf tebal 35 px ke atas. Dinding komponen dihitung untuk 72 warna, paling rendah 4,75:1 |
| R-26 kendali | LULUS | setiap kendali mengubah sesuatu yang nyata |
| R-27 keadaan layar | LULUS | keranjang kosong, nama kosong, gambar gagal, tanpa WebGL, 404 |
| R-28 tanya jawab | LULUS | tidak ada |
| R-32 papan ketik | LULUS | 73 perhentian, Escape menutup menu dan fokusnya kembali |
| R-33 tambalan skrip | LULUS | semua ditulis di sumbernya, `tools` hanya pembuat halaman |
| R-34 tema | LULUS | tidak ada sakelar tema, keenam warna jam sudah dilihat satu per satu |
| R-35 dijalankan | LULUS | tabel di atas |
| R-36 klaim | LULUS | tidak ada klaim keamanan atau performa |
| R-37 arah | LULUS | `DESIGN.md` |
| R-38 isi asli | LULUS | struk, kode, dan angka dasbor diberi keterangan contoh |
| R-39 semantik | LULUS | axe dan W3C bersih, ada tombol "Hentikan gerak" |
| R-40 performa | LULUS | semua gambar punya ukuran, tanpa skrip luar |

## Gerbang 2: teknik dengan alasan

| Aturan | Status | Bukti |
|---|---|---|
| R-01 warna dan gradasi | LULUS | bidang rata, warnanya milik produk masing-masing |
| R-04 ikon | LULUS | hanya di kendali: jeda, tambah, kurang, geser |
| R-06 huruf | LULUS | Plus Jakarta Sans, sudah dipakai di empat karya |
| R-07 latar | LULUS | titik di Muslim Core adalah data: satu titik satu kota |
| R-08 panah tombol | LULUS | tidak ada |
| R-09 lencana | LULUS | tidak ada, jam ditulis sebagai bagian judul |
| R-10 kaca | LULUS | tidak ada |
| R-12 bayangan | LULUS | bayangan rata adalah idenya, bukan hiasan |
| R-13 pendar | LULUS | tidak ada |
| R-14 kartu | LULUS | tidak ada kartu fitur berderet |
| R-19 gerak | LULUS | satu kata kerja, menyapu, dari matahari sampai pindah halaman |
| R-22 ilustrasi | LULUS | hanya logo, layar produk, dan jemuran dari templatenya |

## Gerbang 3: hidup

| Pertanyaan | Status | Bukti |
|---|---|---|
| Dial ditulis | LULUS | 3 / 3 / 3 |
| Hasil sesuai dial | LULUS | delapan susunan layar yang berbeda |
| Satu titik fokus per layar | LULUS | logo, ponsel, dasbor, jemuran, struk, nama tamu, dinding |
| Ruang kosong terencana | LULUS | teks dan benda selalu berbagi bidang |
| Satu aksen | LULUS | satu warna aksi per jam |
| Motif | LULUS | tepi miring 2:1 dari potongan ujung logo |
| Design Read | LULUS | baris di atas |

## Gerbang 4: kerapian

| Aturan | Status | Bukti |
|---|---|---|
| C-1 sampai C-5 | LULUS | alasan tiap keputusan ada di `DESIGN.md` |
| R-05 susunan | LULUS | urutannya urutan jam, bukan templat |
| R-11 radius | LULUS | 14 px untuk tombol dan gambar, 34 px untuk ponsel |
| R-15 ajakan | LULUS | "Buka demo Blau Laundry", "Lihat Kadaku" |
| R-16 kata pasaran | LULUS | tidak ada |
| R-20 identitas | LULUS | konsepnya bergantung pada bentuk logo dan warna produk FMS |
| R-21 mode gelap | LULUS | gelap dan terang mengikuti jam |
| R-29 palet | LULUS | paling banyak dua bidang di layar, sistemnya tertulis di `DESIGN.md` |
| R-30 tiruan | LULUS | tidak meniru produk lain |
| R-31 alasan | LULUS | `DESIGN.md` |

## Gambar yang disentuh

- Kadaku: nama tamu contoh dihapus dari tiga sampul supaya nama yang diketik bisa tampil di sana. Tombol melayang dan pita demo disembunyikan saat dipotret.
- Muslim Core: angka 0 di layar tasbih dihapus, diganti hitungan yang hidup.
- DompetPro: baris sapaan dipotong.
- FMS Admin Pro dan FMS Design System: nama orang di layar ditulis "FMS Projects".
- FMS Design System: penunjuk tetikus dihapus.
