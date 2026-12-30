/* Halaman utama: pembuka, enam babak menurut jam, lalu penutup. */
import { site, products } from './content.mjs';
import { top, foot, image, out, page, MARK } from './parts.mjs';

const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.8-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z"/></svg>';
const by = Object.fromEntries(products.map(p => [p.id, p]));

const day = (active, copy = false) => {
  const quiet = copy ? ' tabindex="-1"' : '';
  const list = `<ul>${products.map((p, i) => `<li><a href="#${p.id}" data-day="${i}"${copy ? '' : ` data-part="${p.part}" data-name="${p.name}" data-hue="${p.hour}"`}${quiet}${i === active ? ' aria-current="true"' : ''}><b>${p.time}</b> ${p.short}</a></li>`).join('')}</ul>`;
  return copy ? `<div class="fms-web-day" aria-hidden="true">${list}</div>` : `<nav class="fms-web-day" aria-label="Karya menurut jam">${list}</nav>`;
};
const heading = p => `<h2 class="fms-web-display" id="judul-${p.id}"><span class="fms-web-hour">${p.time} <small>${p.part}</small></span> ${p.name}</h2>`;
const go = (p, more = 'Isi lengkapnya') => `<div class="fms-web-actions"><a class="fms-button fms-web-go" href="${p.open.href}"${out(p.open.href)}>${p.open.label}</a><a class="fms-button fms-web-go" data-variant="outline" href="${p.id}.html" aria-label="${more} ${p.name}">${more}</a></div>`;
const scene = (p, i, inside) => `
<section class="fms-web-scene" id="${p.id}" data-hour="${p.hour}" data-index="${i}" aria-labelledby="judul-${p.id}">
<div class="fms-web-stage">
${top({ copy: true })}
${inside}
${day(i, true)}
</div>
</section>`;

