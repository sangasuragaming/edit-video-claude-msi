"""EP41: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
LEAD is the moment the door is slammed, before the first word. JEDA adds silence inside natural pauses only: the quiet seconds the script asks for after babak 2, 12, 14 and 16, and a breath where the picture changes.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2; LEAD = .80
S = [
"Pintu dihempas. Kuat. Mak tak marah. Dia cuma kata, “Nasi ada, bawah tudung saji.”",
"Satu pintu tertutup, di depan mukanya. Tetapi Al-Quran menceritakan pintu-pintu yang lain.",
"Dalam Surah Ar-Ra’d, Allah berfirman: “Dan orang-orang yang sabar kerana mengharapkan keredaan Tuhan mereka semata-mata, dan mendirikan sembahyang, serta mendermakan dari apa yang Kami kurniakan kepada mereka, secara bersembunyi atau secara terbuka; dan mereka pula menolak kejahatan dengan cara yang baik; mereka itu semuanya adalah disediakan baginya balasan yang sebaik-baiknya pada hari akhirat.”",
"Kata As-Sa’di, inilah sabar yang bermanfaat: seorang hamba menahan dirinya, kerana mencari keredaan Tuhannya. Adapun sabar yang matlamatnya sekadar menunjukkan ketabahan, dan berakhir dengan rasa bangga, itu boleh datang daripada orang baik dan orang jahat.",
"Kata Ibnu Kathir, apabila seseorang menyakiti mereka, mereka membalasnya dengan yang indah. Dengan sabar, tahan menanggung, berlapang dada, dan memaafkan.",
"Tetapi orang yang dizalimi tidak berdosa membela dirinya. Itu kata Ibnu Kathir, dalam tafsir Surah Asy-Syura.",
"Lalu Allah menyebut kesudahan mereka: “Iaitu Syurga yang kekal yang mereka akan memasukinya bersama-sama orang-orang yang mengerjakan amal soleh dari ibu bapa mereka dan isteri-isteri mereka serta anak-anak mereka;”",
"Kata Ibnu Kathir, mereka dihimpunkan dengan orang-orang yang mereka sayang, daripada kalangan orang beriman yang layak memasuki syurga, supaya sejuk mata mereka. Sehingga darjat yang rendah diangkat ke darjat yang tinggi, tanpa mengurangkan darjat yang tinggi itu. Semuanya kurnia dan ihsan daripada Allah.",
"Kata Ibnu Asyur, perkataan bapa-bapa dalam ayat ini merangkumi para ibu.",
"Kemudian, pintu-pintu itu. Firman Allah: “sedang malaikat-malaikat pula akan masuk kepada mereka dari tiap-tiap pintu.”",
"Kata Ibnu Asyur, ini kiasan tentang banyaknya kunjungan malaikat kepada mereka. Tiada satu pun pintu di rumah mereka, melainkan ada malaikat yang masuk melaluinya.",
"Dalam ayat seterusnya, para malaikat itu, “(Memberi hormat dengan berkata): “Selamat sejahteralah kamu berpanjangan, disebabkan kesabaran kamu. Maka amatlah baiknya balasan amal kamu di dunia dahulu.””",
"Rasulullah sallallahu alaihi wasallam bersabda: “Yang pertama masuk syurga daripada makhluk Allah ialah orang-orang fakir Muhajirin, yang dengan mereka dikawal sempadan-sempadan, dan dengan mereka dihindarkan perkara-perkara yang dibenci. Seorang daripada mereka mati, sedangkan hajatnya masih di dalam dadanya, tidak mampu dia menunaikannya.” Di hujung hadis ini, baginda bersabda: “Maka para malaikat datang kepada mereka ketika itu, lalu masuk menemui mereka dari setiap pintu.” Dengan salam yang sama.",
"Bukan pangkat yang disebut. Bukan harta. Yang disebut, kesabaran mereka.",
"Kita tidak tahu kesudahan sesiapa. Tetapi amalannya sudah disebut. Sabar. Sembahyang. Derma. Dan menolak yang buruk dengan yang baik. Semuanya boleh bermula di rumah, malam ini.",
"Pintu yang dihempas tadi, terbuka perlahan. “Mak… maaf.” Mak senyum. “Dah makan?”",
"Dan ada sebuah rumah lagi, yang pintunya terbuka untuk kita semua. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(3, 'Dalam', 0, 1.35), (4, 'Kata', 0, .50), (5, 'Kata', 0, .50), (6, 'Tetapi', 0, .45), (7, 'Lalu', 0, .45), (8, 'Kata', 0, .45), (9, 'Kata', 0, .40), (10, 'Kemudian', 0, .50), (11, 'Kata', 0, .45), (12, 'Dalam', 0, .45), (13, 'Rasulullah', 0, 1.0), (14, 'Bukan', 0, .55), (15, 'Kita', 0, .85), (16, 'Pintu', 0, .50), (17, 'Dan', 0, 1.55)]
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
x = np.concatenate([np.zeros(int(LEAD * R)), x]); words = [[round(a + LEAD, 2), round(b + LEAD, 2), w, k] for a, b, w, k in words]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); y = np.concatenate([x, np.zeros(int((TAIL + 2) * R))]); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption. Words that a panel carries in full are left out here
BARIS = {1: "Pintu dihempas. | Kuat. | Mak tak marah. | Dia cuma kata, | “Nasi ada, | bawah tudung saji.”",
 2: "Satu pintu tertutup, | di depan mukanya. | Tetapi Al-Quran | menceritakan | pintu-pintu yang lain.",
 3: "Dalam Surah Ar-Ra’d, | Allah berfirman:",
 4: "Kata As-Sa’di, | inilah sabar | yang bermanfaat: | seorang hamba | menahan dirinya, | kerana mencari | keredaan Tuhannya. | Adapun sabar | yang matlamatnya | sekadar menunjukkan | ketabahan, | dan berakhir | dengan rasa bangga, | itu boleh datang | daripada orang baik | dan orang jahat.",
 5: "Kata Ibnu Kathir, | apabila seseorang | menyakiti mereka, | mereka membalasnya | dengan yang indah. | Dengan sabar, | tahan menanggung, | berlapang dada, | dan memaafkan.",
 6: "Tetapi orang | yang dizalimi | tidak berdosa | membela dirinya. | Itu kata Ibnu Kathir, | dalam tafsir | Surah Asy-Syura.",
 7: "Lalu Allah menyebut | kesudahan mereka:",
 8: "Kata Ibnu Kathir, | mereka dihimpunkan | dengan orang-orang | yang mereka sayang, | daripada kalangan | orang beriman | yang layak | memasuki syurga, | supaya sejuk | mata mereka. | Sehingga darjat | yang rendah | diangkat ke darjat | yang tinggi, | tanpa mengurangkan | darjat yang tinggi itu. | Semuanya | kurnia dan ihsan | daripada Allah.",
 9: "Kata Ibnu Asyur, | perkataan bapa-bapa | dalam ayat ini | merangkumi para ibu.",
 10: "Kemudian, | pintu-pintu itu. | Firman Allah:",
 11: "Kata Ibnu Asyur, | ini kiasan tentang | banyaknya kunjungan | malaikat | kepada mereka. | Tiada satu pun pintu | di rumah mereka, | melainkan | ada malaikat | yang masuk melaluinya.",
 12: "Dalam ayat seterusnya, | para malaikat itu,",
 13: "Rasulullah | sallallahu alaihi wasallam | bersabda: | “Yang pertama | masuk syurga | daripada makhluk Allah | ialah orang-orang | fakir Muhajirin, | yang dengan mereka | dikawal | sempadan-sempadan, | dan dengan mereka | dihindarkan | perkara-perkara | yang dibenci. | Seorang daripada mereka mati, | sedangkan hajatnya | masih di dalam dadanya, | tidak mampu | dia menunaikannya.” | Di hujung hadis ini, | baginda bersabda: | “Maka para malaikat | datang kepada mereka | ketika itu, | lalu masuk | menemui mereka | dari setiap pintu.” | Dengan salam | yang sama.",
 14: "Bukan pangkat | yang disebut. | Bukan harta. | Yang disebut, | kesabaran mereka.",
 15: "Kita tidak tahu | kesudahan sesiapa. | Tetapi amalannya | sudah disebut. | Sabar. | Sembahyang. | Derma. | Dan menolak | yang buruk | dengan yang baik. | Semuanya boleh | bermula di rumah, | malam ini.",
 16: "Pintu yang dihempas tadi, | terbuka perlahan. | “Mak… maaf.” | Mak senyum. | “Dah makan?”",
 17: "Dan ada | sebuah rumah lagi, | yang pintunya terbuka | untuk kita semua. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
