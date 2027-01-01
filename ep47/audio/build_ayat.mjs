// Copies Al-Baqarah 2:45, 2:153 and 2:156 from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP46)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const D = Object.fromEntries([45, 153, 156].map(a => ['2:' + a, baku(v(2, a))]));
// the part of 2:156 that is the istirja', and the end of 2:153 that closes babak 11, by the number of the word
const cari = (L, w) => { const i = L.findIndex(x => x.normalize('NFD').replace(/[^\u0621-\u064A\u0671]/g, '') === w); if (i < 0) throw new Error(w + ' not found in ' + L.join(' ')); return i; };
const ISTIRJA = [cari(D['2:156'], 'إنا'.normalize('NFD').replace(/[^\u0621-\u064A\u0671]/g, '')), D['2:156'].length], HUJUNG = [cari(D['2:153'], 'إن'.normalize('NFD').replace(/[^\u0621-\u064A\u0671]/g, '')), D['2:153'].length];
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Written by audio/build_ayat.mjs. AYAT['surah:ayah'] = its words, copied by script from quran-json, the source named in the storyboard
export const AYAT = ${JSON.stringify(D)};
// the istirja' inside 2:156 and the end of 2:153: [first word, one past the last]
export const ISTIRJA = ${JSON.stringify(ISTIRJA)}, HUJUNG = ${JSON.stringify(HUJUNG)};
`); for (const k in D) console.log(k, D[k].length, D[k].join(' ')); console.log(D['2:156'].slice(...ISTIRJA).join(' '), '|', D['2:153'].slice(...HUJUNG).join(' '));