export const home = sizes => {
  const img = (...rest) => image(sizes, ...rest);
  const now = by['fms-admin-pro'];

  const hero = `
<section class="fms-web-hero" data-hour="0800" aria-labelledby="judul">
<div class="fms-web-stage">
<canvas class="fms-web-plaza" aria-hidden="true"></canvas>
<div class="fms-web-sky" aria-hidden="true"><svg><path/></svg><i class="fms-web-sun"></i></div>
<div class="fms-web-shell">
<div class="fms-web-face">
<h1 class="fms-web-display" id="judul">Dari Subuh <br>sampai malam, <br>ada buatan FMS.</h1>
<p class="fms-web-lead">FMS Projects membuat template web, design system, dan aplikasi harian.<span class="fms-web-far"> Geser mataharinya, dan bayangan logo kami membuka karya untuk jam itu.</span></p>
<div class="fms-web-actions"><a class="fms-button fms-web-go" data-hero-open href="#${now.id}">Lihat ${now.name}</a></div>
</div>
<div class="fms-web-clock"><p class="fms-web-hint">Geser mataharinya</p><output class="fms-web-now" for="jam"><b>${now.time}</b> <span>${now.part}</span></output>
<label class="fms-web-quiet" for="jam">Geser jam</label><input id="jam" type="range" min="0" max="5" step="1" value="1" aria-valuetext="${now.time}, ${now.part}, ${now.name}"></div>
${day(1)}
</div>
</div>
</section>
<script src="assets/js/hour.js"></script>`;

  const muslim = scene(by['muslim-core'], 0, `
<div class="fms-web-in fms-web-muslim">
<div class="fms-web-say">
${heading(by['muslim-core'])}
<p class="fms-web-lead">${by['muslim-core'].line}</p>
<div class="fms-segment" role="radiogroup" aria-label="Fitur Muslim Core">
<button type="button" role="radio" aria-checked="true">Jadwal</button>
<button type="button" role="radio" aria-checked="false">Al-Qur’an</button>
<button type="button" role="radio" aria-checked="false">Tasbih</button>
</div>
<p class="fms-web-sum" role="status"><b>518</b> <span>kota dan kabupaten punya jadwal shalatnya sendiri. Titik emas itu Kota Tangerang.</span></p>
${go(by['muslim-core'])}
</div>
<div class="fms-web-ring">
<canvas aria-hidden="true"></canvas>
<div class="fms-web-phone">
${img('phones/mc-shalat', 'Jadwal shalat Kota Tangerang di Muslim Core: Subuh 04.18, Dzuhur 11.59, Ashar 15.25, Maghrib 18.13, Isya 19.29')}
${img('phones/mc-quran', 'Daftar surah Al-Qur’an di Muslim Core', { cls: 'is-next' })}
${img('phones/mc-tasbih-live', 'Tasbih digital Muslim Core dengan target 33', { cls: 'is-next' })}
<button class="fms-web-tap" type="button" aria-label="Tambah hitungan tasbih"><b>0</b></button>
</div>
</div>
</div>`);

  const looks = [['ocean', 'Laut', '#1b4c93'], ['violet', 'Ungu', '#752deb'], ['coral', 'Koral', '#ff6362'], ['tangerine', 'Jeruk', '#ff881a'], ['lime', 'Limau', '#b5e615'], ['turquoise', 'Toska', '#22d6c4']];
  const admin = scene(by['fms-admin-pro'], 1, `
<div class="fms-web-in fms-web-admin">
<div class="fms-web-admin-head">
${heading(by['fms-admin-pro'])}
<div class="fms-web-admin-side">
<p class="fms-web-lead">${by['fms-admin-pro'].line}</p>
<div class="fms-web-admin-row">
<fieldset class="fms-web-looks"><legend class="fms-web-quiet">Palet dasbor</legend>
${looks.map(([id, name, color], i) => `<label style="--dot:${color}"><input type="radio" name="palet" value="${id}"${i ? '' : ' checked'}><span class="fms-web-quiet">${name}</span></label>`).join('\n')}
</fieldset>
${go(by['fms-admin-pro'])}
</div>
</div>
</div>
<div class="fms-web-board">
<div class="fms-web-board-in">
${img('looks/ocean-light', 'Dasbor penjualan FMS Admin Pro dengan tampilan terang')}
${img('looks/ocean-dark', 'Dasbor yang sama dengan tampilan gelap', { cls: 'is-dark' })}
<i class="fms-web-edge" aria-hidden="true"></i>
<label class="fms-web-quiet" for="bayangan">Geser bayangan, bagian di kanannya memakai tampilan gelap</label>
<input id="bayangan" type="range" min="0" max="100" value="58">
</div>
</div>
</div>`);

  const blau = scene(by['blau-laundry'], 2, `
<div class="fms-web-in fms-web-blau">
<div class="line" id="jemuran"><canvas aria-hidden="true"></canvas><div class="line-scroll" tabindex="-1"><ul aria-label="Jemuran, ketuk pakaian untuk memasukkannya ke keranjang"></ul></div></div>
<div class="fms-web-blau-foot">
${heading(by['blau-laundry'])}
<div class="fms-web-say">
<p class="fms-web-lead">${by['blau-laundry'].line}</p>
<p class="fms-web-basket" role="status"><b>Keranjang masih kosong.</b></p>
${go(by['blau-laundry'])}
</div>
</div>
</div>`);

  const dompet = scene(by.dompetpro, 3, `
<div class="fms-web-in fms-web-dompet">
<div class="fms-web-say">
${heading(by.dompetpro)}
<p class="fms-web-lead">${by.dompetpro.line}</p>
<div class="fms-web-split">
<div><span id="orang">Orang</span><div class="fms-count" role="group" aria-labelledby="orang" data-min="2" data-max="6">
<button type="button" data-step="-1" aria-label="Kurangi orang"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
<output aria-live="polite"><b>4</b></output>
<button type="button" data-step="1" aria-label="Tambah orang"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
</div></div>
<div class="fms-slider" data-unit="%"><label for="pajak">Pajak dan layanan</label><div class="fms-slider-rail"><output aria-hidden="true"></output><input id="pajak" type="range" min="0" max="25" value="15"></div><div class="fms-slider-ends" aria-hidden="true"><span>0%</span><span>25%</span></div></div>
</div>
${go(by.dompetpro)}
</div>
<div class="fms-web-bill">
<div class="fms-web-paper" id="struk"><p><b>Makan siang</b><span>Struk contoh</span></p>
<ul><li>4 Nasi campur<span>128.000</span></li><li>4 Es teh<span>32.000</span></li><li>1 Ayam bakar<span>56.000</span></li><li>1 Pisang goreng<span>24.000</span></li></ul>
<p>Subtotal<span>240.000</span></p><p>Pajak dan layanan<span data-tax>36.000</span></p>
<p class="is-total"><b>Total</b><b data-total>Rp 276.000</b></p></div>
<div class="fms-web-strips" aria-hidden="true"></div>
<p class="fms-web-each" role="status">Berempat, masing-masing <b>Rp 69.000</b>.</p>
</div>
<div class="fms-web-phone fms-web-dompet-phone">${img('phones/dp-beranda', 'Beranda DompetPro dengan saldo, ringkasan bulan ini, dan tombol foto struk')}</div>
</div>`);

  const themes = [['green-cream', 'Green Cream', 57.4, '#47512b', 6.4], ['wayang', 'Wayang Jawa', 66.35, '#fff1d6', 4.7, 'wayang-jawa'], ['brown-java', 'Brown Java Classic', 72.4, '#7c4a24', 6.4, 'brown-java-classic'], ['islamic', 'Dark Green Islamic', 71.2, '#ffffff', 6.2, 'dark-green-islamic']];
  const kadaku = scene(by.kadaku, 4, `
<div class="fms-web-in fms-web-kadaku">
<div class="fms-web-kadaku-head">
${heading(by.kadaku)}
<div class="fms-web-say"><p class="fms-web-lead">${by.kadaku.line}</p>
${go(by.kadaku)}</div>
</div>
<div class="fms-web-guest fms-web-display"><label for="tamu">Kepada Yth.</label><input id="tamu" type="text" maxlength="22" autocomplete="off" spellcheck="false" placeholder="nama tamu" enterkeyhint="done"></div>
<ul class="fms-web-cards">
${themes.map(([src, name, at, color, size, slug]) => `<li><a href="https://kadaku.id/tema/${slug ?? src}" target="_blank" rel="noopener" style="--at:${at}%;--pen:${color};--size:${size}">${img(`phones/kd-${src}-live`, `Buka tema ${name} di Kadaku, sampulnya untuk`)}<span class="fms-web-name" data-guest>Bapak/Ibu/Saudara/i</span></a></li>`).join('\n')}
</ul>
</div>`);

  const system = scene(by['design-system'], 5, `
<div class="fms-web-in fms-web-system">
<div class="fms-web-wall" role="group" aria-label="Komponen FMS Design System yang bisa dicoba">
<div>
<div class="is-bright is-tall"><div class="fms-flip" role="timer" aria-label="Hitung mundur contoh" data-seconds="9874"><div data-unit="h"><p></p><small>Jam</small></div><div data-unit="m"><p></p><small>Menit</small></div><div data-unit="s"><p></p><small>Detik</small></div></div></div>
<div><div class="fms-switches">
<label class="fms-switch"><span>Pesanan baru<small>Bunyi dan getar</small></span><input type="checkbox" role="switch" checked><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4L18 8" pathLength="1"/></svg></i></label>
<label class="fms-switch"><span>Stok menipis<small>Sekali sehari</small></span><input type="checkbox" role="switch"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4L18 8" pathLength="1"/></svg></i></label></div></div>
<div class="is-ink"><button class="fms-hold" type="button" data-done="Terhapus" data-reset="1800"><span>Tahan untuk hapus</span><span class="fms-hold-fill" aria-hidden="true">Tahan untuk hapus</span></button></div>
<div class="is-pale"><div class="fms-count" role="group" aria-label="Jumlah mug" data-min="0" data-max="20"><button type="button" data-step="-1" aria-label="Kurangi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><output aria-live="polite"><b>2</b></output><button type="button" data-step="1" aria-label="Tambah"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div></div>
</div>
<div>
<div class="is-ink"><fieldset class="fms-rate"><legend>Bagaimana pesananmu?</legend><div class="fms-rate-stars">${['kecewa', 'kurang', 'cukup', 'puas', 'sangat puas'].map((word, i) => `<label><input type="radio" name="bintang" value="${i + 1}" aria-label="${i + 1} bintang, ${word}"${i === 3 ? ' checked' : ''}>${star}</label>`).join('')}</div><p aria-hidden="true">Puas</p></fieldset></div>
<div class="is-pale is-tall"><figure class="fms-donut" data-unit="pesanan"><figcaption>Cara bayar minggu ini</figcaption><ul><li data-value="148">QRIS</li><li data-value="96">Tunai</li><li data-value="41">Kartu debit</li><li data-value="15">Lainnya</li></ul></figure></div>
<div class="is-bright"><div class="fms-segment" role="radiogroup" aria-label="Rentang laporan"><button type="button" role="radio" aria-checked="true">Hari</button><button type="button" role="radio" aria-checked="false">Minggu</button><button type="button" role="radio" aria-checked="false">Bulan</button></div></div>
</div>
<div>
<div><div class="fms-otp" data-demo="482913"><label for="kode">Masukkan 6 digit kode</label><div class="fms-otp-box"><input id="kode" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]*" aria-describedby="kode-info"><div class="fms-otp-cells" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div></div><p id="kode-info" role="status">Kode contoh: 482913</p></div></div>
<div class="is-bright"><div class="fms-bell"><button type="button" class="fms-bell-main" aria-label="Notifikasi, 2 belum dibaca"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="fms-bell-clapper" d="M19 38a5 5 0 0 0 10 0"/><path class="fms-bell-body" d="M24 7a12 12 0 0 1 12 12v10l4 6H8l4-6V19A12 12 0 0 1 24 7z"/></svg><b>2</b></button><button type="button" class="fms-bell-add">Kirim notifikasi</button></div></div>
<div class="is-pale"><div class="fms-gauge" data-value="68" data-unit="%" data-zones="50,80" data-labels="Longgar,Ramai,Penuh"><p>Kursi terisi</p></div></div>
<div><div class="fms-slider" data-unit="km"><label for="jarak">Jarak pencarian</label><div class="fms-slider-rail"><output aria-hidden="true"></output><input id="jarak" type="range" min="1" max="30" value="12"></div><div class="fms-slider-ends" aria-hidden="true"><span>1 km</span><span>30 km</span></div></div></div>
</div>
</div>
<div class="fms-web-say">
${heading(by['design-system'])}
<p class="fms-web-lead">${by['design-system'].line}</p>
<div class="fms-web-fms">
<div class="fms-slider" data-unit="px"><label for="bentuk"><b>Form</b> bentuk sudut</label><div class="fms-slider-rail"><output aria-hidden="true"></output><input id="bentuk" type="range" min="0" max="26" value="14"></div></div>
<div class="fms-slider" data-unit="%"><label for="gerak"><b>Motion</b> pantulan</label><div class="fms-slider-rail"><output aria-hidden="true"></output><input id="gerak" type="range" min="0" max="80" value="40"></div></div>
<div class="fms-slider" data-unit="°"><label for="warna"><b>Shade</b> warna</label><div class="fms-slider-rail"><output aria-hidden="true"></output><input id="warna" type="range" min="0" max="355" step="5" value="255"></div></div>
</div>
${go(by['design-system'])}
</div>
</div>`);

  const end = `
<section class="fms-web-end" data-hour="0418" aria-labelledby="judul-akhir">
<canvas class="fms-web-plaza" aria-hidden="true"></canvas>
<svg class="fms-web-end-mark" viewBox="0 0 400 500" aria-hidden="true">${MARK}</svg>
<div class="fms-web-end-in">
<h2 class="fms-web-display" id="judul-akhir">Besok, mulai lagi dari Subuh.</h2>
<div class="fms-web-end-cols">
<div id="tentang"><h3>Tentang</h3>
<p>Semua karya di halaman ini dirancang dan dibuat FMS Projects di Tangerang.</p>
<p>Di design system kami, FMS dibaca Form, Motion, Shade: bentuk, gerak, dan warna. Halaman ini memakai ketiganya. Logonya berdiri, harinya bergerak, bayangannya menunjuk.</p>
<p>Jamnya mengikuti jadwal shalat Kota Tangerang tanggal 30 Desember 2026, diambil dari Muslim Core.</p></div>
<div id="kontak"><h3>Kontak</h3>
<dl>
<div><dt>Kode dan design system</dt><dd><a class="fms-web-link" href="${site.github}" target="_blank" rel="noopener">github.com/faizmsyam</a></dd></div>
<div><dt>Kadaku</dt><dd><a class="fms-web-link" href="https://kadaku.id/contact" target="_blank" rel="noopener">kadaku.id/contact</a></dd></div>
<div><dt>DompetPro</dt><dd><a class="fms-web-link" href="mailto:info@dompetpro.my.id">info@dompetpro.my.id</a></dd></div>
<div><dt>Muslim Core</dt><dd><a class="fms-web-link" href="mailto:support@app.muslimcore.my.id">support@app.muslimcore.my.id</a></dd></div>
</dl></div>
</div>
</div>
</section>`;

  return page({
    file: 'index.html', title: site.title, description: site.description, hour: '0800', here: 'home',
    styles: ['home.css'], scripts: ['theme.js', 'plaza.js', 'garments.js', 'clothesline.js', 'home.js', 'scenes.js'],
    data: {
      '@context': 'https://schema.org', '@type': 'Organization', name: 'FMS Projects', url: `${site.url}/`, logo: `${site.url}/assets/img/logo-512.png`, sameAs: [site.github],
      address: { '@type': 'PostalAddress', addressLocality: 'Tangerang', addressCountry: 'ID' },
      makesOffer: products.map(p => ({ '@type': 'Offer', itemOffered: { '@type': 'SoftwareApplication', name: p.name, url: p.open.href, applicationCategory: p.kind, operatingSystem: 'Web', description: p.description } })),
    },
    body: `${top({ home: '#isi' })}
<main id="isi" tabindex="-1" class="fms-web-home">
${hero}
${[muslim, admin, blau, dompet, kadaku, system].join('\n')}
${end}
</main>
<button class="fms-web-pill" type="button" data-menu-open data-away aria-haspopup="dialog"><i aria-hidden="true"></i><span><b>08.00</b> <span>Admin Pro</span></span><span class="fms-web-quiet">, buka menu</span></button>
${foot('0418')}`,
  });
};
