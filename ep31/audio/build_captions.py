"""EP31: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
The attached file (3:05) is the same take as the approved 3:17 one, without its longer pauses. The storyboard lists the approved start of every babak ("Masa sebenar
voiceover"), so silence is added between babak until each one starts exactly there; that includes the 4 s hold of babak 13.
TAIL keeps the infaq screen up. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2
MULA = [0.0, 11.5, 20.2, 30.8, 47.6, 56.5, 70.8, 87.5, 110.7, 122.9, 139.0, 150.9, 158.7, 170.5, 181.1]  # approved start of each babak
S = [
"Akhir bulan. Anda kira duit dalam dompet. Lepas tu, anda kira mulut di meja makan. Satu. Dua. Tiga. Empat. Cukup ke?",
"Kita sayang mereka. Tapi bila duit sempit, takut boleh bertukar jadi marah. Dan yang terkena, orang yang paling dekat.",
"Takut miskin bukan perkara baru. Kata Qatadah: orang jahiliah dahulu membunuh anak-anak mereka kerana takut miskin, lalu Allah menasihati mereka tentang itu.",
"Surah Al-Isra’, ayat tiga puluh satu. Dan janganlah kamu membunuh anak-anak kamu kerana takutkan kepapaan; Kamilah yang memberi rezeki kepada mereka dan kepada kamu. Sesungguhnya perbuatan membunuh mereka adalah satu kesalahan yang besar.",
"Perhatikan susunannya. “Kepada mereka”, disebut dahulu. “Dan kepada kamu”, disebut kemudian. Kenapa anak-anak disebut dahulu?",
"Imam Ibnu Kathir menjelaskan: Allah memulakan dengan rezeki mereka kerana memberi perhatian terhadap mereka. Iaitu, janganlah kamu takut menjadi miskin disebabkan mereka, kerana rezeki mereka ditanggung oleh Allah.",
"Tapi, bagaimana kalau hari ini memang dah tak cukup? Surah Al-An’am, ayat seratus lima puluh satu. Dan janganlah kamu membunuh anak-anak kamu kerana kepapaan, sebenarnya Kamilah yang memberi rezeki kepada kamu dan kepada mereka.",
"Kali ini, “kepada kamu” disebut dahulu. Kata Ibnu Kathir: Adapun dalam ayat ini, oleh kerana kemiskinan itu memang sudah berlaku, Allah berfirman, Kamilah yang memberi rezeki kepada kamu dan kepada mereka, kerana itulah yang lebih penting di sini. Takut tentang esok, atau susah hari ini. Kedua-duanya ada jawapan dalam Al-Quran.",
"Tentang ayat Surah Al-Isra’ tadi, Ibnu Kathir berkata: Ayat yang mulia ini menunjukkan bahawa Allah Taala lebih penyayang terhadap hamba-hamba-Nya, berbanding seorang bapa terhadap anaknya.",
"Sa’ad radiallahu anhu pernah merasakan dirinya ada kelebihan berbanding orang yang di bawahnya. Lalu Nabi sallallahu alaihi wasallam bersabda: Adakah kamu ditolong dan diberi rezeki, melainkan dengan sebab orang-orang yang lemah dalam kalangan kamu?",
"Di rumah anda, siapa yang paling lemah? Mungkin yang masih belajar mengeja. Mungkin ibu atau ayah yang makin perlahan langkahnya. Mungkin ada doa mereka yang anda tak pernah dengar.",
"Duit tetap perlu dikira. Usaha tetap perlu diteruskan. Cuma, jangan letak nama mereka di ruangan tolak.",
"Malam ini, ambil sehelai kertas. Tulis nama setiap orang di meja makan anda. Di sebelah setiap nama, tulis satu doa.",
"Esok, anda akan kira lagi. Satu. Dua. Tiga. Empat. Bukan empat beban. Empat amanah.",
"Dan kalau anda nak ajar anak memberi, mulakan dengan satu ringgit. Biar tangan kecil itu yang hulurkan. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.",
]
# words whisper writes as abbreviations; timed on shorter windows
PECAH = {'RA': [(118.46, 119.04, 'radiallahu'), (119.04, 119.48, 'anhu')], 'SAW': [(124.44, 125.1, 'sallallahu'), (125.1, 125.5, 'alaihi'), (125.5, 125.96, 'wasallam')]}
toks = []
for a, b, t in [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]:
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif t in PECAH: toks += [list(q) for q in PECAH[t]]
    else: toks.append([a, b, t])
for w in toks:  # neighbours of the split words
    if w[2] == 'pernah' and 118 < w[0] < 119: w[0] = 119.48
    if w[2].startswith('bersabda'): w[0] = 125.96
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
K = [k for k, _ in script]; a0 = [next(w[0] for w, k in zip(toks, K) if k == n) for n in range(15)]; b0 = [max(w[1] for w, k in zip(toks, K) if k == n) for n in range(15)]
# cut in the quietest 40 ms of each gap between babak
CUT = [0]
for n in range(1, 15):
    i0, i1 = int((b0[n - 1] - .1) * 100), int(a0[n] * 100); run = [i for i in range(i0, i1) if quiet[i - 2:i + 3].all()]; assert run, n
    CUT.append(run[int(np.argmin([e[i - 2:i + 3].sum() for i in run]))] / 100)
geser = [0.0] + [MULA[n] - a0[n] for n in range(1, 15)]; assert all(b >= a - .06 for a, b in zip(geser, geser[1:])), geser
geser = list(np.maximum.accumulate(np.maximum(geser, 0)))
y = np.zeros(int((len(x) / R + geser[-1] + TAIL + 1) * R)); f = int(.012 * R)
for n in range(15):
    s0, s1 = int(CUT[n] * R), int(CUT[n + 1] * R) if n < 14 else len(x); seg = x[s0:s1].copy()
    if n and geser[n] > geser[n - 1]: seg[:f] *= np.linspace(0, 1, f)
    if n < 14 and geser[n + 1] > geser[n]: seg[-f:] *= np.linspace(1, 0, f)
    o = s0 + int(round(geser[n] * R)); y[o:o + len(seg)] += seg
words = [[round(a + geser[k], 2), round(max(b, a + .12) + geser[k], 2), w, k] for (k, w), (a, b, _) in zip(script, toks)]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption
BARIS = {1: "Akhir bulan. | Anda kira duit | dalam dompet. | Lepas tu, | anda kira mulut | di meja makan. | Satu. | Dua. | Tiga. | Empat. | Cukup ke?",
 2: "Kita sayang mereka. | Tapi bila | duit sempit, | takut boleh | bertukar jadi marah. | Dan yang terkena, | orang yang paling dekat.",
 3: "Takut miskin | bukan perkara baru. | Kata Qatadah: | orang jahiliah dahulu | membunuh anak-anak mereka | kerana takut miskin, | lalu Allah | menasihati mereka | tentang itu.",
 4: "Surah Al-Isra’, | ayat tiga puluh satu.", 5: "Perhatikan susunannya. | “Kepada mereka”, | disebut dahulu. | “Dan kepada kamu”, | disebut kemudian. | Kenapa anak-anak | disebut dahulu?",
 6: "Imam Ibnu Kathir | menjelaskan: | Allah memulakan | dengan rezeki mereka | kerana memberi perhatian | terhadap mereka. | Iaitu,", 7: "Tapi, | bagaimana kalau hari ini | memang dah tak cukup? | Surah Al-An’am, | ayat seratus | lima puluh satu.",
 8: "Kali ini, | “kepada kamu” | disebut dahulu. | Kata Ibnu Kathir: | Adapun dalam ayat ini, | oleh kerana | kemiskinan itu | memang sudah berlaku, | Allah berfirman, | Kamilah yang | memberi rezeki | kepada kamu | dan kepada mereka, | kerana itulah | yang lebih penting | di sini. | Takut tentang esok, | atau susah hari ini. | Kedua-duanya | ada jawapan | dalam Al-Quran.",
 9: "Tentang ayat | Surah Al-Isra’ tadi, | Ibnu Kathir berkata: | Ayat yang mulia ini | menunjukkan bahawa", 10: "Sa’ad radiallahu anhu | pernah merasakan dirinya | ada kelebihan | berbanding orang | yang di bawahnya. | Lalu Nabi | sallallahu alaihi wasallam | bersabda:",
 11: "Di rumah anda, | siapa yang paling lemah? | Mungkin yang masih | belajar mengeja. | Mungkin ibu atau ayah | yang makin perlahan | langkahnya. | Mungkin ada | doa mereka | yang anda | tak pernah dengar.",
 12: "Duit tetap perlu dikira. | Usaha tetap | perlu diteruskan. | Cuma, | jangan letak | nama mereka | di ruangan tolak.",
 13: "Malam ini, | ambil sehelai kertas. | Tulis nama | setiap orang | di meja makan anda. | Di sebelah setiap nama, | tulis satu doa.",
 14: "Esok, | anda akan kira lagi. | Satu. | Dua. | Tiga. | Empat. | Bukan empat beban. | Empat amanah.",
 15: "Dan kalau anda | nak ajar anak memberi, | mulakan dengan | satu ringgit. | Biar tangan kecil itu | yang hulurkan. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian. | Sedikit dari kita, | besar manfaatnya | untuk rumah Allah."}
caps = []
for k, L in BARIS.items():
    ws = [w for w in words if w[3] == k - 1]; i = 0
    for line in L.split(' | '):
        n = line.split(); assert [w[2] for w in ws[i:i + len(n)]] == n, (k, line, [w[2] for w in ws[i:i + len(n)]])
        g = ws[i:i + len(n)]; i += len(n); caps.append({"s": g[0][0], "e": g[-1][1], "k": k, "w": [z[:3] for z in g]})
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\n// every spoken word: [start, end, word, babak]\nexport const WORDS = {J([[a, b, w, k + 1] for a, b, w, k in words])};\nexport const CAPTIONS = {J(caps)};\n")
print(DUR, 'added silence per babak:', [round(b - a, 2) for a, b in zip(geser, geser[1:])])
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
