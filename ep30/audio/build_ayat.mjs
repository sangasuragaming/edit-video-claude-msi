// Copies the verses of the storyboard from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/), W = JSON.stringify;
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const cari = (L, x) => { const i = L.findIndex(w => w.startsWith(x)); if (i < 0) throw new Error(x); return i; };
const an = baku(v(6, 59)), tb = baku(v(9, 51)), bq = baku(v(2, 286)), ab = baku(v(21, 69)), im = baku(v(3, 173));
const a0 = an.lastIndexOf('وَمَا'), a1 = a0 + an.slice(a0).findIndex(w => w.startsWith('يَعۡلَمُهَا')) + 1, t1 = cari(tb, 'هُوَ'), b1 = cari(bq, 'وُسۡعَهَا') + 1, m0 = cari(im, 'فَزَادَهُمۡ'), m1 = cari(im, 'حَسۡبُنَا');
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// The verses are copied by script from quran-json (audio/build_ayat.mjs), the source named in the storyboard.
export const ANAM = ${W(an.slice(a0, a1))}; // Al-An'am 6:59, the part about the leaf (sebahagian)
export const TAUBAH1 = ${W(tb.slice(0, t1))}; // At-Taubah 9:51, first panel
export const TAUBAH2 = ${W(tb.slice(t1))}; // second panel
export const BAQARAH = ${W(bq.slice(0, b1))}; // Al-Baqarah 2:286, up to wus'aha (sebahagian)
export const ANBIYA = ${W(ab)}; // Al-Anbiya 21:69, whole
export const IMRAN = ${W(im.slice(m0))}; // Ali 'Imran 3:173, from fazadahum (sebahagian)
export const KALIMAH = ${W(im.slice(m1))}; // the kalimah as written in 3:173 (babak 13)
// The kalimah of babak 8 as written in the storyboard, from the report of Ibnu Abbas, Sahih al-Bukhari 4563
export const HASBUNA = 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ'.split(' ');
`);
