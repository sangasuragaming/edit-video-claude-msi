// Copies the verses of EP51 from the npm package quran-json into src/ayat.js, the two words of Ibnu Asyur from tafsir_api (ar-tafseer-tahrir-al-tanwir, 30:58) and the supplication of Jami' at-Tirmidhi 2140 from hadith-api: the sources named in the storyboard.
// Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP50)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
// [surah, ayah, words from, words to]: the parts are the parts of the storyboard
const D = Object.fromEntries([[30, 58], [30, 59], [30, 28, 0, 5], [30, 29, 0, 7], [39, 27, 6, 9], [54, 2], [29, 43]].map(([s, a, i, j]) => [`${s}:${a}`, baku(v(s, a)).slice(i, j)]));
// a part of a verse that ends before its pause mark keeps the words only
for (const k of ['30:28', '30:29']) { const L = D[k]; L[L.length - 1] = L[L.length - 1].replace(/[\u06D6-\u06DB]/g, ''); }
if (D['39:27'].join(' ') !== baku(v(18, 54)).slice(6, 9).join(' ').replace(/[\u06D6-\u06DB]/g, '')) throw new Error('min kulli mathal: ' + D['39:27'].join(' '));
const j = async u => JSON.parse(await (await fetch(u)).text()), A = (await j('https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/ar-tafseer-tahrir-al-tanwir/30/58.json')).text, T = (await j('https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-tirmidhi/2140.json')).hadiths[0].text;
// letters only, so that the order of the vowel signs does not matter
const huruf = (t, L) => { const r = new RegExp(L.split(' ').map(w => [...w].map(c => (c === 'ا' ? '[اأإٱ]' : c) + '[\\u064B-\\u0652\\u0670]*').join('')).join('\\s+')), m = t.match(r); if (!m) throw new Error('not found: ' + L); return m[0].split(/\s+/); };
const asyur = huruf(A, 'الوضع والالصاق'), doa = huruf(T, 'يا مقلب القلوب ثبت قلبي على دينك');
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Written by audio/build_ayat.mjs. AYAT['surah:ayah'] = its words, copied by script from quran-json. 30:28, 30:29 and 39:27 hold only the part that the storyboard shows
export const AYAT = ${JSON.stringify(D)};
// Ibnu Asyur on 30:58 (tafsir_api), and the supplication of Jami' at-Tirmidhi 2140 (hadith-api)
export const ASYUR = ${JSON.stringify(asyur)}, DOA = ${JSON.stringify(doa)};
`); for (const k in D) console.log(k, D[k].length, D[k].map((w, i) => i + w).join(' ')); console.log(asyur, doa);
