"""EP45: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only, where the storyboard asks for a quiet moment: the 1.5 seconds of babak 6, the breath after "belum pun sampai" (10), the light that reaches the mat (14).
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 7.6; LEAD = .30
S = [
"Solat tadi… rakaat kedua, kita baca surah apa? Lama juga nak ingat, kan? Bukan kita seorang.",
"Jom kita undur. Daripada salam… sampai sebelum takbir. Bukan untuk menghukum solat sesiapa. Cuma nak cari… di mana hati kita tertinggal.",
"Dalam Surah Al-Mu’minun, Allah berfirman: “Sesungguhnya berjayalah orang-orang yang beriman. Iaitu mereka yang khusyuk dalam sembahyangnya.”",
"Undur. Hujung solat. Eh… ni rakaat tiga, ke empat? Kunci yang hilang dua hari pun, tiba-tiba ingat dalam solat. Sabda Nabi sallallahu alaihi wasallam tentang syaitan: “Dia berkata, ‘Ingat itu, ingat ini,’ tentang perkara yang tidak diingatnya sebelum itu, sehingga seseorang tidak tahu berapa rakaat dia telah solat.”",
"Undur lagi. Rukuk. Sempat tenang… atau sekadar singgah? Seorang lelaki selesai solat, lalu memberi salam kepada Nabi. Sabda baginda: “Kembalilah dan solatlah, kerana sesungguhnya kamu belum solat.” Tiga kali. Lalu baginda mengajarnya, antaranya: “Rukuklah sehingga kamu tenang dalam rukuk.”",
"Lagi. Al-Fatihah. Dalam hadis qudsi, apabila seorang hamba membaca: “Segala puji tertentu bagi Allah, Tuhan yang memelihara dan mentadbirkan sekalian alam,” Allah Taala berfirman: “Hamba-Ku memuji-Ku.” Kita membaca… Allah menjawab. Tadi, kita perasan tak?",
"Lagi. Takbir. Tangan dah diangkat. Tapi hati… tahu tak, sedang menghadap siapa? Sabda baginda tentang ihsan: “Kamu menyembah Allah seolah-olah kamu melihat-Nya. Jika kamu tidak melihat-Nya, maka sesungguhnya Dia melihat kamu.”",
"Sekarang, sebelum takbir. Nabi pernah solat memakai kain bercorak, dan memandang coraknya sekali pandang. Selesai solat, baginda meminta kain itu ditukar: “Kerana ia telah melalaikan aku tadi daripada solatku.” Itu corak kain. Telefon kita, macam mana?",
"Undur sikit lagi. Nasi dah terhidang. Perut pun dah berbunyi. Sabda baginda: “Tiada solat ketika makanan terhidang, dan tidak juga ketika seseorang menahan buang air kecil dan besar.”",
"Kita dah sampai ke permulaan. Hati… tak jumpa juga. Rupanya, ia bukan tertinggal. Ia belum pun sampai.",
"Kata Ibnu Kathir: “Khusyuk dalam solat hanya terhasil bagi orang yang mengosongkan hatinya untuk solat, sibuk dengannya daripada yang lain, dan mengutamakannya atas yang lain. Ketika itu, solat menjadi rehat baginya, dan penyejuk mata.”",
"Sabda baginda: “Wahai Bilal, dirikanlah solat. Rehatkanlah kami dengannya.” Dengannya. Bukan daripadanya.",
"Dalam surah tadi, senarai sifat orang beriman dibuka dengan solat. Tahu apa penutupnya? “Dan mereka yang tetap memelihara sembahyangnya.” Solat juga.",
"Sekejap lagi, azan berbunyi. Kali ini, mula dari sini. Kalau lapar, makan dulu. Senyapkan telefon. Bagi hati sampai dulu. Pesan baginda: “Apabila kamu berdiri dalam solatmu, solatlah seperti solat orang yang mengucapkan selamat tinggal.” Hati dah sampai? Allahu Akbar.",
"Masjid, tempat hati belajar sampai awal. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(6, 'Kita', 0, .45), (11, 'Kata', 0, .80), (14, 'Hati', 1, .60), (14, 'Allahu', 0, .55), (15, 'Masjid', 0, .75)]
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
BARIS = {1: "Solat tadi… | rakaat kedua, | kita baca surah apa? | Lama juga | nak ingat, kan? | Bukan kita seorang.",
 2: "Jom kita undur. | Daripada salam… | sampai sebelum takbir. | Bukan untuk menghukum | solat sesiapa. | Cuma nak cari… | di mana hati kita | tertinggal.",
 3: "Dalam Surah | Al-Mu’minun, | Allah berfirman:",
 4: "Undur. | Hujung solat. | Eh… | ni rakaat tiga, | ke empat? | Kunci yang hilang | dua hari pun, | tiba-tiba ingat | dalam solat. | Sabda Nabi | sallallahu alaihi wasallam | tentang syaitan:",
 5: "Undur lagi. | Rukuk. | Sempat tenang… | atau sekadar singgah? | Seorang lelaki | selesai solat, | lalu memberi salam | kepada Nabi. | Sabda baginda:",
 6: "Lagi. | Al-Fatihah. | Dalam hadis qudsi, | apabila seorang hamba | membaca: | Kita membaca… | Allah menjawab. | Tadi, | kita perasan tak?",
 7: "Lagi. | Takbir. | Tangan dah diangkat. | Tapi hati… | tahu tak, | sedang menghadap siapa? | Sabda baginda | tentang ihsan:",
 8: "Sekarang, | sebelum takbir. | Nabi pernah solat | memakai kain bercorak, | dan memandang coraknya | sekali pandang. | Selesai solat, | baginda meminta | kain itu ditukar: | “Kerana ia telah | melalaikan aku tadi | daripada solatku.” | Itu corak kain. | Telefon kita, | macam mana?",
 9: "Undur sikit lagi. | Nasi dah terhidang. | Perut pun | dah berbunyi. | Sabda baginda:",
 10: "Kita dah sampai | ke permulaan. | Hati… | tak jumpa juga. | Rupanya, | ia bukan tertinggal. | Ia belum pun sampai.",
 11: "Kata Ibnu Kathir:",
 12: "Sabda baginda:",
 13: "Dalam surah tadi, | senarai sifat | orang beriman | dibuka dengan solat. | Tahu apa | penutupnya? | Solat juga.",
 14: "Sekejap lagi, | azan berbunyi. | Kali ini, | mula dari sini. | Kalau lapar, | makan dulu. | Senyapkan telefon. | Bagi hati | sampai dulu. | Pesan baginda: | Allahu Akbar.",
 15: "Masjid, | tempat hati | belajar sampai awal. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
