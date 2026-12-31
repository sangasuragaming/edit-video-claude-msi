"""Sound bed of EP37 Kain lap di tangan, mixed under the voiceover -> out/audio_mix.wav.
The storyboard asks for the cloth on the table, drops of water and the night only: no music, no recitation. In the three quiet seconds of babak 16 only the night is heard.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(3737); t = np.arange(N) / R

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R)
    X *= 1 / (1 + (f / hi) ** 4) * (1 - 1 / (1 + (f / lo) ** 4)); return np.fft.irfft(X, len(x))
def noise(n, lo, hi): x = band(rng.standard_normal(n), lo, hi); return x / np.sqrt((x ** 2).mean())
def env(K): return np.interp(t, [k for k, _ in K], [v for _, v in K])  # keys (time, level)
bed = np.zeros((N, 2))
def add(at_, x):  # x: (n, 2)
    a = max(0, int(at_ * R)); x = x[:max(0, N - a)]; bed[a:a + len(x)] += x

# ---------------------------------------------------------------- wind: a low breath and a leafy hiss that swell slowly, different left and right
def angin(level):
    out = np.zeros((N, 2)); lo, hi = noise(N, 140, 620), noise(N, 1700, 6200)
    for ch in (0, 1):
        g = np.interp(t, np.arange(0, DUR + 2, 1.7), .55 + .45 * rng.random(len(np.arange(0, DUR + 2, 1.7)))); g = np.clip(g, 0, 1) ** 1.5
        out[:, ch] = (.65 * lo + .35 * noise(N, 140, 620)) * g + .26 * (.5 * hi + .5 * noise(N, 1700, 6200)) * g ** 1.6
    return out * level[:, None]
# ---------------------------------------------------------------- the night: crickets in short trills, near and far
def jangkrik(level):
    out = np.zeros((N, 2)); idx = np.flatnonzero(level > 1e-5)
    if not len(idx): return out
    for f, per, ph, pan, k in ((4150, .62, 0, .30, 1.), (4620, .83, .3, .72, .8), (3880, 1.27, .5, .55, .45), (5100, 1.9, .9, .15, .3)):
        x = idx[0] / R + ph
        while x < idx[-1] / R:
            a = int(x * R); g = level[min(a, N - 1)]
            if g > 1e-5:
                n = min(int(.24 * R), N - a); b = np.arange(n) / R; y = g * k * (.7 + .3 * rng.random()) * np.sin(2 * np.pi * f * b) * np.sin(np.pi * b / .24) * (.5 + .5 * np.sin(2 * np.pi * 38 * b)) ** 2; out[a:a + n, 0] += y * (1.2 - pan); out[a:a + n, 1] += y * (.2 + pan)
            x += per * (.92 + .16 * rng.random())
    return out

# ---------------------------------------------------------------- single sounds
pan2 = lambda y, pan: np.stack([y * (1.2 - pan), y * (.2 + pan)], 1)
def ketuk(at_, amp, f=190, pan=.4, keras=.5):  # one thing set on another
    n = int(.28 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b + k) * np.exp(-b * d) for k, g, d in ((1, 1., 26), (1.72, .6, 38), (2.9, .35, 60), (5.1, .22 * keras, 95))) + keras * .5 * noise(n, 500, 3200) * np.exp(-b * 130); y *= np.clip(b / .0012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def klik(at_, amp, pan=.5, f=2600):  # plastic: a plug, a button
    n = int(.05 * R); b = np.arange(n) / R; y = noise(n, 1200, 7000) * np.exp(-b * 210) + .6 * np.sin(2 * np.pi * f * b) * np.exp(-b * 160); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def tiup(at_, d, amp, lo, hi, puncak=.4):  # one breath of air
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.6, ((1 - u) / (1 - puncak)) ** 1.8); add(at_, np.stack([noise(n, lo, hi) * e, noise(n, lo, hi) * e], 1) * amp)
def kain(at_, d, amp, pan=.5, kasar=1., puncak=.45):  # cloth that moves: a soft hiss broken into many small folds
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.2, ((1 - u) / (1 - puncak)) ** 1.5); m = max(4, int(d * 17)); lip = np.interp(u, np.linspace(0, 1, m), .25 + .75 * rng.random(m) ** 1.6); m2 = max(4, int(d * 5)); lip *= np.interp(u, np.linspace(0, 1, m2), .5 + .5 * rng.random(m2))
    y = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700) + .30 * kasar * noise(n, 4200, 9000)) * lip * e; z = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700)) * lip * e; add(at_, np.stack([(.7 * y + .3 * z) * (1.2 - pan), (.7 * y - .3 * z) * (.2 + pan)], 1) * amp * 1.9)
def lap(at_, d, amp, a=.3, b=.7):  # one stroke of the wet cloth over wood: a soft hiss that crosses from left to right, or back
    n = int(d * R); u = np.arange(n) / n; e = np.sin(np.pi * u) ** 1.25 * (.82 + .18 * np.interp(u, np.linspace(0, 1, max(4, int(d * 22))), rng.random(max(4, int(d * 22))))); y = (.80 * noise(n, 600, 3000) + .55 * noise(n, 150, 520) + .16 * noise(n, 3000, 7500)) * e; pan = lerp(a, b, u); add(at_, np.stack([y * (1.2 - pan), y * (.2 + pan)], 1) * amp)
lerp = lambda a, b, u: a + (b - a) * u
def cit(at_, amp, pan=.5, f=1500):  # a clean, wet surface: a tiny squeak
    n = int(.16 * R); b = np.arange(n) / R; u = b / .16; y = np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * u + .02 * np.sin(2 * np.pi * 60 * b))) / R) * np.sin(np.pi * u) ** 2; add(at_, pan2(y * amp, pan))
def titis(at_, amp, pan=.55, f=880, ekor=.5):  # one drop: a bubble that rises, then the sink answers
    n = int(.55 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.5 * np.clip(b / .05, 0, 1) ** 1.5)) / R) * np.exp(-b * 42) * np.clip(b / .002, 0, 1); y += ekor * .35 * np.sin(2 * np.pi * f * 1.9 * b) * np.exp(-b * 15) * np.clip(b / .01, 0, 1)
    for d, g in ((.061, .22), (.118, .13), (.190, .07)): q = int(d * R); y[q:] += y[:-q] * g
    add(at_, pan2(y * amp / np.abs(y).max(), pan))
def alir(at_, d, amp, pan=.55):  # the tap runs over a hand
    n = int(d * R); b = np.arange(n) / R; e = np.clip(b / .14, 0, 1) * np.clip((d - b) / .28, 0, 1); g = np.interp(b, np.linspace(0, d, int(d * 26)), .6 + .4 * rng.random(int(d * 26))); y = (.7 * noise(n, 700, 3400) + .35 * noise(n, 3400, 9000) + .35 * noise(n, 220, 700)) * g * e; add(at_, pan2(y * amp, pan)); x = .1
    while x < d - .15: titis(at_ + x, amp * (.35 + .5 * rng.random()), pan + .2 * (rng.random() - .5), 620 + 900 * rng.random(), .1); x += .05 + .08 * rng.random()
def remah(at_, d, n_, amp, pan=.5):  # crumbs on wood
    for i in range(n_): x = at_ + d * (i + rng.random()) / n_; ketuk(x, amp * (.35 + .65 * rng.random()), 620 + 900 * rng.random(), pan + .6 * (rng.random() - .5), .9)
def sentuh(at_, amp, pan=.5):  # a fingertip on glass
    n = int(.07 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * 420 * b) * np.exp(-b * 95) + .35 * noise(n, 900, 3600) * np.exp(-b * 260); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def ombak(at_, d, amp, puncak=.42):  # far, soft water at the shore
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.8, ((1 - u) / (1 - puncak)) ** 1.5); x = np.stack([(.7 * noise(n, 180, 900) + .4 * noise(n, 900, 3600)) * e for _ in (0, 1)], 1); add(at_, x * amp)

# ================================================================ levels
D = DUR; K = C['kain']; M = B[18] + .02
bed += angin(env([(0, .0022), (B[4] - .3, .0022), (B[4] + .8, .0052), (B[6] - .4, .0050), (B[6] + .3, .0020), (B[7] - .4, .0020), (B[7] + .7, .0100), (C['ayat7'], .0072), (B[8] - .3, .0072), (B[8] + .9, .0022), (B[10] - .3, .0020), (B[10] + .8, .0030), (B[13], .0030), (C['pagi13'] + 2, .0048), (B[14] - .2, .0044), (B[14] + .3, .0020), (B[15] - .3, .0022), (B[15] + 1, .0068), (B[16] - .6, .0060), (B[16] + .4, .0022), (M - .2, .003), (M + .6, .0085), (C['jom'], .0070), (C['qr'], .0065), (D, .006)]))
bed += 3.4 * jangkrik(env([(0, .0036), (B[2] - .5, .0036), (C['esok2'], .0026), (C['kotor2'] + .4, 0), (K[2][0] + .2, 0), (K[2][1] + .3, .0052), (C['hadis4'], .0044), (B[6] - .3, .0044), (B[6] + .5, .0024), (K[4][0], .0024), (K[4][0] + .7, 0), (B[8] + .8, 0), (B[8] + 2.2, .0026), (B[10] - .4, .0026), (B[10] + .8, .0036), (C['pagi13'], .0036), (C['pagi13'] + 2.0, 0), (K[5][0] + .2, 0), (K[5][1], .0034), (B[15] - .3, .0034), (B[15] + 1.5, .0034), (C['ayat15'], .0024), (C['ayat15'] + 5, .0010), (B[16] - .4, .0012), (B[16] + .5, .0040), (C['baring16'], .0044), (C['baring16'] + 1.2, .0060), (C['senyap16'], .0064), (C['senyap16'] + .5, .0088), (B[17] + .9, .0088), (C['esok17'], .0056), (M - .3, .0050), (M + .3, 0), (D, 0)]))
# the strokes of babak 1 and 14: from one turn of the hand to the next
def gosokan(keys, amp, t1):
    x = np.arange(0, DUR, .01); f = np.interp(x, [k for k, _ in keys], [v for _, v in keys]); s = np.floor(2 * f + .5); s[(x < keys[0][0]) | (x > t1)] = -1; j = np.flatnonzero(np.diff(s)); j = x[j + 1]
    for a, b in zip(j[:-1], j[1:]):
        if b - a < 3: k = int(np.floor(2 * f[int((a + b) / 2 * 100)] + .5)); lap(a, b - a, amp * min(1.15, .75 / (b - a) ** .5 + .25), *((.70, .25) if k % 2 else (.25, .70)))
gosokan([(-2.2, 0), (3.3, 3.25), (C['siapa1'] + 1, 3.70), (5.2, 3.86), (K[0][0], 4.86), (K[0][1], 5.2)], .030, K[0][0] + .1); lap(0, .30, .026, .4, .3)
gosokan([(K[5][0], 0), (C['penat14'] - .3, 1.36), (C['ambil14'] - .25, 1.52)], .024, C['ambil14'])
# the cloth that crosses the picture, seven times
for i, (a, b) in enumerate(K): lap(a - .05, b - a + .15, .040 if i < 6 else .034, *((.15, .85) if i % 2 else (.85, .15))); kain(a + .05, b - a + .1, .013, .5, .5)
# babak 2: table, plates, floor; then all of it is back
cit(C['meja2'] + .55, .010, .5, 1250); cit(C['pinggan2'] + .42, .013, .65, 1750); titis(C['pinggan2'] + 1.02, .040, .62, 940); lap(C['lantai2'] + .12, 1.0, .013, .35, .6); tiup(C['kotor2'] - .75, 1.2, .014, 260, 2400, .7)
for i, (f, g) in enumerate(((205, .042), (330, .036), (225, .036), (900, .018))): ketuk(C['kotor2'] + [.02, .176, .306, .41][i] + .24, g, f, (.32, .66, .55, .5)[i], .7)
remah(C['kotor2'] + .2, .85, 22, .011)
# babak 3: a hum of the phone on wood, sixteen soft taps
for d in (0, .20): n = int(.15 * R); b = np.arange(n) / R; add(C['mesej3'] + d, pan2((np.sin(2 * np.pi * 148 * b) + .4 * np.sin(2 * np.pi * 296 * b)) * np.sin(np.pi * b / .15) * .017, .5))
for i in range(16): sentuh(C['taip3'] + (C['hantar3'] - .16 - C['taip3']) * i / 15, .021 + .006 * rng.random(), .5)
tiup(C['hantar3'] + .02, .42, .010, 700, 4200, .5)
# babak 4 and 5: the street; a leaf at the corner
tiup(C['hadis4'] - 1.3, 1.9, .008, 160, 900); tiup(B[5] - .2, 1.7, .011, 1500, 6200, .5)
# babak 6: a finger that writes on the wet table; crumbs again
for k in ('sakit6', 'sedih6', 'penat6'): lap(C[k] - .02, .58, .017, .3, .72); titis(C[k] + .52, .012, .7, 1300, .2)
remah(C['kotor6'] + .1, .85, 14, .008); ketuk(C['kotor6'] + .55, .026, 205, .3, .6); tiup(C['tetapi6'] + 1.3, 1.6, .007, 500, 3200, .5)
# babak 7: the shore, far away
x = B[7] - .3; i = 0
while x < B[8] - 1.5: d = 4.6 + 1.3 * rng.random(); ombak(x, d, (.013 if x < C['ayat7'] - 1 else .0085) * (.8 + .4 * rng.random()), .40); x += d * .72
# babak 8 and 9: stones become a floor; the mat opens
for i in range(16): ketuk(B[8] + .15 + i * .115 + .05 * rng.random(), .013 * (.6 + .4 * rng.random()), 130 + 170 * rng.random(), .2 + .6 * rng.random(), .4)
lap(C['tanya8'] - .1, 1.7, .010, .35, .55); kain(C['surah9'] + .5, 2.6, .015, .5, .5, .45); ketuk(C['ayat9'] - .5, .012, 110, .5, .2)
# babak 10 to 13: the small flame; the wooden door
x = B[10] + .6
while x < B[13] + 1: klik(x, .0035 + .004 * rng.random(), .55 + .2 * rng.random(), 1500 + 1500 * rng.random()); x += .35 + 1.5 * rng.random() ** 1.5
tiup(C['pagi13'] - .1, 2.6, .010, 180, 1500, .5)
for i in range(7): ketuk(C['pagi13'] + .15 + i * .19 + .05 * rng.random(), .007 + .004 * rng.random(), 95 + 30 * i ** .5, .68, .25)
# babak 14: the cloth from hand to hand
kain(C['ambil14'] - .05, .8, .022, .45, .7, .4); kain(C['ambil14'] + .6, 1.2, .009, .4, .5)
tiup(B[15] - .5, 2.2, .010, 200, 1500, .5)
# babak 16: over the rail, water, drops, the lamp; then the night
kain(B[16] - .1, 1.2, .012, .6, .6); kain(C['sidai16'] + .30, .95, .026, .6, .8, .4); ketuk(C['sidai16'] + .62, .016, 480, .6, .7)
klik(C['basuh16'] + .08, .013, .6, 1500); alir(C['basuh16'] + .12, 1.95, .019, .56); klik(C['basuh16'] + 1.98, .012, .6, 1400)
klik(C['baring16'] + .10, .036, .4, 1700); ketuk(C['baring16'] + .11, .012, 260, .4, .7)
for q in (C['baring16'] - .35, C['s16'] + 1.35, C['h16'] + 1.30): titis(q + .42, .034, .55, 800 + 120 * rng.random())
# babak 17 and 18
tiup(C['semoga17'] + 1.0, 1.7, .006, 600, 3600, .5); tiup(M - .5, 1.8, .017, 300, 2800, .55); tiup(C['jom'] - .5, 1.0, .011, 400, 2600); tiup(C['qr'] - .1, 1.3, .014, 500, 3800)

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9

mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB (peak %.1f)' % (db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 20 * np.log10(np.abs(bed[int(a * R):int(b * R)]).max() + 1e-9)), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in (('b1', .3, 7), ('kain1', *K[0]), ('b2', B[2] + .6, C['kotor2']), ('kotor', C['kotor2'], C['kotor2'] + 1), ('taip', C['taip3'], C['hantar3']), ('5641', C['hadis4'], B[5]), ('b5', B[5], K[3][0]), ('b6', B[6] + .7, K[4][0]), ('18:62', C['ayat7'], B[8]), ('b8', B[8], B[9]), ('94:7', C['ayat9'], B[10]), ('5361', C['hadis10'], B[13]), ('pagi13', C['pagi13'], C['pagi13'] + 2.5), ('b14', K[5][1], B[15]), ('35:35', C['ayat15'], B[16]), ('air', C['basuh16'] + .1, C['basuh16'] + 2.1), ('senyap', C['senyap16'] + .3, C['esok17'] - .4), ('b17', C['esok17'], K[6][0]), ('infaq', C['qr'] + .5, D - 1.5))]
