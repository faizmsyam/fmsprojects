/* Mengambil komponen yang dipakai website ini dari bundle FMS Design System.
   node tools/components.mjs <folder bundle berisi fms-global.css dan fms.js> */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const STYLES = ['Button', 'Hold to delete', 'Segmented control', 'One-time code', 'Switch', 'Slider', 'Quantity stepper', 'Star rating', 'Notification bell', 'Countdown', 'Donut chart', 'Meter'];
const SCRIPTS = ['button', 'hold-confirm', 'segmented', 'otp', 'slider', 'stepper', 'rating', 'bell', 'countdown', 'donut-chart', 'gauge'];

const from = process.argv[2];
const to = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const css = readFileSync(join(from, 'fms-global.css'), 'utf8');
const js = readFileSync(join(from, 'fms.js'), 'utf8');
const head = '/*! FMS Design System v2.1.0 | MIT License | (c) 2026 FMS Projects */\n/* Only the components this website uses. Written by tools/components.mjs. */\n';

const tokens = css.slice(css.indexOf(':root {'), css.indexOf('}\n', css.indexOf(':root {')) + 2);
const marks = [...css.matchAll(/^\/\* -{10} (.+?) -{10} \*\/$/gm)];
const sheet = STYLES.map(name => {
  const i = marks.findIndex(m => m[1] === name);
  if (i < 0) throw new Error(`Bagian CSS tidak ditemukan: ${name}`);
  return css.slice(marks[i].index, marks[i + 1]?.index).trim();
});
writeFileSync(join(to, 'css/components.css'), `${head}${tokens}\n${sheet.join('\n\n')}\n`);

const starts = [...js.matchAll(/^'([a-z0-9-]+)': document => \{$/gm)];
const parts = SCRIPTS.map(id => {
  const i = starts.findIndex(m => m[1] === id);
  if (i < 0) throw new Error(`Bagian JS tidak ditemukan: ${id}`);
  const end = js.indexOf('\n},\n', starts[i].index);
  return js.slice(starts[i].index, end + 4);
});
const tail = js.slice(js.indexOf('/* Component scripts only touch document.'));
writeFileSync(join(to, 'js/components.js'), `${head}(() => {\nconst parts = {\n${parts.join('\n')}};\n\n${tail.replace(/ \/\/ FMS Admin:.*$/m, '')}`);
console.log('komponen:', STYLES.length, 'gaya,', SCRIPTS.length, 'skrip');
