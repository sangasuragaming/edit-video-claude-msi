"""EP10: align the storyboard script to whisper timings. The voiceover already holds the storyboard's pauses, so it is used
uncut; only the closing hold for the QR code is added. Writes out/vo.wav and src/captions.js (CAPTIONS, SCENES, DURATION)."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100
# (script text exactly as in the storyboard, silence after the babak in seconds)
S = [
("Gambar ini baru dua bulan lepas. Cantik, ramai yang suka. Sekarang, saya turunkan telefon.", 0),
("Pernah lihat sawah menghijau selepas hujan? Indah. Tetapi, berapa lama?", 0),
("Surah Al-Hadid, ayat dua puluh. Ketahuilah, kehidupan dunia ini hanyalah permainan, hiburan yang melalaikan, perhiasan, bermegah-megah sesama kamu, dan berlumba membanyakkan harta dan anak.", 0),
("Seperti hujan yang tanamannya mengagumkan para petani. Kemudian ia layu, kamu lihat ia menguning, lalu hancur.", 0),
("Dan di akhirat ada azab yang berat, serta keampunan dari Allah dan keredhaan-Nya.", 0),
("Imam Ibnu Juzai menjelaskan, dunia diumpamakan seperti tanaman, cepat berubah selepas cantiknya, dan hancur selepas tumbuhnya.", 0),
("Ayat dua puluh satu. Berlumba-lumbalah kamu menuju keampunan Tuhanmu, dan syurga yang luasnya seluas langit dan bumi.", 0),
("Ayat dua puluh dua dan dua puluh tiga. Tiada satu musibah pun yang menimpa di bumi atau pada diri kamu, melainkan telah tertulis dalam kitab sebelum Kami menciptakannya.", 0),
("Supaya kamu tidak berdukacita atas apa yang luput, dan tidak terlalu gembira dengan apa yang diberikan-Nya.", 0),
("Kata Ibnu Abbas, setiap orang pasti bersedih dan bergembira. Tetapi, jadikan musibah itu sabar, dan jadikan kebaikan itu syukur.", 0),
("Sawah itu pasti menguning. Jangan berlumba untuk sawah. Berlumbalah untuk syurga.", 0),
("Setiap ayat yang kita faham ialah ilmu yang terus mengalir. Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.", 4.0),
]
toks = []
NUM = {"21": ["dua", "puluh", "satu"], "22": ["dua", "puluh", "dua"], "23": ["dua", "puluh", "tiga"]}
W = json.load(open(here / "words_whisper.json"))
for j, (a, b, t) in enumerate(W):
    t = t.strip()
    if toks and (t[0] in "-'’" or (toks[-1][2], t) in {("satu", "ringgit")}): toks[-1][1] = b; toks[-1][2] += t
    elif toks and (toks[-1][2], t) == ("berdua", "kecita"): toks[-1][1:] = [b, "berdukacita"]
    elif t.strip(".") in NUM:  # whisper writes the ayah numbers as digits
        n = NUM[t.strip(".")]; b = max(b, min(a + .75, W[j + 1][0])); d = (b - a) / 3; toks += [[a + i * d, a + (i + 1) * d, w] for i, w in enumerate(n)]
    else: toks.append([a, b, t])
script = [(k, w) for k, (s, _) in enumerate(S) for w in s.split()]
print('first letters differ:', [(x[2], y[1]) for x, y in zip(toks, script) if x[2][:2].lower() != y[1][:2].lower()])
assert len(toks) == len(script), (len(toks), len(script))
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
hop = 441; e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::hop]; voiced = e > .012
def bounds(k):  # silence between babak k-1 and k: (speech end, next onset)
    g = next(i for i, s in enumerate(script) if s[0] == k); c0 = toks[g][0]
    q = [i for i in range(int((c0 - 3.4) * 100), int((c0 + .45) * 100)) if not voiced[i]]
    runs = np.split(q, np.where(np.diff(q) > 1)[0] + 1); r = max(runs, key=len); return float(r[0]) / 100, (float(r[-1]) + 1) / 100
B = [bounds(k) for k in range(1, len(S))]
on = [0.0] + [float(b) for _, b in B]; lastv = float(np.where(voiced)[0][-1]) / 100; end = [a for a, _ in B] + [lastv]
scenes = [[round(a, 2), round(b, 2)] for a, b in zip(on, end)]; shift = [0] * len(S)
DUR = round(lastv + S[-1][1], 1); y = np.zeros(int(DUR * R) + R); y[:len(x)] += x
(ep / 'out').mkdir(exist_ok=True); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
words = []
for (k, w), (a, b, _) in zip(script, toks): words.append([round(max(a, on[k]) + shift[k], 2), round(min(b, end[k] + .1) + shift[k], 2), w, k])
groups, cur = [], []
for wd in words:
    if cur and (len(cur) >= 4 or wd[3] != cur[-1][3] or wd[0] - cur[-1][1] > .35 or re.search(r"[.,?:]$", cur[-1][2])): groups.append(cur); cur = []
    cur.append(wd)
groups.append(cur); merged = []
for g in groups:
    if merged and len(g) == 1 and g[0][3] == merged[-1][0][3] and len(merged[-1]) <= 4 and not re.search(r"[.?:]$", merged[-1][-1][2]) and g[0][0] - merged[-1][-1][1] < .4: merged[-1] += g
    else: merged.append(g)
caps = [{"s": g[0][0], "e": g[-1][1], "k": g[0][3] + 1, "w": [z[:3] for z in g]} for g in merged]
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\nexport const CAPTIONS = {J(caps)};\n")
print(DUR, [round(b - a, 2) for a, b in B])
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
