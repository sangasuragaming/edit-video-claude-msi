// Copies the verses of the storyboard from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = a => q.find(c => c.id === 29).verses.find(x => x.id === a).text.trim().split(/\s+/), W = JSON.stringify;
const hayawan = v(64).find(w => w.includes('حَيَوَانُ')).replace(/\u06DA/g, ''); // the word alone, without the pause sign
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// The verses are copied by script from quran-json (audio/build_ayat.mjs), the source named in the storyboard.
export const A62 = ${W(v(62))}; // Al-Ankabut 29:62
export const A63 = ${W(v(63))}; // Al-Ankabut 29:63
export const A64 = ${W(v(64))}; // Al-Ankabut 29:64
export const HAYAWAN = ${W(hayawan)}; // from 29:64
// Hadith, at-Tirmizi 2377, as written in the storyboard
export const HADIS = 'مَا لِي وَمَا لِلدُّنْيَا مَا أَنَا فِي الدُّنْيَا إِلاَّ كَرَاكِبٍ اسْتَظَلَّ تَحْتَ شَجَرَةٍ ثُمَّ رَاحَ وَتَرَكَهَا'.split(' ');
`);
