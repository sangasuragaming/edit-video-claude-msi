"""EP7: splice storyboard holds into the voiceover (words untouched), align the script to whisper timings.
Writes out/vo.wav (with holds) and src/captions.js (CAPTIONS, SCENES, DURATION)."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100
# (script text exactly as in the storyboard, silence after the babak in seconds)
S = [
("Cuba genggam tangan, kuat-kuat. Begitulah kita bila dapat rezeki. Bila rezeki hilang, tangan yang sama menggigil.", .8),
("Allah sudah gambarkan perangai ini dalam Surah Al-Ma’arij. Sesungguhnya manusia dijadikan bersifat halu’.", 2.9),
("Apabila ditimpa kesusahan, dia berkeluh-kesah.", 2.5),
("Dan apabila mendapat kebaikan, dia amat kedekut.", 2.7),
("Perkataan kuncinya ialah halu’. Seorang ahli bahasa Arab, Tha’lab, pernah ditanya, apa maksudnya? Jawapannya ringkas. Allah sudah tafsirkan sendiri. Dan tiada tafsiran yang lebih jelas daripada tafsiran Allah.", 1.0),
("Bila susah datang, dia gelabah. Bila senang datang, dia genggam.", 2.0),
("Imam At-Tabari menerangkan, halu’ ialah resah yang melampau, bercampur tamak yang melampau. Dua-duanya datang dari satu punca, iaitu hati yang rasa tak pernah cukup.", .9),
("Nabi sallallahu alaihi wasallam menyebut, antara sifat paling buruk pada seseorang ialah kedekut yang menggelisahkan, dan pengecut yang mencabut hati.", 1.1),
("Dalam Sahih Muslim pula, baginda menggambarkan sebaliknya. Orang beriman, bila senang dia bersyukur, bila susah dia bersabar, dan kedua-duanya baik untuknya.", .9),
("Ahli psikologi Daniel Kahneman dan Amos Tversky mendapati, rasa rugi biasanya terasa kira-kira dua kali lebih kuat berbanding rasa untung yang sama besar.", 1.0),
("Jadi sifat ini memang ada dalam diri manusia. Yang Al-Quran tunjukkan ialah jalan keluarnya.", 2.2),
("Kecuali orang yang solat, yang tetap menjaga solatnya.", 3.0),
("Ibnu Mas’ud menyebut, mereka ialah orang yang menunaikan solat pada waktunya.", 1.1),
("Lima kali sehari kita berhenti, berdiri di hadapan Allah, dan mengingatkan diri bahawa semua ini milik Dia. Lama-kelamaan, hati belajar untuk tidak gelabah, dan tangan belajar untuk tidak menggenggam.", 2.2),
("Cuba minggu ini. Bila rasa panik, jangan buat keputusan dulu. Tunggu sampai selesai solat yang berikutnya. Dan bila dapat rezeki lebih, asingkan sedikit untuk orang lain sebelum kita belanjakan.", .9),
("Setiap ayat yang kita faham ialah ilmu yang terus mengalir. Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.", 2.6),
]
toks = []
for a, b, t in json.load(open(here / "words_whisper.json")):
    t = t.strip()
    if toks and (t[0] in "-'’" or (toks[-1][2], t) in {("satu", "ringgit"), ("berkeloh", "kesah."), ("Lama", "kelamaan,")}): toks[-1][1] = b; toks[-1][2] += t
    else: toks.append([a, b, t])
script = [(k, w) for k, (s, _) in enumerate(S) for w in s.split()]
assert len(toks) == len(script), (len(toks), len(script), [(x[2], y[1]) for x, y in zip(toks, script) if x[2][:2].lower() != y[1][:2].lower()])
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
hop = 441; e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::hop]; voiced = e > .012
def bounds(k):  # silence between babak k-1 and k: (speech end, next onset)
    g = next(i for i, s in enumerate(script) if s[0] == k); c0 = toks[g][0]
    q = [i for i in range(int((c0 - .9) * 100), int((c0 + (1.0 if k == 11 else .45)) * 100)) if not voiced[i]]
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
