"""EP49: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only, where the script asks for a pause and the recording is shorter: at the change of babak, after "dan amalnya tinggal" (6), after verses 6 and 7 (9), after the question of babak 11.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 7.4; LEAD = .30
S = [
"Pernah pindah rumah tak? Masuk kotak ke dua puluh, baru kita sedar. Eh… banyaknya barang aku. Tapi ada satu lagi pindah. Yang tu… tak ada lori.",
"Sementara tu, kita tambah lagi. Rumah lebih besar. Kereta lebih baru. Simpanan lebih banyak. Pengikut lebih ramai. Sampai bila?",
"Surah At-Takathur, ayat satu dan dua. “Kamu telah dilalaikan daripada mengerjakan amal bakti oleh perbuatan berlumba-lumba untuk mendapat dengan sebanyak-banyaknya harta benda, anak-pinak pangkat dan pengaruh, sehingga kamu masuk kubur.”",
"Seorang sahabat datang kepada Nabi sallallahu alaihi wasallam, ketika baginda sedang membaca surah ini. Baginda bersabda: “Anak Adam berkata, hartaku, hartaku. Padahal hartamu hanyalah apa yang kamu makan lalu habis, apa yang kamu pakai lalu lusuh, atau apa yang kamu sedekahkan lalu kamu hantar terlebih dahulu ke akhirat.”",
"Dua puluh kotak tadi… yang betul-betul milik kita, tiga je. Satu, dah habis dimakan. Satu, dah lusuh dipakai. Satu lagi… tak ada dalam rumah pun. Sebab dah dihantar dulu.",
"Dalam hadis lain, baginda bersabda: “Tiga perkara mengiringi si mati. Dua kembali, dan satu tinggal bersamanya. Dia diiringi keluarganya, hartanya dan amalnya. Keluarganya dan hartanya kembali, dan amalnya tinggal.”",
"Ayat tiga dan empat. “Jangan sekali-kali bersikap demikian! Kamu akan mengetahui kelak akibatnya yang buruk semasa hendak mati. Sekali lagi diingatkan: jangan sekali-kali kamu bersikap demikian! Kamu akan mengetahui kelak akibatnya yang buruk pada hari kiamat.”",
"Ayat lima. “Demi sesungguhnya! Kalaulah kamu mengetahui apa yang kamu akan hadapi dengan pengetahuan yang yakin, tentulah kamu akan mengerjakan perkara-perkara yang menjadi bekalan kamu untuk hari akhirat.” Bekalan. Yang tu… dah kemas belum?",
"Ayat enam dan tujuh. “Ingatlah demi sesungguhnya! Kamu akan melihat neraka yang marak menjulang. Selepas itu, demi sesungguhnya! kamu wahai orang-orang yang derhaka akan melihatnya dengan penglihatan yang yakin semasa kamu dilemparkan ke dalamnya.”",
"Dan ayat lapan, ayat terakhir. “Selain dari itu, sesungguhnya kamu akan ditanya pada hari itu, tentang segala nikmat yang kamu telah menikmatinya.” Kata Imam At-Tabari, antara yang ditanya: dari mana kamu memperolehnya, dan apa yang kamu lakukan dengannya.",
"Bukan salah memiliki. Yang salah, bila kita lupa untuk apa ia diberi. Hari ini, cuba tanya diri. Nikmat yang paling banyak Allah beri kepada saya… saya gunakan untuk apa? Lepas tu, buka satu almari. Pilih satu barang yang masih elok. Dan hantar dulu.",
"Mula dengan kotak kecil pun boleh. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
S = [s.replace(' - ', ' ') for s in S]  # the dash of the translation is not a word
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(2, 'Sementara', 0, .35), (3, 'Surah', 0, .30), (7, 'Ayat', 0, .75), (9, 'Ayat', 0, .50), (10, 'Dan', 0, .90), (11, 'Bukan', 0, .35), (11, 'Lepas', 0, .60), (12, 'Mula', 0, .60)]
norm = lambda w: re.sub(r"[\W_]", "", w.lower())
pecah = lambda a, b, L: (lambda n, c: [[a + (b - a) * c[i] / n, a + (b - a) * c[i + 1] / n, w] for i, w in enumerate(L)])(sum(map(len, L)), [sum(map(len, L[:i])) for i in range(len(L) + 1)])
toks = []; raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]
raw = [q for i, q in enumerate(raw) if not any(' '.join(x[2] for x in raw[j:j + 4]) == 'Terima kasih kerana menonton!' for j in range(i - 3, i + 1) if j >= 0)]  # whisper writes this line into the silence after babak 9; nobody says it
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
BARIS = {1: "Pernah pindah | rumah tak? | Masuk kotak | ke dua puluh, | baru kita sedar. | Eh… | banyaknya barang aku. | Tapi ada satu | lagi pindah. | Yang tu… | tak ada lori.",
 2: "Sementara tu, | kita tambah lagi. | Sampai bila?",
 3: "Surah At-Takathur, | ayat satu dan dua.",
 4: "Seorang sahabat | datang kepada Nabi | sallallahu alaihi wasallam, | ketika baginda | sedang membaca | surah ini. | Baginda bersabda:",
 5: "Dua puluh | kotak tadi… | yang betul-betul | milik kita, | tiga je. | Satu, | dah habis dimakan. | Satu, | dah lusuh dipakai. | Satu lagi… | tak ada | dalam rumah pun. | Sebab | dah dihantar dulu.",
 6: "Dalam hadis lain, | baginda bersabda:",
 7: "Ayat tiga | dan empat.",
 8: "Ayat lima. | Bekalan. | Yang tu… | dah kemas belum?",
 9: "Ayat enam | dan tujuh.",
 10: "Dan ayat lapan, | ayat terakhir. | Kata Imam At-Tabari, | antara yang ditanya: | dari mana kamu | memperolehnya, | dan apa yang | kamu lakukan | dengannya.",
 11: "Bukan salah | memiliki. | Yang salah, | bila kita lupa | untuk apa | ia diberi. | Hari ini, | cuba tanya diri. | Lepas tu, | buka satu almari. | Pilih satu barang | yang masih elok. | Dan hantar dulu.",
 12: "Mula dengan | kotak kecil | pun boleh. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
