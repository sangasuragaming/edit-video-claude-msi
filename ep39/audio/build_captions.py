"""EP39: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only: the 2 quiet seconds the script asks for after babak 10, and a breath where the picture changes.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2
S = [
"Sepuluh. Sembilan. Lapan. Tujuh. Orang ramai mengira detik, menunggu tahun baru.",
"Kita sibuk mengira detik. Satu hari nanti, kita pula yang akan dihisab.",
"Dalam Surah Al-Anbiya’, Allah berfirman: “Telah hampir datangnya kepada manusia hari perhitungan amalnya sedang mereka dalam kelalaian, tidak hiraukan persediaan baginya.”",
"Apa maksud hampir? Kata Imam An-Nasafi, ini peringatan bahawa baki tempoh dunia itu pendek, supaya manusia bersedia untuk akhirat, dan tidak bersandar kepada dunia.",
"Bila tarikhnya? Tiada jam yang boleh menunjukkannya. Hanya Allah yang tahu.",
"Kata Al-Ulaimi, ayat ini turun sebagai amaran kepada orang yang mengingkari hari kebangkitan. Tetapi ia umum, untuk semua manusia.",
"Lalai yang bagaimana? Al-Mawardi menyebut dua kemungkinan maksudnya. Pertama, lalai dengan dunia, berpaling daripada akhirat. Kedua, lalai dengan kesesatan, berpaling daripada petunjuk.",
"Kita bukan tak tahu. Kita dengar azan. Kita dengar ayat. Kemudian, kita skrol semula.",
"Diriwayatkan, seorang sahabat Nabi sedang membina dinding. Seorang yang lain lalu di situ, pada hari surah ini turun. Sahabat itu bertanya: “Apa yang turun daripada Al-Quran hari ini?”",
"Lalu dibacakan ayat ini kepadanya. Dia mengibaskan tangannya daripada binaan itu, dan berkata: “Demi Allah, aku tidak akan membina lagi selama-lamanya, sedangkan hisab telah hampir.”",
"Bukan bermakna kita kena berhenti bekerja. Tetapi ayat yang sama, sudah sampai kepada kita. Apa yang berubah?",
"Rasulullah sallallahu alaihi wasallam bersabda: “Tidak akan berganjak kedua kaki seorang hamba pada hari kiamat, sehingga dia ditanya tentang umurnya, pada apa dihabiskannya. Tentang ilmunya, apa yang dilakukannya dengannya. Tentang hartanya, dari mana diperolehnya dan pada apa dibelanjakannya. Dan tentang tubuhnya, pada apa digunakannya.”",
"Umur. Ilmu. Harta. Tubuh. Soalannya sudah diberitahu. Jawapannya, sedang kita tulis hari ini.",
"Dalam Surah Al-Hasyr, Allah berfirman: “dan hendaklah tiap-tiap diri melihat dan memerhatikan apa yang ia telah sediakan (dari amal-amalnya) untuk hari esok (hari akhirat).” Kata Ibnu Kathir, maksudnya: “Hisablah diri kamu sebelum kamu dihisab.”",
"Rasulullah sallallahu alaihi wasallam pernah membacakan ayat ini, ketika datang satu kaum yang sangat miskin. Baginda menggalakkan orang ramai bersedekah, daripada dinarnya, dirhamnya, pakaiannya, gandumnya, kurmanya. Sehingga baginda bersabda: “Walau dengan separuh buah kurma.”",
"Jadi hari ini, kita kira semula. Tiga, mohon ampun. Dua, baca satu ayat, dan fahami maknanya. Satu, sedekah, walau sedikit.",
"Sedikit hari ini, untuk hari esok kita. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(3, 'Dalam', 0, .40), (3, 'Telah', 0, .25), (4, 'Apa', 0, .45), (5, 'Bila', 0, .15), (6, 'Kata', 0, .30), (7, 'Lalai', 0, .30), (8, 'Kita', 0, .35), (9, 'Diriwayatkan', 0, .30), (11, 'Bukan', 0, 1.60), (12, 'Rasulullah', 0, .35), (13, 'Umur', 0, .30), (14, 'Dalam', 0, .30), (14, 'dan', 0, .20), (14, 'Kata', 0, .35), (15, 'Rasulullah', 0, .35), (16, 'Jadi', 0, .30), (17, 'Sedikit', 0, .50)]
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
potong = []
for k, kata, n, tambah in JEDA:
    i = [i for i, w in enumerate(words) if w[3] == k - 1 and norm(w[2]) == norm(kata)][n]; a, b = max(0, int((words[i][0] - 1.3) * 100)), int((words[i][0] + .12) * 100)
    r = [r for r in np.split(np.flatnonzero(quiet[a:b]) + a, np.where(np.diff(np.flatnonzero(quiet[a:b])) > 1)[0] + 1) if len(r)]; r = max(r, key=lambda r: (len(r) >= 18) * r[-1] + len(r) * .001); s0, s1 = r[0] / 100, (r[-1] + 1) / 100
    words[i][0] = s1; words[i - 1][1] = min(words[i - 1][1], s0 + .04); potong.append((i, s0 + (s1 - s0) * .5, tambah)); print(f'babak {k} {kata}: pause {s0:.2f}-{s1:.2f} ({s1 - s0:.2f} s) + {tambah:.2f} s'); assert s1 - s0 > .15
y, last = [], 0
for i, m, tb in potong: m = int(m * R); y += [x[last:m], np.zeros(int(round(tb * R)))]; last = m
x = np.concatenate([*y, x[last:]]); geser = np.zeros(len(words))
for i, m, tb in potong: geser[i:] += tb
for w, g in zip(words, geser): w[0] += g; w[1] += g
words = [[round(a, 2), round(max(b, a + .12), 2), w, k] for a, b, w, k in words]
for q, z in zip(words, words[1:]): q[1] = min(q[1], z[0]) if z[0] > q[0] else q[1]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); y = np.concatenate([x, np.zeros(int((TAIL + 2) * R))]); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption. Words that a panel carries in full are left out here
BARIS = {1: "Sepuluh. | Sembilan. | Lapan. | Tujuh. | Orang ramai | mengira detik, | menunggu tahun baru.",
 2: "Kita sibuk | mengira detik. | Satu hari nanti, | kita pula | yang akan dihisab.",
 3: "Dalam Surah Al-Anbiya’, | Allah berfirman:",
 4: "Apa maksud hampir? | Kata Imam An-Nasafi, | ini peringatan bahawa | baki tempoh dunia | itu pendek, | supaya manusia | bersedia untuk akhirat, | dan tidak bersandar | kepada dunia.",
 5: "Bila tarikhnya? | Tiada jam | yang boleh menunjukkannya. | Hanya Allah yang tahu.",
 6: "Kata Al-Ulaimi, | ayat ini turun | sebagai amaran | kepada orang | yang mengingkari | hari kebangkitan. | Tetapi ia umum, | untuk semua manusia.",
 7: "Lalai yang bagaimana? | Al-Mawardi menyebut | dua kemungkinan | maksudnya. | Pertama, | lalai dengan dunia, | berpaling | daripada akhirat. | Kedua, | lalai dengan kesesatan, | berpaling | daripada petunjuk.",
 8: "Kita bukan tak tahu. | Kita dengar azan. | Kita dengar ayat. | Kemudian, | kita skrol semula.",
 9: "Diriwayatkan, | seorang sahabat Nabi | sedang membina dinding. | Seorang yang lain | lalu di situ, | pada hari surah ini turun. | Sahabat itu bertanya: | “Apa yang turun | daripada Al-Quran | hari ini?”",
 10: "Lalu dibacakan | ayat ini kepadanya. | Dia mengibaskan tangannya | daripada binaan itu, | dan berkata: | “Demi Allah, | aku tidak akan | membina lagi | selama-lamanya, | sedangkan hisab | telah hampir.”",
 11: "Bukan bermakna | kita kena berhenti bekerja. | Tetapi ayat yang sama, | sudah sampai kepada kita. | Apa yang berubah?",
 12: "Rasulullah | sallallahu alaihi wasallam | bersabda: | “Tidak akan berganjak | kedua kaki seorang hamba | pada hari kiamat, | sehingga dia ditanya | tentang umurnya, | pada apa | dihabiskannya. | Tentang ilmunya, | apa yang dilakukannya | dengannya. | Tentang hartanya, | dari mana diperolehnya | dan pada apa | dibelanjakannya. | Dan tentang tubuhnya, | pada apa digunakannya.”",
 13: "Umur. | Ilmu. | Harta. | Tubuh. | Soalannya | sudah diberitahu. | Jawapannya, | sedang kita tulis | hari ini.",
 14: "Dalam Surah Al-Hasyr, | Allah berfirman:",
 15: "Rasulullah | sallallahu alaihi wasallam | pernah membacakan | ayat ini, | ketika datang satu kaum | yang sangat miskin. | Baginda menggalakkan | orang ramai bersedekah, | daripada dinarnya, | dirhamnya, | pakaiannya, | gandumnya, | kurmanya. | Sehingga baginda bersabda: | “Walau dengan | separuh buah kurma.”",
 16: "Jadi hari ini, | kita kira semula. | Tiga, | mohon ampun. | Dua, | baca satu ayat, | dan fahami maknanya. | Satu, | sedekah, | walau sedikit.",
 17: "Sedikit hari ini, | untuk hari esok kita. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
caps = []
for k, L in BARIS.items():
    ws = [w for w in words if w[3] == k - 1]; i = 0
    for line in L.split(' | '):
        m = line.split(); assert [w[2] for w in ws[i:i + len(m)]] == m, (k, line, [w[2] for w in ws[i:i + len(m)]])
        g = ws[i:i + len(m)]; i += len(m); caps.append({"s": g[0][0], "e": g[-1][1], "k": k, "w": [z[:3] for z in g]})
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\n// every spoken word: [start, end, word, babak]\nexport const WORDS = {J([[a, b, w, k + 1] for a, b, w, k in words])};\nexport const CAPTIONS = {J(caps)};\n")
print('silence added in all', round(sum(j[3] for j in JEDA), 2), 'duration', DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
