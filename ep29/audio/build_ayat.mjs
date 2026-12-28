// Copies the verses of the storyboard from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/), W = JSON.stringify;
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const b = baku(v(2, 61)), cari = (L, x, n = 0) => L.map((w, i) => [w, i]).filter(([w]) => w.startsWith(x))[n][1];
const i1 = cari(b, 'فَٱدۡعُ'), i2 = cari(b, 'قَالَ'), i3 = cari(b, 'خَيۡرٌ') + 1, i7 = baku(v(14, 7)), j = cari(i7, 'وَلَئِن');
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// The verses are copied by script from quran-json (audio/build_ayat.mjs), the source named in the storyboard.
export const BQ1 = ${W(b.slice(0, i1))}; // Al-Baqarah 2:61, first part
export const BQ2 = ${W(b.slice(i1, i2))}; // second part
export const BQ3 = ${W(b.slice(i2, i3))}; // third part, up to khayr as in the storyboard (sebahagian)
export const IB1 = ${W(i7.slice(0, j))}; // Ibrahim 14:7, first half
export const IB2 = ${W(i7.slice(j))}; // second half
// The hadith, as written in the storyboard
export const MUSLIM = 'انْظُرُوا إِلَى مَنْ أَسْفَلَ مِنْكُمْ وَلاَ تَنْظُرُوا إِلَى مَنْ هُوَ فَوْقَكُمْ فَهُوَ أَجْدَرُ أَنْ لاَ تَزْدَرُوا نِعْمَةَ اللَّهِ'.split(' '); // Sahih Muslim 2963
export const BUKHARI64 = 'سَدِّدُوا وَقَارِبُوا، وَاعْلَمُوا أَنْ لَنْ يُدْخِلَ أَحَدَكُمْ عَمَلُهُ الْجَنَّةَ، وَأَنَّ أَحَبَّ الأَعْمَالِ أَدْوَمُهَا إِلَى اللَّهِ، وَإِنْ قَلَّ'.split(' '); // Sahih al-Bukhari 6464
export const BUKHARI63 = 'قَالُوا وَلاَ أَنْتَ يَا رَسُولَ اللَّهِ قَالَ وَلاَ أَنَا، إِلاَّ أَنْ يَتَغَمَّدَنِي اللَّهُ بِرَحْمَةٍ'.split(' '); // Sahih al-Bukhari 6463, excerpt
export const ABUDAUD = 'لاَ يَشْكُرُ اللَّهَ مَنْ لاَ يَشْكُرُ النَّاسَ'.split(' '); // Sunan Abi Daud 4811
`);
