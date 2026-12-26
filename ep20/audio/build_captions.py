"""EP20: align the script of the storyboard to whisper timings and lengthen silences. The voice itself is not edited or stretched; it is cut in
the middle of a silence. Babak 1 has two parts, so that the closed-eyes pause is the 3 seconds the storyboard asks for (the recording has 1.8).
Writes out/vo.wav and src/captions.js (CAPTIONS, SCENES, DURATION, ENV = loudness of the voice at 30 fps, for the sound wave of babak 1)."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100
# (babak, script text exactly as in the storyboard, seconds of silence added before this part)
S = [
(1, "Cuba pejamkan mata. Tiga saat sahaja.", .5),
(1, "Anda masih dengar suara ini, bukan? Sekarang, buka mata. Telinga anda baru mendengar. Mata anda sedang melihat. Dan hati anda memahami.", 1.4),
(2, "Tiga nikmat ini disebut bersama dalam satu ayat. Surah Al-Mulk, ayat dua puluh tiga.", .2),
(3, "Katakanlah: Dialah yang menciptakan kamu, dan menjadikan bagi kamu pendengaran, penglihatan dan hati. Amatlah sedikit kamu bersyukur.", 2.4),
(4, "Imam At-Tabari menerangkan, pendengaran itu untuk kita mendengar, penglihatan untuk melihat, dan hati untuk memahami. Tetapi sedikit sekali kita bersyukur kepada Allah atas nikmat ini.", 1.2),
(5, "Kenapa tiga ini yang disebut? Kata Imam An-Nasafi, kerana inilah alat ilmu. Dengan tiga inilah manusia belajar, faham dan mengenal Penciptanya.", .3),
(6, "Ulama lain menambah, telinga diberi supaya kita mendengar nasihat, mata supaya kita melihat ciptaan-Nya, dan hati supaya kita berfikir dan mengambil pengajaran.", .3),
(7, "Nabi sallallahu alaihi wasallam bersabda, dalam riwayat Muslim: Setiap pagi, setiap sendi daripada kamu ada sedekah yang perlu ditunaikan. Setiap tasbih itu sedekah, setiap tahmid sedekah, setiap tahlil sedekah, setiap takbir sedekah, menyuruh kepada kebaikan itu sedekah, dan mencegah kemungkaran itu sedekah. Dan semua itu memadai dengan dua rakaat solat Duha.", .5),
(8, "Maknanya, syukur bukan sekadar menyebut alhamdulillah. Syukur ialah menggunakan telinga untuk mendengar yang baik, mata untuk melihat yang halal, dan hati untuk kembali kepada Allah.", .5),
(9, "Sebelum anda skrol ke video lain, ingat satu perkara baik yang anda dengar hari ini. Satu yang anda lihat. Dan satu yang anda faham. Kemudian ucapkan, perlahan-lahan: Alhamdulillah.", .3),
(10, "Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian.", 1.2),
]
TAIL = 8.6  # the QR code stays on after the last word
toks = []
for a, b, t in json.load(open(here / "words_whisper.json")):
    t = t.strip()
    if toks and (t[0] in "-'’" or (toks[-1][2], t.strip('.')) == ("satu", "ringgit") or (toks[-1][2], t.strip('.')) == ("wa", "sallam")): toks[-1][1] = b; toks[-1][2] += t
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
    q = [i for i in range(int((c0 - 1.4) * 100), int((c0 + .8) * 100)) if not voiced[i]]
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
n0 = R // 30; ev = np.array([np.sqrt((y[i:i + n0] ** 2).mean()) for i in range(0, int(18 * R), n0)]); ENV = [round(float(v), 2) for v in np.clip(ev / np.percentile(ev[ev > .01], 90), 0, 1)]
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\nexport const CAPTIONS = {J(caps)};\nexport const ENV = {J(ENV)};\n")
print(DUR, 'silences in the recording', [round(b - a, 2) for a, b in B])
for k in range(10): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
