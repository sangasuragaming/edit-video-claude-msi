// Copies Ibrahim 14:24, 25, 26 and the first part of 27 (as in the storyboard) from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP33)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
// 14:27 stops after its eleventh word, where the hadith quotes it; the pause sign of that word is left out, as in the storyboard
const a27 = baku(v(14, 27)).slice(0, 11); a27[10] = a27[10].replace(/\u06D6$/, '');
const D = { '14:24': baku(v(14, 24)), '14:25': baku(v(14, 25)), '14:26': baku(v(14, 26)), '14:27': a27 };
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Copied by script from quran-json (audio/build_ayat.mjs), the source named in the storyboard. AYAT['surah:ayah'] = its words. 14:27 stops after its eleventh word, as the storyboard asks.
export const AYAT = ${JSON.stringify(D, null, 1)};
`); for (const k in D) console.log(k, D[k].length, D[k].map((w, i) => i + ':' + w).join(' '));
