// Copies the verses of the storyboard from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/), W = JSON.stringify;
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const n = w => w.normalize('NFC'), cari = (L, x, a = 0) => { const i = L.findIndex((w, j) => j >= a && n(w).startsWith(n(x))); if (i < 0) throw new Error(x); return i; };
const is = baku(v(17, 31)), an = baku(v(6, 151)), i1 = cari(is, 'إِنَّ'), a0 = cari(an, 'أَوۡلَٰدَكُم') - 2, a1 = cari(an, 'وَإِيَّاهُمۡ', a0) + 1;
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// The verses are copied by script from quran-json (audio/build_ayat.mjs), the source named in the storyboard.
export const ISRA1 = ${W(is.slice(0, i1))}; // Al-Isra' 17:31, first panel
export const ISRA2 = ${W(is.slice(i1))}; // second panel, to the end of the verse
export const ANAM = ${W(an.slice(a0, a1))}; // Al-An'am 6:151, the part about provision (sebahagian)
// The hadith as written in the storyboard, Sahih al-Bukhari 2896
export const BUKHARI = 'رَأَى سَعْدٌ ـ رضى الله عنه ـ أَنَّ لَهُ فَضْلاً عَلَى مَنْ دُونَهُ، فَقَالَ النَّبِيُّ صلى الله عليه وسلم: هَلْ تُنْصَرُونَ وَتُرْزَقُونَ إِلاَّ بِضُعَفَائِكُمْ'.split(' ');
`);
