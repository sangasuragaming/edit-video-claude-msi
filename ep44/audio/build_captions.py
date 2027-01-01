"""EP44: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only: the quiet seconds the script asks for ([Senyap ...]) and the 1.5 seconds of the alarm in babak 15. LEAD is the alarm before the first word.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.0; LEAD = 2.35
S = [
"“Lima minit lagi.” Kita semua pernah sebut ayat ini. Tetapi ada hadis sahih, yang menyebut ayat yang hampir sama. Dan yang menyebutnya, bukan kita.",
"Sabda Rasulullah sallallahu alaihi wasallam: “Syaitan mengikat di belakang kepala seseorang daripada kamu, apabila dia tidur, tiga ikatan. Dia menepuk setiap ikatan: ‘Bagimu malam yang panjang, maka tidurlah.’” Tiga ikatan. Ingat angka itu.",
"Dalam Sahih Al-Bukhari, hadis yang betul-betul selepasnya juga tentang kepala. Tetapi kali ini, bukan ikatan. Batu.",
"Suatu pagi, baginda bercerita tentang mimpi baginda. Baginda dibawa kepada seorang lelaki yang berbaring. Seorang lagi berdiri di sisinya, membawa batu besar. Batu itu dihempap ke kepalanya hingga pecah, lalu bergolek. Apabila batu itu dibawa semula, kepalanya sudah pulih seperti asal. Kemudian, diulang lagi.",
"Siapakah lelaki itu? Baginda diberitahu: “Dia ialah orang yang mengambil Al-Quran lalu meninggalkannya, dan tidur meninggalkan solat fardu.”",
"Al-Quran, dan solat fardu. Hadis ini tidak menyebut Subuh. Tetapi ada satu solat fardu, yang dinamakan dengan nama Al-Quran.",
"“Dirikanlah olehmu sembahyang ketika gelincir matahari hingga waktu gelap malam, dan (dirikanlah) sembahyang subuh sesungguhnya sembahyang subuh itu adalah disaksikan (keistimewaannya).”",
"Dalam teks Arabnya, sembahyang Subuh disebut “Quran al-fajr”. Kata As-Sa’di, ia dinamakan Al-Quran kerana bacaan Al-Quran di dalamnya disyariatkan lebih panjang daripada solat lain.",
"Siapa yang menyaksikannya? Sabda baginda: “Malaikat malam dan malaikat siang berkumpul pada solat Subuh.”",
"Bagaimana kalau kita sudah berusaha, tetapi tertidur juga? Pulang dari Khaibar, baginda berkata kepada Bilal: “Jagakan malam untuk kami.” Bilal solat, kemudian bersandar pada tunggangannya. Lalu dia dikalahkan oleh matanya. Tiada seorang pun bangun, sehingga mereka terkena cahaya matahari.",
"Sabda baginda: “Sesiapa terlupa solat, atau tertidur, maka kafarahnya ialah menunaikannya apabila dia teringat.”",
"Tetapi perhatikan. Sebelum tidur, baginda melantik seseorang untuk berjaga. Malam ini, siapa “Bilal” di rumah kita?",
"Sekarang, kembali kepada tiga ikatan tadi. Sambungan hadis itu: “Jika dia bangun lalu mengingati Allah, terlerai satu ikatan. Jika dia berwuduk, terlerai satu ikatan. Jika dia solat, terlerai satu ikatan. Maka dia berpagi dengan cergas dan baik jiwanya. Jika tidak, dia berpagi dengan buruk jiwanya dan malas.”",
"Ikatan pertama boleh terlerai sebelum kaki kita mencecah lantai. Apabila bangun, baginda mengucapkan: “Segala puji bagi Allah, yang menghidupkan kami setelah mematikan kami, dan kepada-Nya kebangkitan.”",
"Esok, penggera itu akan berbunyi lagi. “Alhamdulillah.”",
"Sebelum Subuh, lampu masjid sudah menyala. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(1, 'Kita', 0, .35), (2, 'Sabda', 0, .25), (2, 'Tiga', 1, 1.05), (3, 'Dalam', 0, .55), (3, 'Batu', 0, .15), (4, 'Suatu', 0, .55), (5, 'Siapakah', 0, .55), (6, 'Al-Quran', 0, .90), (7, 'Dirikanlah', 0, .45), (8, 'Dalam', 0, .90), (9, 'Siapa', 0, .35), (10, 'Bagaimana', 0, .55), (10, 'Pulang', 0, .25), (11, 'Sabda', 0, .60), (12, 'Tetapi', 0, .45), (13, 'Sekarang', 0, .55), (14, 'Ikatan', 0, .55), (15, 'Esok', 0, .50), (15, 'Alhamdulillah', 0, 1.75), (16, 'Sebelum', 0, 1.0)]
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
    f = np.flatnonzero(quiet[a:b]) + a; r = [r for r in np.split(f, np.where(np.diff(f) > 1)[0] + 1) if len(r)]; r = max(r, key=lambda r: (len(r) >= 18) * r[-1] + len(r) * .001); s0, s1 = r[0] / 100, (r[-1] + 1) / 100
    words[i][0] = s1; words[i - 1][1] = min(words[i - 1][1], s0 + .04); potong.append((i, s0 + (s1 - s0) * .5, tambah)); print(f'babak {k} {kata}: pause {s0:.2f}-{s1:.2f} ({s1 - s0:.2f} s) + {tambah:.2f} s = {s1 - s0 + tambah:.2f} s'); assert s1 - s0 > .15
y, last = [], 0
for i, m, tb in potong: m = int(m * R); y += [x[last:m], np.zeros(int(round(tb * R)))]; last = m
x = np.concatenate([*y, x[last:]]); geser = np.zeros(len(words))
for i, m, tb in potong: geser[i:] += tb
for w, g in zip(words, geser): w[0] += g; w[1] += g
words = [[round(a, 2), round(max(b, a + .12), 2), w, k] for a, b, w, k in words]
for q, z in zip(words, words[1:]): q[1] = min(q[1], z[0]) if z[0] > q[0] else q[1]
x = np.concatenate([np.zeros(int(LEAD * R)), x]); words = [[round(a + LEAD, 2), round(b + LEAD, 2), w, k] for a, b, w, k in words]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); y = np.concatenate([x, np.zeros(int((TAIL + 2) * R))])[:int(DUR * R)]; sf.write(ep / 'out' / 'vo.wav', y, R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption. Words that a panel carries in full are left out here
BARIS = {1: "“Lima minit lagi.” | Kita semua pernah | sebut ayat ini. | Tetapi ada hadis sahih, | yang menyebut ayat | yang hampir sama. | Dan yang menyebutnya, | bukan kita.",
 2: "Sabda Rasulullah | sallallahu alaihi wasallam: | “Syaitan mengikat | di belakang kepala | seseorang daripada kamu, | apabila dia tidur, | tiga ikatan. | Dia menepuk | setiap ikatan: | ‘Bagimu malam | yang panjang, | maka tidurlah.’” | Tiga ikatan. | Ingat angka itu.",
 3: "Dalam Sahih Al-Bukhari, | hadis yang betul-betul | selepasnya | juga tentang kepala. | Tetapi kali ini, | bukan ikatan. | Batu.",
 4: "Suatu pagi, | baginda bercerita | tentang mimpi baginda. | Baginda dibawa | kepada seorang lelaki | yang berbaring. | Seorang lagi berdiri | di sisinya, | membawa batu besar. | Batu itu dihempap | ke kepalanya | hingga pecah, | lalu bergolek. | Apabila batu itu | dibawa semula, | kepalanya sudah pulih | seperti asal. | Kemudian, | diulang lagi.",
 5: "Siapakah lelaki itu? | Baginda diberitahu:",
 6: "Al-Quran, | dan solat fardu. | Hadis ini | tidak menyebut Subuh. | Tetapi ada satu | solat fardu, | yang dinamakan | dengan nama Al-Quran.",
 8: "Dalam teks Arabnya, | sembahyang Subuh | disebut “Quran al-fajr”. | Kata As-Sa’di, | ia dinamakan Al-Quran | kerana bacaan Al-Quran | di dalamnya | disyariatkan | lebih panjang | daripada solat lain.",
 9: "Siapa yang | menyaksikannya? | Sabda baginda:",
 10: "Bagaimana kalau | kita sudah berusaha, | tetapi tertidur juga? | Pulang dari Khaibar, | baginda berkata | kepada Bilal: | “Jagakan malam | untuk kami.” | Bilal solat, | kemudian bersandar | pada tunggangannya. | Lalu dia dikalahkan | oleh matanya. | Tiada seorang pun | bangun, | sehingga mereka terkena | cahaya matahari.",
 11: "Sabda baginda:",
 12: "Tetapi perhatikan. | Sebelum tidur, | baginda melantik | seseorang | untuk berjaga. | Malam ini, | siapa “Bilal” | di rumah kita?",
 13: "Sekarang, | kembali kepada | tiga ikatan tadi. | Sambungan hadis itu: | “Jika dia bangun | lalu mengingati Allah, | terlerai satu ikatan. | Jika dia berwuduk, | terlerai satu ikatan. | Jika dia solat, | terlerai satu ikatan. | Maka dia berpagi | dengan cergas | dan baik jiwanya. | Jika tidak, | dia berpagi | dengan buruk jiwanya | dan malas.”",
 14: "Ikatan pertama | boleh terlerai | sebelum kaki kita | mencecah lantai. | Apabila bangun, | baginda mengucapkan:",
 15: "Esok, penggera itu | akan berbunyi lagi. | “Alhamdulillah.”",
 16: "Sebelum Subuh, | lampu masjid | sudah menyala. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
