"""EP30: align the script of the storyboard to the whisper timings of the approved voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
One silence is made longer: the 5 s of babak 13 in which the viewer reads the kalimah (the storyboard asks for it, the recording only has .8 s there).
It starts at LEAD; TAIL keeps the infaq screen up. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; LEAD, TAIL = .4, 9.0; CUT, HOLD = 154.62, 5.0  # CUT lies inside the silence 154.23-155.0
S = [
"Malam tadi, sehelai daun gugur di luar rumah anda. Anda tak nampak. Jiran pun tak nampak. Tapi Allah tahu.",
"Surah Al-An’am, ayat lima puluh sembilan. Dan tidak gugur sehelai daun pun melainkan Ia mengetahuinya.",
"Imam Ibnu Kathir menjelaskan: Allah mengetahui segala gerakan, hatta pada benda yang tidak bernyawa. Maka apa pula sangkaanmu tentang makhluk yang hidup, lebih-lebih lagi jin dan manusia yang mukalaf?",
"Jadi, risau yang anda simpan seorang diri, air mata yang anda lap senyap-senyap, semuanya dalam pengetahuan Allah.",
"Kemudian, ribut datang. Kerja tergugat. Keluarga sakit. Duit tak cukup sampai hujung bulan. Dan hati bertanya: kenapa aku?",
"Surah At-Taubah, ayat lima puluh satu. Katakanlah wahai Muhammad: Tidak sekali-kali akan menimpa kami sesuatu pun melainkan apa yang telah ditetapkan Allah bagi kami. Dia lah Pelindung yang menyelamatkan kami, dan dengan kepercayaan itu maka kepada Allah jualah hendaknya orang-orang yang beriman bertawakal.",
"Surah Al-Baqarah, ayat dua ratus lapan puluh enam. Allah tidak memberati seseorang melainkan apa yang terdaya olehnya.",
"Ada satu kalimah untuk saat begini. Dalam Sahih Al-Bukhari, Ibnu Abbas menyebut: kalimah ini diucapkan oleh Nabi Ibrahim alaihissalam, ketika baginda dicampakkan ke dalam api.",
"Surah Al-Anbiya, ayat enam puluh sembilan. Kami berfirman: Hai api, jadilah engkau sejuk serta selamat sejahtera kepada Ibrahim.",
"Kalimah yang sama diucapkan oleh Nabi Muhammad sallallahu alaihi wasallam, ketika diberitahu musuh telah berkumpul. Surah Ali Imran, ayat seratus tujuh puluh tiga. Maka berita itu makin menambahkan iman mereka lalu berkata: Cukuplah Allah untuk menolong kami, dan Ia sebaik-baik pengurus yang terserah kepadaNya segala urusan kami.",
"Urusan tanah, kita ada wakil. Urusan mahkamah, kita ada wakil. Tapi risau pukul tiga pagi, kita tanggung sendiri. Imam At-Tabari menerangkan: Al-Wakil, dalam bahasa Arab, ialah yang diserahkan kepadanya pengurusan sesuatu urusan, oleh orang yang menyerahkannya.",
"Tapi berserah bukan duduk diam. Para sahabat yang luka selepas Perang Uhud tetap keluar, menyahut seruan Allah dan Rasul-Nya. Kaki melangkah. Hati berserah.",
"Malam ini, sebelum tidur, sebut satu risau anda. Fikirkan satu langkah yang anda mampu buat esok. Kemudian, baca kalimah ini dengan suara anda sendiri.",
"Daun malam tadi pun dalam pengetahuan Allah. Apatah lagi anda.",
"Dan satu langkah kecil untuk hari ini. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.",
]
# words whisper writes as figures or abbreviations; timed on shorter windows
PECAH = {'286.': [(68.5, 68.68, 'dua'), (68.68, 69.1, 'ratus'), (69.1, 69.42, 'lapan'), (69.42, 69.72, 'puluh'), (69.72, 69.96, 'enam')],
 'AS': [(82.36, 83.14, 'alaihissalam')], '69.': [(87.66, 88.0, 'enam'), (88.0, 88.18, 'puluh'), (88.18, 88.62, 'sembilan')],
 'SAW': [(97.56, 98.26, 'sallallahu'), (98.26, 98.64, 'alaihi'), (98.64, 99.24, 'wasallam')],
 '173.': [(103.44, 103.9, 'seratus'), (103.9, 104.32, 'tujuh'), (104.32, 104.48, 'puluh'), (104.48, 104.82, 'tiga')],
 '3': [(121.76, 121.92, 'tiga')], 'RM1': [(164.24, 164.62, 'satu'), (164.62, 165.04, 'ringgit')], 'Dialah': [(58.6, 58.86, 'Dia'), (58.86, 59.08, 'lah')]}
toks = []
for a, b, t in [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]:
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif t in PECAH: toks += [list(q) for q in PECAH[t]]
    else: toks.append([a, b, t])
for w in toks:  # neighbours of the split words
    if w[2] == 'ketika' and 82 < w[0] < 83.3: w[0] = 83.38
    if w[2] == 'ketika' and 99 < w[0] < 99.3: w[0] = 99.35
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
assert quiet[int(CUT * 100) - 5:int(CUT * 100) + 5].all(), 'CUT is not in a silence'
c = int(CUT * R); x = np.concatenate([x[:c], np.zeros(int(HOLD * R)), x[c:]]); geser = lambda s: s + LEAD + (HOLD if s > CUT else 0)
y = np.zeros(int((LEAD + len(x) / R + TAIL) * R)); o = int(LEAD * R); y[o:o + len(x)] = x
words = [[round(geser(a), 2), round(geser(max(b, a + .12)), 2), w, k] for (k, w), (a, b, _) in zip(script, toks)]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption
BARIS = {1: "Malam tadi, | sehelai daun gugur | di luar rumah anda. | Anda tak nampak. | Jiran pun tak nampak. | Tapi Allah tahu.",
 2: "Surah Al-An’am, | ayat lima puluh sembilan. | Dan tidak gugur | sehelai daun pun | melainkan Ia mengetahuinya.",
 3: "Imam Ibnu Kathir | menjelaskan: | Allah mengetahui | segala gerakan, | hatta pada benda | yang tidak bernyawa. | Maka apa pula sangkaanmu | tentang makhluk | yang hidup, | lebih-lebih lagi | jin dan manusia | yang mukalaf?",
 4: "Jadi, | risau yang anda simpan | seorang diri, | air mata | yang anda lap | senyap-senyap, | semuanya | dalam pengetahuan Allah.",
 5: "Kemudian, | ribut datang. | Kerja tergugat. | Keluarga sakit. | Duit tak cukup | sampai hujung bulan. | Dan hati bertanya: | kenapa aku?",
 6: "Surah At-Taubah, | ayat lima puluh satu.", 7: "Surah Al-Baqarah, | ayat dua ratus | lapan puluh enam.",
 8: "Ada satu kalimah | untuk saat begini. | Dalam Sahih Al-Bukhari, | Ibnu Abbas menyebut: | kalimah ini diucapkan | oleh Nabi Ibrahim | alaihissalam, | ketika baginda | dicampakkan | ke dalam api.",
 9: "Surah Al-Anbiya, | ayat enam puluh sembilan.", 10: "Kalimah yang sama | diucapkan oleh | Nabi Muhammad | sallallahu alaihi | wasallam, | ketika diberitahu | musuh telah berkumpul. | Surah Ali Imran, | ayat seratus | tujuh puluh tiga.",
 11: "Urusan tanah, | kita ada wakil. | Urusan mahkamah, | kita ada wakil. | Tapi risau | pukul tiga pagi, | kita tanggung sendiri. | Imam At-Tabari | menerangkan: | Al-Wakil, | dalam bahasa Arab, | ialah yang diserahkan | kepadanya pengurusan | sesuatu urusan, | oleh orang | yang menyerahkannya.",
 12: "Tapi berserah | bukan duduk diam. | Para sahabat yang luka | selepas Perang Uhud | tetap keluar, | menyahut seruan Allah | dan Rasul-Nya. | Kaki melangkah. | Hati berserah.",
 13: "Malam ini, | sebelum tidur, | sebut satu risau anda. | Fikirkan satu langkah | yang anda mampu | buat esok. | Kemudian, | baca kalimah ini | dengan suara | anda sendiri.",
 14: "Daun malam tadi pun | dalam pengetahuan Allah. | Apatah lagi anda.",
 15: "Dan satu langkah kecil | untuk hari ini. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian. | Sedikit dari kita, | besar manfaatnya | untuk rumah Allah."}
caps = []
for k, L in BARIS.items():
    ws = [w for w in words if w[3] == k - 1]; i = 0
    for line in L.split(' | '):
        n = line.split(); assert [w[2] for w in ws[i:i + len(n)]] == n, (k, line, [w[2] for w in ws[i:i + len(n)]])
        g = ws[i:i + len(n)]; i += len(n); caps.append({"s": g[0][0], "e": g[-1][1], "k": k, "w": [z[:3] for z in g]})
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\n// every spoken word: [start, end, word, babak]\nexport const WORDS = {J([[a, b, w, k + 1] for a, b, w, k in words])};\nexport const CAPTIONS = {J(caps)};\n")
print(DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
