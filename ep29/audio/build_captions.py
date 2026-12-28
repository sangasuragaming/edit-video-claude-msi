"""EP29: align the script of the storyboard to the whisper timings of the approved voiceover. The voice is laid down whole, exactly as approved:
nothing cut, stretched or paused. It starts at LEAD; TAIL keeps the infaq screen up. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; LEAD, TAIL = .4, 9.0
S = [
"Ini resit hidup anda hari ini. Udara: percuma. Seratus ribu degupan jantung: percuma. Tapi bila penghantaran lambat sepuluh minit, kita marah.",
"Kenapa makin banyak nikmat, makin mudah rasa tak cukup? Itulah rasa berhak, seolah-olah dunia berhutang dengan kita.",
"Bani Israil diselamatkan daripada Firaun. Laut dibelah untuk mereka. Di padang pasir, Allah menurunkan Mann dan Salwa. Tetapi, apa kata mereka?",
"Surah Al-Baqarah, sebahagian ayat enam puluh satu. Dan (kenangkanlah) ketika kamu berkata: “Wahai Musa, kami tidak sabar (sudah jemu) dengan makanan yang semacam sahaja; maka pohonkanlah kepada Tuhanmu untuk kami, supaya dikeluarkan bagi kami sebahagian dari apa yang tumbuh di bumi; dari sayur-sayurannya, dan mentimunnya, dan bawang putihnya, dan adas (kacang dalnya), serta bawang merahnya”. Nabi Musa menjawab: “Adakah kamu mahu menukar sesuatu yang kurang baik dengan meninggalkan yang lebih baik?”",
"Imam Ibnu Kathir menyebut, mereka jemu dengan rezeki yang baik dan mudah. Kata Al-Hasan Al-Basri, mereka tidak menghargai nikmat itu, dan tidak sabar dengannya.",
"Kajian tahun dua ribu dua puluh dua mendapati, rasa syukur mengurangkan sikap materialistik, dengan mengurangkan rasa berhak dan rasa serba kurang.",
"Jadi, apa ubatnya? Pertama, ubah arah pandangan. Dalam Sahih Muslim, Nabi sallallahu alaihi wasallam bersabda: “Lihatlah orang yang lebih rendah daripada kamu, dan jangan lihat orang yang di atas kamu. Itu lebih layak supaya kamu tidak memandang kecil nikmat Allah.”",
"Ulama menjelaskan, dalam urusan dunia: pandang ke atas, nikmat sendiri terasa kecil. Pandang ke bawah, nikmat Allah jadi jelas, lalu kita bersyukur.",
"Kedua, sedar semuanya rahmat. Dalam Sahih Al-Bukhari, baginda bersabda: “Amalan seseorang daripada kamu tidak akan memasukkannya ke syurga. Dan amalan yang paling dicintai Allah ialah yang paling berterusan, walaupun sedikit.”",
"Dalam riwayat Al-Bukhari yang lain, sahabat bertanya: “Tidak juga engkau, wahai Rasulullah?” Baginda menjawab: “Tidak juga aku, melainkan Allah meliputiku dengan rahmat.” Jadi, ibadah kita bukan tuntutan hutang. Ia jawapan kepada rahmat-Nya.",
"Ketiga, berterima kasih kepada manusia. Sabda baginda, riwayat Abu Daud: “Tidak bersyukur kepada Allah, orang yang tidak berterima kasih kepada manusia.” Termasuklah penghantar yang lambat sepuluh minit tadi.",
"Surah Ibrahim, ayat tujuh. Dan (ingatlah) ketika Tuhan kamu memberitahu: “Demi sesungguhnya! Jika kamu bersyukur nescaya Aku akan tambahi nikmatKu kepada kamu, dan demi sesungguhnya, jika kamu kufur ingkar sesungguhnya azabKu amatlah keras”.",
"Imam Ibnu Kathir menjelaskan maksudnya: jika kamu mensyukuri nikmat-Ku, pasti Aku tambahkan lagi daripadanya.",
"Jadi, tukar soalannya. Bukan lagi: apa yang patut aku dapat? Tetapi: apa yang Allah sudah beri, dan bagaimana aku mensyukurinya? Hari ini, ucapkan terima kasih kepada seorang yang selalu kita lupa.",
"Sedikit, tetapi berterusan. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]; toks = []
for a, b, t in raw:
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif t == '2022': toks += [[69.0, 69.24, 'dua'], [69.24, 69.54, 'ribu'], [69.54, 69.68, 'dua'], [69.68, 69.86, 'puluh'], [69.86, 69.96, 'dua']]
    elif t == 'SAW': toks[-1][:2] = [82.28, 82.76]; toks += [[82.76, 83.34, 'sallallahu'], [83.34, 83.66, 'alaihi'], [83.66, 84.12, 'wasallam']]  # timed on a shorter window
    elif t == 'adas': toks += [[a, 49.95, t], [49.98, 50.2, 'kacang'], [50.2, 50.68, 'dalnya']]  # whisper skipped two words that are spoken; timed on a shorter window
    elif t.startswith('bersabda') and toks[-1][2] == 'wasallam': toks.append([84.16, b, t])
    elif t == 'serta' and toks[-1][2] == 'dalnya': toks.append([50.84, b, t])
    elif t.startswith('mendapati'): toks.append([69.96, b, t])
    elif t == 'ini.' and toks[-1][2] == 'soalan': toks[-1][1:] = [b, 'soalannya.']  # heard as two words
    else: toks.append([a, b, t])
script = [(k, w) for k, s in enumerate(S) for w in s.split()]
print('differences:', [(x[2], y[1]) for x, y in zip(toks, script) if re.sub(r"\W", "", x[2].lower()) != re.sub(r"\W", "", y[1].lower())])
assert len(toks) == len(script), (len(toks), len(script))
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::441]; quiet = e < .008
for w in toks:  # whisper counts the pause before a word as part of it: start at the real onset
    i, j = int((w[0] - .06) * 100), int((w[1] - .08) * 100); i = max(i, 0); q = [n for n in range(i, j) if quiet[n]]
    if q:
        runs = np.split(q, np.where(np.diff(q) > 1)[0] + 1); r = [r for r in runs if len(r) >= 12]
        if r: w[0] = (r[-1][-1] + 1) / 100
y = np.zeros(int((LEAD + len(x) / R + TAIL) * R)); o = int(LEAD * R); y[o:o + len(x)] = x
words = [[round(a + LEAD, 2), round(max(b, a + .12) + LEAD, 2), w, k] for (k, w), (a, b, _) in zip(script, toks)]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
groups, cur = [], []
for wd in words:
    if cur and (len(cur) >= 4 or wd[3] != cur[-1][3] or wd[0] - cur[-1][1] > .35 or re.search(r"[.,?!:;”]$", cur[-1][2])): groups.append(cur); cur = []
    cur.append(wd)
groups.append(cur); merged = []
for g in groups:
    if merged and len(g) == 1 and g[0][3] == merged[-1][0][3] and len(merged[-1]) <= 4 and not re.search(r"[.?!:;”]$", merged[-1][-1][2]) and g[0][0] - merged[-1][-1][1] < .4: merged[-1] += g
    else: merged.append(g)
# phrases that must stay on one line, as "babak: line | line"
BREAKS = {1: ["Ini resit hidup | anda hari ini.", "Udara: percuma.", "Seratus ribu | degupan jantung: | percuma.", "Tapi bila penghantaran | lambat sepuluh minit, | kita marah."],
 2: ["Kenapa makin | banyak nikmat,", "makin mudah | rasa tak cukup?", "Itulah rasa berhak,", "seolah-olah dunia | berhutang dengan kita."],
 3: ["Bani Israil | diselamatkan | daripada Firaun.", "Laut dibelah | untuk mereka.", "Di padang pasir,", "Allah menurunkan | Mann dan Salwa.", "Tetapi, | apa kata mereka?"],
 4: ["Surah Al-Baqarah, | sebahagian ayat | enam puluh satu."], 5: ["Imam Ibnu Kathir | menyebut,"],
 6: ["Kajian tahun | dua ribu | dua puluh dua | mendapati,", "rasa syukur | mengurangkan | sikap materialistik,", "dengan mengurangkan | rasa berhak | dan rasa serba kurang."],
 7: ["Jadi, apa ubatnya?", "Pertama, | ubah arah pandangan.", "Dalam Sahih Muslim,", "Nabi | sallallahu alaihi wasallam | bersabda:"],
 8: ["Ulama menjelaskan, | dalam urusan dunia:", "pandang ke atas, | nikmat sendiri | terasa kecil.", "Pandang ke bawah, | nikmat Allah | jadi jelas,", "lalu kita bersyukur."],
 9: ["Kedua, | sedar semuanya rahmat.", "Dalam | Sahih Al-Bukhari, | baginda bersabda:"],
 10: ["Dalam riwayat | Al-Bukhari yang lain, | sahabat bertanya:", "Jadi, ibadah kita | bukan tuntutan hutang.", "Ia jawapan | kepada rahmat-Nya."],
 11: ["Ketiga, | berterima kasih | kepada manusia.", "Sabda baginda, | riwayat Abu Daud:", "Termasuklah penghantar | yang lambat | sepuluh minit tadi."],
 12: ["Surah Ibrahim, | ayat tujuh."], 13: ["Imam Ibnu Kathir | menjelaskan maksudnya:"],
 14: ["Jadi, | tukar soalannya.", "Bukan lagi: | apa yang patut | aku dapat?", "Tetapi: | apa yang Allah | sudah beri,", "dan bagaimana | aku mensyukurinya?", "Hari ini, | ucapkan terima kasih", "kepada seorang | yang selalu kita lupa."],
 15: ["Sedikit, | tetapi berterusan."]}
flat = [w for g in merged for w in g]; cut = {id(g[0]) for g in merged}
for k, L in BREAKS.items():
    ws = [w for w in flat if w[3] == k - 1]
    for line in L:
        parts = [p.split() for p in line.split(" | ")]; seq = sum(parts, []); i = next(i for i in range(len(ws)) if [w[2] for w in ws[i:i + len(seq)]] == seq)
        for w in ws[i:i + len(seq)]: cut.discard(id(w))
        for p in parts: cut.add(id(ws[i])); i += len(p)
        if i < len(ws): cut.add(id(ws[i]))
merged = []
for w in flat: merged.append([w]) if id(w) in cut else merged[-1].append(w)
caps = [{"s": g[0][0], "e": g[-1][1], "k": g[0][3] + 1, "w": [z[:3] for z in g]} for g in merged]
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\nexport const CAPTIONS = {J(caps)};\n")
print(DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' | '.join(' '.join(f'{z[0]}:{z[2]}' for z in g) for g in merged if g[0][3] == k))
