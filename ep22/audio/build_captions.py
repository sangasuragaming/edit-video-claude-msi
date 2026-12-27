"""EP22: align the script of the storyboard to the whisper timings of the approved voiceover. The voice is laid down whole, exactly as approved:
nothing cut, stretched or paused. It starts at LEAD; TAIL keeps the QR code on screen. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; LEAD, TAIL = .4, 9.0
S = [
"Tarikh gaji, kita tanda. Tarikh cuti, kita kira. Tetapi ada satu tarikh, yang tiada dalam kalendar sesiapa.",
"Mereka bertanya tentangnya, tetapi bukan untuk tahu. Surah Al-Mulk, ayat dua puluh lima. Dan mereka berkata, “Bilakah janji ini, jika kamu orang-orang yang benar?”",
"Kata Ibnu Asyur, hujah penciptaan dalam ayat sebelumnya, tidak mampu mereka bantah. Maka penolakan mereka tertumpu pada satu perkara. Hari kebangkitan.",
"Perhatikan perkataan, “mereka berkata”. Kata Ibnu Asyur, ia dalam bentuk masa kini. Tanda soalan itu diulang, dan terus diulang. Ia bukan soalan ingin tahu. Kata Ibnu Asyur, ia soalan sindiran. Seperti dalam Surah Al-Isra’, mereka menggeleng-gelengkan kepala, dan berkata, “Bilakah itu?”",
"Mereka sengaja memilih perkataan “janji”, kata Ibnu Asyur, untuk menuntut ia ditunaikan. Kerana janji, mesti dipenuhi. “Kamu” dalam ayat ini, kata Ibnu Asyur, merujuk kepada Nabi sallallahu alaihi wasallam dan orang beriman. Merekalah yang sentiasa mengingatkan tentang hari itu.",
"Pernah seorang lelaki bertanya kepada Nabi sallallahu alaihi wasallam, “Bilakah kiamat?” Baginda menjawab, “Apa yang telah kamu sediakan untuknya?” Jawabnya, “Tiada apa-apa, kecuali aku mencintai Allah dan Rasul-Nya.” Sabda Baginda, “Kamu bersama orang yang kamu cintai.”",
"Kita pun sering bertanya, bila. Tarikhnya rahsia. Persediaannya, pilihan kita. Malam ini, sebelum menanda kalendar esok, tanya diri sendiri. Apa yang telah aku sediakan?",
"Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian.",
]
raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]; toks = []
for a, b, t in raw:
    if toks and (t[0] in "-'’" or (toks[-1][2], t) in {("satu", "ringgit"), ("Mereka", "lah")}): toks[-1][1] = b; toks[-1][2] += t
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
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(8)]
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
print(DUR)
for k in range(8): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
