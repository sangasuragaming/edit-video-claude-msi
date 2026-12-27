// Copies the verses of the storyboard from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text, W = s => JSON.stringify(s.trim().split(/\s+/));
const i7 = v(14, 7).split(/\s+/), a = i7.indexOf(i7.find(x => x.startsWith('لَئِن'))), petikan = i7.slice(a, a + 3).join(' ');
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Copied by script from quran-json (audio/build_ayat.mjs), the source named in the storyboard.
export const I26 = ${W(v(17, 26))}; // Al-Isra 17:26
export const I27 = ${W(v(17, 27))}; // Al-Isra 17:27
export const I29 = ${W(v(17, 29))}; // Al-Isra 17:29
export const IBR7 = ${W(petikan)}; // Ibrahim 14:7, excerpt
`);
