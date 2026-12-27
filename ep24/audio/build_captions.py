"""EP24: align the script of the storyboard to the whisper timings of the approved voiceover. The voice is laid down whole, exactly as approved:
nothing cut, stretched or paused. It starts at LEAD; TAIL keeps the QR code on screen. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; LEAD, TAIL = .4, 9.0
S = [
"Tiga panggilan tak dijawab. Semuanya daripada mak. Masa tu, kita baru nak mula solat sunat. Dalam hati kita kata, “Lepas ni lah aku telefon.” Kalau mak yang panggil, mana satu didahulukan?",
"Nabi sallallahu alaihi wasallam pernah menceritakan seorang ahli ibadah Bani Israil, namanya Juraij.",
"Suatu hari, ibunya datang ketika dia sedang solat, lalu memanggil, “Wahai Juraij!” Juraij berkata dalam hati, “Ya Tuhanku, ibuku dan solatku.” Dia memilih untuk meneruskan solat. Ibunya pun pulang.",
"Esoknya berulang lagi. Hari ketiga pun sama. Akhirnya, ibunya berdoa, “Ya Allah, jangan Engkau matikan dia sebelum dia melihat wajah wanita-wanita pelacur.”",
"Doa itu dimakbulkan. Juraij difitnah, tempat ibadahnya dirobohkan, dan dia dipukul. Allah selamatkan dia dengan bayi yang berkata-kata. Tapi ujian itu bermula dari satu panggilan ibu yang tidak disahut.",
"Imam Al-Qurtubi menjelaskan, Juraij seorang abid, bukan seorang alim. Dengan sedikit berfikir pun dia boleh faham, solatnya sunat, menyahut ibu itu wajib. Sepatutnya diringankan solatnya.",
"Qadi Iyad pula berkata, berbakti kepada ibu itu fardu, solat sunat tidak, dan yang fardu didahulukan.",
"Bila Nabi sallallahu alaihi wasallam ditanya, siapa yang paling berhak dilayan dengan baik? Baginda menjawab, “Ibumu, kemudian ibumu, kemudian ibumu, kemudian ayahmu.”",
"Dan Allah meletakkan perintah ini betul-betul selepas perintah tauhid. “Dan Tuhanmu telah perintahkan, supaya engkau tidak menyembah melainkan kepadaNya semata-mata, dan hendaklah engkau berbuat baik kepada ibu bapa.”",
"Jadi, bila mak panggil masa kita baru nak solat sunat, sahutlah. Itu pun ibadah. Solat sunat boleh dibuat selepas itu. Tapi peluang berbakti kepada mak, belum tentu ada esok.",
"Cuma ingat, ini tentang solat sunat. Solat fardu tetap didahulukan. Dan kalau mak panggil ketika kita sedang solat sunat, ringankan, selesaikan, kemudian sahut.",
"Tiga panggilan tadi? Telefonlah mak semula. Selagi ibu masih ada, sahutlah panggilannya. Kalau ibu dah tiada, jangan putuskan doa untuknya.",
"Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian.",
]
raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]; toks = []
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
BREAKS = {3: ["Dia memilih | untuk meneruskan solat."], 6: ["Sepatutnya | diringankan solatnya."], 9: ["Dan Allah meletakkan | perintah ini", "betul-betul selepas | perintah tauhid."], 2: ["pernah menceritakan | seorang ahli ibadah | Bani Israil,"], 5: ["Allah selamatkan dia | dengan bayi yang | berkata-kata."], 8: ["Bila Nabi | sallallahu alaihi wasallam | ditanya,", "Baginda menjawab, | “Ibumu,"], 10: ["Jadi, | bila mak panggil | masa kita baru nak | solat sunat,", "Tapi peluang | berbakti kepada mak,"], 11: ["ketika kita sedang | solat sunat,"]}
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
