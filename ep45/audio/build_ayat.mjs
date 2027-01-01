// Copies Al-Fatihah 1:2 and Al-Mu'minun 23:1, 23:2, 23:9 from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP44)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const D = { '1:2': baku(v(1, 2)), '23:1': baku(v(23, 1)), '23:2': baku(v(23, 2)), '23:9': baku(v(23, 9)) };
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Written by audio/build_ayat.mjs. AYAT['surah:ayah'] = its words, copied by script from quran-json, the source named in the storyboard
export const AYAT = ${JSON.stringify(D, null, 1)};
`); for (const k in D) console.log(k, D[k].length, D[k].map((x, i) => i + ':' + x + ' ' + [...x].map(c => c.codePointAt(0).toString(16)).join(',')).join('\n'));
