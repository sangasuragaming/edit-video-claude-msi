"""Outlines of three words, shaped with HarfBuzz and written to src/huruf.js, so that they can stand in the 3D sets as solid things:
the first word of 67:18 (babak 7, Amiri Bold, copied from quran-json), and "kamu" and "mereka" (babak 8, Poppins ExtraBold). Whole verses are always text, never 3D.
Usage: python3 build_huruf.py   (needs uharfbuzz, fonttools)"""
import json, pathlib, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
root = pathlib.Path(__file__).resolve().parent.parent; FD = root.parent / 'assets/fonts'
walaqad = json.loads((root / 'src' / 'ayat.js').read_text().split('AYAT = ')[1].split(';')[0])['67:18'][0]
WORDS = {'walaqad': (walaqad, 'Amiri-Bold.ttf'), 'kamu': ('“kamu”', 'Poppins-ExtraBold.ttf'), 'mereka': ('“mereka”', 'Poppins-ExtraBold.ttf')}
def flat(name, dx, dy):  # contours of a glyph as points, curves cut in a few straight pieces (low poly)
    pen = DecomposingRecordingPen(gs); gs[name].draw(pen); out, cur = [], []
    for op, a in pen.value:
        if op == 'moveTo': cur = [a[0]]
        elif op == 'lineTo': cur.append(a[0])
        elif op == 'qCurveTo':
            pts = list(a); p0 = cur[-1]
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                for k in range(1, 4): u = k / 3; cur.append(((1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * c[0] + u * u * e[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * c[1] + u * u * e[1]))
                p0 = e
        elif op == 'curveTo':
            p0 = cur[-1]; c, d, e = a
            for k in range(1, 5): u = k / 4; cur.append(tuple((1 - u) ** 3 * p0[j] + 3 * u * (1 - u) ** 2 * c[j] + 3 * u * u * (1 - u) * d[j] + u ** 3 * e[j] for j in (0, 1)))
        elif op in ('closePath', 'endPath'):
            q = []
            for v in cur:
                if not q or abs(v[0] - q[-1][0]) + abs(v[1] - q[-1][1]) > 4: q.append(v)
            if len(q) > 1 and abs(q[0][0] - q[-1][0]) + abs(q[0][1] - q[-1][1]) < 4: q.pop()
            if len(q) > 2: out.append([[round((x + dx) / upm, 4), round((y + dy) / upm, 4)] for x, y in q])
    return out
res = {}
for k, (w, F) in WORDS.items():
    F = FD / F; tt = TTFont(F); gs = tt.getGlyphSet(); order = tt.getGlyphOrder(); upm = tt['head'].unitsPerEm; face = hb.Face(F.read_bytes()); font = hb.Font(face)
    b = hb.Buffer(); b.add_str(w); b.guess_segment_properties(); hb.shape(font, b); x = 0; L = []
    for i, p in zip(b.glyph_infos, b.glyph_positions):
        n = order[i.codepoint]; c = flat(n, x + p.x_offset, p.y_offset)
        if c: L.append({'h': w[i.cluster], 'n': n, 'c': c})
        x += p.x_advance
    res[k] = {'w': round(x / upm, 4), 'g': L}; print(k, w, round(x / upm, 3), [(g['h'], g['n'], len(g['c'])) for g in L])
(root / 'src' / 'huruf.js').write_text('// Written by audio/build_huruf.py from Amiri Bold and Poppins ExtraBold (SIL Open Font License). Unit = 1 em; w = width; g = glyphs from left to right, h = the letter, c = its contours\nexport const HURUF = ' + json.dumps(res, ensure_ascii=False, separators=(',', ':')) + ';\n')
