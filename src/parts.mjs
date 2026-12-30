/* Bagian yang dipakai semua halaman. */
import { site, products } from './content.mjs';

export const MARK = '<path d="M10.0003 190 C2.5665 190 -2.2684 182.1769 1.0561 175.5279 L83.2921 11.0557 C86.68 4.28 93.6052 0 101.1807 0 L379.9997 0 C387.4335 0 392.2684 7.8231 388.9439 14.4721 L342.9439 106.4721 C341.25 109.86 337.7874 112 333.9997 112 L172.6525 112 C167.3497 112 162.502 114.996 160.1305 119.739 L127.7639 184.4721 C126.07 187.86 122.6074 190 118.8197 190 Z"/><path d="M129.4277 230.8887 C132.8481 224.205 139.7237 220 147.2317 220 L389.9997 220 C397.4335 220 402.2684 227.8231 398.9439 234.4721 L352.9439 326.4721 C351.25 329.86 347.7874 332 343.9997 332 L207.8325 332 C202.5297 332 197.682 334.996 195.3105 339.739 L117.9443 494.4715 C114.259 501.8419 103.741 501.8419 100.0557 494.4715 L50.1723 394.7046 C48.7499 391.8598 48.7656 388.5081 50.2145 385.6768 Z"/>';
const WORD = '<g transform="translate(500 110.5) scale(2.25)"><path d="M0 4 C0 2.8954 0.8954 2 2 2 L86 2 C87.1046 2 88 2.8954 88 4 L88 20 C88 21.1046 87.1046 22 86 22 L23 22 C21.8954 22 21 22.8954 21 24 L21 52 C21 53.1046 21.8954 54 23 54 L76 54 C77.1046 54 78 54.8954 78 56 L78 72 C78 73.1046 77.1046 74 76 74 L23 74 C21.8954 74 21 74.8954 21 76 L21 120 C21 121.1046 20.1046 122 19 122 L2 122 C0.8954 122 0 121.1046 0 120 Z"/><path d="M132.55 122 C131.694 122 131 121.306 131 120.45 L131 3.55 C131 2.694 131.694 2 132.55 2 L151.0759 2 C151.6452 2 152.1687 2.3121 152.4394 2.8129 L191.1203 74.3725 C191.4983 75.0719 192.5017 75.0719 192.8797 74.3725 L231.5606 2.8129 C231.8313 2.3121 232.3548 2 232.9241 2 L251.45 2 C252.306 2 253 2.694 253 3.55 L253 120.45 C253 121.306 252.306 122 251.45 122 L233.55 122 C232.694 122 232 121.306 232 120.45 L232 45.1373 C232 44.3085 230.8946 44.0266 230.4977 44.7542 L196.4406 107.1922 C196.169 107.6902 195.6471 108 195.0799 108 L188.9201 108 C188.3529 108 187.831 107.6902 187.5594 107.1922 L153.5023 44.7542 C153.1054 44.0266 152 44.3085 152 45.1373 L152 120.45 C152 121.306 151.306 122 150.45 122 Z"/><path d="M302 104 L315 88 C326 98 339 104 353 104 C369 104 378 98 378 88 C378 78 370 74 349 69 C319 62 307 53 307 34 C307 14 324 0 351 0 C369 0 383 5 396 16 L384 32 C373 24 362 19 350 19 C337 19 329 25 329 33 C329 42 335 46 360 52 C388 59 400 68 400 87 C400 110 382 124 353 124 C333 124 315 117 302 104 Z"/></g>';
export const logo = `<svg viewBox="0 0 1400 500" width="90" height="32" aria-hidden="true">${MARK}${WORD}</svg>`;

