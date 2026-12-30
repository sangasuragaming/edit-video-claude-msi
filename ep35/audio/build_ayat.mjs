// Copies Luqman 31:12 (three parts, as in the storyboard) and the excerpt of An-Naml 27:40 from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP34)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
// 27:40 is an excerpt: from هَٰذَا to the pause after لِنَفۡسِهِۦ, as the storyboard asks
const a27 = baku(v(27, 40)).slice(19, 32); if (!a27[0].startsWith('هَٰذَا') || !a27[12].startsWith('لِنَفۡسِهِۦ')) throw new Error('27:40: wrong excerpt ' + a27.join(' '));
const D = { '31:12': baku(v(31, 12)), '27:40': a27 };
// words of 31:12 that belong to babak 3, 4 and 5
const bahagian = [[0, 6], [7, 11], [12, 17]];
// Sahih Muslim 2577 (excerpt) and the short phrases of babak 8, 9, 11 and 15, as written in the storyboard
const HADIS = 'يَا عِبَادِي إِنَّكُمْ لَنْ تَبْلُغُوا ضَرِّي فَتَضُرُّونِي وَلَنْ تَبْلُغُوا نَفْعِي فَتَنْفَعُونِي'.split(' ');
const w = D['31:12'], KATA = { hikmah: w[3], syukur: [w[4], w[5], w[6].replace(/[\u06D6-\u06DB]$/, '')].join(' '), yasykur: w[8], hamdu: v(1, 2).slice(0, 2).join(' ') };
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Copied by script from quran-json (audio/build_ayat.mjs), the source named in the storyboard. AYAT['surah:ayah'] = its words; 27:40 is the excerpt of the storyboard only.
export const AYAT = ${JSON.stringify(D, null, 1)};
export const BAHAGIAN = ${JSON.stringify(bahagian)};
export const KATA_AR = ${JSON.stringify(KATA, null, 1)};
// Sahih Muslim 2577, excerpt, as in the storyboard
export const HADIS = ${JSON.stringify(HADIS)};
`); for (const k in D) console.log(k, D[k].length, D[k].map((x, i) => i + ':' + x).join(' ')); console.log(KATA);
