"""EP28: align the script of the storyboard to the whisper timings of the approved voiceover. The voice is laid down whole, exactly as approved:
nothing cut, stretched or paused. It starts at LEAD; TAIL keeps the infaq screen up. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; LEAD, TAIL = .4, 9.0
S = [
"Cuba tengok tanah ini. Kering. Merekah. Nampak macam sudah mati. Tapi di bawahnya, ada sesuatu yang sedang menunggu.",
"Kadang-kadang, rezeki kita pun rasa begitu. Orang lain nampak lapang, sedangkan kita rasa sempit, walaupun sudah berusaha.",
"Surah Al-Ankabut, ayat enam puluh dua. Allah memewahkan rezeki bagi sesiapa yang dikehendakiNya di antara hamba-hambaNya dan menyempitkan (rezeki itu) baginya; sesungguhnya Allah Maha Mengetahui akan tiap-tiap sesuatu.",
"Imam Al-Qurtubi mencatat satu penjelasan: Allah mengetahui apa yang sesuai untuk kita, sama ada sempit atau lapang. Jadi, rezeki yang sempit bukan bukti Allah membenci kita.",
"Kemudian, Allah mengajak kita melihat hujan. Ayat enam puluh tiga. Dan sesungguhnya jika engkau (wahai Muhammad) bertanya kepada mereka (yang musyrik) itu: “Siapakah yang menurunkan hujan dari langit, lalu Ia hidupkan dengannya tumbuh-tumbuhan di bumi sesudah matinya?” Sudah tentu mereka akan menjawab: “Allah”. Ucapkanlah (wahai Muhammad): “Alhamdulillah” (sebagai bersyukur disebabkan pengakuan mereka yang demikian), bahkan kebanyakan mereka tidak memahami (hakikat tauhid dan pengertian syirik).",
"Imam Al-Qurtubi mengaitkan hujan ini dengan rezeki. Apabila Allah berkuasa melakukan yang demikian, maka Dialah yang berkuasa mencukupkan orang-orang beriman.",
"Di Gurun Atacama di Chile, benih bunga boleh terpendam bertahun-tahun dalam tanah yang kering. Apabila hujan yang cukup turun, padang pasir itu dipenuhi bunga. Kering tidak semestinya mati.",
"Namun, bunga itu pun tidak kekal. Ayat enam puluh empat. Dan (ingatlah bahawa) kehidupan dunia ini (meliputi segala kesenangan dan kemewahannya, jika dinilaikan dengan kehidupan akhirat) tidak lain hanyalah ibarat hiburan dan permainan; dan sesungguhnya negeri akhirat itu ialah kehidupan yang sebenar-benarnya; kalaulah mereka mengetahui (hakikat ini tentulah mereka tidak akan melupakan hari akhirat).",
"Imam An-Nasafi mengibaratkannya seperti kanak-kanak yang bermain seketika, kemudian bersurai.",
"Untuk akhirat pula, Allah menggunakan perkataan yang istimewa: Al-Hayawan. Bentuk perkataan ini membawa makna gerak dan hidup yang penuh, hidup yang berterusan tanpa mati.",
"Nabi sallallahu alaihi wasallam pernah tidur di atas tikar sehingga berbekas di badan. Bila sahabat mahu menyediakan alas, baginda bersabda: “Apa urusanku dengan dunia? Aku di dunia ini hanya seperti seorang penunggang yang berteduh di bawah pokok, kemudian pergi meninggalkannya.”",
"Jadi, berusahalah mencari rezeki, tetapi jangan letakkan seluruh hati di bawah pokok itu. Malam ini, sebut satu nikmat yang sudah lama anda tidak syukuri, dan ucapkan: Alhamdulillah.",
"Benih yang kecil pun ada nilainya. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]; toks = []
for a, b, t in raw:
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif t.strip('.,?').lower() == 'kemana': d = (b - a) * .4; toks += [[a, a + d, 'Ke'], [a + d, b, 'mana']]  # whisper joins the two words
    elif t.strip('.,') == 'SAW': d = (b - a) / 3; toks += [[a + d * i, a + d * (i + 1), w] for i, w in enumerate(["sallallahu", "alaihi", "wasallam"])]
    else: toks.append([a, b, t])
# the long honorific was heard as “SAW”: 143.26-144.70, then “pernah” (checked on a shorter window)
i = next(i for i, x in enumerate(toks) if x[2] == 'sallallahu')
for j, (a, b) in enumerate([(143.26, 143.8), (143.8, 144.2), (144.2, 144.62), (144.62, 145.04)]): toks[i + j][:2] = [a, b]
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
BREAKS = {1: ["Cuba tengok | tanah ini.", "Nampak macam | sudah mati.", "Tapi di bawahnya, | ada sesuatu | yang sedang menunggu."], 2: ["rezeki kita pun | rasa begitu.", "Orang lain | nampak lapang,", "sedangkan kita | rasa sempit,", "walaupun | sudah berusaha."],
 3: ["Surah Al-Ankabut, | ayat enam puluh dua."], 4: ["Imam Al-Qurtubi | mencatat satu penjelasan:", "Jadi, rezeki | yang sempit", "bukan bukti | Allah membenci kita."], 5: ["Kemudian, | Allah mengajak kita | melihat hujan.", "Ayat enam puluh tiga."],
 6: ["Imam Al-Qurtubi | mengaitkan hujan ini | dengan rezeki."], 7: ["Di Gurun Atacama | di Chile,", "benih bunga | boleh terpendam | bertahun-tahun", "dalam tanah | yang kering.", "Apabila hujan | yang cukup turun,", "padang pasir itu | dipenuhi bunga.", "Kering tidak | semestinya mati."],
 8: ["Namun, bunga itu pun | tidak kekal.", "Ayat enam puluh empat."], 9: ["Imam An-Nasafi | mengibaratkannya", "seperti kanak-kanak | yang bermain seketika, | kemudian bersurai."], 10: ["Untuk akhirat pula,", "Allah menggunakan | perkataan | yang istimewa:", "Bentuk perkataan ini | membawa makna | gerak dan hidup | yang penuh,", "hidup | yang berterusan | tanpa mati."],
 11: ["Nabi | sallallahu alaihi wasallam", "pernah tidur | di atas tikar", "sehingga berbekas | di badan.", "Bila sahabat mahu | menyediakan alas,", "baginda bersabda:"], 12: ["Jadi, berusahalah | mencari rezeki,", "tetapi jangan letakkan | seluruh hati | di bawah pokok itu.", "sebut satu nikmat | yang sudah lama | anda tidak syukuri,", "dan ucapkan: | Alhamdulillah."], 13: ["Benih yang kecil pun | ada nilainya."]}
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
