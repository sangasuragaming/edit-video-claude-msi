// Copies Al-Haqqah 69:18 and 69:19 from the npm package quran-json into src/ayat.js. Usage: node build_ayat.mjs <path to quran-json/dist/quran.json>
import fs from 'node:fs'; import path from 'node:path';
const q = JSON.parse(fs.readFileSync(process.argv[2])), v = (s, a) => q.find(c => c.id === s).verses.find(x => x.id === a).text.trim().split(/\s+/);
// quran-json writes the open tanwin with stand-in code points that Amiri draws as other marks; these are the standard ones for the same signs (as in EP25 to EP35)
const baku = L => L.map(w => w.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2'));
const D = { '69:18': baku(v(69, 18)), '69:19': baku(v(69, 19)) };
// the hadith, as written in the storyboard (babak 6 to 9: al-Bukhari 2441; 13 and 14: al-Bukhari 6069; 16: al-Bukhari 2442)
const H = {
 6: 'إِنَّ اللَّهَ يُدْنِي الْمُؤْمِنَ فَيَضَعُ عَلَيْهِ كَنَفَهُ، وَيَسْتُرُهُ',
 7: 'فَيَقُولُ أَتَعْرِفُ ذَنْبَ كَذَا أَتَعْرِفُ ذَنْبَ كَذَا فَيَقُولُ نَعَمْ أَىْ رَبِّ',
 8: 'حَتَّى إِذَا قَرَّرَهُ بِذُنُوبِهِ وَرَأَى فِي نَفْسِهِ أَنَّهُ هَلَكَ',
 9: 'قَالَ سَتَرْتُهَا عَلَيْكَ فِي الدُّنْيَا، وَأَنَا أَغْفِرُهَا لَكَ الْيَوْمَ. فَيُعْطَى كِتَابَ حَسَنَاتِهِ',
 13: 'كُلُّ أُمَّتِي مُعَافًى إِلاَّ الْمُجَاهِرِينَ، وَإِنَّ مِنَ الْمَجَانَةِ أَنْ يَعْمَلَ الرَّجُلُ بِاللَّيْلِ عَمَلاً، ثُمَّ يُصْبِحَ وَقَدْ سَتَرَهُ اللَّهُ',
 14: 'فَيَقُولَ يَا فُلاَنُ عَمِلْتُ الْبَارِحَةَ كَذَا وَكَذَا، وَقَدْ بَاتَ يَسْتُرُهُ رَبُّهُ وَيُصْبِحُ يَكْشِفُ سِتْرَ اللَّهِ عَنْهُ',
 16: 'وَمَنْ سَتَرَ مُسْلِمًا سَتَرَهُ اللَّهُ يَوْمَ الْقِيَامَةِ' };
for (const k in H) H[k] = H[k].split(' ');
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/ayat.js'), `// Written by audio/build_ayat.mjs. AYAT['surah:ayah'] = its words, copied by script from quran-json, the source named in the storyboard
export const AYAT = ${JSON.stringify(D, null, 1)};
// the hadith of each babak, as written in the storyboard
export const HADIS = ${JSON.stringify(H, null, 1)};
`); for (const k in D) console.log(k, D[k].length, D[k].map((x, i) => i + ':' + x).join(' ')); for (const k in H) console.log(k, H[k].map((x, i) => i + ':' + x).join(' '));
