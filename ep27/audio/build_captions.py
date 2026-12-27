"""EP27: align the script of the storyboard to the whisper timings of the approved voiceover. The voice is laid down whole, exactly as approved:
nothing cut, stretched or paused. It starts at LEAD; TAIL keeps the infaq screen up. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; LEAD, TAIL = .4, 9.0
S = [
"Cuba tengok resit terakhir anda. Berapa yang dibelanjakan, semuanya tercetak. Tapi satu soalan tak pernah tercetak. Ke mana?",
"Surah Al-Isra, ayat dua puluh enam. Dan berikanlah kepada kerabatmu, dan orang miskin serta orang musafir akan haknya masing-masing; dan janganlah engkau membelanjakan hartamu dengan boros yang melampau.",
"Ayat dua puluh tujuh. Sesungguhnya orang-orang yang boros itu adalah saudara-saudara Syaitan, sedang Syaitan itu pula adalah makhluk yang sangat kufur kepada Tuhannya.",
"Perkataan Arabnya, tabzir. Ibnu Mas’ud berkata: tabzir ialah membelanjakan harta bukan pada haknya. Ibnu Abbas juga berkata begitu.",
"Kata Mujahid: kalau seseorang membelanjakan seluruh hartanya pada yang hak, dia bukan pembazir. Kalau dia membelanjakan secupak bukan pada haknya, itu tabzir. Jadi soalannya bukan sekadar berapa. Tapi ke mana.",
"Kenapa sampai disebut saudara syaitan? Kata At-Tabari, orang Arab memanggil sesiapa yang mengikut jejak satu kaum, saudara mereka.",
"Kenapa syaitan disebut sangat kufur? Kata Ibnu Kathir, kerana dia mengingkari nikmat Allah ke atasnya, dan tidak taat. Lawan kufur nikmat ialah syukur. Firman Allah dalam Surah Ibrahim, ayat tujuh: Demi sesungguhnya! Jika kamu bersyukur nescaya Aku akan tambahi nikmatKu kepada kamu.",
"Sekarang, baca semula resit kita. Nasi yang tak habis, masuk tong sampah. Langganan yang dah lupa, tapi ditolak setiap bulan. Troli yang penuh sebab diskaun, bukan sebab perlu.",
"Tentang suapan yang jatuh pun, Nabi sallallahu alaihi wasallam bersabda: Apabila suapan salah seorang daripada kamu jatuh, buanglah kotoran daripadanya dan makanlah, dan janganlah dibiarkan untuk syaitan.",
"Tapi jangan pula lari ke hujung yang satu lagi. Ayat dua puluh sembilan. Dan janganlah engkau jadikan tanganmu terbelenggu di lehermu, dan janganlah pula engkau menghulurkannya dengan sehabis-habisnya, kerana akibatnya akan tinggalah engkau dengan keadaan yang tercela serta kering keputusan.",
"Kata As-Sa’di, syaitan mengajak kepada bakhil. Bila tidak diikut, dia mengajak kepada boros dan tabzir.",
"Ini bukan untuk rasa bersalah. Ini untuk semak arah. Malam ini, ambil satu resit. Tanya satu soalan sahaja. Ke mana? Kemudian alihkan sedikit kepada yang ada hak. Kerabat. Orang miskin. Musafir.",
"Imam Asy-Syafi’i berkata: tiada tabzir dalam amal kebaikan. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]; toks = []
for a, b, t in raw:
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif t.strip('.,?').lower() == 'kemana': d = (b - a) * .4; toks += [[a, a + d, 'Ke'], [a + d, b, 'mana']]  # whisper joins the two words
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
    if cur and (len(cur) >= 4 or wd[3] != cur[-1][3] or wd[0] - cur[-1][1] > .35 or re.search(r"[.,?!:;”]$", cur[-1][2])): groups.append(cur); cur = []
    cur.append(wd)
groups.append(cur); merged = []
for g in groups:
    if merged and len(g) == 1 and g[0][3] == merged[-1][0][3] and len(merged[-1]) <= 4 and not re.search(r"[.?!:;”]$", merged[-1][-1][2]) and g[0][0] - merged[-1][-1][1] < .4: merged[-1] += g
    else: merged.append(g)
# phrases that must stay on one line, as "babak: line | line"
BREAKS = {1: ["Cuba tengok | resit terakhir anda.", "Berapa yang | dibelanjakan,", "Tapi satu soalan | tak pernah tercetak."], 4: ["tabzir ialah | membelanjakan harta | bukan pada haknya.", "Ibnu Abbas | juga berkata begitu."],
 5: ["kalau seseorang | membelanjakan | seluruh hartanya | pada yang hak,", "Kalau dia | membelanjakan secupak | bukan pada haknya,", "Jadi soalannya | bukan sekadar berapa."],
 6: ["Kenapa sampai disebut | saudara syaitan?", "orang Arab memanggil | sesiapa yang mengikut | jejak satu kaum,"], 7: ["Kenapa syaitan | disebut sangat kufur?", "kerana dia mengingkari | nikmat Allah | ke atasnya,", "Lawan kufur nikmat | ialah syukur.", "Firman Allah | dalam Surah Ibrahim,"],
 8: ["baca semula | resit kita.", "Nasi yang tak habis, | masuk tong sampah.", "Langganan yang dah lupa, | tapi ditolak | setiap bulan.", "Troli yang penuh | sebab diskaun, | bukan sebab perlu."], 9: ["Tentang suapan | yang jatuh pun, | Nabi | sallallahu alaihi wasallam | bersabda:"],
 10: ["Tapi jangan pula | lari ke hujung | yang satu lagi."], 11: ["syaitan mengajak | kepada bakhil.", "Bila tidak diikut, | dia mengajak | kepada boros | dan tabzir."],
 12: ["Ini bukan untuk | rasa bersalah.", "Ini untuk | semak arah.", "ambil satu resit.", "Tanya satu | soalan sahaja.", "Kemudian | alihkan sedikit | kepada yang ada hak."], 13: ["Imam Asy-Syafi’i | berkata:", "tiada tabzir | dalam amal kebaikan."]}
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
