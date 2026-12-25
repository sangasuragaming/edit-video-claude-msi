"""EP19: align the storyboard script to whisper timings and lengthen the silences between babak towards the storyboard times. The
voice itself is not edited or stretched; it is cut in the middle of the silence between two parts. Babak 6 and 7 have two parts: a pause before the reflection and before the answer.
Writes out/vo.wav and src/captions.js (CAPTIONS, SCENES, DURATION)."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100
# (babak, script text exactly as in the storyboard, seconds of silence added before this part)
S = [
(1, "Troli dah penuh. Tapi mata masih pandang troli orang sebelah. Pernah rasa macam tu?", .3),
(2, "Surah At-Takathur, ayat satu dan dua. Kamu telah dilalaikan oleh perlumbaan memperbanyakkan dunia, sehingga kamu masuk ke dalam kubur.", .4),
(3, "Imam At-Tabari menjelaskan, ia bermaksud bermegah dengan banyaknya harta dan bilangan, sehingga lalai daripada taat kepada Tuhan.", 1.5),
(4, "Menariknya, Allah menggunakan perkataan ziarah. Seorang Arab yang mendengar ayat ini berkata, penziarah itu pasti pulang, bukan menetap. Kubur hanya persinggahan.", .4),
(5, "Ayat tiga dan empat. Sekali-kali tidak. Kamu akan mengetahui. Kemudian, sekali-kali tidak. Kamu akan mengetahui.", .5),
(6, "Kata Imam Al-Mawardi, amaran ini diulang untuk menegaskan dan memberatkannya.", 1.5),
(6, "Kerana hati kita mudah lupa.", .6),
(7, "Ayat lima. Sekali-kali tidak. Sekiranya kamu mengetahui dengan ilmu yang yakin.", .3),
(7, "Jawapannya disembunyikan. Nescaya tiada apa yang mampu melalaikan kamu.", 1.3),
(8, "Nabi bersabda, wahai anak Adam, tiada bagimu daripada hartamu kecuali apa yang kamu makan lalu habis, apa yang kamu pakai lalu lusuh, atau apa yang kamu sedekahkan lalu kekal.", 1.0),
(9, "Hari ini, sebelum membeli sesuatu, tanya diri anda. Ini keperluan, atau sekadar mahu lebih daripada orang lain?", 1.3),
(10, "Setiap ayat yang kita faham ialah ilmu yang terus mengalir. Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.", .5),
]
TAIL = 2.6  # the QR code stays on after the last word
toks = []
for a, b, t in json.load(open(here / "words_whisper.json")):
    t = t.strip()
    if toks and (t[0] in "-'’" or (toks[-1][2], t.strip('.')) == ("satu", "ringgit")): toks[-1][1] = b; toks[-1][2] += t
    else: toks.append([a, b, t])
fix, SPLIT = [], {}
for a, b, t in toks:
    q = t.lower().strip('.,?')
    if q in SPLIT: u, v, k = SPLIT[q]; m = a + (b - a) * k; fix += [[a, m, u], [m, b, v]]
    else: fix.append([a, b, t])
toks = fix
script = [(k, w) for k, (_, s, _t) in enumerate(S) for w in s.split()]
print('first letters differ:', [(x[2], y[1]) for x, y in zip(toks, script) if x[2][:2].lower() != y[1][:2].lower()])
assert len(toks) == len(script), (len(toks), len(script))
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::441]; voiced = e > .01
def bounds(k):  # silence between babak k-1 and k: (speech end, next onset)
    g = next(i for i, s in enumerate(script) if s[0] == k); c0 = toks[g][0]
    q = [i for i in range(int((c0 - .9) * 100), int((c0 + .4) * 100)) if not voiced[i]]
    runs = np.split(q, np.where(np.diff(q) > 1)[0] + 1); r = max(runs, key=len); return float(r[0]) / 100, (float(r[-1]) + 1) / 100
B = [bounds(k) for k in range(1, len(S))]; vi = np.where(voiced)[0]
on = [float(vi[0]) / 100] + [b for _, b in B]; end = [a for a, _ in B] + [float(vi[-1] + 1) / 100]
cut = [0.0] + [(a + b) / 2 for a, b in B] + [len(x) / R]
shift = [float(v) for v in np.cumsum([d for *_, d in S])]
scenes = [[round(a + d, 2), round(b + d, 2)] for a, b, d in zip(on, end, shift)]
DUR = round(scenes[-1][1] + TAIL, 1); y = np.zeros(int(DUR * R) + R); f = int(.012 * R)
for k in range(len(S)):
    a, b = int(max(0, cut[k]) * R), int(cut[k + 1] * R); s = x[a:b].copy(); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); o = int((cut[k] + shift[k]) * R)
    if o < 0: s = s[-o:]; o = 0
    y[o:o + len(s)] += s
(ep / 'out').mkdir(exist_ok=True); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
words = [[round(max(a, on[k]) + shift[k], 2), round(min(b, end[k] + .1) + shift[k], 2), w, k] for (k, w), (a, b, _) in zip(script, toks)]
words = [w[:3] + [S[w[3]][0] - 1, w[3]] for w in words]
parts = scenes; scenes = [[min(p[0] for p, s in zip(parts, S) if s[0] == b), max(p[1] for p, s in zip(parts, S) if s[0] == b)] for b in range(1, 11)]
groups, cur = [], []
for wd in words:
    if cur and (len(cur) >= 4 or wd[3] != cur[-1][3] or wd[0] - cur[-1][1] > .35 or re.search(r"[.,?:”]$", cur[-1][2])): groups.append(cur); cur = []
    cur.append(wd)
groups.append(cur); merged = []
for g in groups:
    if merged and len(g) == 1 and g[0][3] == merged[-1][0][3] and len(merged[-1]) <= 4 and not re.search(r"[.?:”]$", merged[-1][-1][2]) and g[0][0] - merged[-1][-1][1] < .4: merged[-1] += g
    else: merged.append(g)
caps = [{"s": g[0][0], "e": g[-1][1], "k": g[0][3] + 1, "w": [z[:3] for z in g]} for g in merged]
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\nexport const CAPTIONS = {J(caps)};\n")
print(DUR, 'silences in the recording', [round(b - a, 2) for a, b in B])
for k in range(10): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
