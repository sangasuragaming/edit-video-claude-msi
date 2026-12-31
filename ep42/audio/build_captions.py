"""EP42: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
The attached MP3 is the raw take (2:59). MASA is the table "Masa sebenar voiceover" of the storyboard (the same take with its pauses, 3:21): silence is added
inside the natural pauses only, until every phrase starts where the table says. TAIL keeps the infaq screen up after the last word.
Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.4
S = [
"Tarik nafas. Tahan. Satu… dua… tiga. Lepaskan.",
"Itu satu nafas. Hari ini sahaja, kita sudah menerimanya beribu kali. Berapa kali kita perasan?",
"Dalam Surah Ar-Rahman, ada satu soalan yang diulang tiga puluh satu kali.",
"Allah berfirman: “Maka yang mana satu di antara nikmat-nikmat Tuhan kamu, yang kamu hendak dustakan (wahai umat manusia dan jin)?”",
"Kata Ibnu Kathir, yang ditanya ialah dua golongan: manusia dan jin. Nikmat-nikmat itu jelas pada kamu, dan kamu diliputi olehnya. Kamu tidak mampu mengingkarinya, dan tidak mampu menafikannya.",
"Surah ini bermula dengan nama-Nya, lalu menyebut nikmat-Nya satu demi satu: “(Tuhan) Yang Maha Pemurah serta melimpah-limpah rahmatNya. Dia lah yang telah mengajarkan Al-Quran. Dia lah yang telah menciptakan manusia. Dia lah yang telah membolehkan manusia (bertutur) memberi dan menerima kenyataan.”",
"Kata As-Sa’di, mengajarkan Al-Quran ialah kurnia dan rahmat paling besar yang Allah berikan kepada hamba-hamba-Nya. Dan kebolehan menerangkan isi hati, antara nikmat-Nya yang paling agung kepada manusia.",
"Mengapa diulang berkali-kali? Al-Qurtubi menukilkan kata Al-Husain bin Al-Fadl: pengulangan itu untuk mengusir kelalaian, dan menguatkan hujah.",
"Soalan yang sama datang juga selepas ayat tentang azab. Kata As-Sa’di, peringatan Allah yang menakutkan hamba-hamba-Nya ialah satu nikmat daripada-Nya kepada mereka.",
"Kata Jabir, Rasulullah sallallahu alaihi wasallam keluar menemui para sahabatnya, lalu membacakan kepada mereka Surah Ar-Rahman, dari awal hingga akhirnya. Mereka diam.",
"Lalu baginda bersabda: “Sesungguhnya aku telah membacanya kepada jin pada malam jin, dan mereka lebih baik jawapannya daripada kamu. Setiap kali aku sampai pada firman-Nya, ‘Maka yang mana satu di antara nikmat-nikmat Tuhan kamu, yang kamu hendak dustakan’, mereka menjawab: ‘Tiada satu pun daripada nikmat-Mu, wahai Tuhan kami, yang kami dustakan. Maka bagi-Mu segala puji.’”",
"Menurut syarah hadis ini, para sahabat diam mendengar. Ibnu Abbas pula biasa berkata: “Tiada satu pun, wahai Tuhanku.”",
"Kata As-Sa’di, inilah yang sepatutnya bagi seorang hamba, apabila dibacakan kepadanya nikmat-nikmat Allah: mengakuinya, bersyukur, dan memuji Allah atasnya.",
"Allah telah mengajar manusia berbicara. Sekarang, giliran kita menjawab. Sebut satu nikmat, yang kita terima hari ini.",
"Nafas yang tadi. Air yang kita minum. Orang yang menyayangi kita.",
"Tarik nafas sekali lagi. Kali ini, lepaskan ia bersama jawapan. “Bagi-Mu segala puji.”",
"Nikmat yang kita terima, boleh kita kongsi. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, word that begins the phrase, which one of that word, its start in the table of the storyboard)
MASA = [(1, 'Tahan', 0, 2.6), (1, 'Satu', 0, 3.9), (1, 'Lepaskan', 0, 7.2), (2, 'Itu', 0, 9.5), (2, 'Hari', 0, 11.2), (2, 'Berapa', 0, 15.2), (3, 'Dalam', 0, 18.0), (4, 'Allah', 0, 23.5), (4, 'Maka', 0, 25.2),
 (5, 'Kata', 0, 34.0), (5, 'Nikmat-nikmat', 0, 39.0), (5, 'Kamu', 2, 43.3), (6, 'Surah', 0, 48.3), (6, '(Tuhan)', 0, 53.8), (6, 'Dia', 0, 58.2), (6, 'Dia', 1, 60.6), (7, 'Kata', 0, 69.8), (7, 'Dan', 1, 76.9),
 (8, 'Mengapa', 0, 83.5), (8, 'Al-Qurtubi', 0, 85.4), (8, 'pengulangan', 0, 88.5), (9, 'Soalan', 0, 93.9), (9, 'Kata', 0, 97.3), (10, 'Kata', 0, 105.0), (10, 'Mereka', 1, 115.6), (11, 'Lalu', 0, 118.5), (11, 'Sesungguhnya', 0, 120.4),
 (11, 'Setiap', 0, 127.2), (11, 'mereka', 1, 134.9), (11, 'Tiada', 0, 136.2), (12, 'Menurut', 0, 144.5), (12, 'Ibnu', 0, 147.9), (13, 'Kata', 0, 153.1), (14, 'Allah', 0, 164.7), (14, 'Sekarang', 0, 167.2), (14, 'Sebut', 0, 169.5),
 (15, 'Nafas', 0, 175.6), (15, 'Air', 0, 176.8), (15, 'Orang', 0, 178.4), (16, 'Tarik', 0, 181.9), (16, 'Kali', 0, 184.7), (16, 'lepaskan', 0, 185.6), (16, 'Bagi-Mu', 0, 188.5), (17, 'Nikmat', 0, 192.5), (17, 'Jom', 0, 195.6)]
norm = lambda w: re.sub(r"[\W_]", "", w.lower())
pecah = lambda a, b, L: (lambda n, c: [[a + (b - a) * c[i] / n, a + (b - a) * c[i + 1] / n, w] for i, w in enumerate(L)])(sum(map(len, L)), [sum(map(len, L[:i])) for i in range(len(L) + 1)])
toks = []
for a, b, t in [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]:
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    else: toks.append([a, b, t])
script = [(k, w) for k, s in enumerate(S) for w in s.split()]
A, Z, words = [norm(x[2]) for x in toks], [norm(w) for _, w in script], []
for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, A, Z, autojunk=False).get_opcodes():
    if op == 'equal' or i1 - i0 == j1 - j0:
        if op != 'equal': print('heard', [x[2] for x in toks[i0:i1]], 'script', [w for _, w in script[j0:j1]])
        words += [[toks[i0 + n][0], toks[i0 + n][1], script[j0 + n][1], script[j0 + n][0]] for n in range(j1 - j0)]
    else:
        print('joined', toks[i0:i1], 'script', [w for _, w in script[j0:j1]]); assert i1 > i0 and j1 > j0, (toks[i0 - 2:i1 + 2], script[j0 - 2:j1 + 2])
        words += [[*q[:2], w, k] for q, (k, w) in zip(pecah(toks[i0][0], toks[i1 - 1][1], [w for _, w in script[j0:j1]]), script[j0:j1])]
assert [w[2] for w in words] == [w for _, w in script]
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::441]; quiet = e < .008
for w in words:  # whisper counts the pause before a word as part of it: start at the real onset
    i, j = max(int((w[0] - .06) * 100), 0), int((w[1] - .08) * 100); q = [n for n in range(i, j) if n < len(quiet) and quiet[n]]
    if q:
        r = [r for r in np.split(q, np.where(np.diff(q) > 1)[0] + 1) if len(r) >= 12]
        if r: w[0] = (r[-1][-1] + 1) / 100
potong, jumlah = [], 0
for k, kata, n, T in MASA:
    i = [i for i, w in enumerate(words) if w[3] == k - 1 and norm(w[2]) == norm(kata)][n]; a, b = max(0, int((words[i][0] - 1.3) * 100)), int((words[i][0] + .12) * 100); d = np.flatnonzero(quiet[a:b]) + a
    r = [r for r in np.split(d, np.where(np.diff(d) > 1)[0] + 1) if len(r)]; r = max(r, key=lambda r: (len(r) >= 18) * r[-1] + len(r) * .001); s0, s1 = r[0] / 100, (r[-1] + 1) / 100
    tambah = max(0, round(T - s1 - jumlah, 2)); words[i][0] = s1; words[i - 1][1] = min(words[i - 1][1], s0 + .04)
    print(f'babak {k} {kata}: pause {s0:.2f}-{s1:.2f} ({s1 - s0:.2f} s) + {tambah:.2f} s -> {s1 + jumlah + tambah:.2f} (table {T})'); assert s1 - s0 > .12
    if tambah > .07: potong.append((i, s0 + (s1 - s0) * .5, tambah)); jumlah += tambah
y, last = [], 0
for i, m, tb in potong: m = int(m * R); y += [x[last:m], np.zeros(int(round(tb * R)))]; last = m
x = np.concatenate([*y, x[last:]]); geser = np.zeros(len(words))
for i, m, tb in potong: geser[i:] += tb
for w, g in zip(words, geser): w[0] += g; w[1] += g
words = [[round(a, 2), round(max(b, a + .12), 2), w, k] for a, b, w, k in words]
for q, z in zip(words, words[1:]): q[1] = min(q[1], z[0]) if z[0] > q[0] else q[1]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); y = np.concatenate([x, np.zeros(int((TAIL + 2) * R))]); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption. Words that a panel or a title carries in full are switched off in main.js
BARIS = {1: "Tarik nafas. | Tahan. | Satu… dua… tiga. | Lepaskan.",
 2: "Itu satu nafas. | Hari ini sahaja, | kita sudah | menerimanya | beribu kali. | Berapa kali | kita perasan?",
 3: "Dalam Surah Ar-Rahman, | ada satu soalan | yang diulang | tiga puluh satu kali.",
 4: "Allah berfirman:",
 5: "Kata Ibnu Kathir, | yang ditanya | ialah dua golongan: | manusia dan jin. | Nikmat-nikmat itu | jelas pada kamu, | dan kamu | diliputi olehnya. | Kamu tidak mampu | mengingkarinya, | dan tidak mampu | menafikannya.",
 6: "Surah ini bermula | dengan nama-Nya, | lalu menyebut | nikmat-Nya | satu demi satu:",
 7: "Kata As-Sa’di, | mengajarkan Al-Quran | ialah kurnia | dan rahmat | paling besar | yang Allah berikan | kepada | hamba-hamba-Nya. | Dan kebolehan | menerangkan isi hati, | antara nikmat-Nya | yang paling agung | kepada manusia.",
 8: "Mengapa diulang | berkali-kali? | Al-Qurtubi menukilkan | kata Al-Husain | bin Al-Fadl: | pengulangan itu | untuk mengusir | kelalaian, | dan menguatkan | hujah.",
 9: "Soalan yang sama | datang juga | selepas ayat | tentang azab. | Kata As-Sa’di, | peringatan Allah | yang menakutkan | hamba-hamba-Nya | ialah satu nikmat | daripada-Nya | kepada mereka.",
 10: "Kata Jabir, | Rasulullah | sallallahu alaihi wasallam | keluar menemui | para sahabatnya, | lalu membacakan | kepada mereka | Surah Ar-Rahman, | dari awal | hingga akhirnya. | Mereka diam.",
 11: "Lalu baginda bersabda: | “Sesungguhnya aku | telah membacanya | kepada jin | pada malam jin, | dan mereka lebih baik | jawapannya | daripada kamu. | Setiap kali | aku sampai | pada firman-Nya, | ‘Maka yang mana satu | di antara | nikmat-nikmat | Tuhan kamu, | yang kamu | hendak dustakan’, | mereka menjawab:",
 12: "Menurut syarah | hadis ini, | para sahabat | diam mendengar. | Ibnu Abbas pula | biasa berkata:",
 13: "Kata As-Sa’di, | inilah yang sepatutnya | bagi seorang hamba, | apabila dibacakan | kepadanya | nikmat-nikmat Allah: | mengakuinya, | bersyukur, | dan memuji Allah | atasnya.",
 14: "Allah telah mengajar | manusia berbicara. | Sekarang, | giliran kita menjawab. | Sebut satu nikmat, | yang kita terima | hari ini.",
 15: "Nafas yang tadi. | Air yang kita minum. | Orang yang | menyayangi kita.",
 16: "Tarik nafas | sekali lagi. | Kali ini, | lepaskan ia | bersama jawapan.",
 17: "Nikmat yang kita terima, | boleh kita kongsi."}
caps = []
for k, L in BARIS.items():
    ws = [w for w in words if w[3] == k - 1]; i = 0
    for line in L.split(' | '):
        m = line.split(); assert [w[2] for w in ws[i:i + len(m)]] == m, (k, line, [w[2] for w in ws[i:i + len(m)]])
        g = ws[i:i + len(m)]; i += len(m); caps.append({"s": g[0][0], "e": g[-1][1], "k": k, "w": [z[:3] for z in g]})
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src').mkdir(exist_ok=True); (ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\n// every spoken word: [start, end, word, babak]\nexport const WORDS = {J([[a, b, w, k + 1] for a, b, w, k in words])};\nexport const CAPTIONS = {J(caps)};\n")
print('silence added in all', round(jumlah, 2), 'duration', DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
