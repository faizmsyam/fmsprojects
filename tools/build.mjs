/* Menulis semua halaman dari folder src. node tools/build.mjs */
import { writeFileSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, products } from '../src/content.mjs';
import { home } from '../src/home.mjs';
import { product, missing } from '../src/inner.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/* Ukuran setiap gambar dibaca dari berkasnya. */
const size = file => {
  const b = readFileSync(file);
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') return [((b[22] & 0x3f) << 8 | b[21]) + 1, ((b[24] & 0xf) << 10 | b[23] << 2 | b[22] >> 6) + 1];
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
};
const sizes = {};
for (const folder of ['screens', 'phones', 'looks']) for (const f of readdirSync(join(root, 'assets/img', folder))) if (f.endsWith('.webp')) sizes[`${folder}/${f.slice(0, -5)}`] = size(join(root, 'assets/img', folder, f));

/* The server shows 404.html at any address, also in folders, so its links start at the root of the website. */
const base = new URL(`${site.url}/`).pathname;
const pages = { 'index.html': home(sizes), '404.html': missing().replace(/(href|src)="(?!https?:|mailto:|#|\/)/g, `$1="${base}`) };
for (const [i, p] of products.entries()) pages[`${p.id}.html`] = product(p, products[(i + 1) % products.length], sizes);

for (const [file, html] of Object.entries(pages)) {
  const long = html.match(/[\u2013\u2014]/);
  if (long) throw new Error(`${file} memuat tanda pisah panjang di sekitar: ${html.slice(long.index - 40, long.index + 40)}`);
  for (const [, src] of html.matchAll(/(?:src|href)="\/?((?:assets|favicon|apple)[^"#]+)"/g)) if (!existsSync(join(root, src))) console.warn(`${file}: ${src} belum ada`);
  writeFileSync(join(root, file), html);
}
if (!existsSync(join(root, 'assets/img/share.jpg'))) console.warn('assets/img/share.jpg belum ada');
writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...products.map(p => `${p.id}.html`)].map(f => `  <url><loc>${site.url}/${f}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`${Object.keys(pages).length} halaman ditulis`);
