"""Script text on whisper timings, shifted by holds.json, grouped -> src/captions.js."""
import json, re, pathlib
here = pathlib.Path(__file__).parent
HOLDS = [[a, b] for a, b, _ in json.load(open(here / 'holds.json'))]
S = lambda t: round(t + sum(b for a, b in HOLDS if a <= t), 2)
toks = []
for a, b, t in json.load(open(here / 'words_whisper.json')):
    t = t.strip()
    if toks and t.startswith('-'): toks[-1][1] = b; toks[-1][2] += t
    else: toks.append([a, b, t])
SCRIPT = """Kalau poket kita kosong, betulkah Allah dah tak sayang?
Bila rezeki melimpah, kita kata Allah sayang. Bila rezeki sempit, kita kata Allah benci. Jom tengok apa Al-Quran kata.
Surah Al-Fajr, ayat lima_belas. “Adapun manusia, apabila Tuhannya mengujinya, lalu dimuliakan dan diberi nikmat, dia berkata: Tuhanku telah memuliakan aku.”
Ayat enam_belas. “Dan apabila Dia mengujinya, lalu disempitkan rezekinya, dia berkata: Tuhanku telah menghinakan aku.”
Perhatikan, kedua-duanya disebut ujian. Senang itu ujian. Sempit juga ujian.
Ayat tujuh_belas. “Sekali-kali tidak!” Imam Al-Baghawi menjelaskan, Allah tidak menguji dengan kekayaan kerana dia mulia, dan tidak menguji dengan kefakiran kerana dia hina.
Allah memuliakan seseorang dengan ketaatannya, dan menghinakannya dengan maksiatnya.
Lalu Allah tunjukkan masalah sebenar. “Kamu tidak memuliakan anak yatim. Kamu tidak saling menggalakkan memberi_makan orang miskin.”
Ayat sembilan_belas. “Dan kamu memakan harta warisan dengan rakus.” Kata Al-Hasan Al-Basri, dia makan bahagiannya, dan bahagian anak yatim sekali.
Imam Al-Maturidi menyebut, Allah beri nikmat supaya kita bersyukur, dan Allah sempitkan rezeki supaya kita bersabar.
Ukuran mulia bukan pada isi dompet. Ukurannya, apa yang kita buat dengan apa yang ada di tangan.
Hari ni, kalau kita sedang senang, cari seorang yang boleh kita bantu. Kalau kita sedang sempit, ingat, sempit bukan tanda hina. Ia ujian.
Setiap ayat yang kita faham ialah ilmu yang terus mengalir. Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.""".split()
JOIN = {('satu', 'ringgit'), ('Tuhan', 'ku')}
m, i = [], 0
while i < len(toks):
    a, b, t = toks[i]
    if i + 1 < len(toks) and (t, toks[i + 1][2]) in JOIN: b = toks[i + 1][1]; i += 1
    m.append([a, b, t]); i += 1
assert len(m) == len(SCRIPT), (len(m), len(SCRIPT), list(zip([x[2] for x in m], SCRIPT)))
norm = lambda w: re.sub(r'\W', '', w).lower()
print('differs from script:', [(x[2], s) for x, s in zip(m, SCRIPT) if norm(x[2]) != norm(s)])
out = [[a, b, s.replace('_', ' ')] for (a, b, _), s in zip(m, SCRIPT)]
groups, cur = [], []
for wd in out:
    gap = wd[0] - cur[-1][1] if cur else 0
    if cur and (len(cur) >= 4 or gap > .35 or re.search(r'[.,?:!”]$', cur[-1][2])): groups.append(cur); cur = []
    cur.append(wd)
groups.append(cur)
merged = []
for g in groups:
    if merged and len(g) == 1 and len(merged[-1]) <= 4 and g[0][0] - merged[-1][-1][1] < .4 and not re.search(r'[.?:!”]$', merged[-1][-1][2]): merged[-1] = merged[-1] + g
    else: merged.append(g)
data = [{'s': S(g[0][0]), 'e': S(g[-1][1]), 'w': [[S(x[0]), S(x[1]), x[2]] for x in g]} for g in merged]
(here.parent / 'src' / 'captions.js').write_text('export const CAPTIONS = ' + json.dumps(data, ensure_ascii=False) + ';\nexport const HOLDS = ' + json.dumps(HOLDS) + ';\n')
print(' | '.join(f"{g['s']:.1f} " + ' '.join(x[2] for x in g['w']) for g in data))
