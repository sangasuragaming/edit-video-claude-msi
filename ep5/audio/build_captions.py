"""Turn whisper word timings into corrected, grouped captions (src/captions.js)."""
import json, re, pathlib
here = pathlib.Path(__file__).parent
w = json.load(open(here / "words_whisper.json"))
toks = []
for a, b, t in w:
    t = t.strip()
    if toks and t.startswith("-"):
        toks[-1][1] = b; toks[-1][2] += t
    else:
        toks.append([a, b, t])
SCRIPT = """Allah uji siapa paling banyak amalannya, atau siapa paling baik amalannya?
Surah Al-Mulk, ayat satu dan dua. Maha Berkat Allah yang di tangan-Nya segala kerajaan. Dia yang mencipta mati dan hidup, untuk menguji siapa antara kamu yang paling baik amalannya.
Perhatikan, Allah tidak menyebut siapa yang paling banyak amalannya. Imam An-Nasafi menegaskan, yang diuji ialah siapa yang paling baik.
Imam Fudhail bin Iyadh menjelaskan, paling baik bermaksud paling ikhlas dan paling betul. Ikhlas kerana Allah. Betul mengikut sunnah Nabi.
Ayat tiga dan empat. Dia mencipta tujuh langit berlapis-lapis. Tiada sebarang cacat dalam ciptaan Ar-Rahman. Pandanglah berulang kali, adakah kamu nampak sebarang retak?
Kata Imam Al-Baghawi, ulang-ulanglah pandangan itu. Pandangan kita akan kembali dalam keadaan letih, tanpa menemui satu kecacatan pun.
Ayat lima. Dan Kami hiasi langit dunia dengan bintang-bintang, laksana pelita yang menerangi malam.
Pencipta langit yang sempurna inilah yang menilai amalan kita. Hari ini, pilih satu amalan kecil, dan perelokkan ia. Niat kerana Allah. Cara mengikut sunnah.
Setiap ayat yang kita faham ialah ilmu yang terus mengalir. Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.""".split()
# whisper splits these; join them so the word count matches the script one to one
JOIN = {("satu", "ringgit")}
m, i = [], 0
while i < len(toks):
    a, b, t = toks[i]
    if i + 1 < len(toks) and (t, toks[i + 1][2]) in JOIN: b = toks[i + 1][1]; i += 1
    m.append([a, b, t]); i += 1
# whisper hears "ditangannya" as one word: split at the "di" / "tangan-Nya" boundary
for k, x in enumerate(m):
    if x[2] == "ditangannya": m[k:k + 1] = [[x[0], x[0] + .2, "di"], [x[0] + .2, x[1], "tangan-Nya"]]; break
assert len(m) == len(SCRIPT), (len(m), len(SCRIPT), list(zip([x[2] for x in m], SCRIPT)))
out = [[a, b, s] for (a, b, _), s in zip(m, SCRIPT)]
groups, cur = [], []
for k, wd in enumerate(out):
    gap = wd[0] - cur[-1][1] if cur else 0
    if cur and (len(cur) >= 4 or gap > 0.35 or re.search(r"[.,?:”]$", cur[-1][2])):
        groups.append(cur); cur = []
    cur.append(wd)
groups.append(cur)
merged = []
for g in groups:
    if merged and len(g) == 1 and len(merged[-1]) <= 4 and g[0][0] - merged[-1][-1][1] < 0.4 and not re.search(r"[.?:”]$", merged[-1][-1][2]):
        merged[-1] = merged[-1] + g
    else:
        merged.append(g)
data = [{"s": g[0][0], "e": g[-1][1], "w": [[x[0], x[1], x[2]] for x in g]} for g in merged]
(here.parent / "src" / "captions.js").write_text("export const CAPTIONS = " + json.dumps(data, ensure_ascii=False) + ";\n")
print(len(data)); print(" | ".join(f'{g[0][0]:.1f} ' + " ".join(x[2] for x in g) for g in merged))
