// Copies An-Nisa' 4:34 from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP45)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const A = baku(v(4, 34)), D = { '4:34': A };
// the four parts of the storyboard, by the number of the word
const BAHAGIAN = [[0, 14], [14, 21], [21, 29], [29, 40]]; if (A.length !== 40) throw new Error('4:34 has ' + A.length + ' words');
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Written by audio/build_ayat.mjs. AYAT['surah:ayah'] = its words, copied by script from quran-json, the source named in the storyboard
export const AYAT = ${JSON.stringify(D)};
// the four parts in which the storyboard reads the verse: [first word, one past the last]
export const BAHAGIAN = ${JSON.stringify(BAHAGIAN)};
`); BAHAGIAN.forEach(([a, b]) => console.log(a, b, A.slice(a, b).join(' ')));
