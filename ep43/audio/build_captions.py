"""EP43: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only: the quiet seconds the script asks for ([Senyap ...]) and a breath where the picture changes. LEAD is a tenth of a second before the first word.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav, src/captions.js and src/suara.js (loudness of the voice, 60 values a second: the orange line moves with it)."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2; LEAD = .12
S = [
"“Cepat! Dah lambat!” “Cepat. Dah lambat.” Perkataannya sama. Yang berbeza, cuma suara.",
"Pagi. Kasut sebelah lagi, tak jumpa. Langkah kita laju. Suara kita naik.",
"Dua perkara itu, langkah dan suara, ada dalam satu ayat. Nasihat Luqman kepada anaknya.",
"“Dan sederhanakanlah langkahmu semasa berjalan, juga rendahkanlah suaramu (semasa berkata-kata), sesungguhnya seburuk-buruk suara ialah suara keldai.”",
"Mengapa langkah dan suara? Kata Ibnu Asyur, selepas menerangkan adab bergaul dengan manusia, Luqman menyusulinya dengan adab diri sendiri. Dan berjalan serta bercakap ialah adab seseorang yang paling jelas kelihatan.",
"Mula dengan langkah. Kata Ibnu Kathir, tidak perlahan hingga berlengah-lengah, dan tidak laju hingga melampau. Sebaliknya seimbang, di pertengahan.",
"Kata As-Sa’di, berjalanlah dengan tawaduk dan merendah diri. Bukan jalan orang yang angkuh dan sombong, dan bukan jalan orang yang buat-buat lemah.",
"Bagaimana Rasulullah sallallahu alaihi wasallam berjalan? Anas bin Malik melihatnya sendiri. Katanya, apabila baginda berjalan, baginda condong ke hadapan.",
"Kemudian, suara. Kata Ibnu Asyur, perkataan “min” dalam ayat ini bermaksud sebahagian. Kurangkan kelantangannya, tetapi tidak sampai berbisik.",
"Jadi, sekuat mana? Kata Al-Qurtubi, ambillah sekadar yang kamu perlukan, kerana suara yang lebih lantang daripada keperluan ialah sesuatu yang dipaksa-paksa, dan ia menyakiti.",
"Dahulu, kata beliau, orang Arab berbangga dengan suara yang lantang. Siapa yang lebih kuat suaranya, dialah yang lebih mulia. Siapa yang lebih rendah suaranya, dialah yang lebih hina. Lalu Allah melarang akhlak jahiliah ini.",
"“Sesungguhnya seburuk-buruk suara ialah suara keldai.” Kata As-Sa’di, kalaulah meninggikan suara bersangatan itu ada faedah dan maslahat, tidaklah ia dikhususkan kepada keldai.",
"Hari ini, suara tinggi boleh keluar tanpa membuka mulut. Huruf besar semuanya. Tanda seru, bertubi-tubi.",
"Kembali kepada Anas. Umurnya sepuluh tahun ketika Rasulullah tiba di Madinah. Kata beliau: “Aku berkhidmat kepada Nabi sallallahu alaihi wasallam selama sepuluh tahun. Baginda tidak pernah berkata kepadaku ‘uff’, tidak juga ‘mengapa kamu lakukan?’, dan tidak juga ‘mengapa tidak kamu lakukan?’”",
"Esok pagi, kasut itu mungkin hilang lagi. Perlahan sedikit. Langkahnya. Kemudian, suaranya.",
"Dan dengar bagaimana Luqman memanggil anaknya: “Wahai anak kesayanganku.” Cuba mulakan begitu. “Sayang… jom. Dah lambat.”",
"Kebaikan pun tidak perlukan suara yang kuat. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(1, 'Cepat', 1, .35), (1, 'Perkataannya', 0, .25), (2, 'Pagi', 0, .35), (3, 'Dua', 0, 1.0), (4, 'Dan', 0, .45), (5, 'Mengapa', 0, 1.1), (6, 'Mula', 0, .45), (7, 'Kata', 0, .40), (8, 'Bagaimana', 0, .50), (9, 'Kemudian', 0, .75), (10, 'Jadi', 0, .45), (10, 'Kata', 0, .55), (11, 'Dahulu', 0, .80), (12, 'Sesungguhnya', 0, .55), (13, 'Hari', 0, .75), (14, 'Kembali', 0, .50), (15, 'Esok', 0, 1.15), (16, 'Dan', 0, 1.65), (17, 'Kebaikan', 0, 1.30)]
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
# loudness of the voice for the line: quick to rise, slower to fall, 1 = the loudest word
h = R // 60; e = np.array([np.sqrt((y[max(0, i * h - h):(i + 1) * h] ** 2).mean()) for i in range(len(y) // h)]); v = np.zeros(len(e))
for i in range(len(e)): v[i] = max(e[i], (v[i - 1] if i else 0) * .86)
v = np.round(np.clip(v / np.percentile(v, 99.7), 0, 1), 3)
# one caption per line; "|" ends a caption. Words that a panel carries in full are left out here
BARIS = {1: "“Cepat! Dah lambat!” | “Cepat. Dah lambat.” | Perkataannya sama. | Yang berbeza, | cuma suara.",
 2: "Pagi. | Kasut sebelah lagi, | tak jumpa. | Langkah kita laju. | Suara kita naik.",
 3: "Dua perkara itu, | langkah dan suara, | ada dalam satu ayat. | Nasihat Luqman | kepada anaknya.",
 5: "Mengapa langkah | dan suara? | Kata Ibnu Asyur, | selepas menerangkan | adab bergaul | dengan manusia, | Luqman menyusulinya | dengan adab diri sendiri. | Dan berjalan | serta bercakap | ialah adab seseorang | yang paling jelas | kelihatan.",
 6: "Mula dengan langkah. | Kata Ibnu Kathir, | tidak perlahan | hingga berlengah-lengah, | dan tidak laju | hingga melampau. | Sebaliknya seimbang, | di pertengahan.",
 7: "Kata As-Sa’di, | berjalanlah | dengan tawaduk | dan merendah diri. | Bukan jalan orang | yang angkuh | dan sombong, | dan bukan jalan orang | yang buat-buat lemah.",
 8: "Bagaimana Rasulullah | sallallahu alaihi wasallam | berjalan? | Anas bin Malik | melihatnya sendiri. | Katanya,",
 9: "Kemudian, suara. | Kata Ibnu Asyur, | perkataan “min” | dalam ayat ini | bermaksud sebahagian. | Kurangkan | kelantangannya, | tetapi tidak sampai | berbisik.",
 10: "Jadi, sekuat mana? | Kata Al-Qurtubi, | ambillah sekadar | yang kamu perlukan, | kerana suara | yang lebih lantang | daripada keperluan | ialah sesuatu | yang dipaksa-paksa, | dan ia menyakiti.",
 11: "Dahulu, kata beliau, | orang Arab berbangga | dengan suara | yang lantang. | Siapa yang lebih kuat | suaranya, | dialah yang lebih mulia. | Siapa yang lebih rendah | suaranya, | dialah yang lebih hina. | Lalu Allah melarang | akhlak jahiliah ini.",
 12: "“Sesungguhnya | seburuk-buruk suara | ialah suara keldai.” | Kata As-Sa’di, | kalaulah meninggikan | suara bersangatan itu | ada faedah | dan maslahat, | tidaklah ia dikhususkan | kepada keldai.",
 13: "Hari ini, | suara tinggi | boleh keluar | tanpa membuka mulut. | Huruf besar semuanya. | Tanda seru, | bertubi-tubi.",
 14: "Kembali kepada Anas. | Umurnya sepuluh tahun | ketika Rasulullah | tiba di Madinah. | Kata beliau: | “Aku berkhidmat | kepada Nabi | sallallahu alaihi wasallam | selama sepuluh tahun. | Baginda tidak pernah | berkata kepadaku ‘uff’, | tidak juga | ‘mengapa kamu lakukan?’, | dan tidak juga | ‘mengapa tidak | kamu lakukan?’”",
 15: "Esok pagi, | kasut itu mungkin | hilang lagi. | Perlahan sedikit. | Langkahnya. | Kemudian, suaranya.",
 16: "Dan dengar | bagaimana Luqman | memanggil anaknya: | “Wahai anak | kesayanganku.” | Cuba mulakan begitu. | “Sayang… jom. | Dah lambat.”",
 17: "Kebaikan pun | tidak perlukan | suara yang kuat. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
caps = []
for k, L in BARIS.items():
    ws = [w for w in words if w[3] == k - 1]; i = 0
    for line in L.split(' | '):
        m = line.split(); assert [w[2] for w in ws[i:i + len(m)]] == m, (k, line, [w[2] for w in ws[i:i + len(m)]])
        g = ws[i:i + len(m)]; i += len(m); caps.append({"s": g[0][0], "e": g[-1][1], "k": k, "w": [z[:3] for z in g]})
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\n// every spoken word: [start, end, word, babak]\nexport const WORDS = {J([[a, b, w, k + 1] for a, b, w, k in words])};\nexport const CAPTIONS = {J(caps)};\n")
(ep / 'src' / 'suara.js').write_text(f"// Written by audio/build_captions.py: loudness of the voiceover, 60 values a second, 0..1\nexport const SUARA = {json.dumps(v.tolist())};\n")
print('silence added in all', round(sum(j[3] for j in JEDA), 2), 'duration', DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
