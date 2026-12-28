"""EP26: align the script of the storyboard to the whisper timings of the supplied voiceover. The voice is laid down whole, exactly as supplied:
nothing cut, stretched or paused. It starts at LEAD; TAIL keeps the QR code on screen. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; LEAD, TAIL = .4, 9.0
S = [
"Isnin, telefon dari hospital. Rabu, surat daripada bank. Jumaat, cikgu telefon pasal anak. Satu belum selesai, satu lagi sampai. Rasa macam kena timbus.",
"Al-Quran menceritakan Nabi Yusuf alaihissalam di dasar perigi. Saudara-saudaranya sendiri yang sepakat melepaskan baginda ke situ.",
"Dan di situ, turun satu janji. Surah Yusuf, ayat lima belas. “Dan Kami pula ilhamkan kepadanya: Sesungguhnya engkau, wahai Yusuf, akan terselamat, dan akan memberi tahu mereka tentang hal perbuatan mereka ini, sedang mereka tidak sedar dan tidak mengingatinya lagi.”",
"Imam Ibnu Kathir menjelaskan, wahyu itu untuk menenangkan hati Nabi Yusuf dan meneguhkannya. Maksudnya, “Janganlah engkau bersedih atas apa yang menimpamu ini. Sesungguhnya bagimu daripadanya kelapangan dan jalan keluar yang baik.” Tali belum turun. Janji dah turun dulu.",
"Kemudian barulah satu rombongan sampai, dan timba dihulurkan. Baginda dibawa ke Mesir. Allah berfirman, “Dan demikianlah caranya Kami menetapkan kedudukan Yusuf di bumi Mesir, untuk dihormati dan disayangi.”",
"Tapi naik itu bukan automatik. Tentang Bani Israil, Allah berfirman dalam Surah As-Sajdah, ayat dua puluh empat. “Dan Kami jadikan dari kalangan mereka beberapa pemimpin, yang membimbing kaum masing-masing kepada hukum ugama Kami, selama mereka bersikap sabar dalam menjalankan tugas itu, serta mereka tetap yakin akan ayat-ayat keterangan Kami.”",
"Sebahagian ulama berkata, dengan sabar dan yakin, dicapai kepimpinan dalam agama. Sabar, supaya tanah tu tak tertimbun dalam hati. Yakin, supaya kita berani pijak, dan naik.",
"Nabi sallallahu alaihi wasallam bersabda, “Apabila Allah telah menetapkan bagi seorang hamba satu kedudukan yang tidak mampu dicapai dengan amalnya, Allah mengujinya pada tubuhnya, hartanya, atau anaknya.”",
"“Kemudian Allah memberinya kesabaran, hingga dia sampai ke kedudukan itu.” Ujian daripada Allah. Sabar pun, Allah yang beri.",
"Lama selepas itu, saudara-saudara yang sama datang ke Mesir. Mereka tidak mengenalnya. Janji itu tertunai. Nabi Yusuf berkata, “Sebenarnya sesiapa yang bertaqwa dan bersabar, maka sesungguhnya Allah tidak menghilangkan pahala orang-orang yang berbuat kebaikan.”",
"Malam ni, pilih satu ujian yang paling berat. Tanya diri, apa satu langkah yang saya boleh pijak esok? Doa. Solat. Atau minta tolong.",
"Isnin. Rabu. Jumaat. Tanah yang sama. Cuma kali ini, ia di bawah kaki kita.",
"Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# whisper writes some words its own way: (heard, number of script words it stands for)
SPLIT = {"15": 2, "24": 3, "SAW": 3, "RM1": 2, "memberitahu": 2}
raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]; toks = []
for a, b, t in raw:
    q = t.strip('.,?')
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif q in SPLIT: n = SPLIT[q]; d = (b - a) / n; toks += [[a + d * i, a + d * (i + 1), q] for i in range(n)]
    else: toks.append([a, b, t])
script = [(k, w) for k, s in enumerate(S) for w in s.split()]
norm = lambda s: re.sub(r"\W", "", s.lower())
print('spelling differences:', [(x[2], y[1]) for x, y in zip(toks, script) if norm(x[2]) != norm(y[1])])
assert len(toks) == len(script), (len(toks), len(script))
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::441]; quiet = e < .008
for w in toks:  # whisper counts the pause before a word as part of it: start at the real onset
    i, j = max(int((w[0] - .06) * 100), 0), int((w[1] - .08) * 100); q = [n for n in range(i, j) if quiet[n]]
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
BREAKS = {2: ["Al-Quran menceritakan | Nabi Yusuf alaihissalam | di dasar perigi.", "Saudara-saudaranya | sendiri yang sepakat | melepaskan baginda | ke situ."],
  4: ["wahyu itu untuk | menenangkan hati | Nabi Yusuf | dan meneguhkannya.", "“Janganlah engkau | bersedih atas apa | yang menimpamu ini.", "Sesungguhnya bagimu | daripadanya kelapangan | dan jalan keluar | yang baik.”"],
  5: ["Kemudian barulah | satu rombongan sampai,", "Baginda dibawa | ke Mesir."], 7: ["Sebahagian ulama berkata,", "dicapai kepimpinan | dalam agama.", "supaya tanah tu | tak tertimbun | dalam hati."],
  8: ["Nabi sallallahu | alaihi wasallam | bersabda,", "“Apabila Allah | telah menetapkan | bagi seorang hamba | satu kedudukan | yang tidak mampu | dicapai dengan amalnya,", "Allah mengujinya | pada tubuhnya,"],
  9: ["“Kemudian Allah | memberinya kesabaran, | hingga dia sampai | ke kedudukan itu.”"], 10: ["saudara-saudara | yang sama datang | ke Mesir."], 11: ["pilih satu ujian | yang paling berat.", "apa satu langkah | yang saya boleh | pijak esok?"]}
flat = [w for g in merged for w in g]; cut = {id(g[0]) for g in merged}
for k, L in BREAKS.items():
    ws = [w for w in flat if w[3] == k - 1]
    for line in L:
        parts = [q.split() for q in line.split(" | ")]; seq = sum(parts, []); i = next(i for i in range(len(ws)) if [w[2] for w in ws[i:i + len(seq)]] == seq)
        for w in ws[i:i + len(seq)]: cut.discard(id(w))
        for q in parts: cut.add(id(ws[i])); i += len(q)
        if i < len(ws): cut.add(id(ws[i]))
merged = []
for w in flat: merged.append([w]) if id(w) in cut else merged[-1].append(w)
caps = [{"s": g[0][0], "e": g[-1][1], "k": g[0][3] + 1, "w": [z[:3] for z in g]} for g in merged]
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\nexport const CAPTIONS = {J(caps)};\n")
print(DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
