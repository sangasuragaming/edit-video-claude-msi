"""EP35: align the approved script to the whisper timings of the attached voiceover. The voice itself is untouched: nothing cut, stretched or re-spoken.
The storyboard asks for three quiet seconds after "Alhamdulillah" (babak 15); the recording pauses 1.73 s there, so silence is added inside that pause until it lasts 3.0 s.
TAIL keeps the infaq screen up after the last word. Writes out/vo.wav and src/captions.js."""
import json, re, pathlib, subprocess, difflib, numpy as np, soundfile as sf
here = pathlib.Path(__file__).parent; ep = here.parent; R = 44100; TAIL = 8.2; SENYAP = 3.0
S = [
"Bila kita bersyukur kepada Allah, siapa yang dapat faedahnya?",
"Al-Quran menjawabnya, dalam satu ayat tentang seorang lelaki yang bernama Luqman.",
"Surah Luqman, ayat dua belas. “Dan sesungguhnya Kami telah memberi kepada Luqman, hikmat kebijaksanaan, (serta Kami perintahkan kepadanya): Bersyukurlah kepada Allah (akan segala nikmatNya kepadamu).”",
"“Dan sesiapa yang bersyukur maka faedahnya itu hanyalah terpulang kepada dirinya sendiri,”",
"“dan sesiapa yang tidak bersyukur (maka tidaklah menjadi hal kepada Allah), kerana sesungguhnya Allah Maha Kaya, lagi Maha Terpuji.”",
"Faedahnya pulang kepada kita. Ibarat membuka tingkap rumah pada waktu pagi. Cahaya sudah sedia ada di luar. Yang menjadi terang, rumah kita.",
"Siapakah Luqman? Ibnu Kathir menyebut, ulama salaf berbeza pendapat: adakah beliau “seorang nabi, atau hamba yang soleh tanpa kenabian?” Kebanyakan mereka berpegang pada pendapat yang kedua.",
"Beliau diberi hikmah. Kata Ibnu Kathir, hikmah itu “kefahaman, ilmu, dan kebolehan mengungkapkannya.” Tetapi kata As-Sa’di: “Boleh jadi seseorang itu berilmu, tetapi bukan seorang yang berhikmah.”",
"Lalu, apa yang diajarkan kepada Luqman dahulu? Kata Ibnu Asyur: “Perkara pertama daripada hikmah yang diajarkan kepada Luqman ialah hikmah pada dirinya sendiri, iaitu Allah memerintahkannya supaya bersyukur kepada-Nya.” Nasihat untuk anaknya datang dalam ayat yang seterusnya.",
"Bagaimana kita bersyukur? An-Nasafi merumuskan: “Syukur hati ialah makrifah, syukur lisan ialah pujian, dan syukur anggota ialah ketaatan.” Hati yang mengenal. Lisan yang memuji. Anggota yang taat.",
"Dalam ayat tadi, perkataan yasykur ialah kata kerja kini. Kata Ibnu Asyur, itu isyarat bahawa syukur layak diperbaharui. Seperti tingkap tadi, dibuka semula setiap pagi.",
"Kalimat yang hampir sama disebut oleh seorang raja. Nabi Sulaiman alaihissalam, setelah melihat singgahsana Ratu Saba’ terletak di sisinya, berkata: “Ini ialah dari limpah kurnia Tuhanku, untuk mengujiku adakah aku bersyukur atau aku tidak mengenangkan nikmat pemberianNya. Dan (sebenarnya) sesiapa yang bersyukur maka faedah syukurnya itu hanyalah terpulang kepada dirinya sendiri.”",
"Dan kalau kita tidak bersyukur? Dalam hadis qudsi riwayat Muslim, Allah berfirman: “Wahai hamba-hamba-Ku, sesungguhnya kamu tidak akan mampu mendatangkan mudarat sehingga memudaratkan-Ku, dan kamu tidak akan mampu mendatangkan manfaat sehingga memberi manfaat kepada-Ku.”",
"Kata An-Nasafi, Allah “layak dipuji, walaupun tiada seorang pun memuji-Nya.” Jadi bila kita lupa bersyukur, ibarat tingkap yang ditutup. Cahaya di luar tidak berkurang. Yang gelap, rumah kita sendiri.",
"Esok pagi, sebaik membuka tingkap, pilih satu nikmat. Dengan hati, kenali siapa yang memberinya. Dengan lisan, sebutlah: Alhamdulillah. Dan dengan anggota, gunakan nikmat itu untuk taat kepada-Nya.",
"Kita bersyukur kepada Allah. Faedahnya, pulang kepada kita.",
"Duit di tangan pun satu nikmat. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.",
]
norm = lambda w: re.sub(r"[\W_]", "", w.lower())
pecah = lambda a, b, L: (lambda n, c: [[a + (b - a) * c[i] / n, a + (b - a) * c[i + 1] / n, w] for i, w in enumerate(L)])(sum(map(len, L)), [sum(map(len, L[:i])) for i in range(len(L) + 1)])
toks = []
for a, b, t in [[a, b, t.strip()] for a, b, t in json.load(open(here / "words_whisper.json"))]:
    if toks and t[0] in "-'’": toks[-1][1] = b; toks[-1][2] += t
    elif norm(t) == 'as' and toks[-1][2].startswith('Sulaiman'): toks.append([a, b, 'alaihissalam'])
    else: toks.append([a, b, t])
