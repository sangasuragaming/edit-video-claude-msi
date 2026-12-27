"""EP25: align the script of the storyboard to the whisper timings of the approved voiceover. The voice is laid down whole, exactly as approved:
nothing cut, stretched or paused. It starts at LEAD; TAIL keeps the QR code on screen. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; LEAD, TAIL = 1.0, 9.0
S = [
"Dia sampai. Semua terus senyap. “Borak pasal apa?” dia tanya. “Takde apa-apa,” kita jawab. Betul ke, takde apa-apa?",
"Lima minit sebelum tu, nama dialah yang jadi bualan. “Antara kita je tau. Dengar cerita, dia kena buang kerja.” Semua gelak kecil. Pinggan di meja dah kosong. Tapi sebenarnya, ada yang sedang dimakan.",
"Allah berfirman dalam Surah Al-Hujurat, ayat dua belas. “Dan janganlah setengah kamu mengumpat setengahnya yang lain. Adakah seseorang dari kamu suka memakan daging saudaranya yang telah mati? Jika demikian keadaan mengumpat, maka sudah tentu kamu jijik kepadanya.”",
"Kenapa yang telah mati? Imam Al-Qurtubi menjelaskan, orang yang mati tidak tahu dagingnya dimakan. Begitu juga orang yang diumpat. Dia tidak tahu. Dia tiada di situ untuk membela diri.",
"Nabi sallallahu alaihi wasallam bertanya, “Tahukah kamu apa itu ghibah?” Baginda bersabda, “Kamu menyebut tentang saudaramu sesuatu yang dia tidak suka.”",
"Baginda ditanya, “Bagaimana jika apa yang aku katakan itu memang ada pada saudaraku?” Baginda menjawab, “Jika benar, kamu telah mengumpatnya. Jika tidak benar, kamu telah memfitnahnya.”",
"Nabi sallallahu alaihi wasallam juga berpesan, “Sesiapa yang ada melakukan kezaliman terhadap seseorang, pada maruahnya atau sesuatu yang lain, hendaklah dia meminta halal daripadanya hari ini, sebelum tiada lagi dinar dan dirham.”",
"“Jika dia ada amal soleh, diambil daripadanya sekadar kezalimannya. Jika tiada kebaikan, diambil keburukan saudaranya, lalu dipikulkan kepadanya.” Solat kita, puasa kita, sedekah kita, berpindah ke timbangan orang yang kita umpat.",
"Tapi ayat ini tidak berakhir dengan ancaman. Ia berakhir dengan, “Sesungguhnya Allah Penerima taubat, lagi Maha mengasihani.”",
"Hari ini, pintu masih terbuka. Berhenti. Bertaubat. Doakan kebaikan untuk dia.",
"Dan bila orang mula mengumpat, belalah dia. “Sesiapa yang mempertahankan maruah saudaranya, Allah akan menolak api neraka dari wajahnya pada hari kiamat.”",
"Jadi, sebelum sebut nama sesiapa, tanya diri. Kalau dia sampai sekarang, sanggup tak saya sambung cerita ni?",
"Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian.",
]
raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]; toks = []
# whisper skipped one sentence of babak 5 and blurred the last line; a second pass on 57.8-63.5 s and 140.4-145.6 s heard both in full (same model)
ULANG = [(58.6, 63.5, [[59.16, 59.6, "Kamu"], [59.6, 60.14, "menyebut"], [60.14, 60.34, "tentang"], [60.34, 61.14, "saudaramu"], [61.14, 61.76, "sesuatu"], [61.76, 61.94, "yang"], [61.94, 62.24, "dia"], [62.24, 62.52, "tidak"], [62.52, 63.0, "suka."]]),
         (142.8, 999, [[142.84, 143.42, "RM1"], [143.42, 143.76, "untuk"], [143.76, 144.38, "Masjid"], [144.38, 144.78, "Saujana"], [144.78, 145.36, "Impian."]])]
for a0, b0, new in ULANG: raw = [w for w in raw if not a0 <= w[0] < b0] + new
raw.sort(key=lambda w: w[0])
PECAH = {"Betulkah": ["Betul", "ke,"], "12.": ["dua", "belas."], "ketimbangan": ["ke", "timbangan"]}  # one token of whisper, two words of the script
raw = [q for a, b, t in raw for q in ([[a, a + (b - a) * .55, PECAH[t][0]], [a + (b - a) * .55, b, PECAH[t][1]]] if t in PECAH else [[a, b, t]])]
for a, b, t in raw:
    if toks and (t[0] in "-'’" or (toks[-1][2], t.strip(",")) == ("satu", "ringgit")): toks[-1][1] = b; toks[-1][2] += t
    elif t.strip('.,') == 'SAW': d = (b - a) / 3; toks += [[a + d * i, a + d * (i + 1), w] for i, w in enumerate(["sallallahu", "alaihi", "wasallam"])]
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
    if cur and (len(cur) >= 4 or wd[3] != cur[-1][3] or wd[0] - cur[-1][1] > .35 or re.search(r"[.,?:”]$", cur[-1][2])): groups.append(cur); cur = []
    cur.append(wd)
groups.append(cur); merged = []
for g in groups:
    if merged and len(g) == 1 and g[0][3] == merged[-1][0][3] and len(merged[-1]) <= 4 and not re.search(r"[.?:”]$", merged[-1][-1][2]) and g[0][0] - merged[-1][-1][1] < .4: merged[-1] += g
    else: merged.append(g)
# phrases that must stay on one line, as "babak: line | line"
BREAKS = {11: ["“Sesiapa yang mempertahankan | maruah saudaranya,"]}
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
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
