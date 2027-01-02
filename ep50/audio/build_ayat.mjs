// Copies Luqman 31:6, 31:7, the first words of Az-Zumar 39:23 and Al-Fatihah (the still page on the phone in babak 8) from the npm package quran-json into src/ayat.js, and the hadith Sahih al-Bukhari 6412 from hadith-api (editions/ara-bukhari/6412.json).
// Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP48)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const D = Object.fromEntries([[31, 6], [31, 7], [39, 23], ...[1, 2, 3, 4, 5, 6, 7].map(a => [1, a])].map(([s, a]) => [`${s}:${a}`, baku(v(s, a))]));
D['39:23'] = D['39:23'].slice(0, 4); if (D['39:23'].join(' ').normalize('NFC') !== 'ٱللَّهُ نَزَّلَ أَحۡسَنَ ٱلۡحَدِيثِ'.normalize('NFC')) throw new Error('39:23: ' + D['39:23'].join(' '));
const H = JSON.parse(await (await fetch('https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari/6412.json')).text()).hadiths[0].text, m = H.match(/نِعْمَتَانِ[\s\S]*?وَالْفَرَاغُ/)[0].replace(/\s*،\s*/g, '، ').split(/\s+/);
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Written by audio/build_ayat.mjs. AYAT['surah:ayah'] = its words, copied by script from quran-json, the source named in the storyboard. 39:23 holds only its first four words
export const AYAT = ${JSON.stringify(D)};
// the words of the Prophet only, without the chain: Sahih al-Bukhari 6412, copied by script from hadith-api
export const HADIS = ${JSON.stringify({ bukhari6412: m })};
`); for (const k in D) console.log(k, D[k].length, D[k].map((w, i) => i + w).join(' ')); console.log(m.length, m.map((w, i) => i + w).join(' '));
