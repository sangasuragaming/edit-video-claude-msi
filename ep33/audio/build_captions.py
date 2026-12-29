"""EP33: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
Babak 14 of the script asks for three quiet seconds after "Satu janji temu."; the recording runs straight on, so SENYAP seconds of silence are put in there.
TAIL keeps the infaq screen up. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2; SENYAP = 3.0
S = [
"Pernah goncang pokok kelapa masa kecil? Tangan kita yang sakit. Pokoknya, macam tak terasa apa-apa.",
"Tapi dalam Al-Quran, seorang ibu yang baru bersalin disuruh menggoncang batang pokok kurma. Kenapa dia? Dan kenapa ketika itu? Simpan dulu soalan ini.",
"Kita pun ada “pokok” masing-masing. Hutang. Sakit. Urusan yang tak bergerak-gerak. Tapi sebelum tangan, kita mula dengan hati.",
"Surah At-Taghabun, ayat sebelas. Tidak ada kesusahan (atau bala bencana) yang menimpa (seseorang) melainkan dengan izin Allah; dan sesiapa yang beriman kepada Allah, Allah akan memimpin hatinya (untuk menerima apa yang telah berlaku itu dengan tenang dan sabar); dan (ingatlah), Allah Maha Mengetahui akan tiap-tiap sesuatu.",
"Sahabat Nabi, Ibnu Abbas, menafsirkan: “Allah memimpin hatinya kepada yakin, lalu dia tahu bahawa apa yang menimpanya tidak akan tersasar daripadanya, dan apa yang tersasar daripadanya tidak akan menimpanya.”",
"Ayat ini tidak menafikan sakitnya musibah. Tapi hati yang yakin, tak perlu lagi bergaduh dengan semalam. Cuma, kalau semuanya dengan izin Allah, adakah kita duduk dan tunggu sahaja?",
"Rasulullah sallallahu alaihi wasallam bersabda, riwayat At-Tirmizi: “Sekiranya kamu bertawakal kepada Allah dengan sebenar-benar tawakal, nescaya kamu diberi rezeki sebagaimana burung diberi rezeki. Ia keluar pagi dalam keadaan lapar, dan pulang petang dalam keadaan kenyang.”",
"Perut burung itu kosong. Tapi ia tetap keluar dari sarang.",
"Sekarang, kita kembali kepada ibu tadi. Namanya Maryam. Surah Maryam, ayat dua puluh tiga. (Ketika ia hendak bersalin) maka sakit beranak itu memaksanya (pergi bersandar) ke pangkal sebatang pohon tamar (kurma).",
"Ayat dua puluh empat dan dua puluh lima. Lalu ia diseru dari sebelah bawahnya: Janganlah engkau berdukacita (wahai Maryam), sesungguhnya Tuhanmu telah menjadikan di bawahmu sebatang anak sungai. Dan gegarlah ke arahmu batang pohon tamar itu, supaya gugur kepadamu buah tamar yang masak.",
"Perhatikan susunannya. Mula-mula, jangan berdukacita. Kemudian, gegarlah. Hati ditenangkan dahulu. Selepas itu, barulah tangan digerakkan.",
"Tapi kuat mana tangan seorang ibu yang baru bersalin? Syeikh Asy-Syanqiti berkata: “Allah Yang Maha Agung lagi Maha Tinggi berkuasa menggugurkan buah tamar kepadanya tanpa batang itu digoncang. Tetapi Dia memerintahkannya berusaha menggugurkannya, dengan menggoncang batang itu.”",
"Rasulullah sallallahu alaihi wasallam bersabda, riwayat Muslim: “Bersungguh-sungguhlah pada apa yang bermanfaat bagimu, mohonlah pertolongan Allah, dan janganlah lemah.”",
"Malam ini, sebut satu pokok yang paling berat. Kemudian pilih satu goncangan kecil untuk esok. Satu panggilan. Satu borang. Satu janji temu. Mohon pertolongan Allah. Selebihnya, serahkan kepada-Nya.",
"Esok, mungkin pokok itu nampak macam tak bergerak juga. Goncang sahaja. Buahnya, urusan Allah.",
"Usaha yang kecil pun, tetap satu usaha. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
ANGKA = {'11': ['sebelas'], '23': ['dua', 'puluh', 'tiga'], '24': ['dua', 'puluh', 'empat'], '25': ['dua', 'puluh', 'lima']}
pecah = lambda a, b, L: (lambda n, c: [[a + (b - a) * c[i] / n, a + (b - a) * c[i + 1] / n, w] for i, w in enumerate(L)])(sum(map(len, L)), [sum(map(len, L[:i])) for i in range(len(L) + 1)])
toks = []
for a, b, t in [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]:
    n = re.sub(r"\W", "", t)
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif n.lower() == 'cita' and toks[-1][2].lower() == 'berduka': toks[-1][1] = b; toks[-1][2] += t
    elif n == 'SAW': toks += [[a, a + (b - a) * .42, 'sallallahu'], [a + (b - a) * .42, a + (b - a) * .66, 'alaihi'], [a + (b - a) * .66, b, 'wasallam']]
    elif n in ANGKA: toks += pecah(a, b, ANGKA[n])
    else: toks.append([a, b, t])
script = [(k, w) for k, s in enumerate(S) for w in s.split()]
print('differences:', [(x[2], y[1]) for x, y in zip(toks, script) if re.sub(r"\W", "", x[2].lower()) != re.sub(r"\W", "", y[1].lower())])
assert len(toks) == len(script), (len(toks), len(script))
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::441]; quiet = e < .008
for w in toks:  # whisper counts the pause before a word as part of it: start at the real onset
    i, j = max(int((w[0] - .06) * 100), 0), int((w[1] - .08) * 100); q = [n for n in range(i, j) if quiet[n]]
    if q:
        r = [r for r in np.split(q, np.where(np.diff(q) > 1)[0] + 1) if len(r) >= 12]
        if r: w[0] = (r[-1][-1] + 1) / 100
# the three quiet seconds go into the quietest 40 ms between "temu." and "Mohon"
n = next(i for i, (k, w) in enumerate(script) if w == 'Mohon'); i0, i1 = int((toks[n - 1][0] + .2) * 100), int(toks[n][0] * 100)
run = [i for i in range(i0, i1) if quiet[i - 2:i + 3].all()]; cut = run[int(np.argmin([e[i - 2:i + 3].sum() for i in run]))] / 100
print('silence', SENYAP, 's at', cut, 'between', toks[n - 1], toks[n]); c = int(cut * R); y = np.concatenate([x[:c], np.zeros(int(SENYAP * R)), x[c:], np.zeros(int((TAIL + 1) * R))])
words = [[round(a + (SENYAP if a >= cut else 0), 2), round(max(b, a + .12) + (SENYAP if a >= cut else 0), 2), w, k] for (k, w), (a, b, _) in zip(script, toks)]
for q, z in zip(words, words[1:]): q[1] = min(q[1], z[0]) if z[0] > q[0] else q[1]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption. Words that a panel carries in full are left out here
BARIS = {1: "Pernah goncang | pokok kelapa | masa kecil? | Tangan kita | yang sakit. | Pokoknya, | macam tak terasa | apa-apa.",
 2: "Tapi dalam Al-Quran, | seorang ibu | yang baru bersalin | disuruh menggoncang | batang pokok kurma. | Kenapa dia? | Dan kenapa | ketika itu? | Simpan dulu | soalan ini.",
 3: "Kita pun ada “pokok” | masing-masing. | Hutang. | Sakit. | Urusan | yang tak bergerak-gerak. | Tapi sebelum tangan, | kita mula | dengan hati.",
 4: "Surah At-Taghabun, | ayat sebelas.",
 5: "Sahabat Nabi, | Ibnu Abbas, | menafsirkan: | “Allah memimpin hatinya | kepada yakin, | lalu dia tahu bahawa | apa yang menimpanya | tidak akan tersasar | daripadanya, | dan apa yang tersasar | daripadanya | tidak akan | menimpanya.”",
 6: "Ayat ini | tidak menafikan | sakitnya musibah. | Tapi hati yang yakin, | tak perlu lagi bergaduh | dengan semalam. | Cuma, | kalau semuanya | dengan izin Allah, | adakah kita duduk | dan tunggu sahaja?",
 7: "Rasulullah | sallallahu alaihi wasallam | bersabda, | riwayat At-Tirmizi:",
 8: "Perut burung itu | kosong. | Tapi ia tetap keluar | dari sarang.",
 9: "Sekarang, | kita kembali | kepada ibu tadi. | Namanya Maryam. | Surah Maryam, | ayat dua puluh tiga.",
 10: "Ayat dua puluh empat | dan dua puluh lima.",
 11: "Perhatikan susunannya. | Mula-mula, | jangan berdukacita. | Kemudian, | gegarlah. | Hati ditenangkan dahulu. | Selepas itu, | barulah tangan | digerakkan.",
 12: "Tapi kuat mana | tangan seorang ibu | yang baru bersalin? | Syeikh Asy-Syanqiti | berkata: | “Allah Yang Maha Agung | lagi Maha Tinggi | berkuasa menggugurkan | buah tamar kepadanya | tanpa batang itu | digoncang. | Tetapi | Dia memerintahkannya | berusaha | menggugurkannya, | dengan menggoncang | batang itu.”",
 13: "Rasulullah | sallallahu alaihi wasallam | bersabda, | riwayat Muslim:",
 14: "Malam ini, | sebut satu pokok | yang paling berat. | Kemudian pilih | satu goncangan kecil | untuk esok. | Satu panggilan. | Satu borang. | Satu janji temu. | Mohon pertolongan | Allah. | Selebihnya, | serahkan kepada-Nya.",
 15: "Esok, | mungkin pokok itu | nampak macam | tak bergerak juga. | Goncang sahaja. | Buahnya, | urusan Allah.",
 16: "Usaha yang kecil pun, | tetap satu usaha. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
