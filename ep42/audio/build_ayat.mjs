// Copies Ar-Rahman 55:1 to 55:4, 55:13 and 55:36 from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP41)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const D = Object.fromEntries([[55, 1], [55, 2], [55, 3], [55, 4], [55, 13], [55, 36]].map(([s, a]) => [`${s}:${a}`, baku(v(s, a))]));
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Written by audio/build_ayat.mjs. AYAT['surah:ayah'] = its words, copied by script from quran-json, the source named in the storyboard
export const AYAT = ${JSON.stringify(D, null, 1)};
`); for (const k in D) console.log(k, D[k].length, D[k].map((x, i) => i + ':' + x).join(' '));