script = [(k, w) for k, s in enumerate(S) for w in s.split()]
# whisper sometimes joins or splits a word ("singgah sana", "kepada aku"): inside such a block the time is shared out by length
A, Z, words = [norm(x[2]) for x in toks], [norm(w) for _, w in script], []
for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, A, Z, autojunk=False).get_opcodes():
    if op == 'equal' or i1 - i0 == j1 - j0:
        if op != 'equal': print('heard', [x[2] for x in toks[i0:i1]], 'script', [w for _, w in script[j0:j1]])
        words += [[toks[i0 + n][0], toks[i0 + n][1], script[j0 + n][1], script[j0 + n][0]] for n in range(j1 - j0)]
    else:
        print('joined', [x[2] for x in toks[i0:i1]], 'script', [w for _, w in script[j0:j1]]); assert i1 > i0 and j1 > j0, (toks[i0 - 2:i1 + 2], script[j0 - 2:j1 + 2])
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
# the pause after "Alhamdulillah" grows to three seconds, with silence only
n = next(i for i, w in enumerate(words) if w[2] == 'Alhamdulillah.'); a, b = int(words[n][1] * 100) - 30, int(words[n + 1][0] * 100) + 5; sunyi = [r for r in np.split(np.flatnonzero(quiet[a:b]) + a, np.where(np.diff(np.flatnonzero(quiet[a:b])) > 1)[0] + 1)]; r = max(sunyi, key=len); s0, s1 = r[0] / 100, (r[-1] + 1) / 100
tambah = round(SENYAP - (s1 - s0), 2); m = int((s0 + s1) / 2 * R); x = np.concatenate([x[:m], np.zeros(int(tambah * R)), x[m:]]); words[n][1] = min(words[n][1], s0 + .05); print('pause', s0, s1, 'silence added', tambah)
for w in words[n + 1:]: w[0] += tambah; w[1] += tambah
words = [[round(a, 2), round(max(b, a + .12), 2), w, k] for a, b, w, k in words]
for q, z in zip(words, words[1:]): q[1] = min(q[1], z[0]) if z[0] > q[0] else q[1]
DUR = round(max(words[-1][1], len(x) / R) + TAIL - .3, 1); (ep / 'out').mkdir(exist_ok=True); y = np.concatenate([x, np.zeros(int((TAIL + 2) * R))]); sf.write(ep / 'out' / 'vo.wav', y[:int(DUR * R)], R)
scenes = [[min(w[0] for w in words if w[3] == k), max(w[1] for w in words if w[3] == k)] for k in range(len(S))]
# one caption per line; "|" ends a caption. Words that a panel carries in full are left out here
BARIS = {1: "Bila kita bersyukur | kepada Allah, | siapa yang dapat | faedahnya?",
 2: "Al-Quran menjawabnya, | dalam satu ayat | tentang seorang lelaki | yang bernama Luqman.",
 3: "Surah Luqman, | ayat dua belas.",
 6: "Faedahnya | pulang kepada kita. | Ibarat membuka | tingkap rumah | pada waktu pagi. | Cahaya sudah sedia | ada di luar. | Yang menjadi terang, | rumah kita.",
 7: "Siapakah Luqman? | Ibnu Kathir menyebut, | ulama salaf | berbeza pendapat: | adakah beliau | “seorang nabi, | atau hamba yang soleh | tanpa kenabian?” | Kebanyakan mereka | berpegang pada | pendapat yang kedua.",
 8: "Beliau diberi hikmah. | Kata Ibnu Kathir, | hikmah itu | “kefahaman, ilmu, | dan kebolehan | mengungkapkannya.” | Tetapi kata As-Sa’di: | “Boleh jadi | seseorang itu berilmu, | tetapi bukan seorang | yang berhikmah.”",
 9: "Lalu, apa yang | diajarkan kepada | Luqman dahulu? | Kata Ibnu Asyur: | “Perkara pertama | daripada hikmah | yang diajarkan | kepada Luqman | ialah hikmah | pada dirinya sendiri, | iaitu Allah | memerintahkannya | supaya bersyukur | kepada-Nya.” | Nasihat untuk anaknya | datang dalam ayat | yang seterusnya.",
 10: "Bagaimana kita | bersyukur? | An-Nasafi merumuskan: | “Syukur hati | ialah makrifah, | syukur lisan | ialah pujian, | dan syukur anggota | ialah ketaatan.” | Hati yang mengenal. | Lisan yang memuji. | Anggota yang taat.",
 11: "Dalam ayat tadi, | perkataan yasykur | ialah kata kerja kini. | Kata Ibnu Asyur, | itu isyarat | bahawa syukur | layak diperbaharui. | Seperti tingkap tadi, | dibuka semula | setiap pagi.",
 12: "Kalimat yang | hampir sama disebut | oleh seorang raja. | Nabi Sulaiman | alaihissalam, | setelah melihat | singgahsana Ratu Saba’ | terletak di sisinya, | berkata:",
 13: "Dan kalau kita | tidak bersyukur? | Dalam hadis qudsi | riwayat Muslim, | Allah berfirman:",
 14: "Kata An-Nasafi, | Allah “layak dipuji, | walaupun | tiada seorang pun | memuji-Nya.” | Jadi bila kita | lupa bersyukur, | ibarat tingkap | yang ditutup. | Cahaya di luar | tidak berkurang. | Yang gelap, | rumah kita sendiri.",
 15: "Esok pagi, | sebaik membuka tingkap, | pilih satu nikmat. | Dengan hati, | kenali siapa | yang memberinya. | Dengan lisan, | sebutlah: | Alhamdulillah. | Dan dengan anggota, | gunakan nikmat itu | untuk taat | kepada-Nya.",
 16: "Kita bersyukur | kepada Allah. | Faedahnya, | pulang kepada kita.",
 17: "Duit di tangan pun | satu nikmat. | Jom sama-sama infaq | serendah satu ringgit | untuk Masjid | Saujana Impian."}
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
