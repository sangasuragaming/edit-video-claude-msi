"""EP34: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched, added or re-spoken
(the three quiet seconds of babak 15 are already in the recording). TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2
S = [
"Kalau seorang Muslim itu sebatang pokok, agak-agak, pokok apa?",
"Rasulullah sallallahu alaihi wasallam pernah bertanya kepada para sahabat: “Sesungguhnya antara pokok-pokok, ada sebatang pokok yang tidak gugur daunnya, dan ia perumpamaan orang Muslim. Beritahulah kepadaku, pokok apakah itu?”",
"Para sahabat berkata: “Wahai Rasulullah, beritahulah kami tentangnya.” Baginda menjawab: “Ia pokok kurma.”",
"Pada pokok kurma, kita nampak daunnya. Kita nampak buahnya. Tapi ada satu bahagian yang kita tak nampak. Akarnya.",
"Di dalam Al-Quran, Allah juga membuat perumpamaan dengan sebatang pokok. Dengar, dan perhatikan akarnya.",
"Surah Ibrahim, ayat dua puluh empat. “Tidakkah engkau melihat (wahai Muhammad) bagaimana Allah mengemukakan satu perbandingan, iaitu: kalimah yang baik adalah sebagai sebatang pohon yang baik, yang pangkalnya (akar tunjangnya) tetap teguh, dan cabang pucuknya menjulang ke langit.”",
"“Dia mengeluarkan buahnya pada tiap-tiap masa dengan izin Tuhannya. Dan Allah mengemukakan perbandingan-perbandingan itu untuk manusia, supaya mereka beringat (mendapat pelajaran).”",
"Apakah kalimah yang baik itu? Ibnu Abbas menafsirkan: “Syahadah bahawa tiada Tuhan melainkan Allah.” Dan pangkal yang teguh itu? “La ilaha illallah, di dalam hati orang mukmin.”",
"Buahnya pula? Kata Ibnu Kathir, pada pokok itu “sentiasa ada buah pada setiap waktu, musim panas atau musim sejuk, malam atau siang. Begitulah orang mukmin, sentiasa diangkat amal soleh baginya, pada waktu-waktu malam dan di hujung-hujung siang, pada setiap waktu dan ketika.”",
"Kemudian, ada pokok yang kedua. “Dan bandingan Kalimah yang jahat dan buruk samalah seperti sebatang pohon yang tidak berguna yang mudah tercabut akar-akarnya dari muka bumi; tidak ada tapak baginya untuk tetap hidup.”",
"Kedua-duanya pokok. Bezanya, di bawah tanah.",
"Suatu hari nanti, kita pun akan berada di bawah tanah. Dan di situ, ada satu lagi soalan.",
"Rasulullah sallallahu alaihi wasallam bersabda, riwayat Al-Bukhari: “Seorang Muslim, apabila disoal di dalam kubur, dia bersaksi bahawa tiada Tuhan melainkan Allah, dan bahawa Muhammad itu Rasul Allah. Itulah firman-Nya:” “Allah menetapkan (pendirian) orang-orang yang beriman dengan kalimah yang tetap teguh dalam kehidupan dunia dan akhirat.”",
"Perasan tak? Kalimahnya sama. Yang menjadi akar di dalam hati, itulah yang menjadi jawapan di dalam kubur. Dan yang meneguhkan orang beriman, ialah Allah.",
"Malam ini, sebelum tidur, sebutlah perlahan-lahan. La ilaha illallah. Bukan untuk didengar orang. Untuk akar di dalam hati sendiri.",
"Jagalah akar itu, sementara kita masih di atas tanah.",
"Infaq yang tiada siapa nampak pun, Allah tahu. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
pecah = lambda a, b, L: (lambda n, c: [[a + (b - a) * c[i] / n, a + (b - a) * c[i + 1] / n, w] for i, w in enumerate(L)])(sum(map(len, L)), [sum(map(len, L[:i])) for i in range(len(L) + 1)])
toks = []
for a, b, t in [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]:
    n = re.sub(r"\W", "", t)
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif n == 'SAW': toks += [[a, a + (b - a) * .42, 'sallallahu'], [a + (b - a) * .42, a + (b - a) * .66, 'alaihi'], [a + (b - a) * .66, b, 'wasallam']]
    elif n == '24': toks += pecah(a, b, ['dua', 'puluh', 'empat'])
    elif n == 'Rasulullah' and toks and toks[-1][2] == 'itu': toks += pecah(a, b, ['Rasul', 'Allah'])
    else: toks.append([a, b, t])
script = [(k, w) for k, s in enumerate(S) for w in s.split()]
print('differences:', [(x[2], y[1]) for x, y in zip(toks, script) if re.sub(r"\W", "", x[2].lower()) != re.sub(r"\W", "", y[1].lower())])
assert len(toks) == len(script), (len(toks), len(script))
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::441]; quiet = e < .008
for w in toks:  # whisper counts the pause before a word as part of it: start at the real onset
    i, j = max(int((w[0] - .06) * 100), 0), int((w[1] - .08) * 100); q = [n for n in range(i, j) if n < len(quiet) and quiet[n]]
    if q:
        r = [r for r in np.split(q, np.where(np.diff(q) > 1)[0] + 1) if len(r) >= 12]
        if r: w[0] = (r[-1][-1] + 1) / 100
words = [[round(a, 2), round(max(b, a + .12), 2), w, k] for (k, w), (a, b, _) in zip(script, toks)]
for q, z in zip(words, words[1:]): q[1] = min(q[1], z[0]) if z[0] > q[0] else q[1]
DUR = round(max(words[-1][1], len(x) / R) + TAIL - .3, 1); (ep / 'out').mkdir(exist_ok=True); y = np.concatenate([x, np.zeros(int((TAIL + 2) * R))]); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption. Words that a panel carries in full are left out here
BARIS = {1: "Kalau seorang Muslim | itu sebatang pokok, | agak-agak, | pokok apa?",
 2: "Rasulullah | sallallahu alaihi wasallam | pernah bertanya | kepada para sahabat:",
 3: "Para sahabat berkata: | “Wahai Rasulullah, | beritahulah kami | tentangnya.” | Baginda menjawab: | “Ia pokok kurma.”",
 4: "Pada pokok kurma, | kita nampak daunnya. | Kita nampak buahnya. | Tapi ada | satu bahagian | yang kita tak nampak. | Akarnya.",
 5: "Di dalam Al-Quran, | Allah juga membuat | perumpamaan | dengan sebatang pokok. | Dengar, | dan perhatikan | akarnya.",
 6: "Surah Ibrahim, | ayat dua puluh empat.",
 8: "Apakah kalimah | yang baik itu? | Ibnu Abbas | menafsirkan: | “Syahadah bahawa | tiada Tuhan | melainkan Allah.” | Dan pangkal | yang teguh itu?",
 9: "Buahnya pula? | Kata Ibnu Kathir, | pada pokok itu | “sentiasa ada buah | pada setiap waktu, | musim panas | atau musim sejuk, | malam atau siang. | Begitulah | orang mukmin, | sentiasa diangkat | amal soleh baginya, | pada waktu-waktu | malam | dan di hujung-hujung | siang, | pada setiap waktu | dan ketika.”",
 10: "Kemudian, | ada pokok | yang kedua.",
 11: "Kedua-duanya pokok. | Bezanya, | di bawah tanah.",
 12: "Suatu hari nanti, | kita pun | akan berada | di bawah tanah. | Dan di situ, | ada satu lagi soalan.",
 13: "Rasulullah | sallallahu alaihi wasallam | bersabda, | riwayat Al-Bukhari:",
 14: "Perasan tak? | Kalimahnya sama. | Yang menjadi akar | di dalam hati, | itulah yang menjadi | jawapan | di dalam kubur. | Dan yang meneguhkan | orang beriman, | ialah Allah.",
 15: "Malam ini, | sebelum tidur, | sebutlah | perlahan-lahan. | La ilaha illallah. | Bukan untuk | didengar orang. | Untuk akar | di dalam hati sendiri.",
 16: "Jagalah akar itu, | sementara kita | masih di atas tanah.",
 17: "Infaq yang tiada | siapa nampak pun, | Allah tahu. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
caps = []
for k, L in BARIS.items():
    ws = [w for w in words if w[3] == k - 1]; i = 0
    for line in L.split(' | '):
        m = line.split(); assert [w[2] for w in ws[i:i + len(m)]] == m, (k, line, [w[2] for w in ws[i:i + len(m)]])
        g = ws[i:i + len(m)]; i += len(m); caps.append({"s": g[0][0], "e": g[-1][1], "k": k, "w": [z[:3] for z in g]})
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\n// every spoken word: [start, end, word, babak]\nexport const WORDS = {J([[a, b, w, k + 1] for a, b, w, k in words])};\nexport const CAPTIONS = {J(caps)};\n")
print('duration', DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
