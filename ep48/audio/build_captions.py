"""EP48: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only, where the script asks for [pause] or [long pause] and the recording is shorter: before "Tak ada satu pun" (1), after the question (1), at the change of babak, before "Mendustakan" (7), before "Tetapi" (8), before "Mereka beriman" (9).
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 7.4; LEAD = .30
S = [
"Bayangkan awak jumpa satu gua. Depan pintunya, penuh jejak kaki. Semuanya masuk. Tak ada satu pun… yang keluar. Awak nak masuk?",
"Mestilah tak nak, kan. Kita tak perlu tengok apa yang ada kat dalam. Jejak tu pun dah cukup. Dalam Al-Quran pun, ada jejak. Jejak orang yang lalu sebelum kita. Cuma kadang-kadang… kita baca, kita tutup, dan kita jalan terus.",
"Surah Al-Mulk, ayat lapan belas. “Dan demi sesungguhnya! orang-orang kafir yang terdahulu daripada mereka telah mendustakan rasul-rasulnya lalu mereka dibinasakan; dengan yang demikian, perhatikanlah bagaimana buruknya kesan kemurkaan-Ku.”",
"Siapa yang sebelum mereka? Kata Ibnu Asyur, orang Arab tahu kesan kaum Aad dan Thamud, dan cerita kaum Nabi Nuh, kaum Nabi Lut, dan penduduk Ar-Rass. Jejak tu… mereka kenal.",
"Kaum Nabi Lut dihujani batu dari langit. Ada pula yang dibenamkan ke dalam bumi. Dua amaran dalam ayat enam belas dan tujuh belas, pernah berlaku.",
"Satu hari, Rasulullah sallallahu alaihi wasallam lalu di Al-Hijr, kawasan kaum Thamud. Baginda bersabda: “Janganlah kamu memasuki tempat yang penghuninya diseksa kecuali dalam keadaan kamu menangis. Jika tidak mampu menangis maka janganlah kamu memasukinya supaya kamu tidak ditimpa musibah yang pernah menimpa mereka.” Dalam riwayat lain, baginda menutup kepala, dan mempercepatkan perjalanan, sehingga melepasi lembah itu.",
"Ayat ini dikuatkan dengan dua penegasan. Kata Ibnu Asyur, seolah-olah ada yang menyangka umat dahulu dihukum tanpa sebab. Sebabnya satu. Mendustakan.",
"Kata Ibnu Asyur lagi, Allah beralih daripada bercakap dengan mereka, kepada bercakap tentang mereka. Tanda kemurkaan. Tetapi peringatan tidak dihentikan. Supaya mereka sedar, Allah tidak pernah menahan nasihat.",
"Sekarang, tengok semula pintu gua tadi. Ada satu kumpulan jejak… yang lain. Sampai betul-betul depan pintu, mereka berpatah balik. Mereka beriman. Surah Yunus, ayat sembilan puluh lapan. “Hanya kaum Nabi Yunus sahaja yang telah berbuat demikian - ketika mereka beriman, Kami elakkan azab sengsara yang membawa kehinaan dalam kehidupan dunia dari menimpa mereka, dan Kami berikan mereka menikmati kesenangan sehingga ke suatu masa yang Kami tentukan.”",
"Sejarah bukan sekadar cerita. Ia cermin. Hari ini, baca satu kisah umat terdahulu dalam Al-Quran. Kemudian tanya diri, adakah saya serupa? Kalau serupa… berhenti dulu. Selagi masih bernafas, kita masih boleh berpatah balik.",
"Masjid pun tempat orang berpatah balik. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
S = [s.replace(' - ', ' ') for s in S]  # the dash of the translation is not a word
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(1, 'Tak', 0, .25), (2, 'Mestilah', 0, .95), (3, 'Surah', 0, .60), (4, 'Siapa', 0, .50), (5, 'Kaum', 0, .40), (6, 'Satu', 0, .40), (7, 'Ayat', 0, .70), (7, 'Mendustakan.', 0, .35), (8, 'Kata', 0, .65), (8, 'Tetapi', 0, .50), (9, 'Sekarang,', 0, .60), (9, 'Mereka', 1, .45), (10, 'Sejarah', 0, .50), (11, 'Masjid', 0, .70)]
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
BARIS = {1: "Bayangkan awak | jumpa satu gua. | Depan pintunya, | penuh jejak kaki. | Semuanya masuk. | Tak ada satu pun… | yang keluar. | Awak nak masuk?",
 2: "Mestilah tak nak, kan. | Kita tak perlu tengok | apa yang ada | kat dalam. | Jejak tu pun | dah cukup. | Dalam Al-Quran pun, | ada jejak. | Jejak orang | yang lalu | sebelum kita. | Cuma kadang-kadang… | kita baca, | kita tutup, | dan kita jalan terus.",
 3: "Surah Al-Mulk, | ayat lapan belas.",
 4: "Siapa yang | sebelum mereka? | Kata Ibnu Asyur, | orang Arab tahu | kesan kaum Aad | dan Thamud, | dan cerita | kaum Nabi Nuh, | kaum Nabi Lut, | dan penduduk Ar-Rass. | Jejak tu… | mereka kenal.",
 5: "Kaum Nabi Lut | dihujani batu | dari langit. | Ada pula | yang dibenamkan | ke dalam bumi. | Dua amaran | dalam ayat enam belas | dan tujuh belas, | pernah berlaku.",
 6: "Satu hari, | Rasulullah | sallallahu alaihi wasallam | lalu di Al-Hijr, | kawasan kaum Thamud. | Baginda bersabda: | Dalam riwayat lain,",
 7: "Ayat ini dikuatkan | dengan dua penegasan. | Kata Ibnu Asyur, | seolah-olah ada | yang menyangka | umat dahulu dihukum | tanpa sebab. | Sebabnya satu. | Mendustakan.",
 8: "Kata Ibnu Asyur lagi, | Allah beralih | daripada bercakap | dengan mereka, | kepada bercakap | tentang mereka. | Tanda kemurkaan. | Tetapi peringatan | tidak dihentikan. | Supaya mereka sedar,",
 9: "Sekarang, | tengok semula | pintu gua tadi. | Ada satu | kumpulan jejak… | yang lain. | Sampai betul-betul | depan pintu, | mereka | berpatah balik. | Mereka beriman. | Surah Yunus, | ayat sembilan puluh lapan.",
 10: "Sejarah bukan | sekadar cerita. | Ia cermin. | Hari ini, | baca satu kisah | umat terdahulu | dalam Al-Quran. | Kemudian tanya diri, | adakah saya serupa? | Kalau serupa… | berhenti dulu. | Selagi masih bernafas, | kita masih boleh | berpatah balik.",
 11: "Masjid pun tempat | orang berpatah balik. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
