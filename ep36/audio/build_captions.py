"""EP36: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
The attached file (189.2 s) is the approved take without its lengthened pauses; the storyboard lists the approved start of every babak (3:28). MULA holds those times:
silence is added inside the natural pause before each of them, and nowhere else, so that the voice starts exactly there. The 3 quiet seconds of babak 17 come from the same table.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2
S = [
"Telefon kita disambung ke skrin besar. Semua orang sedang memandang. Tiba-tiba, masuk satu mesej.",
"Laju tangan kita mencabut wayar. Sebab ada perkara yang kita tak sanggup orang lain baca.",
"Tetapi akan tiba satu hari. Pada hari itu, tiada wayar untuk dicabut.",
"Surah Al-Haqqah, ayat lapan belas. “Pada hari itu, kamu semua dihadapkan (untuk hitungan amal); tidak ada sesuatu pun yang tersembunyi (kepada Allah) dari perkara-perkara kamu yang tersembunyi.”",
"Kata Ibnu Kathir, kamu dihadapkan “kepada Yang Maha Mengetahui rahsia dan bisikan, yang tidak tersembunyi bagi-Nya sesuatu pun daripada urusan kamu.”",
"Lalu, bagaimana dengan orang mukmin? Dalam Sahih Al-Bukhari, daripada Ibnu Umar, Rasulullah sallallahu alaihi wasallam bersabda: “Sesungguhnya Allah mendekatkan orang mukmin, lalu meletakkan lindungan-Nya ke atasnya dan menutupinya.”",
"“Lalu Dia berfirman: Adakah kamu tahu dosa ini? Adakah kamu tahu dosa ini? Maka dia menjawab: Ya, wahai Tuhanku.”",
"“Sehingga apabila Dia telah membuatnya mengakui dosa-dosanya, dan dia melihat dalam dirinya bahawa dia telah binasa,”",
"“Dia berfirman: Aku telah menutupinya bagimu di dunia, dan Aku mengampunkannya untukmu pada hari ini. Lalu dia diberikan kitab kebaikannya.”",
"Ibnu Kathir membawakan hadis ini ketika mentafsirkan ayat yang seterusnya. “Maka sesiapa yang diberikan menerima Kitab amalnya dengan tangan kanannya, maka ia akan berkata (dengan sukacitanya kepada sesiapa yang ada di sisinya): Nah! Bacalah kamu Kitab amalku ini.”",
"Dahulu, kita tak sanggup orang lain baca. Hari itu, dia sendiri yang berkata: bacalah. Kerana kitab itu, kata As-Sa’di, membawa khabar gembira tentang “syurga, pelbagai kemuliaan, keampunan dosa, dan penutupan aib.”",
"Jadi kalau hari ini orang masih memandang kita baik, itu bukan kerana kita pandai menyorok. Allah yang masih menutup.",
"Sebab itu Rasulullah sallallahu alaihi wasallam mengingatkan: “Setiap umatku dimaafkan, kecuali orang yang berterang-terangan. Dan antara perbuatan tidak tahu malu ialah seseorang melakukan suatu perbuatan pada waktu malam, kemudian tiba waktu pagi sedangkan Allah telah menutupinya,”",
"“lalu dia berkata: Wahai si fulan, semalam aku telah melakukan begini dan begini. Sedangkan dia bermalam dalam keadaan Tuhannya menutupinya, dan pada waktu pagi dia menyingkap penutup Allah daripada dirinya.”",
"Hari ini, untuk menyingkapnya, cukup satu butang. Kongsi.",
"Dan kalau yang masuk ke telefon kita itu, aib orang lain? Sabda Rasulullah sallallahu alaihi wasallam: “Sesiapa yang menutup (aib) seorang Muslim, Allah akan menutup (aib)nya pada hari kiamat.”",
"Malam ini, sebelum letak telefon. Dosa sendiri, bawa kepada Allah dengan taubat. Aib orang lain, biar berhenti di tangan kita.",
"Allah sudah menutupnya. Jangan tangan kita yang membukanya.",
"Dan dengan telefon yang sama, jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# the approved start times ("Masa sebenar voiceover" in the storyboard): babak, first word, which one of that word, seconds
MULA = [(2, 'Laju', 0, 8.1), (3, 'Tetapi', 0, 14.5), (4, 'Surah', 0, 20.8), (4, 'Pada', 0, 23.7), (5, 'Kata', 0, 34.6), (6, 'Lalu', 0, 45.2), (6, 'Sesungguhnya', 0, 53.7), (7, 'Lalu', 0, 61.2), (8, 'Sehingga', 0, 69.9), (9, 'Dia', 0, 77.8), (9, 'Lalu', 0, 85.0),
 (10, 'Ibnu', 0, 89.1), (10, 'Maka', 0, 93.9), (11, 'Dahulu', 0, 107.5), (11, 'Kerana', 0, 114.2), (12, 'Jadi', 0, 123.4), (13, 'Sebab', 0, 130.8), (13, 'Setiap', 0, 134.9), (14, 'lalu', 0, 148.8), (15, 'Hari', 0, 162.5), (15, 'Kongsi', 0, 166.7), (16, 'Dan', 0, 168.7), (16, 'Sesiapa', 0, 175.9),
 (17, 'Malam', 0, 182.6), (17, 'Aib', 0, 191.3), (18, 'Allah', 0, 195.5), (19, 'Dan', 0, 200.3)]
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
        print('joined', [x[2] for x in toks[i0:i1]], 'script', [w for _, w in script[j0:j1]]); assert i1 > i0 and j1 > j0, (toks[i0 - 2:i1 + 2], script[j0 - 2:j1 + 2])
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
# silence is added inside the pause before every approved start
potong, dah = [], 0.
for k, kata, n, T in MULA:
    i = [i for i, w in enumerate(words) if w[3] == k - 1 and norm(w[2]) == norm(kata)][n]; a, b = max(0, int((words[i][0] - 1.3) * 100)), int((words[i][0] + .12) * 100)
    r = [r for r in np.split(np.flatnonzero(quiet[a:b]) + a, np.where(np.diff(np.flatnonzero(quiet[a:b])) > 1)[0] + 1) if len(r)]; r = max(r, key=lambda r: (len(r) >= 18) * r[-1] + len(r) * .001); s0, s1 = r[0] / 100, (r[-1] + 1) / 100
    words[i][0] = s1; words[i - 1][1] = min(words[i - 1][1], s0 + .04); tambah = round(T - s1 - dah, 2); assert tambah >= -.02, (k, kata, s1 + dah, T); tambah = max(0, tambah); potong.append((i, s0 + (s1 - s0) * .5, tambah)); print(f'babak {k} {kata}: pause {s0:.2f}-{s1:.2f} ({s1 - s0:.2f} s) + {tambah:.2f} s -> {s1 + dah + tambah:.2f}'); dah = round(dah + tambah, 2)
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
BARIS = {1: "Telefon kita | disambung | ke skrin besar. | Semua orang | sedang memandang. | Tiba-tiba, | masuk satu mesej.",
 2: "Laju tangan kita | mencabut wayar. | Sebab ada perkara | yang kita tak sanggup | orang lain baca.",
 3: "Tetapi akan tiba | satu hari. | Pada hari itu, | tiada wayar | untuk dicabut.",
 4: "Surah Al-Haqqah, | ayat lapan belas.",
 5: "Kata Ibnu Kathir, | kamu dihadapkan | “kepada Yang Maha | Mengetahui rahsia | dan bisikan, | yang tidak tersembunyi | bagi-Nya | sesuatu pun daripada | urusan kamu.”",
 6: "Lalu, bagaimana | dengan orang mukmin? | Dalam Sahih Al-Bukhari, | daripada Ibnu Umar, | Rasulullah | sallallahu alaihi | wasallam bersabda:",
 10: "Ibnu Kathir membawakan | hadis ini | ketika mentafsirkan | ayat yang seterusnya.",
 11: "Dahulu, | kita tak sanggup | orang lain baca. | Hari itu, | dia sendiri | yang berkata: | bacalah. | Kerana kitab itu, | kata As-Sa’di, | membawa khabar gembira | tentang “syurga, | pelbagai kemuliaan, | keampunan dosa, | dan penutupan aib.”",
 12: "Jadi kalau hari ini | orang masih memandang | kita baik, | itu bukan kerana | kita pandai menyorok. | Allah yang | masih menutup.",
 13: "Sebab itu Rasulullah | sallallahu alaihi | wasallam mengingatkan:",
 15: "Hari ini, | untuk menyingkapnya, | cukup satu butang. | Kongsi.",
 16: "Dan kalau yang masuk | ke telefon kita itu, | aib orang lain? | Sabda Rasulullah | sallallahu alaihi | wasallam:",
 17: "Malam ini, | sebelum letak telefon. | Dosa sendiri, | bawa kepada Allah | dengan taubat. | Aib orang lain, | biar berhenti | di tangan kita.",
 18: "Allah sudah | menutupnya. | Jangan tangan kita | yang membukanya.",
 19: "Dan dengan telefon | yang sama, | jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
caps = []
for k, L in BARIS.items():
    ws = [w for w in words if w[3] == k - 1]; i = 0
    for line in L.split(' | '):
        m = line.split(); assert [w[2] for w in ws[i:i + len(m)]] == m, (k, line, [w[2] for w in ws[i:i + len(m)]])
        g = ws[i:i + len(m)]; i += len(m); caps.append({"s": g[0][0], "e": g[-1][1], "k": k, "w": [z[:3] for z in g]})
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\n// every spoken word: [start, end, word, babak]\nexport const WORDS = {J([[a, b, w, k + 1] for a, b, w, k in words])};\nexport const CAPTIONS = {J(caps)};\n")
print('silence added in all', dah, 'duration', DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
