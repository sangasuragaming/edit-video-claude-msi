"""EP51: align the approved script to the whisper timings of the attached voiceover. The voice is the supplied MP3 from its first to its last sample: nothing cut, stretched, re-spoken, and no silence added between words.
LEAD is the short silence before the first word, TAIL keeps the infaq screen up after the last one. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 7.4; LEAD = .30
S = [
"Ada satu parcel depan pintu. Dah seminggu. Nama betul. Alamat betul. Orangnya pun… ada kat dalam. Tapi tak buka-buka.",
"Pelik, kan. Kalau parcel yang kita pesan sendiri, motor belum berhenti, kita dah tercegat depan pintu. Tapi ada yang lain, yang selalu sampai kepada kita. Berkali-kali. Dan yang itu… kita biar dulu.",
"Surah Ar-Rum, ayat lima puluh lapan. “Dan demi sesungguhnya, Kami telah mengemukakan kepada umat manusia berbagai kisah dan perbandingan di dalam Al-Quran ini; dan demi sesungguhnya jika engkau membawa kepada mereka sebarang keterangan, sudah tentu orang-orang kafir itu akan berkata: Kamu ini tidak lain hanyalah orang-orang yang membuat dakwaan palsu.”",
"Kata Ibnu Asyur, makna asal darab ialah meletak dan melekatkan. Macam label pada kotak. Kata As-Sa’di, perumpamaan mendekatkan perkara yang difikirkan akal, dengan perkara yang dirasa pancaindera. Ia datang daripada rahmat Allah, dan eloknya cara Dia mengajar.",
"Contohnya dekat. Ayat dua puluh lapan: “Ia mengemukakan kepada kamu satu misal perbandingan dari keadaan diri kamu sendiri.” Ibnu Kathir menerangkan, tiada seorang pun antara kamu yang rela hambanya menjadi rakan kongsi hartanya, sama rata. Jadi bagaimana kamu menjadikan bagi Allah tandingan daripada makhluk-Nya? Kata As-Sa’di, contoh ini tak perlu bermusafir. Tak perlu mengerah unta pun.",
"Ungkapan min kulli mathal ada dalam empat surah. Al-Isra’: “kebanyakan manusia tidak mahu menerima selain dari kekufuran.” Al-Kahf: “manusia itu, sejenis makhluk yang banyak sekali bantahannya.” Ar-Rum tadi: “dakwaan palsu.” Dan Az-Zumar: “supaya mereka mengambil peringatan dan pelajaran.” Tiga menyebut cara manusia menolak. Satu menyebut tujuannya.",
"Mungkin mereka perlukan tanda yang lebih besar? Dalam Sahih Al-Bukhari, penduduk Makkah meminta Rasulullah sallallahu alaihi wasallam memperlihatkan satu tanda kepada mereka. Lalu baginda memperlihatkan bulan terbelah dua, sehingga mereka nampak Hira’ di antara kedua-duanya. Yang ini, mereka sendiri yang minta. Dan jawapan mereka, dalam Surah Al-Qamar: “Ini ialah sihir yang terus menerus berlaku.”",
"Ayat lima puluh sembilan. “Demikianlah Allah meteraikan hati orang-orang yang tidak mahu menerima jalan mengetahui kebenaran.” Kata As-Sa’di, hati itu melihat yang benar sebagai batil, dan yang batil sebagai benar. Dan ayat dua puluh sembilan menyebut, orang-orang yang zalim itu “menurut hawa nafsu mereka”.",
"Tapi ada juga hati yang lain. Tentang misal perbandingan, Surah Al-Ankabut menyebut, “hanya orang-orang yang berilmu yang dapat memahaminya.” Kerana ayat ini, Amr bin Murrah berkata: “Tidaklah aku melalui satu ayat daripada Kitab Allah yang aku tidak mengetahuinya, melainkan ia menyedihkan aku.” Kita pula… kalau tak faham, selalunya selak je.",
"Ayat tadi tentang orang kafir yang menolak. Tapi kita pun… ada yang belum dibuka. Sekarang, yang sampai kepada kita, selalunya yang kita dah suka. Lama-lama, yang lain terasa salah. Walaupun benar. Jadi bila satu ayat terasa macam kena kat kita, jangan cepat cari alasan. Tanya dulu. Apa yang ayat ni nak ajar aku?",
"Pintu rumah, kita boleh buka sendiri. Pintu hati… kita kena minta. Rasulullah sallallahu alaihi wasallam kerap membaca: “Wahai Pembolak-balik hati, tetapkan hatiku di atas agama-Mu.” Dah seminggu tak buka? Tak apa. Malam ni, satu je. Satu ayat, dengan maknanya sekali.",
"Eh, jangan tutup pintu lagi. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
# (babak, first word after the pause, which one of that word, seconds of silence added). Empty in this episode: the pauses of the supplied voice are kept as they are
JEDA = []
norm = lambda w: re.sub(r"[\W_]", "", w.lower())
pecah = lambda a, b, L: (lambda n, c: [[a + (b - a) * c[i] / n, a + (b - a) * c[i + 1] / n, w] for i, w in enumerate(L)])(sum(map(len, L)), [sum(map(len, L[:i])) for i in range(len(L) + 1)])
toks = []; raw = [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]
for a, b, t in raw:
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    else: toks.append([a, b, t])
script = [(k, w) for k, s in enumerate(S) for w in s.split()]
A, Z, words = [norm(x[2]) for x in toks], [norm(w) for _, w in script], []
for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, A, Z, autojunk=False).get_opcodes():
    if op == 'equal' or i1 - i0 == j1 - j0:
        if op != 'equal': print('heard', [x[2] for x in toks[i0:i1]], 'script', [w for _, w in script[j0:j1]])
        words += [[toks[i0 + n][0], toks[i0 + n][1], script[j0 + n][1], script[j0 + n][0]] for n in range(j1 - j0)]
    else:
        print('joined', toks[i0:i1], 'script', [w for _, w in script[j0:j1]]); assert i1 > i0 and j1 > j0, (toks[i0 - 2:i1 + 2], script[j0 - 2:j1 + 2])
        words += [[*q[:2], w, k] for q, (k, w) in zip(pecah(toks[i0][0], toks[i1 - 1][1], [w for _, w in script[j0:j1]]), script[j0:j1])]
assert [w[2] for w in words] == [w for _, w in script]
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float64) / 32768
e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same'))[::441]; quiet = e < .008
for w in words:  # whisper counts the pause before a word as part of it: start at the real onset
    i, j = max(int((w[0] - .06) * 100), 0), int((w[1] - .08) * 100); q = [n for n in range(i, j) if n < len(quiet) and quiet[n]]
    if q:
        r = [r for r in np.split(q, np.where(np.diff(q) > 1)[0] + 1) if len(r) >= 12]
        if r: w[0] = (r[-1][-1] + 1) / 100
potong = []
for k, kata, n, tambah in JEDA:
    i = [i for i, w in enumerate(words) if w[3] == k - 1 and norm(w[2]) == norm(kata)][n]; a, b = max(0, int((words[i][0] - 1.3) * 100)), int((words[i][0] + .12) * 100)
    f = np.flatnonzero(quiet[a:b]) + a; r = [r for r in np.split(f, np.where(np.diff(f) > 1)[0] + 1) if len(r)]; r = max(r, key=lambda r: (len(r) >= 18) * r[-1] + len(r) * .001); s0, s1 = r[0] / 100, (r[-1] + 1) / 100
    words[i][0] = s1; words[i - 1][1] = min(words[i - 1][1], s0 + .04); potong.append((i, s0 + (s1 - s0) * .5, tambah)); print(f'babak {k} {kata}: pause {s0:.2f}-{s1:.2f} ({s1 - s0:.2f} s) + {tambah:.2f} s = {s1 - s0 + tambah:.2f} s'); assert s1 - s0 > .15
y, last = [], 0
for i, m, tb in potong: m = int(m * R); y += [x[last:m], np.zeros(int(round(tb * R)))]; last = m
x = np.concatenate([*y, x[last:]]); geser = np.zeros(len(words))
for i, m, tb in potong: geser[i:] += tb
for w, g in zip(words, geser): w[0] += g; w[1] += g
words = [[round(a, 2), round(max(b, a + .12), 2), w, k] for a, b, w, k in words]
for q, z in zip(words, words[1:]): q[1] = min(q[1], z[0]) if z[0] > q[0] else q[1]
x = np.concatenate([np.zeros(int(LEAD * R)), x]); words = [[round(a + LEAD, 2), round(b + LEAD, 2), w, k] for a, b, w, k in words]
DUR = round(words[-1][1] + TAIL, 1); (ep / 'out').mkdir(exist_ok=True); y = np.concatenate([x, np.zeros(int((TAIL + 2) * R))])[:int(DUR * R)]; sf.write(ep / 'out' / 'vo.wav', y, R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption. Words that a panel carries in full are left out here
BARIS = {1: "Ada satu parcel | depan pintu. | Dah seminggu. | Nama betul. | Alamat betul. | Orangnya pun… | ada kat dalam. | Tapi | tak buka-buka.",
 2: "Pelik, kan. | Kalau parcel | yang kita pesan sendiri, | motor belum berhenti, | kita dah tercegat | depan pintu. | Tapi ada yang lain, | yang selalu sampai | kepada kita. | Berkali-kali. | Dan yang itu… | kita biar dulu.",
 3: "Surah Ar-Rum, | ayat lima puluh lapan.",
 4: "Kata Ibnu Asyur, | makna asal darab | ialah | meletak | dan melekatkan. | Macam label | pada kotak. | Kata As-Sa’di, | perumpamaan mendekatkan | perkara yang | difikirkan akal, | dengan perkara yang | dirasa pancaindera. | Ia datang daripada | rahmat Allah, | dan eloknya cara | Dia mengajar.",
 5: "Contohnya dekat. | Ayat dua puluh lapan: | Ibnu Kathir menerangkan, | tiada seorang pun | antara kamu yang rela | hambanya menjadi | rakan kongsi hartanya, | sama rata. | Jadi bagaimana kamu | menjadikan bagi Allah | tandingan daripada | makhluk-Nya? | Kata As-Sa’di, | contoh ini tak perlu | bermusafir. | Tak perlu | mengerah unta pun.",
 6: "Ungkapan | min kulli mathal | ada dalam empat surah. | Al-Isra’: | “kebanyakan manusia | tidak mahu menerima | selain dari kekufuran.” | Al-Kahf: | “manusia itu, | sejenis makhluk | yang banyak sekali | bantahannya.” | Ar-Rum tadi: | “dakwaan palsu.” | Dan Az-Zumar: | “supaya mereka mengambil | peringatan dan pelajaran.” | Tiga menyebut | cara manusia menolak. | Satu menyebut tujuannya.",
 7: "Mungkin mereka perlukan | tanda yang lebih besar? | Dalam Sahih Al-Bukhari, | penduduk Makkah meminta | Rasulullah sallallahu | alaihi wasallam | memperlihatkan satu tanda | kepada mereka. | Lalu baginda memperlihatkan | bulan terbelah dua, | sehingga mereka | nampak Hira’ | di antara kedua-duanya. | Yang ini, | mereka sendiri yang minta. | Dan jawapan mereka, | dalam Surah Al-Qamar:",
 8: "Ayat | lima puluh sembilan. | Kata As-Sa’di, | hati itu melihat | yang benar sebagai batil, | dan yang batil | sebagai benar. | Dan ayat dua puluh | sembilan menyebut, | orang-orang yang | zalim itu",
 9: "Tapi ada juga | hati yang lain. | Tentang misal | perbandingan, | Surah Al-Ankabut | menyebut, | Kerana ayat ini, | Amr bin Murrah berkata: | “Tidaklah aku melalui | satu ayat daripada | Kitab Allah yang aku | tidak mengetahuinya, | melainkan ia | menyedihkan aku.” | Kita pula… | kalau tak faham, | selalunya selak je.",
 10: "Ayat tadi tentang | orang kafir yang menolak. | Tapi kita pun… | ada yang belum dibuka. | Sekarang, | yang sampai kepada kita, | selalunya yang | kita dah suka. | Lama-lama, | yang lain terasa salah. | Walaupun benar. | Jadi bila satu ayat | terasa macam | kena kat kita, | jangan cepat | cari alasan. | Tanya dulu. | Apa yang ayat ni | nak ajar aku?",
 11: "Pintu rumah, | kita boleh buka sendiri. | Pintu hati… | kita kena minta. | Rasulullah sallallahu | alaihi wasallam | kerap membaca: | Dah seminggu | tak buka? | Tak apa. | Malam ni, | satu je. | Satu ayat, | dengan maknanya sekali.",
 12: "Eh, | jangan tutup | pintu lagi. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
caps = []
for k, L in BARIS.items():
    ws = [w for w in words if w[3] == k - 1]; i = 0
    for line in L.split(' | '):
        m = line.split(); i = next(n for n in range(i, len(ws)) if [w[2] for w in ws[n:n + len(m)]] == m)
        g = ws[i:i + len(m)]; i += len(m); caps.append({"s": g[0][0], "e": g[-1][1], "k": k, "w": [z[:3] for z in g]})
J = lambda v: json.dumps(v, ensure_ascii=False)
(ep / 'src' / 'captions.js').write_text(f"export const DURATION = {DUR};\n// speech start/end of each babak\nexport const SCENES = {J(scenes)};\n// every spoken word: [start, end, word, babak]\nexport const WORDS = {J([[a, b, w, k + 1] for a, b, w, k in words])};\nexport const CAPTIONS = {J(caps)};\n")
print('silence added in all', round(sum(j[3] for j in JEDA), 2), 'duration', DUR)
for k in range(len(S)): print(k + 1, scenes[k], ' '.join(f'{w[0]}:{w[2]}' for w in words if w[3] == k))
