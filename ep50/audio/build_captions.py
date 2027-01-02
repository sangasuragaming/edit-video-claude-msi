"""EP50: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only, where the picture needs a breath: at the change of babak, after verse 7 (before "Kata Ibnu Kathir"), after the question of babak 11 and before "Jadi".
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 7.4; LEAD = .30
S = [
"Ambil telefon, nak tengok jam je. Dua puluh minit lepas tu… baru letak balik. Eh. Pukul berapa tadi?",
"Duit, sesen pun tak keluar. Tapi dua puluh minit tu… dah tak boleh minta balik. Dalam Al-Quran, ada ayat tentang orang yang membeli. Bukan barang. Yang dibelinya… cerita.",
"Surah Luqman, ayat enam. “Dan ada di antara manusia: orang yang memilih serta membelanjakan hartanya kepada cerita-cerita dan perkara-perkara hiburan yang melalaikan; yang berakibat menyesatkan dirinya dan orang ramai dari ugama Allah dengan tidak berdasarkan sebarang pengetahuan; dan ada pula orang yang menjadikan ugama Allah itu sebagai ejek-ejekan; merekalah orang-orang yang akan beroleh azab yang menghinakan.”",
"Kata Imam At-Tabari, makna membeli yang lebih zahir ialah membeli dengan harga. Qatadah pula berkata: “Demi Allah, boleh jadi dia tidak membelanjakan harta pun padanya. Tetapi membelinya ialah menyukainya. Cukuplah sebagai kesesatan seseorang, apabila dia memilih kata-kata yang batil berbanding kata-kata yang benar, dan apa yang memudaratkan berbanding apa yang bermanfaat.”",
"Apa yang dibeli itu? Lahwal hadith. Ulama tafsir berbeza pendapat. Ibnu Mas’ud bersumpah, ia nyanyian. Ad-Dahhak berkata, ia syirik. At-Tabari memilih makna yang umum: setiap kata-kata yang melalaikan dari jalan Allah, yang Allah atau Rasul-Nya larang mendengarnya. Nyanyian dan syirik termasuk di dalamnya. Soal hukum, kita rujuk ustaz.",
"Ada satu kisah dalam kitab tafsir, walaupun perawinya dipertikai. An-Nadr bin Al-Harith berdagang ke Parsi. Di sana dia membeli cerita-cerita mereka, lalu menceritakannya kepada Quraisy. Katanya: “Muhammad bercerita kepada kamu kisah Ad dan Thamud. Aku pula bercerita kepada kamu kisah Rustam, Isfandiar dan berita raja-raja Parsi.” Mereka seronok dengan ceritanya, dan tidak lagi mendengar Al-Quran.",
"Ayat tujuh. “Dan apabila dibacakan kepadanya ayat-ayat Kami, berpalinglah dia dengan angkuhnya, seoleh-oleh ada penyumbat pada kedua telinganya; maka gembirakanlah dia dengan balasan azab yang tidak terperi sakitnya.” Kata Ibnu Kathir, dia buat-buat pekak, sedangkan dia tidak pekak.",
"Ibnu Kathir memulakan tafsir ayat ini dengan Surah Az-Zumar, ayat dua puluh tiga: “Allah telah menurunkan sebaik-baik perkataan iaitu Kitab Suci Al-Quran.” Satu, cerita yang melalaikan. Satu lagi, sebaik-baik perkataan. Dua-dua… ada dalam telefon yang sama.",
"Dulu, cerita dari Parsi kena tunggu kafilah pulang. Sekarang, cerita datang sendiri. Habis satu… satu lagi. Habis satu… satu lagi. Kita tak rasa pun, yang kita tengah membeli.",
"Nabi sallallahu alaihi wasallam bersabda: “Dua nikmat yang kebanyakan manusia rugi padanya: kesihatan dan masa lapang.” Ulama menerangkan, rugi di sini ialah rugi orang berjual beli. Membeli dengan harga berganda, atau menjual di bawah harga.",
"Tak perlu buang telefon. Cuma esok, sebelum buka aplikasi, tanya dulu. Apa yang aku nak beli ni? Lepas tu, ambil sepuluh minit. Bagi kepada sebaik-baik perkataan. Satu muka surat pun jadi. Jadi… pukul berapa sekarang? Masih sempat.",
"Dan satu lagi, sekejap je. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
S = [s.replace(' - ', ' ') for s in S]  # the dash of the translation is not a word
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(1, 'Eh', 0, .30), (2, 'Duit', 0, .45), (3, 'Surah', 0, .45), (4, 'Kata', 0, .45), (5, 'Apa', 0, .30), (6, 'Ada', 0, .45), (7, 'Ayat', 0, .55), (7, 'Kata', 0, .60), (8, 'Ibnu', 0, .35), (9, 'Dulu', 0, .45), (10, 'Nabi', 0, .45), (11, 'Tak', 0, .45), (11, 'Lepas', 0, .55), (11, 'Jadi', 1, .45), (12, 'Dan', 0, .45)]
norm = lambda w: re.sub(r"[\W_]", "", w.lower())
pecah = lambda a, b, L: (lambda n, c: [[a + (b - a) * c[i] / n, a + (b - a) * c[i + 1] / n, w] for i, w in enumerate(L)])(sum(map(len, L)), [sum(map(len, L[:i])) for i in range(len(L) + 1)])
toks = []; raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]
raw = [q for i, q in enumerate(raw) if not any([norm(x[2]) for x in raw[j:j + 4]] == ['terima', 'kasih', 'kerana', 'menonton'] for j in range(i - 3, i + 1) if j >= 0)]  # whisper writes this line into a silence of babak 6; nobody says it
for a, b, t in raw:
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
BARIS = {1: "Ambil telefon, | nak tengok | jam je. | Dua puluh minit | lepas tu… | baru letak balik. | Eh. | Pukul berapa tadi?",
 2: "Duit, | sesen pun | tak keluar. | Tapi dua puluh | minit tu… | dah tak boleh | minta balik. | Dalam Al-Quran, | ada ayat tentang | orang yang membeli. | Bukan barang. | Yang dibelinya… | cerita.",
 3: "Surah Luqman, | ayat enam.",
 4: "Kata Imam At-Tabari, | makna membeli | yang lebih zahir | ialah membeli | dengan harga. | Qatadah pula berkata: | “Demi Allah, | boleh jadi dia | tidak membelanjakan | harta pun padanya. | Tetapi membelinya | ialah menyukainya. | Cukuplah sebagai | kesesatan seseorang, | apabila dia memilih | kata-kata yang batil | berbanding | kata-kata yang benar, | dan apa yang | memudaratkan | berbanding apa | yang bermanfaat.”",
 5: "Apa yang | dibeli itu? | Lahwal hadith. | Ulama tafsir | berbeza pendapat. | Ibnu Mas’ud bersumpah, | ia nyanyian. | Ad-Dahhak berkata, | ia syirik. | At-Tabari memilih | makna yang umum: | setiap kata-kata | yang melalaikan | dari jalan Allah, | yang Allah | atau Rasul-Nya | larang mendengarnya. | Nyanyian dan syirik | termasuk di dalamnya. | Soal hukum, | kita rujuk ustaz.",
 6: "Ada satu kisah | dalam kitab tafsir, | walaupun perawinya | dipertikai. | An-Nadr bin Al-Harith | berdagang ke Parsi. | Di sana dia membeli | cerita-cerita mereka, | lalu menceritakannya | kepada Quraisy. | Katanya: | “Muhammad bercerita | kepada kamu kisah | Ad dan Thamud. | Aku pula bercerita | kepada kamu kisah | Rustam, Isfandiar | dan berita | raja-raja Parsi.” | Mereka seronok | dengan ceritanya, | dan tidak lagi | mendengar Al-Quran.",
 7: "Ayat tujuh. | Kata Ibnu Kathir, | dia buat-buat pekak, | sedangkan dia | tidak pekak.",
 8: "Ibnu Kathir memulakan | tafsir ayat ini dengan | Surah Az-Zumar, | ayat dua puluh tiga: | Satu, | cerita yang melalaikan. | Satu lagi, | sebaik-baik perkataan. | Dua-dua… | ada dalam telefon | yang sama.",
 9: "Dulu, | cerita dari Parsi | kena tunggu | kafilah pulang. | Sekarang, | cerita datang sendiri. | Kita tak rasa pun, | yang kita tengah | membeli.",
 10: "Nabi sallallahu | alaihi wasallam | bersabda: | Ulama menerangkan, | rugi di sini | ialah rugi orang | berjual beli. | Membeli dengan | harga berganda, | atau menjual | di bawah harga.",
 11: "Tak perlu | buang telefon. | Cuma esok, | sebelum buka aplikasi, | tanya dulu. | Lepas tu, | ambil sepuluh minit. | Bagi kepada | sebaik-baik perkataan. | Satu muka surat | pun jadi. | Jadi… | pukul berapa sekarang? | Masih sempat.",
 12: "Dan satu lagi, | sekejap je. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
caps = []
for k, L in BARIS.items():
    ws = [w for w in words if w[3] == k - 1]; i = 0
    for line in L.split(' | '):
        m = line.split(); i = next(n for n in range(i, len(ws)) if [w[2] for w in ws[n:n + len(m)]] == m)
        g = ws[i:i + len(m)]; i += len(m); caps.append({"s": g[0][0], "e": g[-1][1], "k": k, "w": [z[:3] for z in g]})
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\n// every spoken word: [start, end, word, babak]\nexport const WORDS = {J([[a, b, w, k + 1] for a, b, w, k in words])};\nexport const CAPTIONS = {J(caps)};\n")
print('silence added in all', round(sum(j[3] for j in JEDA), 2), 'duration', DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