export const out = href => (href.startsWith('http') ? ' target="_blank" rel="noopener"' : '');
/* Gambar selalu membawa ukurannya, jadi halaman tidak melompat saat gambarnya datang. */
export const image = (sizes, src, alt, { eager = false, cls = '', width } = {}) => {
  const [w, h] = sizes[src];
  return `<img${cls ? ` class="${cls}"` : ''} src="assets/img/${src}.webp" width="${width ?? w}" height="${width ? Math.round((width * h) / w) : h}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
};

const still = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 3h3.6v12H4zM10.4 3H14v12h-3.6z"/></svg>';
export const top = ({ copy = false, home = '', here = '' } = {}) => {
  const quiet = copy ? ' tabindex="-1"' : '';
  const inside = `<a class="fms-web-logo" href="${home || 'index.html'}"${quiet} aria-label="FMS Projects, halaman utama">${logo}</a>
<a class="fms-web-wide" href="index.html#tentang"${quiet}>Tentang</a>
<a class="fms-web-wide" href="index.html#kontak"${quiet}>Kontak</a>
<button class="fms-web-wide" type="button" data-motion-switch${quiet}>${still}<span>Hentikan gerak</span></button>
<button class="fms-web-narrow" type="button" data-menu-open${quiet} aria-haspopup="dialog">Menu</button>`;
  return copy ? `<div class="fms-web-top" aria-hidden="true">${inside}</div>` : `<header class="fms-web-top">${inside}</header>`;
};

export const menu = here => `<dialog class="fms-web-menu" aria-label="Menu">
<div class="fms-web-menu-top"><a class="fms-web-logo" href="index.html" aria-label="FMS Projects, halaman utama">${logo}</a><button type="button" data-menu-close>Tutup</button></div>
<nav aria-label="Menu"><ul>
${products.map(p => `<li><a href="${here === 'home' ? `#${p.id}` : `${p.id}.html`}"><small>${p.time}</small>${p.name}</a></li>`).join('\n')}
</ul>
<p class="fms-web-menu-more"><a href="index.html#tentang">Tentang</a><a href="index.html#kontak">Kontak</a><button type="button" data-motion-switch><span>Hentikan gerak</span></button></p></nav>
<svg class="fms-web-menu-mark" viewBox="0 0 400 500" aria-hidden="true">${MARK}</svg>
</dialog>`;

export const foot = hour => `<footer class="fms-web-foot" data-hour="${hour}"><div class="fms-web-foot-in">
<p>© ${site.year} FMS Projects, Tangerang</p>
<a class="fms-web-link" href="${site.github}" target="_blank" rel="noopener">GitHub</a>
<button class="fms-web-link" type="button" data-motion-switch><span>Hentikan gerak</span></button>
<a class="fms-web-link" href="#isi">Ke atas</a>
</div></footer>`;

const json = data => `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
export const page = ({ file, title, description, hour, styles = [], scripts = [], body, data, robots = true, here = '' }) => {
  const address = `${site.url}/${file === 'index.html' ? '' : file}`;
  const color = { '0418': '#0a1628', '0800': '#dce8ff', 1159: '#2340e0', 1525: '#ffb31a', 1813: '#f2585b', 1929: '#091639' }[hour];
  const card = `${site.url}/assets/img/share.jpg`;
  return `<!DOCTYPE html>
<html lang="id" data-hour="${hour}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${robots ? `<link rel="canonical" href="${address}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="${color}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="FMS Projects">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${address}">
<meta property="og:image" content="${card}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Logo FMS berdiri di bidang biru, bayangannya memperlihatkan jemuran Blau Laundry">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${card}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preload" href="assets/fonts/plus-jakarta-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
${['components.css', 'site.css', ...styles].map(s => `<link rel="stylesheet" href="assets/css/${s}">`).join('\n')}
<script src="assets/js/boot.js"></script>
${data ? json(data) : ''}
</head>
<body>
<a class="fms-web-skip" href="#isi">Langsung ke isi</a>
${body}
${menu(here)}
${['components.js', 'site.js', ...scripts].map(s => `<script src="assets/js/${s}" defer></script>`).join('\n')}
</body>
</html>
`;
};
