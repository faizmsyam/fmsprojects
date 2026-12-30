/* Halaman tiap karya dan halaman 404. */
import { site, products } from './content.mjs';
import { top, foot, image, out, page, MARK } from './parts.mjs';

const SHADE = '<i class="fms-web-shade" aria-hidden="true"></i>';
const day = here => `<nav class="fms-web-day" aria-label="Karya menurut jam"><ul>${products.map(p => `<li><a href="${p.id}.html"${p.id === here ? ' aria-current="page"' : ''}><b>${p.time}</b> ${p.short}</a></li>`).join('')}</ul></nav>`;

export const product = (p, next, sizes) => {
  const img = (...rest) => image(sizes, ...rest);
  const folder = { phones: 'phones', screens: 'screens' }[p.shots.type];
  const [first, ...rest] = p.shots.items;
  const body = `${top()}
${day(p.id)}
<main id="isi" tabindex="-1" class="fms-web-work">
<section class="fms-web-work-head" aria-labelledby="judul">
<h1 class="fms-web-display" id="judul"><span class="fms-web-hour">${p.time} <small>${p.part}</small></span> ${p.name}</h1>
<div class="fms-web-work-say"><p class="fms-web-lead">${p.intro}</p>
<div class="fms-web-actions"><a class="fms-button fms-web-go" href="${p.open.href}"${out(p.open.href)}>${p.open.label}</a></div></div>
</section>
<section class="fms-web-work-${p.shots.type}" aria-label="Layar ${p.name}">
${p.shots.type === 'phones'
    ? `<ul data-many="${p.shots.items.length}">${p.shots.items.map(([src, alt], i) => `<li><div class="fms-web-cast" data-shade>${SHADE}<figure class="fms-web-phone">${img(`${folder}/${src}`, alt, { eager: i === 0 })}</figure></div></li>`).join('\n')}</ul>`
    : `<figure class="fms-web-screen" data-shade>${SHADE}<a href="${p.open.href}"${out(p.open.href)}>${img(`${folder}/${first[0]}`, `${first[1]}. ${p.open.label}`, { eager: true })}</a></figure>
<ul>${rest.map(([src, caption, alt]) => `<li><figure>${img(`${folder}/${src}`, alt)}<figcaption>${caption}</figcaption></figure></li>`).join('\n')}</ul>`}
</section>
<section class="fms-web-work-parts" aria-labelledby="isinya">
<h2 class="fms-web-display" id="isinya">Isinya</h2>
<dl>
${p.parts.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('\n')}
</dl>
</section>
<section class="fms-web-work-facts" aria-label="Keterangan ${p.name}">
<dl>
${p.facts.map(([name, text, href]) => `<div><dt>${name}</dt><dd>${href ? `<a class="fms-web-link" href="${href}"${out(href)}>${text}</a>` : text}</dd></div>`).join('\n')}
</dl>
</section>
<a class="fms-web-next" data-hour="${next.hour}" href="${next.id}.html"><span class="fms-web-next-in"><span class="fms-web-hour fms-web-display">${next.time} <small>${next.part}</small></span><span class="fms-web-display">${next.name}</span></span></a>
</main>
<button class="fms-web-pill" type="button" data-menu-open data-away aria-haspopup="dialog"><i aria-hidden="true"></i><span><b>${p.time}</b> <span>${p.short}</span></span><span class="fms-web-quiet">, buka menu</span></button>
${foot(next.hour)}`;
  return page({
    file: `${p.id}.html`, title: p.title, description: p.description, hour: p.hour, styles: ['work.css'], scripts: ['work.js'], body,
    data: { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: p.name, url: p.open.href, applicationCategory: p.kind, operatingSystem: 'Web', description: p.description, inLanguage: 'id', creator: { '@type': 'Organization', name: 'FMS Projects', url: `${site.url}/` } },
  });
};

export const missing = () => page({
  file: '404.html', title: 'Halaman tidak ditemukan | FMS Projects', description: 'Alamat ini tidak ada di website FMS Projects. Kembali ke halaman utama atau pilih salah satu karya.', hour: '1929', robots: false, styles: ['work.css'],
  body: `${top()}
<main id="isi" tabindex="-1" class="fms-web-lost">
<svg viewBox="0 0 400 500" aria-hidden="true">${MARK}</svg>
<div>
<h1 class="fms-web-display">Tidak ada bayangan di jam ini.</h1>
<p class="fms-web-lead">Halaman yang kamu buka tidak ada, atau alamatnya sudah berubah.</p>
<div class="fms-web-actions"><a class="fms-button fms-web-go" href="index.html">Ke halaman utama</a></div>
<ul>${products.map(p => `<li><a class="fms-web-link" href="${p.id}.html">${p.name}</a></li>`).join('')}</ul>
</div>
</main>
${foot('1929')}`,
});
