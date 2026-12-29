// Copies ‘Abasa 80:24-32 from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = a => q.find(c => c.id === 80).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP31)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Copied by script from quran-json (audio/build_ayat.mjs), the source named in the storyboard. ABASA[n] = the words of ‘Abasa 80:n
export const ABASA = ${JSON.stringify(Object.fromEntries([24, 25, 26, 27, 28, 29, 30, 31, 32].map(n => [n, baku(v(n))])), null, 1)};
`);
