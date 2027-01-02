// Copies At-Takathur 102:1-8 from the npm package quran-json, and the two hadith from hadith-api (the two sources named in the storyboard), into src/ayat.js.
// Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = a => q.find(c => c.id === 102).verses.find(x => x.id === a).text.trim().split(/\s+/);
const D = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(a => [`102:${a}`, v(a)]));
if (/[\u0657\u065E\u0656]/.test(JSON.stringify(D))) throw new Error('stand-in code points of quran-json: change them as in EP48');
const H = async (ed, n) => { const r = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${ed}/${n}.json`), s = (await r.json()).hadiths[0]; return { no: String(s.arabicnumber), w: s.text.replace(/[\u200E\u200F]/g, '').split('"')[1].trim().split(/\s+/) }; };
const M = await H('ara-muslim', 7420), K = await H('ara-bukhari', 6514); if (!M.no.startsWith('2958') || K.no !== '6514') throw new Error('wrong hadith');
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Written by audio/build_ayat.mjs. AYAT['surah:ayah'] = its words, copied by script from quran-json; HADIS = the words of the Prophet in the two hadith, copied from hadith-api. Both are the sources named in the storyboard
export const AYAT = ${JSON.stringify(D)};
export const HADIS = ${JSON.stringify({ muslim2958: M.w, bukhari6514: K.w })};
`); console.log(M.w.map((w, i) => i + w).join(' ')); console.log(K.w.map((w, i) => i + w).join(' '));
