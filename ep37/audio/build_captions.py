"""EP37: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
The attached file (196.75 s) is the approved take without its lengthened pauses; the storyboard lists the approved start of every babak ("Masa sebenar voiceover", 3:35). MULA holds those times:
silence is added inside the natural pause before each of them, and nowhere else, so that the voice starts exactly there. The 3 quiet seconds of babak 16 come from the same table.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2
S = [
"Satu hari suntuk, kita membersihkan rumah. Pernah terfikir tak, mungkin kita yang sedang dibersihkan?",
"Meja sudah dilap. Pinggan sudah dicuci. Lantai sudah disapu. Esok, semuanya kotor semula.",
"Bila orang tanya, buat apa hari ini? Kita pun jawab: tak ada apa-apa.",
"Dalam Sahih Al-Bukhari, Rasulullah sallallahu alaihi wasallam bersabda: “Tidaklah seorang Muslim ditimpa kepenatan, kesakitan, kerisauan, kesedihan, gangguan atau kesesakan hati,”",
"“hatta duri yang mencucuknya, melainkan Allah menghapuskan dengannya sebahagian daripada kesalahan-kesalahannya.”",
"Dalam senarai itu, ada sakit. Ada sedih. Dan ada penat. Meja mungkin kotor semula. Tetapi penat mengelapnya tidak hilang begitu sahaja.",
"Nabi Musa alaihissalam pun pernah menyebut penatnya. Surah Al-Kahfi, ayat enam puluh dua. “Setelah mereka melampaui (tempat itu), berkatalah Nabi Musa kepada temannya: Bawalah makan tengah hari kita sebenarnya kita telah mengalami penat lelah dalam perjalanan kita ini.”",
"Nabi Musa penat dalam perjalanan. Penat kita pula, menuju ke mana?",
"Surah Al-Insyirah, ayat tujuh dan lapan. “Kemudian apabila engkau telah selesai (daripada sesuatu amal soleh), maka bersungguh-sungguhlah engkau berusaha (mengerjakan amal soleh yang lain). Dan kepada Tuhanmu sahaja hendaklah engkau memohon (apa yang engkau gemar dan ingini).”",
"Tetapi bagaimana, kalau badan sudah tak larat? Dalam Sahih Al-Bukhari, Ali radiallahu anhu menceritakan: “Fatimah datang kepada Nabi sallallahu alaihi wasallam, mengadu kepadanya tentang apa yang dialami tangannya akibat batu kisar.” Beliau meminta seorang khadam.",
"Baginda datang ke rumah mereka, lalu bersabda: “Mahukah aku tunjukkan kepada kamu berdua sesuatu yang lebih baik daripada apa yang kamu berdua minta? Apabila kamu berdua telah berbaring, atau menuju ke tempat tidur,”",
"“bertasbihlah tiga puluh tiga kali, bertahmidlah tiga puluh tiga kali, dan bertakbirlah tiga puluh empat kali. Itu lebih baik bagi kamu berdua daripada seorang khadam.”",
"Dan di rumah baginda sendiri? Aisyah radiallahu anha berkata: “Baginda berkhidmat kepada keluarganya. Apabila tiba waktu solat, baginda bangun untuk solat.”",
"Jadi kalau malam ini orang lain yang penat, ambil kain itu daripada tangannya.",
"Dan di syurga nanti, penat itu tiada lagi. Kata ahli syurga, dalam Surah Fatir, ayat tiga puluh lima: “Tuhan yang telah menempatkan kami di tempat tinggal yang kekal, dengan limpah kurniaNya semata-mata. Kami tidak akan merasa penat lelah di situ, dan Kami juga di situ tidak akan merasa letih lesu.”",
"Malam ini, sidai kain itu. Basuh tangan. Kemudian, sambil berbaring. Subhanallah. Alhamdulillah. Allahu akbar.",
"Rumah mungkin kotor semula esok. Semoga malam ini, kita yang lebih bersih.",
"Dan untuk rumah Allah yang kita jaga bersama, jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# the approved start times ("Masa sebenar voiceover" in the storyboard): babak, first word, which one of that word, seconds
MULA = [(2, 'Meja', 0, 8.3), (3, 'Bila', 0, 16.4), (4, 'Dalam', 0, 22.1), (4, 'Tidaklah', 0, 27.4), (5, 'hatta', 0, 36.4), (6, 'Dalam', 0, 45.1), (6, 'Meja', 0, 50.5), (7, 'Nabi', 0, 56.8), (7, 'Setelah', 0, 62.9), (8, 'Nabi', 0, 74.8),
 (9, 'Surah', 0, 80.7), (9, 'Kemudian', 0, 84.2), (10, 'Tetapi', 0, 99.5), (10, 'Dalam', 0, 103.2), (11, 'Baginda', 0, 118.0), (11, 'Mahukah', 0, 121.4), (12, 'bertasbihlah', 0, 131.7), (13, 'Dan', 0, 143.5), (13, 'Aisyah', 0, 145.7), (14, 'Jadi', 0, 154.5),
 (15, 'Dan', 0, 160.4), (15, 'Tuhan', 0, 168.9), (16, 'Malam', 0, 183.6), (16, 'Subhanallah', 0, 190.7), (16, 'Alhamdulillah', 0, 193.1), (16, 'Allahu', 0, 195.3), (17, 'Rumah', 0, 199.7), (18, 'Dan', 0, 206.5)]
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
# silence is added inside the pause before every approved start. Before the verse of babak 15 the pause of the file is already long enough: the voice starts .09 s after the listed time and nothing is cut
potong, dah = [], 0.
for k, kata, n, T in MULA:
    i = [i for i, w in enumerate(words) if w[3] == k - 1 and norm(w[2]) == norm(kata)][n]; a, b = max(0, int((words[i][0] - 1.3) * 100)), int((words[i][0] + .12) * 100)
    r = [r for r in np.split(np.flatnonzero(quiet[a:b]) + a, np.where(np.diff(np.flatnonzero(quiet[a:b])) > 1)[0] + 1) if len(r)]; r = max(r, key=lambda r: (len(r) >= 18) * r[-1] + len(r) * .001); s0, s1 = r[0] / 100, (r[-1] + 1) / 100
    words[i][0] = s1; words[i - 1][1] = min(words[i - 1][1], s0 + .04); tambah = round(T - s1 - dah, 2); assert tambah >= -.12, (k, kata, s1 + dah, T); tambah = max(0, tambah); potong.append((i, s0 + (s1 - s0) * .5, tambah)); print(f'babak {k} {kata}: pause {s0:.2f}-{s1:.2f} ({s1 - s0:.2f} s) + {tambah:.2f} s -> {s1 + dah + tambah:.2f}'); dah = round(dah + tambah, 2)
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
BARIS = {1: "Satu hari suntuk, | kita membersihkan | rumah. | Pernah terfikir tak, | mungkin kita | yang sedang | dibersihkan?",
 2: "Meja sudah dilap. | Pinggan sudah dicuci. | Lantai sudah disapu. | Esok, | semuanya | kotor semula.",
 3: "Bila orang tanya, | buat apa hari ini? | Kita pun jawab: | tak ada apa-apa.",
 4: "Dalam Sahih Al-Bukhari, | Rasulullah | sallallahu alaihi | wasallam bersabda:",
 6: "Dalam senarai itu, | ada sakit. | Ada sedih. | Dan ada penat. | Meja mungkin | kotor semula. | Tetapi penat | mengelapnya | tidak hilang | begitu sahaja.",
 7: "Nabi Musa | alaihissalam | pun pernah menyebut | penatnya. | Surah Al-Kahfi, | ayat enam puluh dua.",
 8: "Nabi Musa penat | dalam perjalanan. | Penat kita pula, | menuju ke mana?",
 9: "Surah Al-Insyirah, | ayat tujuh dan lapan.",
 10: "Tetapi bagaimana, | kalau badan | sudah tak larat? | Dalam Sahih Al-Bukhari, | Ali radiallahu anhu | menceritakan:",
 11: "Baginda datang | ke rumah mereka, | lalu bersabda:",
 13: "Dan di rumah | baginda sendiri? | Aisyah | radiallahu anha | berkata:",
 14: "Jadi kalau malam ini | orang lain yang penat, | ambil kain itu | daripada tangannya.",
 15: "Dan di syurga nanti, | penat itu tiada lagi. | Kata ahli syurga, | dalam Surah Fatir, | ayat tiga puluh lima:",
 16: "Malam ini, | sidai kain itu. | Basuh tangan. | Kemudian, | sambil berbaring.",
 17: "Rumah mungkin | kotor semula esok. | Semoga malam ini, | kita yang lebih bersih.",
 18: "Dan untuk rumah Allah | yang kita jaga bersama, | jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
