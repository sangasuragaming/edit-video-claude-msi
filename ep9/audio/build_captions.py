"""EP9: align the storyboard script to whisper timings and insert the storyboard's reading holds as silence between babak
(no word changed). Writes out/vo.wav and src/captions.js (CAPTIONS, SCENES, DURATION)."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100
# (script text exactly as in the storyboard, silence after the babak in seconds)
S = [
("Pukul tiga pagi. Bau asap. Siapa yang anda kejutkan dahulu? Tentu keluarga. Tak ada siapa mahu lari seorang diri.", 1.6),
("Kita kunci pintu, pasang pagar, jaga anak dari bahaya. Tetapi, siapa jaga mereka dari api neraka?", 1.6),
("Surah At-Tahrim, ayat enam. Wahai orang-orang yang beriman, peliharalah diri kamu dan keluarga kamu dari api neraka, yang bahan bakarnya manusia dan batu.", 3.0),
("Dijaga oleh malaikat yang kasar lagi keras, yang tidak menderhakai Allah, dan melakukan apa yang diperintahkan.", 3.0),
("Bagaimana caranya? Kata Saidina Ali, ajarlah mereka dan didiklah mereka.", .9),
("Kata Qatadah, suruh mereka taat kepada Allah, dan larang mereka dari maksiat.", 1.2),
("Ayat tujuh. Wahai orang kafir, jangan kamu memberi alasan pada hari ini. Kamu hanya dibalas dengan apa yang kamu kerjakan.", 3.0),
("Hari itu, alasan tidak lagi diterima. Peluangnya, sekarang.", 2.0),
("Ayat lapan. Wahai orang-orang yang beriman, bertaubatlah kepada Allah dengan taubat nasuha. Mudah-mudahan Tuhan kamu menghapuskan kesalahan kamu, dan memasukkan kamu ke dalam syurga yang mengalir di bawahnya beberapa sungai.", 3.0),
("Kata Saidina Umar, Ubai dan Muaz, taubat nasuha ialah bertaubat, kemudian tidak kembali kepada dosa itu, seperti susu yang sudah diperah, tidak kembali ke tempatnya.", 1.7),
("Pada hari Allah tidak akan menghinakan Nabi dan orang-orang yang beriman bersamanya, cahaya mereka bergerak di hadapan dan di kanan mereka.", 3.0),
("Mereka berdoa: Wahai Tuhan kami, sempurnakanlah cahaya kami, dan ampunilah kami. Sesungguhnya Engkau Maha Kuasa atas segala sesuatu.", 3.0),
("Menjaga keluarga bermula dengan menjaga diri. Ajar, didik, dan bertaubat bersama.", 1.2),
("Esok Subuh, siapa yang anda kejutkan dahulu?", 3.0),
("Setiap ayat yang kita faham ialah ilmu yang terus mengalir. Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.", 3.0),
]
toks = []
for a, b, t in json.load(open(here / "words_whisper.json")):
    t = t.strip()
    if toks and (t[0] in "-'’" or (toks[-1][2], t) in {("satu", "ringgit")}): toks[-1][1] = b; toks[-1][2] += t
    elif t in ("dihadapan", "dikanan"): m = a + (b - a) * .25; toks += [[a, m, "di"], [m, b, t[2:]]]
    else: toks.append([a, b, t])
script = [(k, w) for k, (s, _) in enumerate(S) for w in s.split()]
print('first letters differ:', [(x[2], y[1]) for x, y in zip(toks, script) if x[2][:2].lower() != y[1][:2].lower()])
assert len(toks) == len(script), (len(toks), len(script))
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
hop = 441; e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::hop]; voiced = e > .012
def bounds(k):  # silence between babak k-1 and k: (speech end, next onset)
    g = next(i for i, s in enumerate(script) if s[0] == k); c0 = toks[g][0]
    q = [i for i in range(int((c0 - .9) * 100), int((c0 + .45) * 100)) if not voiced[i]]
    runs = np.split(q, np.where(np.diff(q) > 1)[0] + 1); r = max(runs, key=len); return float(r[0]) / 100, (float(r[-1]) + 1) / 100
B = [bounds(k) for k in range(1, len(S))]
on = [0.0] + [float(b) for _, b in B]; lastv = float(np.where(voiced)[0][-1]) / 100; end = [a for a, _ in B] + [lastv]
out, scenes, shift, T = [], [], [], 0.0
def fade(y, n=300): y = y.copy(); r = np.linspace(0, 1, n); y[:n] *= r; y[-n:] *= r[::-1]; return y
for k in range(len(S)):
    pre = min(.1, (on[k] - end[k - 1]) / 2) if k else 0; post = min(.12, (on[k + 1] - end[k]) / 2) if k < len(S) - 1 else .12
    seg = fade(x[int((on[k] - pre) * R):int((end[k] + post) * R)]); shift.append(T - on[k])
    scenes.append([round(T, 2), round(T + end[k] - on[k], 2)]); out.append((T - pre, seg)); T += end[k] - on[k] + S[k][1]
DUR = round(T, 1); y = np.zeros(int(DUR * R) + R)
for t0, seg in out: i = max(0, int(t0 * R)); y[i:i + len(seg)] += seg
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
