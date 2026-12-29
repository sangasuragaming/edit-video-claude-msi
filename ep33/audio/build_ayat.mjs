// Copies At-Taghabun 64:11 and Maryam 19:23 (its first part, as in the storyboard), 24 and 25 from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP32)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const D = { '64:11': baku(v(64, 11)), '19:23': baku(v(19, 23)).slice(0, 5), '19:24': baku(v(19, 24)), '19:25': baku(v(19, 25)) };
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Copied by script from quran-json (audio/build_ayat.mjs), the source named in the storyboard. AYAT['surah:ayah'] = its words. 19:23 stops after its fifth word, as the storyboard asks.
export const AYAT = ${JSON.stringify(D, null, 1)};
`); for (const k in D) console.log(k, D[k].length, D[k].join(' '));
