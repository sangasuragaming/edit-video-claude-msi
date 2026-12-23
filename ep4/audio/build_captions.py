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
SCRIPT = """Pernah tak anda terfikir, siapa sebenarnya orang yang diharamkan neraka ke atasnya? Kita selalu sangka jawapannya ialah orang yang paling banyak solat, paling banyak puasa, atau paling banyak bersedekah. Semua itu memang penting. Tetapi ada satu hadith yang membuka sisi lain yang jarang kita fikirkan.
Rasulullah SAW bersabda, “Mahukah aku khabarkan kepada kamu tentang orang yang diharamkan ke atas neraka, atau neraka diharamkan ke atasnya? Iaitu setiap orang yang hayyin, layyin, qarib dan sahl.” Hadith ini menyebut empat sifat, dan setiap satunya sangat dekat dengan kehidupan harian kita.
Yang pertama, hayyin. Orang yang tenang, tidak cepat melenting dan tidak membesarkan masalah. Bila keadaan jadi tegang, dialah yang menyejukkan suasana, bukan yang menambah api. Orang lain rasa selamat bila berada dekat dengannya.
Yang kedua, layyin. Lembut tutur kata dan perbuatannya. Bila menegur, dia tidak memalukan orang. Bila menasihat, dia tidak merendahkan. Nabi SAW bersabda, “Kelembutan itu tidak ada pada sesuatu melainkan ia akan menghiasinya, dan tidak dicabut daripada sesuatu melainkan ia akan memburukkannya.”
Yang ketiga, qarib. Orang yang mudah didekati. Orang tidak segan untuk menegurnya. Anak-anak senang bercakap dengannya, dan orang yang selalu dipinggirkan pun dia sudi dengar. Kerana orang seperti ini, agama terasa dekat, bukan jauh.
Yang keempat, sahl. Orang yang mudah dan suka memudahkan. Senang berurusan dengannya, sama ada ketika berjual beli, ketika menuntut hutang, atau bila ada orang minta tolong. Nabi SAW mendoakan rahmat Allah untuk orang yang bertolak ansur ketika menjual, ketika membeli, dan ketika menuntut haknya.
Allah sendiri memuji kelembutan Rasulullah dalam surah Ali Imran ayat 159. Kalaulah baginda bersikap kasar dan keras hati, tentu orang akan menjauh daripada baginda.
Jadi, cuba kita tanya diri sendiri dengan jujur. Bila kita ada, orang rasa tenang atau rasa takut? Kata-kata kita melembutkan hati orang atau melukakannya? Sikap kita memudahkan urusan orang atau menyusahkan mereka?
Solat, puasa dan sedekah tetap menjadi asas. Hadith ini cuma mengingatkan kita bahawa akhlak yang lembut juga sebahagian daripada jalan menuju keselamatan.
Setiap ayat yang kita faham ialah ilmu yang terus mengalir. Jom sama-sama infaq serendah RM1 untuk Masjid Saujana Impian. Sedikit dari kita, besar manfaatnya untuk rumah Allah.""".split()
# whisper splits these; join them so the word count matches the script one to one
JOIN = {("dia", "lah"), ("Kalau", "lah"), ("satu", "ringgit")}
m, i = [], 0
while i < len(toks):
    a, b, t = toks[i]
    if i + 1 < len(toks) and (t, toks[i + 1][2]) in JOIN: b = toks[i + 1][1]; i += 1
    m.append([a, b, t]); i += 1
for k, x in enumerate(m):
    if x[2] == "bertolakansur":
        mid = round((x[0] + x[1]) / 2, 2); m[k:k + 1] = [[x[0], mid, "bertolak"], [mid, x[1], "ansur"]]; break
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
