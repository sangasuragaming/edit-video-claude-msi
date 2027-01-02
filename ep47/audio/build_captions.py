"""EP47: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only, where the script asks for one: after "telefon berbunyi" (1), before the desert (3), after "berjalan semula" (4), after "aku bersamamu" (9), before the road comes back (11), while the car turns in (11), before the mosque is seen (12).
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 7.4; LEAD = .30
S = [
"Malam. Dalam kereta. Jalan balik. Telefon berbunyi… dan satu berita, buat semuanya macam berhenti. Saat macam tu… kita nak buat apa dulu?",
"Ada yang terus telefon semua orang. Ada yang pecut. Ada yang diam, buat-buat kuat. Lebih seribu tahun dulu, ada seorang sahabat Nabi, dapat berita macam ni juga. Dan dia pun… tengah di jalan.",
"Ibnu Abbas sedang bermusafir, apabila sampai kepadanya berita kematian saudaranya, Qutham. Beliau mengucapkan istirja’. “Sesungguhnya kami adalah kepunyaan Allah, dan kepada Allah jualah kami kembali.” Kemudian beliau menepi dari jalan. Mendudukkan untanya. Lalu solat dua rakaat, dan memanjangkan duduk di dalamnya.",
"Dua rakaat. Di tepi jalan. Kemudian beliau bangun, berjalan ke arah tunggangannya, sambil membaca firman Allah. “Dan mintalah pertolongan, kepada Allah, dengan jalan sabar dan mengerjakan sembahyang; dan sesungguhnya sembahyang itu amatlah berat, kecuali kepada orang-orang yang khusyuk.” Beritanya tetap sama. Tapi beliau bangun… dan berjalan semula.",
"Sabda Nabi sallallahu alaihi wasallam: “Sesungguhnya sabar itu, ialah pada hentakan yang pertama.” Hentakan pertama. Saat telefon tu berbunyi. Saat tangan… masih menggigil.",
"Al-Quran dah beritahu, nak minta tolong dengan apa. Surah Al-Baqarah, ayat seratus lima puluh tiga. “Wahai sekalian orang-orang yang beriman! Mintalah pertolongan, untuk menghadapi susah payah dalam menyempurnakan sesuatu perintah Tuhan, dengan bersabar, dan dengan mengerjakan sembahyang; kerana sesungguhnya Allah menyertai, menolong, orang-orang yang sabar.”",
"Kata Ibnu Kathir, “sebaik-baik perkara yang dijadikan penolong untuk menanggung musibah, ialah sabar dan solat.” Dan Huzaifah meriwayatkan: “Nabi sallallahu alaihi wasallam, apabila ditimpa sesuatu urusan yang berat, baginda solat.”",
"Jadi sabar tu… kena nampak kuat ke? Kata Sa’id bin Jubair: “Sabar ialah pengakuan hamba kepada Allah atas apa yang menimpanya, dan mengira ganjarannya di sisi Allah, kerana mengharapkan pahala-Nya. Dan boleh jadi seseorang itu gelisah, sedangkan dia menzahirkan ketabahan. Tidak dilihat padanya melainkan sabar.” Sabar bukan pada wajah yang nampak kuat. Ia antara kita… dengan Allah.",
"Lalu apa maksudnya, Allah menyertai orang yang sabar? Kata At-Tabari: “Sesungguhnya Allah penolongnya, penyokongnya, dan reda dengan perbuatannya.” Seperti kata seseorang: “Buatlah, wahai si fulan, dan aku bersamamu.” Jadi masa kita menepi seorang diri… kita sebenarnya, tak keseorangan.",
"Sabda Rasulullah sallallahu alaihi wasallam: “Menakjubkan urusan orang mukmin. Sesungguhnya seluruh urusannya baik, dan itu tidak ada pada sesiapa pun, melainkan orang mukmin. Jika kesenangan menimpanya, dia bersyukur, maka itu baik baginya. Dan jika kesusahan menimpanya, dia bersabar, maka itu baik baginya.”",
"Jadi kalau satu hari nanti, telefon tu berbunyi… menepi dulu. Dua rakaat. Duduk lama sikit. Nak menangis, menangislah. Lepas tu, hidupkan enjin. Jalan perlahan-lahan. “Sesungguhnya Allah menyertai, menolong, orang-orang yang sabar.”",
"Semua orang perlukan tempat untuk menepi. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(1, 'dan', 0, .85), (3, 'Ibnu', 0, .45), (5, 'Sabda', 0, .70), (9, 'Jadi', 0, .45), (11, 'Jadi', 0, .45), (11, 'Dua', 0, .75), (12, 'Semua', 0, .55)]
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
BARIS = {1: "Malam. | Dalam kereta. | Jalan balik. | Telefon berbunyi… | dan satu berita, | buat semuanya | macam berhenti. | Saat macam tu… | kita nak buat apa dulu?",
 2: "Ada yang terus telefon | semua orang. | Ada yang pecut. | Ada yang diam, | buat-buat kuat. | Lebih seribu tahun dulu, | ada seorang | sahabat Nabi, | dapat berita | macam ni juga. | Dan dia pun… | tengah di jalan.",
 3: "Ibnu Abbas | sedang bermusafir, | apabila sampai | kepadanya berita | kematian saudaranya, | Qutham. | Beliau mengucapkan | istirja’. | Mendudukkan untanya. | Lalu solat | dua rakaat, | dan memanjangkan | duduk di dalamnya.",
 4: "Dua rakaat. | Di tepi jalan. | Kemudian | beliau bangun, | berjalan ke arah | tunggangannya, | sambil membaca | firman Allah. | Beritanya tetap sama. | Tapi beliau bangun… | dan berjalan semula.",
 5: "Sabda Nabi | sallallahu alaihi wasallam: | Hentakan pertama. | Saat telefon tu | berbunyi. | Saat tangan… | masih menggigil.",
 6: "Al-Quran dah beritahu, | nak minta tolong | dengan apa. | Surah Al-Baqarah, | ayat seratus | lima puluh tiga.",
 7: "Kata Ibnu Kathir, | Dan Huzaifah | meriwayatkan:",
 8: "Jadi sabar tu… | kena nampak kuat ke? | Kata Sa’id bin Jubair: | Sabar bukan | pada wajah | yang nampak kuat. | Ia antara kita… | dengan Allah.",
 9: "Lalu apa maksudnya, | Allah menyertai | orang yang sabar? | Kata At-Tabari: | Seperti kata | seseorang: | “Buatlah, | wahai si fulan, | dan aku bersamamu.” | Jadi masa kita | menepi seorang diri… | kita sebenarnya, | tak keseorangan.",
 10: "Sabda Rasulullah | sallallahu alaihi wasallam:",
 11: "Jadi kalau | satu hari nanti, | telefon tu berbunyi… | menepi dulu. | Dua rakaat. | Duduk lama sikit. | Nak menangis, | menangislah. | Lepas tu, | hidupkan enjin. | Jalan perlahan-lahan.",
 12: "Semua orang | perlukan tempat | untuk menepi. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
