"""EP32: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
Babak 13 of the storyboard asks for three quiet seconds after "tiga saat"; the recording runs straight on, so SENYAP seconds of silence are put in there.
TAIL keeps the infaq screen up. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2; SENYAP = 3.0
S = [
"Sebutir nasi. Sekali kunyah, hilang. Tapi padinya membesar di sawah hampir empat bulan. Jom kita putar balik perjalanannya.",
"Dari sudu, balik ke periuk. Dari periuk, balik ke sawah. Dan sebelum sawah itu hijau, apa yang ada? Tanah, dan hujan.",
"Surah ‘Abasa, ayat dua puluh empat. (Kalaulah ia tidak memikirkan asal dan kesudahan dirinya), maka hendaklah manusia melihat kepada makanannya (bagaimana Kami mentadbirkannya).",
"Kita memang selalu tengok makanan. Siap ambil gambar. Tapi “lihat” dalam ayat ini lain. Imam Al-Qurtubi berkata: “Pandangan ini ialah pandangan hati dengan fikiran, iaitu supaya dia mentadabbur bagaimana Allah mencipta makanannya, yang menjadi tunjang hidupnya.”",
"Sekarang, kita mainkan semula, dari mula. Ayat dua puluh lima dan dua puluh enam. Sesungguhnya Kami telah mencurahkan hujan dengan curahan yang menakjubkan. Kemudian Kami belah-belahkan bumi dengan belahan yang sesuai dengan tumbuh-tumbuhan.",
"Imam Ibnu Kathir menghuraikan perjalanan air itu: “Kami tempatkan air itu di dalam bumi, lalu ia masuk ke lapisan-lapisannya, dan meresap ke dalam bahagian-bahagian biji yang tersimpan di situ. Lalu ia tumbuh, meninggi, dan muncul di permukaan bumi.”",
"Pucuk itu lembut. Jari kita pun boleh mematahkannya. Tapi dengan izin Allah, bumi terbelah untuknya.",
"Ayat dua puluh tujuh hingga tiga puluh dua. Lalu Kami tumbuhkan pada bumi biji-bijian, dan buah anggur serta sayur-sayuran, dan zaitun serta pohon-pohon kurma, dan taman-taman yang menghijau subur, dan berbagai buah-buahan serta bermacam-macam rumput, untuk kegunaan kamu dan binatang-binatang ternak kamu.",
"Yang pertama disebut: biji-bijian. Sebutir nasi tadi pun, ada tempatnya di sini.",
"Tapi nasi ini membawa dua berita. Tentang ayat makanan tadi, Ibnu Kathir berkata: “Padanya ada peringatan tentang kurniaan Allah. Dan padanya ada dalil: tumbuhan yang dihidupkan daripada bumi yang tandus, menjadi dalil bahawa jasad akan dihidupkan, setelah ia menjadi tulang yang reput dan tanah yang berkecai.”",
"Dan selepas ayat-ayat ini, Surah ‘Abasa terus menyebut hari kiamat. Allah yang memberi. Dan Allah yang membangkitkan.",
"Rasulullah sallallahu alaihi wasallam bersabda, riwayat Muslim: “Sesungguhnya Allah benar-benar redha kepada seorang hamba apabila dia makan satu hidangan lalu memuji-Nya atas hidangan itu, atau minum satu minuman lalu memuji-Nya atas minuman itu.”",
"Hari ini, sebelum suapan pertama, letak telefon sekejap. Pandang pinggan, tiga saat. Ingat hujan, tanah dan sawah. Kemudian, bismillah. Bila selesai, alhamdulillah.",
"Nasi itu hilang dalam sekali kunyah. Syukurnya, jangan hilang sekali.",
"Sebiji benih pun, perlu ditanam dahulu. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
toks = []
for a, b, t in [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]:
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif t.startswith('SAW'): toks += [[a, a + .42, 'sallallahu'], [a + .42, a + .68, 'alaihi'], [a + .68, b, 'wasallam']]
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
# the three quiet seconds go into the quietest 40 ms between "saat." and "Ingat"
n = next(i for i, (k, w) in enumerate(script) if w == 'Ingat'); i0, i1 = int((toks[n - 1][0] + .2) * 100), int(toks[n][0] * 100)
run = [i for i in range(i0, i1) if quiet[i - 2:i + 3].all()]; cut = run[int(np.argmin([e[i - 2:i + 3].sum() for i in run]))] / 100
print('silence', SENYAP, 's at', cut, 'between', toks[n - 1], toks[n]); c = int(cut * R); y = np.concatenate([x[:c], np.zeros(int(SENYAP * R)), x[c:], np.zeros(int((TAIL + 1) * R))])
words = [[round(a + (SENYAP if a >= cut else 0), 2), round(max(b, a + .12) + (SENYAP if a >= cut else 0), 2), w, k] for (k, w), (a, b, _) in zip(script, toks)]
for q, z in zip(words, words[1:]): q[1] = min(q[1], z[0]) if z[0] > q[0] else q[1]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption. Words that a verse panel carries in full are left out here
BARIS = {1: "Sebutir nasi. | Sekali kunyah, hilang. | Tapi padinya | membesar di sawah | hampir empat bulan. | Jom kita putar balik | perjalanannya.",
 2: "Dari sudu, | balik ke periuk. | Dari periuk, | balik ke sawah. | Dan sebelum | sawah itu hijau, | apa yang ada? | Tanah, dan hujan.",
 3: "Surah ‘Abasa, | ayat dua puluh empat.",
 4: "Kita memang selalu | tengok makanan. | Siap ambil gambar. | Tapi “lihat” | dalam ayat ini lain. | Imam Al-Qurtubi berkata: | “Pandangan ini ialah | pandangan hati | dengan fikiran, | iaitu supaya dia | mentadabbur bagaimana | Allah mencipta | makanannya, | yang menjadi | tunjang hidupnya.”",
 5: "Sekarang, | kita mainkan semula, | dari mula. | Ayat dua puluh lima | dan dua puluh enam.",
 6: "Imam Ibnu Kathir | menghuraikan | perjalanan air itu: | “Kami tempatkan air itu | di dalam bumi, | lalu ia masuk | ke lapisan-lapisannya, | dan meresap ke dalam | bahagian-bahagian biji | yang tersimpan di situ. | Lalu ia tumbuh, | meninggi, | dan muncul | di permukaan bumi.”",
 7: "Pucuk itu lembut. | Jari kita pun | boleh mematahkannya. | Tapi dengan izin Allah, | bumi terbelah untuknya.",
 8: "Ayat dua puluh tujuh | hingga tiga puluh dua.",
 9: "Yang pertama disebut: | biji-bijian. | Sebutir nasi tadi pun, | ada tempatnya di sini.",
 10: "Tapi nasi ini | membawa dua berita. | Tentang ayat | makanan tadi, | Ibnu Kathir berkata: | “Padanya ada peringatan | tentang kurniaan Allah. | Dan padanya ada dalil: | tumbuhan yang dihidupkan | daripada bumi | yang tandus, | menjadi dalil bahawa | jasad akan dihidupkan, | setelah ia menjadi | tulang yang reput | dan tanah | yang berkecai.”",
 11: "Dan selepas | ayat-ayat ini, | Surah ‘Abasa | terus menyebut | hari kiamat. | Allah yang memberi. | Dan Allah | yang membangkitkan.",
 12: "Rasulullah | sallallahu alaihi wasallam | bersabda, | riwayat Muslim:",
 13: "Hari ini, | sebelum suapan pertama, | letak telefon sekejap. | Pandang pinggan, | tiga saat. | Ingat hujan, | tanah dan sawah. | Kemudian, bismillah. | Bila selesai, | alhamdulillah.",
 14: "Nasi itu hilang | dalam sekali kunyah. | Syukurnya, | jangan hilang sekali.",
 15: "Sebiji benih pun, | perlu ditanam dahulu. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
