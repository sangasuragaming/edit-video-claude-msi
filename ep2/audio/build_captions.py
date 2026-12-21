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
fix = {"chondong": "condong", "Anyen": "Angin", "sampai.": "sampai,", "Panas": "panas", "18.": "lapan belas.",
       "Imnu": "Ibnu", "jasat": "jasad", "Sekejil": "Sekecil", "itupun": "itu pun,", "19.": "sembilan belas.",
       "kebandar.": "ke bandar.", "21.": "dua puluh satu.", "janjinya": "janji-Nya", "infak": "infaq",
       "masjid": "Masjid", "saujana": "Saujana", "impian.": "Impian.", "Rumah": "rumah", "Cari": "“Cari",
       "lembutlah.": "lembutlah.”", "Matahari": "“Matahari", "jaga.": "jaga."}
out = []
i = 0
while i < len(toks):
    a, b, t = toks[i]
    nxt = toks[i + 1][2] if i + 1 < len(toks) else ""
    if t == "satu" and nxt == "ringgit":
        out.append([a, toks[i + 1][1], "RM1"]); i += 2; continue
    if t == "bidah" and nxt == "hulukan.":
        out.append([a, toks[i + 1][1], "didahulukan."]); i += 2; continue
    out.append([a, b, fix.get(t, t)]); i += 1
for k, (a, b, t) in enumerate(out):
    if t == "kiri." and a < 12: out[k][2] = "kiri.”"
    if t == "pun" and k + 1 < len(out) and out[k + 1][2] == "halal": out[k][2] = "pun,"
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
