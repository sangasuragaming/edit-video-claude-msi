"""EP40: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only: the 1.5 quiet seconds the script asks for after babak 2 and babak 17, time to read the references in babak 16, and a breath where the picture changes.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2
S = [
"Telefon berbunyi. Grup keluarga. “Sebarkan kepada sepuluh orang. Jangan biar ia berhenti di tangan anda.” Ibu jari kita, sudah di butang hantar.",
"Berhenti, satu saat. Dari mana datangnya mesej ini?",
"Dalam Surah Luqman, Allah berfirman: “ada di antara manusia orang yang membantah mengenai (sifat-sifat) Allah dengan tidak berdasarkan sebarang pengetahuan atau sebarang petunjuk; dan tidak juga berdasarkan mana-mana Kitab Allah yang menerangi kebenaran.”",
"Kata Ibnu Kathir, Allah mengingatkan makhluk-Nya tentang nikmat-nikmat-Nya. Namun dengan semua itu, ada yang membantah tentang keesaan-Nya, dan pengutusan para rasul.",
"Tiada ilmu. Tiada petunjuk. Tiada kitab yang menerangi. Yang ada, cuma suara yang yakin.",
"Kata Ibnu Asyur, tiga perkara ini merangkumi peringkat memperoleh ilmu. Sama ada bersungguh-sungguh mengusahakannya, menerimanya daripada orang alim, atau menelaah kitab-kitab yang benar.",
"Apa maksud “munir”? Kata Ibnu Asyur, yang menjelaskan kebenaran. Diumpamakan seperti lampu yang bercahaya pada waktu malam.",
"An-Nadr bin Al-Harith pula membandingkan kitab Allah yang menerangi itu, dengan kitab kisah Rustam dan Isfandiar, yang gelap dan batil.",
"Dalam ayat seterusnya, Allah berfirman: “Dan apabila dikatakan kepada mereka (yang ingkar): “Turutlah akan apa yang telah diturunkan oleh Allah” mereka menjawab: “(Tidak), bahkan Kami hanya menurut apa yang Kami dapati datuk nenek kami melakukannya”.”",
"Ayat ini tentang mereka yang menolak wahyu, bukan label untuk ahli grup kita. Tetapi soalannya, elok kita bawa pulang. Apa sandaran kita?",
"Dalam Surah Al-Isra’, Allah berfirman: “Dan janganlah engkau mengikut apa yang engkau tidak mempunyai pengetahuan mengenainya; sesungguhnya pendengaran dan penglihatan serta hati, semua anggota-anggota itu tetap akan ditanya tentang apa yang dilakukannya.”",
"Kata Qatadah: “Jangan kamu berkata, aku lihat, sedangkan kamu tidak melihat. Aku dengar, sedangkan kamu tidak mendengar. Aku tahu, sedangkan kamu tidak tahu. Sesungguhnya Allah akan bertanya kepadamu tentang semua itu.”",
"Rasulullah sallallahu alaihi wasallam bersabda: “Cukuplah seseorang itu dikira berdusta, apabila dia menceritakan semua yang dia dengar.”",
"Sepuluh orang, hantar kepada sepuluh lagi. Sudah seratus telefon berbunyi. Dan belum ada seorang pun yang bertanya.",
"Rasulullah sallallahu alaihi wasallam bersabda: “Sesungguhnya Allah tidak mengambil ilmu dengan mencabutnya daripada hamba-hamba-Nya. Tetapi Dia mengambil ilmu dengan mewafatkan para ulama. Sehingga apabila tiada lagi seorang alim pun, manusia mengambil ketua-ketua yang jahil. Mereka ditanya, lalu memberi fatwa tanpa ilmu. Maka mereka sesat, dan menyesatkan.”",
"Jadi sebelum tekan hantar, semak dahulu. Ada sumbernya? Sudah tanya orang yang tahu? Ada dalam kitab yang muktabar? Termasuk video ini.",
"Belum pasti? Tak perlu sepuluh orang. Biar ia berhenti, di tangan kita.",
"Kalau ada yang nak kita sebarkan hari ini, sebarkanlah kebaikan. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(3, 'Dalam', 0, 1.05), (4, 'Kata', 0, .45), (5, 'Tiada', 0, .30), (6, 'Kata', 0, .35), (7, 'Apa', 0, .35), (8, 'An-Nadr', 0, .35), (9, 'Dalam', 0, .35), (10, 'Ayat', 0, .40), (11, 'Dalam', 0, .45), (12, 'Kata', 0, .35), (13, 'Rasulullah', 0, .35), (14, 'Sepuluh', 0, .35), (15, 'Rasulullah', 0, .40), (16, 'Jadi', 0, .40), (17, 'Belum', 0, 1.55), (18, 'Kalau', 0, 1.15)]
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
BARIS = {1: "Telefon berbunyi. | Grup keluarga. | “Sebarkan kepada | sepuluh orang. | Jangan biar ia | berhenti di tangan anda.” | Ibu jari kita, | sudah di butang hantar.",
 2: "Berhenti, | satu saat. | Dari mana | datangnya mesej ini?",
 3: "Dalam Surah Luqman, | Allah berfirman:",
 4: "Kata Ibnu Kathir, | Allah mengingatkan | makhluk-Nya tentang | nikmat-nikmat-Nya. | Namun | dengan semua itu, | ada yang membantah | tentang keesaan-Nya, | dan pengutusan | para rasul.",
 5: "Tiada ilmu. | Tiada petunjuk. | Tiada kitab | yang menerangi. | Yang ada, | cuma suara yang yakin.",
 6: "Kata Ibnu Asyur, | tiga perkara ini | merangkumi peringkat | memperoleh ilmu. | Sama ada | bersungguh-sungguh | mengusahakannya, | menerimanya | daripada orang alim, | atau menelaah | kitab-kitab yang benar.",
 7: "Apa maksud “munir”? | Kata Ibnu Asyur, | yang menjelaskan | kebenaran. | Diumpamakan | seperti lampu | yang bercahaya | pada waktu malam.",
 8: "An-Nadr bin Al-Harith pula | membandingkan | kitab Allah | yang menerangi itu, | dengan kitab kisah | Rustam dan Isfandiar, | yang gelap dan batil.",
 9: "Dalam ayat seterusnya, | Allah berfirman: | “Dan apabila dikatakan | kepada mereka | (yang ingkar): | “Turutlah akan apa | yang telah diturunkan | oleh Allah” | mereka menjawab:",
 10: "Ayat ini | tentang mereka | yang menolak wahyu, | bukan label | untuk ahli grup kita. | Tetapi soalannya, | elok kita bawa pulang. | Apa sandaran kita?",
 11: "Dalam Surah Al-Isra’, | Allah berfirman:",
 12: "Kata Qatadah: | “Jangan kamu berkata, | aku lihat, | sedangkan kamu | tidak melihat. | Aku dengar, | sedangkan kamu | tidak mendengar. | Aku tahu, | sedangkan kamu | tidak tahu. | Sesungguhnya | Allah akan bertanya | kepadamu tentang | semua itu.”",
 13: "Rasulullah | sallallahu alaihi wasallam | bersabda:",
 14: "Sepuluh orang, | hantar kepada | sepuluh lagi. | Sudah seratus telefon | berbunyi. | Dan belum ada | seorang pun | yang bertanya.",
 15: "Rasulullah | sallallahu alaihi wasallam | bersabda: | “Sesungguhnya Allah | tidak mengambil ilmu | dengan mencabutnya | daripada hamba-hamba-Nya. | Tetapi Dia | mengambil ilmu | dengan mewafatkan | para ulama. | Sehingga apabila | tiada lagi | seorang alim pun, | manusia mengambil | ketua-ketua yang jahil.",
 16: "Jadi sebelum | tekan hantar, | semak dahulu. | Ada sumbernya? | Sudah tanya | orang yang tahu? | Ada dalam kitab | yang muktabar? | Termasuk video ini.",
 17: "Belum pasti? | Tak perlu | sepuluh orang. | Biar ia berhenti, | di tangan kita.",
 18: "Kalau ada | yang nak kita sebarkan | hari ini, | sebarkanlah kebaikan. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
