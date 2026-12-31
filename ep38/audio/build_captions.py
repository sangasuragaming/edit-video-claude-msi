"""EP38: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only: the 3 quiet seconds the script asks for after babak 16, and a breath before the two verses and the prayer.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2
S = [
"Kapal terbang bergegar. Satu kabin tiba-tiba senyap. Ada yang genggam kerusi. Ada yang mula berdoa.",
"Lima minit kemudian, ia tenang semula. Dan kita pun, sambung tidur.",
"Esoknya, seekor burung terbang di atas rumah kita. Tiada enjin. Tiada juruterbang. Kita tak pandang pun.",
"Dalam Surah Al-Mulk, Allah berfirman: “Patutkah mereka menutup mata dan tidak memerhatikan (kekuasaan Allah pada) burung-burung yang terbang di atas mereka, (siapakah yang menjaganya ketika) burung-burung itu mengembang dan menutupkan sayapnya? Tidak ada yang menahannya (daripada jatuh) melainkan (kekuasaan) Allah Yang Maha Pemurah. Sesungguhnya Ia Maha Melihat serta mengetahui akan tiap-tiap sesuatu.”",
"Ayat ini menegur orang yang tidak beriman. Tetapi kita yang beriman pun, bila kali terakhir kita betul-betul melihat?",
"Kata Ibnu Asyur, manusia mungkin terlepas pandang, kerana membesar bersamanya sejak kecil. Orang dewasa yang pertama kali melihat gajah, nampak perincian yang tidak dilihat oleh orang yang membesar bersama gajah.",
"Sama seperti naik kapal terbang. Kali pertama, mata kita melekat di tingkap. Kali kesepuluh, tingkap pun kita tutup.",
"Sebab itu, ayat ini memberi tiga gambaran. Pertama, di atas mereka. Haiwan lain berjalan di bumi, tetapi burung berpindah ke udara dengan sayapnya.",
"Kedua, mengembangkan sayap. Kata Ibnu Asyur, seperti perenang menghulurkan tangannya di dalam air.",
"Ketiga, menutupkan sayap. Ia disebut dalam bentuk yang berulang, kerana burung menutupkannya berkali-kali, apabila terasa tarikan bumi mengatasi gerakan terbangnya.",
"Apa maksud Allah menahannya? Kata Ibnu Asyur, Allah memeliharanya daripada jatuh, dengan apa yang Dia letakkan pada penciptaannya. Antaranya, tulang yang ringan, bulu-bulu sayap, dan bentuk badan yang membantunya menembusi udara. Bukan dengan tali yang menggantungnya.",
"Sebelum membina kapal terbang, adik-beradik Wright memerhatikan burung. Ayat ini mengajak kita memerhatikan burung, lalu mengenal Penciptanya. Kapal terbang itu pun, terbang di dalam udara ciptaan-Nya.",
"Dan bukan burung sahaja. Dalam Surah Al-Hajj, Allah berfirman: “Tidakkah engkau melihat bahawa Allah telah memudahkan apa yang ada di bumi untuk kegunaan kamu, dan (demikian juga) kapal-kapal yang belayar di laut dengan perintahNya? Dan Ia pula menahan langit daripada runtuh menimpa bumi, kecuali dengan izinNya; sesungguhnya Allah Amat melimpah belas kasihanNya dan rahmatNya kepada umat manusia.”",
"Kita sangka kita perlukan Allah ketika di udara sahaja. Rupa-rupanya, langit di atas rumah kita pun, Dia yang menahannya.",
"Jadi, lain kali kita naik kapal terbang, mulakan dengan doa ini. Rasulullah sallallahu alaihi wasallam membacanya ketika menaiki untanya untuk bermusafir: “Maha Suci Tuhan yang telah memudahkan kenderaan ini untuk kami, sedang kami sebelum itu tidak terdaya menguasainya. Dan sesungguhnya kepada Tuhan kamilah, kami akan kembali.”",
"Hari ini pula, bila nampak seekor burung terbang, berhenti tiga saat. Ingat siapa yang menahannya.",
"Supaya kita ingat Allah, bukan ketika bergegar sahaja. Ketika tenang pun.",
"Sebentar lagi, kita mendarat. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(4, 'Dalam', 0, .35), (4, 'Patutkah', 0, .30), (5, 'Ayat', 0, .45), (13, 'Dan', 0, .25), (13, 'Tidakkah', 0, .25), (14, 'Kita', 0, .50), (15, 'Jadi', 0, .25), (15, 'Maha', 0, .30), (16, 'Hari', 0, .40), (17, 'Supaya', 0, 3.0), (18, 'Sebentar', 0, .45)]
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
BARIS = {1: "Kapal terbang bergegar. | Satu kabin | tiba-tiba senyap. | Ada yang | genggam kerusi. | Ada yang mula berdoa.",
 2: "Lima minit kemudian, | ia tenang semula. | Dan kita pun, | sambung tidur.",
 3: "Esoknya, | seekor burung terbang | di atas rumah kita. | Tiada enjin. | Tiada juruterbang. | Kita tak pandang pun.",
 4: "Dalam Surah Al-Mulk, | Allah berfirman:",
 5: "Ayat ini menegur | orang yang tidak beriman. | Tetapi kita | yang beriman pun, | bila kali terakhir | kita betul-betul melihat?",
 6: "Kata Ibnu Asyur, | manusia mungkin | terlepas pandang, | kerana membesar bersamanya | sejak kecil. | Orang dewasa | yang pertama kali | melihat gajah, | nampak perincian | yang tidak dilihat | oleh orang yang membesar | bersama gajah.",
 7: "Sama seperti | naik kapal terbang. | Kali pertama, | mata kita melekat | di tingkap. | Kali kesepuluh, | tingkap pun kita tutup.",
 8: "Sebab itu, | ayat ini memberi | tiga gambaran. | Pertama, | di atas mereka. | Haiwan lain | berjalan di bumi, | tetapi burung | berpindah ke udara | dengan sayapnya.",
 9: "Kedua, | mengembangkan sayap. | Kata Ibnu Asyur, | seperti perenang | menghulurkan tangannya | di dalam air.",
 10: "Ketiga, | menutupkan sayap. | Ia disebut | dalam bentuk yang berulang, | kerana burung | menutupkannya berkali-kali, | apabila terasa tarikan bumi | mengatasi | gerakan terbangnya.",
 11: "Apa maksud | Allah menahannya? | Kata Ibnu Asyur, | Allah memeliharanya | daripada jatuh, | dengan apa yang | Dia letakkan | pada penciptaannya. | Antaranya, | tulang yang ringan, | bulu-bulu sayap, | dan bentuk badan | yang membantunya | menembusi udara. | Bukan dengan tali | yang menggantungnya.",
 12: "Sebelum membina | kapal terbang, | adik-beradik Wright | memerhatikan burung. | Ayat ini mengajak kita | memerhatikan burung, | lalu mengenal Penciptanya. | Kapal terbang itu pun, | terbang di dalam | udara ciptaan-Nya.",
 13: "Dan bukan burung sahaja. | Dalam Surah Al-Hajj, | Allah berfirman:",
 14: "Kita sangka | kita perlukan Allah | ketika di udara sahaja. | Rupa-rupanya, | langit di atas rumah kita pun, | Dia yang menahannya.",
 15: "Jadi, lain kali | kita naik kapal terbang, | mulakan dengan doa ini. | Rasulullah | sallallahu alaihi wasallam | membacanya | ketika menaiki untanya | untuk bermusafir:",
 16: "Hari ini pula, | bila nampak | seekor burung terbang, | berhenti tiga saat. | Ingat siapa | yang menahannya.",
 17: "Supaya kita ingat Allah, | bukan ketika | bergegar sahaja. | Ketika tenang pun.",
 18: "Sebentar lagi, | kita mendarat. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
