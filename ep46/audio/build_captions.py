"""EP46: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
JEDA adds silence inside natural pauses only, where the picture needs a breath: after "itu pun berdiri" (5), after "bukan lagi ayat ini" (8), under the wide sky (10), when the kitchen lamp goes out (13).
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 7.6; LEAD = .30
S = [
"Malam tadi, dalam rumah kita… siapa yang paling akhir duduk? Kalau jawapannya isteri… ada satu perkataan untuk kita.",
"Qawwam. Selalu kita dengar pangkal ayatnya sahaja. Malam ni, jom kita baca sampai ke hujung.",
"Surah An-Nisa’, ayat tiga puluh empat. “Kaum lelaki itu adalah pemimpin dan pengawal yang bertanggungjawab terhadap kaum perempuan, oleh kerana Allah telah melebihkan orang-orang lelaki, dengan beberapa keistimewaan, atas orang-orang perempuan, dan juga kerana orang-orang lelaki telah membelanjakan, memberi nafkah, sebahagian dari harta mereka.”",
"Kata Al-Qurtubi, qawwam ialah kata penguat, “daripada berdiri mengurus sesuatu, menanggung sendiri penyeliaannya, dan menjaganya dengan bersungguh-sungguh.” Pemimpin, ya. Tapi pemimpin… yang berdiri.",
"Berdiri untuk apa? Kata beliau lagi: “Mereka menanggung nafkah wanita, dan mempertahankan mereka.” Bil yang dibayar senyap-senyap. Pintu yang diperiksa dua kali. Anak demam, pukul tiga pagi. Itu pun… berdiri.",
"“Maka perempuan-perempuan yang soleh itu ialah yang taat, kepada Allah dan suaminya, dan yang memelihara, kehormatan dirinya dan apa jua yang wajib dipelihara, ketika suami tidak hadir bersama, dengan pemuliharaan Allah dan pertolonganNya.” Bila kita tiada… dia yang menjaga.",
"Sekarang, bahagian yang berat. Kita baca, tak tambah, tak kurang. “Dan perempuan-perempuan yang kamu bimbang melakukan perbuatan derhaka, nusyuz, hendaklah kamu menasihati mereka, dan, jika mereka berdegil, pulaukanlah mereka di tempat tidur, dan, kalau juga mereka masih degil, pukulah mereka, dengan pukulan ringan yang bertujuan mengajarnya.”",
"Ibnu Abbas pernah ditanya, apakah pukulan yang tidak mencederakan itu? Jawabnya: “Dengan siwak, dan yang seumpamanya.” Kata para fuqaha, dinukil Ibnu Kathir: “Tidak mematahkan anggotanya, dan tidak meninggalkan apa-apa kesan padanya.” Kalau dah lebam… itu bukan lagi ayat ini.",
"Ramai wanita pernah datang kepada keluarga Nabi sallallahu alaihi wasallam, mengadu tentang suami mereka. Sabda baginda: “Mereka itu bukanlah orang yang terbaik antara kamu.” Dan baginda sendiri? Kata Aisyah: “Rasulullah tidak pernah memukul sesuatu pun dengan tangannya, tidak wanita, dan tidak khadam, kecuali ketika berjihad di jalan Allah.”",
"Dan ini hujung ayatnya. “Kemudian jika mereka taat kepada kamu, maka janganlah kamu mencari-cari jalan untuk menyusahkan mereka. Sesungguhnya Allah Maha Tinggi, lagi Maha Besar.” Kata Ibnu Kathir, ini “ancaman kepada lelaki, apabila mereka menzalimi wanita tanpa sebab. Kerana Allah Yang Maha Tinggi lagi Maha Besar ialah pelindung mereka, dan Dia membalas sesiapa yang menzalimi dan melampaui batas terhadap mereka.” Setinggi mana pun kita berdiri… ada Yang Maha Tinggi.",
"Jadi, macam mana rupanya dalam rumah? Aisyah ditanya, apa yang Nabi lakukan bersama keluarganya. Jawabnya: “Baginda berada dalam khidmat keluarganya. Apabila tiba waktu solat, baginda bangun menuju solat.” Bangun. Dalam hadis ini, perkataannya qama. Seakar… dengan qawwam.",
"Sabda baginda: “Sebaik-baik kamu ialah yang paling baik kepada keluarganya, dan aku ialah yang paling baik antara kamu kepada keluargaku.”",
"Malam ni, pinggan masih di meja. Anak minta air. Lampu dapur belum tutup. Biar kita yang bangun dulu. Biar dia… duduk. Esok, kalau ada yang tanya, siapa paling akhir duduk malam tadi… senyum sajalah.",
"Masjid pun sama. Ia berdiri, kerana ada yang sudi memikulnya. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added)
JEDA = [(6, 'Maka', 0, .50), (9, 'Ramai', 0, .60), (11, 'Jadi', 0, .70), (14, 'Masjid', 0, .80)]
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
BARIS = {1: "Malam tadi, | dalam rumah kita… | siapa yang paling akhir | duduk? | Kalau jawapannya | isteri… | ada satu perkataan | untuk kita.",
 2: "Selalu kita dengar | pangkal ayatnya sahaja. | Malam ni, | jom kita baca | sampai ke hujung.",
 3: "Surah An-Nisa’, | ayat tiga puluh empat.",
 4: "Kata Al-Qurtubi, | qawwam ialah | kata penguat, | Pemimpin, ya. | Tapi pemimpin… | yang berdiri.",
 5: "Berdiri untuk apa? | Kata beliau lagi: | Bil yang dibayar | senyap-senyap. | Pintu yang diperiksa | dua kali. | Anak demam, | pukul tiga pagi.",
 6: "Bila kita tiada… | dia yang menjaga.",
 7: "Sekarang, | bahagian yang berat. | Kita baca, | tak tambah, | tak kurang.",
 8: "Ibnu Abbas | pernah ditanya, | apakah pukulan | yang tidak mencederakan itu? | Jawabnya: | Kata para fuqaha, | dinukil Ibnu Kathir: | Kalau dah lebam… | itu bukan lagi | ayat ini.",
 9: "Ramai wanita | pernah datang | kepada keluarga Nabi | sallallahu alaihi wasallam, | mengadu tentang | suami mereka. | Sabda baginda: | Dan baginda sendiri? | Kata Aisyah:",
 10: "Dan ini | hujung ayatnya. | Kata Ibnu Kathir, | ini | Setinggi mana pun | kita berdiri… | ada Yang Maha Tinggi.",
 11: "Jadi, | macam mana rupanya | dalam rumah? | Aisyah ditanya, | apa yang Nabi lakukan | bersama keluarganya. | Jawabnya: | Bangun. | Dalam hadis ini, | perkataannya qama. | Seakar… | dengan qawwam.",
 12: "Sabda baginda:",
 13: "Malam ni, | pinggan masih di meja. | Anak minta air. | Lampu dapur | belum tutup. | Biar kita | yang bangun dulu. | Biar dia… | duduk. | Esok, | kalau ada yang tanya, | siapa paling akhir | duduk malam tadi… | senyum sajalah.",
 14: "Masjid pun sama. | Ia berdiri, | kerana ada yang sudi | memikulnya. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
