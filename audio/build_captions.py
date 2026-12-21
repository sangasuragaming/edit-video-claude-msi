"""Turn whisper word timings into corrected, grouped captions (src/captions.js)."""
import json, re, pathlib
here = pathlib.Path(__file__).parent
w = json.load(open(here / "words_whisper.json"))
toks = []
for a, b, t in w:
    t = t.strip()
    if toks and (t.startswith("-") or t.startswith("'")):
        toks[-1][1] = b; toks[-1][2] += t
    else:
        toks.append([a, b, t])
fix = {"Al-Inh-Shirah": "Al-Insyirah,", "5": "lima", "6.": "enam.", "adap.": "hadap?",
       "Paramufasir": "Para mufassir,", "Al-Ushr": "Al-‘usr,", "infak": "infaq", "catit": "catat",
       "diturun,": "turun,", "Rumah": "rumah", "Imam": "Imam", "ma'a": "ma‘a,", "Mas'ud": "Mas‘ud",
       "sallallahu": "sallallahu", "alaihi": "‘alaihi", "masjid": "Masjid", "saujana": "Saujana",
       "impian.": "Impian.", "ini": "ni", "ini,": "ni,", "itu": "tu", "itu.": "tu.", "ujian": "ujian"}
out = []
i = 0
while i < len(toks):
    a, b, t = toks[i]
    nxt = toks[i + 1][2] if i + 1 < len(toks) else ""
    if t == "satu" and nxt == "ringgit":
        out.append([a, toks[i + 1][1], "RM1"]); i += 2; continue
    if t == "di" and nxt == "uji":
        out.append([a, toks[i + 1][1], "diuji"]); i += 2; continue
    if t == "Kalau" and nxt == "pun":
        out.append([a, toks[i + 1][1], "Kalaupun"]); i += 2; continue
    t = fix.get(t, t)
    out.append([a, b, t]); i += 1
# small context fixes
for k, (a, b, t) in enumerate(out):
    if t == "kesulitan" and k and out[k - 1][2] == "Al-‘usr,": out[k][2] = "kesulitan,"
    if t == "kemudahan" and k and out[k - 1][2] == "Yusra": out[k][2] = "kemudahan,"
    if t == "Yusra": out[k][2] = "Yusra,"
    if t == "bersama," and k and out[k - 1][2] == "ma‘a,": out[k][2] = "“bersama”,"
    if t == "selepas.": out[k][2] = "“selepas”."
    if t == "begini.": out[k][2] = "begini:"
    if t == "ni" and k + 1 < len(out) and out[k + 1][2] == "tanda": out[k][2] = "ini"
    if t == "ayat" and k + 1 < len(out) and out[k + 1][2] == "turun,": out[k][2] = "ayat ni"
    if t == "kesulitan" and k and out[k - 1][2] == "Satu" and k + 1 < len(out) and out[k + 1][2] == "dua": out[k][2] = "kesulitan,"
    if t == "bersabda.": out[k][2] = "bersabda,"
groups, cur = [], []
for k, wd in enumerate(out):
    gap = wd[0] - cur[-1][1] if cur else 0
    if cur and (len(cur) >= 4 or gap > 0.35 or re.search(r"[.,?:]$", cur[-1][2])):
        groups.append(cur); cur = []
    cur.append(wd)
groups.append(cur)
merged = []
for g in groups:
    if merged and len(g) == 1 and len(merged[-1]) <= 4 and g[0][0] - merged[-1][-1][1] < 0.4 and not re.search(r"[.?:]$", merged[-1][-1][2]):
        merged[-1] = merged[-1] + g
    else:
        merged.append(g)
groups = merged
data = [{"s": g[0][0], "e": g[-1][1], "w": [[x[0], x[1], x[2]] for x in g]} for g in groups]
(here.parent / "src" / "captions.js").write_text("export const CAPTIONS = " + json.dumps(data, ensure_ascii=False) + ";\n")
print(len(data)); print(" | ".join(" ".join(x[2] for x in g) for g in groups))
