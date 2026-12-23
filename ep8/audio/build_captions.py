"""EP8: align the storyboard script to whisper timings. The voiceover already carries the reading holds, so it is used untouched.
Writes out/vo.wav and src/captions.js (CAPTIONS, SCENES, DURATION)."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100
S = [
"Letak tangan di dada. Sekarang ketuk, perlahan-lahan. Kalau hati ialah sebuah rumah, kita baru sampai di laman.",
"Al-Quran guna empat perkataan untuk apa yang kita panggil hati, dan ulama menyusunnya seperti lapisan, dari luar ke dalam.",
"Bayangkan sebuah rumah kampung. Ada laman, ada rumah, ada bilik, dan di dalam bilik ada sebuah peti simpanan.",
"Lapisan pertama, sadr, dada. Inilah laman yang luas. Di sinilah Islam bermula.",
"Orang yang Allah lapangkan dadanya untuk Islam, dia berjalan di atas cahaya.",
"Sebab itu Nabi Musa, sebelum berdepan Firaun, berdoa supaya Allah lapangkan dadanya dahulu.",
"Lapisan kedua, qalb, hati. Inilah rumahnya. Di sini iman tinggal.",
"Allah menjadikan iman suatu perkara yang kamu cintai serta diperhiaskannya dalam hati kamu.",
"Qalb bermaksud sesuatu yang berbolak-balik.",
"Sebab itu Nabi bersabda, dalam jasad ada seketul daging. Jika ia baik, baiklah seluruh jasad. Ketahuilah, itulah hati.",
"Lapisan ketiga, fu’ad. Inilah bilik di dalam rumah. Asal katanya, sesuatu yang menyala. Di sinilah kebenaran dilihat dan dirasai.",
"Ketika Nabi melihat Jibril, Allah berfirman, fu’ad tidak mendustakan apa yang dilihatnya.",
"Dan lapisan paling dalam, lubb, peti simpanan yang paling berharga. Lubb ialah akal yang murni, tempat tauhid disimpan. Dalam Al-Quran, yang benar-benar mengambil pengajaran hanyalah ulul albab.",
"Adakah sama orang-orang yang mengetahui dengan orang-orang yang tidak mengetahui? Sesungguhnya orang-orang yang dapat mengambil pelajaran dan peringatan hanyalah orang-orang yang berakal sempurna.",
"Jadi seseorang boleh Islam di dada, tapi iman belum masuk ke rumah. Boleh beriman, tapi belum melihat dengan fu’ad. Dan semuanya bergantung pada teras yang betul.",
"Hari ini, lapisan mana yang perlu anda bersihkan dahulu?",
"Setiap ayat yang kita faham ialah ilmu yang terus mengalir. Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.",
]
toks = []
for a, b, t in json.load(open(here / "words_whisper.json")):
    t = t.strip(); l = t.lower()
    if toks and (t[0] in "-'’" or (toks[-1][2], t) in {("satu", "ringgit"), ("berbola", "balik.")}): toks[-1][1] = b; toks[-1][2] += t
    elif l.startswith('disini') or l.startswith('bidada'): m = a + (b - a) * .35; toks += [[a, m, 'di'], [m, b, l[2:]]]
    else: toks.append([a, b, t])
script = [(k, w) for k, s in enumerate(S) for w in s.split()]
bad = [(x[2], y[1]) for x, y in zip(toks, script) if x[2][:2].lower() != y[1][:2].lower()]
print('first letters differ:', bad); assert len(toks) == len(script), (len(toks), len(script))
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768; DUR = round(len(x) / R, 1)
(ep / 'out').mkdir(exist_ok=True); sf.write(ep / 'out' / 'vo.wav', x, R)
hop = 441; e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::hop]; q = np.where(e <= .012)[0]
quiet = [(r[0] / 100, (r[-1] + 1) / 100) for r in np.split(q, np.where(np.diff(q) > 1)[0] + 1) if len(r) > 22]
words = []
for (k, w), (a, b, _) in zip(script, toks):   # whisper pads words into silence: trim to the audible part
    for q0, q1 in quiet:
        if q0 - .05 <= a < q1 and b > q1 - .1: a = q1
        if q0 > a + .1 and b > q0 and b <= q1 + .1: b = q0 + .05
    words.append([round(float(a), 2), round(float(max(b, a + .12)), 2), w, k])
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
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
print(DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
