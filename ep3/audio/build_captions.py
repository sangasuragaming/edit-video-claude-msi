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
SCRIPT = """Bila kita sebut Astaghfirullah, apa sebenarnya yang kita minta?
Akar perkataannya tiga huruf: ghain, fa, ra. Kata Ibnu Faris, kebanyakan maknanya kembali kepada satu perkara: menutup.
Daripada akar yang sama, ada perkataan mighfar: jaringan besi yang melindungi kepala askar di bawah topi perang.
Jadi bila beristighfar, kita mohon dosa kita ditutup, dan kita dilindungi daripada keburukannya.
Surah Nuh, ayat sepuluh. Nabi Nuh menyeru kaumnya: “Mohonlah ampun kepada Tuhan kamu. Sesungguhnya Dia Maha Pengampun.”
Kata Imam Al-Khattabi, Al-Ghaffar mengampunkan dosa hamba-Nya berulang kali. Setiap kali taubat berulang, keampunan-Nya juga berulang.
Rasulullah sallallahu ‘alaihi wasallam bersabda, “Demi Allah, aku memohon ampun kepada Allah dan bertaubat kepada-Nya lebih daripada tujuh puluh kali sehari.”
Dalam Surah Al-Anfal pula, Allah tidak akan mengazab mereka selagi mereka memohon ampun.
Hari ni, sebutlah Astaghfirullah perlahan-lahan, dengan hati yang mahu kembali kepada Allah.
Setiap ayat yang kita faham ialah ilmu yang terus mengalir. Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian.
Sedikit dari kita, besar manfaatnya untuk rumah Allah.""".split()
# whisper splits these; join them so the word count matches the script one to one
JOIN = {("Dari", "pada"), ("wa", "sallam"), ("satu", "ringgit")}
m, i = [], 0
while i < len(toks):
    a, b, t = toks[i]
    if i + 1 < len(toks) and (t, toks[i + 1][2]) in JOIN: b = toks[i + 1][1]; i += 1
    m.append([a, b, t]); i += 1
assert len(m) == len(SCRIPT), (len(m), len(SCRIPT), list(zip([x[2] for x in m], SCRIPT)))
out = [[a, b, s] for (a, b, _), s in zip(m, SCRIPT)]
for x in out:
    if x[2] == "Dalam": x[0] = 57.6; x[1] = 57.85  # whisper starts it inside the pause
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
