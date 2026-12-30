"""Sound bed of EP35 Tingkap di rumah sendiri, mixed under the voiceover -> out/audio_mix.wav.
The storyboard asks for birds, wind and the wood of the windows only: no music, no recitation. In the three quiet seconds of babak 15 only the birds and the opening window are heard.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(3535); t = np.arange(N) / R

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
# ---------------------------------------------------------------- birds: short whistled phrases from a few places. level: how near; tutup: 1 = heard through closed boards
def burung(level, tutup):
    out = np.zeros((N, 2))
    def siul(a, f0, f1, d, g, pan, getar=0.):  # one whistle that slides from f0 to f1
        n = min(int(d * R), N - a)
        if n < 50: return
        b = np.arange(n) / n; f = f0 + (f1 - f0) * b ** 1.3 + getar * f0 * np.sin(2 * np.pi * 27 * b * d); y = np.sin(2 * np.pi * np.cumsum(f) / R) * np.sin(np.pi * b ** .7) ** 1.4 * g; y += .18 * np.sin(4 * np.pi * np.cumsum(f) / R) * np.sin(np.pi * b) ** 2 * g
        out[a:a + n, 0] += y * (1.15 - pan); out[a:a + n, 1] += y * (.15 + pan)
    suara = [(.22, 3300, 1.0, 5.2, 'lagu'), (.80, 4300, .55, 3.7, 'cip'), (.50, 2500, .5, 7.9, 'dua'), (.10, 5000, .35, 4.6, 'cip'), (.92, 3700, .45, 8.8, 'lagu')]
    for k, (pan, f, g0, per, jenis) in enumerate(suara):
        x = .4 + k * .9
        while x < DUR - 1:
            g = level[min(int(x * R), N - 1)] * g0 * (.7 + .5 * rng.random())
            if g > 1e-5:
                if jenis == 'cip':
                    for i in range(rng.integers(2, 5)): siul(int((x + i * .13) * R), f * (1.12 + .05 * rng.random()), f * .82, .07, g, pan)
                elif jenis == 'dua':
                    siul(int(x * R), f, f * 1.04, .22, g, pan); siul(int((x + .30) * R), f * .80, f * .76, .34, g, pan)
                else:
                    y = x
                    for i in range(rng.integers(4, 8)): m = [1, 1.19, .89, 1.33, 1.06][rng.integers(5)]; d = .08 + .13 * rng.random(); siul(int(y * R), f * m, f * m * (.88 + .3 * rng.random()), d, g, pan, .02 * rng.integers(2)); y += d + .04 + .05 * rng.random()
            x += per * (.55 + .9 * rng.random())
    # the quiet seconds of babak 15 belong to the birds: a few phrases that always fall there
    for dx, f, pan, m in ((.25, 3300, .25, (1, 1.19, .89, 1.33)), (1.05, 4300, .75, (1.1, 1.08, 1.12)), (1.75, 3000, .55, (1, 1.33, 1.19, 1.0, .89)), (2.45, 3600, .20, (1.06, .89, 1.19))):
        y = C['sunyi'] + dx
        for q in m: siul(int(y * R), f * q, f * q * .94, .13, .034, pan); y += .17
    # a little air around them
    basah = np.zeros_like(out)
    for d, g in ((.031, .30), (.067, .22), (.113, .16), (.181, .10)): q = int(d * R); basah[q:] += out[:-q, ::-1] * g
    out += basah; redup = np.stack([band(out[:, c], 300, 1900) for c in (0, 1)], 1) * 1.5
    return out * (1 - tutup)[:, None] + redup * tutup[:, None]
# ---------------------------------------------------------------- the wood of the windows
def engsel(at_, d, amp, pan=.4, f=330, naik=1.25):  # a hinge: quick stick and slip that slows down, through a wooden body
    n = int(d * R); b = np.arange(n) / n; e = np.sin(np.pi * b ** .8) ** 1.1 * (.55 + .45 * np.interp(b, np.linspace(0, 1, 9), rng.random(9))); r8 = np.interp(b, np.linspace(0, 1, 6), 46 + 30 * rng.random(6)) * (1.2 - .5 * b)
    ph = np.cumsum(r8) / R; pul = np.diff(np.floor(ph), prepend=0); x = pul * (.6 + .4 * rng.random(n)) * 9 + .012 * rng.standard_normal(n); y = np.zeros(n); u = f * (1 + (naik - 1) * b.mean())
    for q, g in ((u, 1.), (u * 2.31, .55), (u * 3.9, .30), (u * 6.2, .12)): h = np.arange(int(.045 * R)) / R; y += g * np.convolve(x, np.exp(-h * 95) * np.sin(2 * np.pi * q * h), 'full')[:n]
    y *= e; y *= amp / (np.abs(y).max() + 1e-9); add(at_, np.stack([y * (1.2 - pan), y * (.2 + pan)], 1))
def ketuk(at_, amp, f=190, pan=.4, keras=.5):  # wood meets wood
    n = int(.28 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b + k) * np.exp(-b * d) for k, g, d in ((1, 1., 26), (1.72, .6, 38), (2.9, .35, 60), (5.1, .22 * keras, 95))) + keras * .5 * noise(n, 500, 3200) * np.exp(-b * 130); y *= np.clip(b / .0012, 0, 1); y *= amp / np.abs(y).max(); add(at_, np.stack([y * (1.2 - pan), y * (.2 + pan)], 1))

# ---------------------------------------------------------------- single sounds
def tiup(at_, d, amp, lo, hi, balik=False, puncak=.4):  # one gust; balik: played backwards (grows, then stops)
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.6, ((1 - u) / (1 - puncak)) ** 1.8); e = np.clip((1 - np.arange(n) / n), 0, 1)[::-1] ** 2.6 * np.clip((1 - u) / .06, 0, 1) if balik else e
    add(at_, np.stack([noise(n, lo, hi) * e, noise(n, lo, hi) * e], 1) * amp)

# ================================================================ levels
D = DUR; MALAM = [C['yasykur'] + x for x in (.75, 2.95, 5.15, 7.25)]; SIANG = [C['yasykur'] + 1.85, C['yasykur'] + 4.05, C['yasykur'] + 6.15, C['buka11']]
G = C['gelap14'] + .62; M = C['infaq'] + .75  # the cut into the closed house; the cut to MSI
bed += angin(env([(0, .004), (C['ayat3'], .0032), (C['buka6'] - .1, .0032), (C['buka6'] + 1, .008), (C['luar7'] + .5, .009), (C['luar7'] + 1.3, .013), (B[8] - .3, .011), (B[8] + .4, .0055), (B[10], .0055), (C['hati'] + .8, .007), (C['anggota'] + 1, .010), (B[11], .009), *[k for n, s in zip(MALAM, SIANG) for k in ((n, .008), (n + .45, .004), (s, .004), (s + .5, .009))], (B[12] - .3, .009), (B[12] + .5, .0045), (B[13] - .4, .0045), (B[13] + .5, .015), (C['hadis13'], .011), (B[14] - .6, .011), (B[14] + 1, .011), (C['tutup3'], .011), (C['cahaya14'] + .6, .013), (G - .2, .010), (G + .3, .0032), (C['ajar15'], .0032), (C['ajar15'] + .8, .005), (C['sunyi'], .0045), (C['sunyi'] + 2.2, .008), (C['anggota15'] + 1.5, .010), (B[17], .010), (M, .013), (C['jom'], .009), (C['qr'], .008), (D, .007)]))
tutup = env([(0, 1), (C['diri4'], 1), (C['diri4'] + .8, .82), (C['buka6'], .82), (C['buka6'] + 1, .30), (C['luar7'] + .8, .12), (C['luar7'] + 1.1, 0), (B[8] - .1, 0), (B[8] + .2, .45), (C['hati'], .40), (C['hati'] + .8, .30), (C['lisan'] + .8, .15), (C['anggota'] + .8, .05), *[k for n, s in zip(MALAM, SIANG) for k in ((n, .05), (n + .4, 1), (s, 1), (s + .5, .05))], (B[12], .1), (B[12] + .3, .9), (B[13] - .2, .9), (B[13] + .2, 0), (G - .1, 0), (G + .1, 1), (C['ajar15'], 1), (C['ajar15'] + .5, .75), (C['sunyi'], .70), (C['sunyi'] + 1.8, .15), (C['anggota15'] + 1.5, 0), (D, 0)])
bed += burung(env([(0, .020), (C['ayat3'], .016), (B[6], .016), (C['buka6'] + 1, .017), (C['luar7'] + 1, .021), (B[8], .016), (B[8] + .5, .010), (B[10], .010), (C['anggota'] + 1, .016), (MALAM[0], .016), *[k for n, s in zip(MALAM, SIANG) for k in ((n + .2, 0), (s - .05, 0), (s + .25, .020))], (B[12] - .3, .016), (B[12] + .2, .005), (B[13] - .2, .005), (B[13] + .3, .007), (C['hadis13'], .0035), (B[14] - .6, .0035), (B[14] + .6, .016), (C['cahaya14'], .019), (G, .019), (G + .1, .012), (C['sunyi'] - .1, .013), (C['sunyi'] + .5, .030), (C['anggota15'] - .5, .032), (C['anggota15'], .018), (B[17], .017), (M + .5, .013), (C['qr'], .012), (D, .010)]), tutup)
M9 = lambda a, b, v: [(a + .1, 0), (a + .45, v), (b - .15, v), (b + .1, 0)]
bed += 2.4 * jangkrik(env([(0, 0), *[k for n, s in zip(MALAM, SIANG) for k in M9(n, s, .0050)], (D, 0)]))
# the windows. first a finger's width, then open, then one after another
engsel(C['diri4'] + .02, .60, .020, .28, 360); engsel(C['buka6'], .85, .050, .28, 300); ketuk(C['buka6'] - .10, .040, 420, .28, .8); ketuk(C['buka6'] + .98, .045, 170, .28)
for x, q in ((C['hati'], .25), (C['lisan'], .5), (C['anggota'], .75)): ketuk(x - .02, .030, 430, q, .8); engsel(x + .06, .62, .034, q, 320); ketuk(x + .84, .034, 175, q)
for i, (n, s) in enumerate(zip(MALAM, SIANG)):
    ketuk(n + .40, .036, 160, .35); ketuk(n + .44, .026, 185, .65); engsel(s + .02, .42 if i < 3 else .85, .020 if i < 3 else .036, .5, 340)
for x, a, q in ((C['tutup1'], .60, .72), (C['tutup2'], .48, .5), (C['tutup3'], .48, .3)): engsel(x + .02, a, .026, q, 350); ketuk(x + a + .01, .060, 150, q)
ketuk(C['selak15'] + .02, .050, 520, .42, 1.); ketuk(C['selak15'] + .40, .034, 610, .45, 1.); engsel(C['ajar15'] - .02, .58, .036, .42, 340); engsel(C['sunyi'] + .25, 1.75, .020, .40, 290); ketuk(C['sunyi'] + 2.25, .030, 165, .35)
for x, q in ((C['anggota15'], .5), (C['anggota15'] + .55, .75)): ketuk(x - .02, .028, 430, q, .8); engsel(x + .06, .70, .028, q, 325); ketuk(x + .94, .030, 175, q)
# air carried along with the camera
tiup(C['surah2'] - .4, 1.9, .010, 220, 1400); tiup(C['luar7'] + .1, 1.9, .032, 260, 2400); tiup(B[8] - .4, 1.3, .020, 400, 3000); tiup(B[10] - .5, 1.8, .013, 240, 1500); tiup(B[12] - .4, 1.7, .022, 260, 1900); tiup(C['ayat12'] - .5, 1.6, .012, 160, 900); tiup(B[13] - .4, 1.9, .028, 260, 2400); tiup(B[14] - .9, 2.2, .024, 300, 2400)
tiup(C['gelap14'] - .3, 1.05, .034, 160, 1300, puncak=.8); tiup(C['sunyi'] + .3, 2.8, .0045, 400, 2600); tiup(B[16] - .2, 1.6, .012, 260, 1700); tiup(M - 1.3, 1.9, .034, 300, 2800, puncak=.65); tiup(C['jom'] - .1, .8, .018, 400, 2600); tiup(C['rm'] + .55, 1.6, .016, 900, 5200); tiup(C['qr'] - .2, 1.3, .020, 500, 3800); ketuk(C['rm'] + .72, .020, 240, .5, .3)

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9

mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB' % db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in (('b1', .3, 3), ('31:12', C['ayat3'], B[4]), ('buka6', C['buka6'], C['buka6'] + 2), ('luar7', C['ibnu7'], B[8]), ('kitab', B[8] + 1, B[10]), ('tiga', C['hati'], B[11]), ('malam11', MALAM[0], SIANG[3]), ('dewan', C['ayat12'], B[13] - .5), ('hadis13', C['hadis13'] + 1, B[14] - .5), ('tutup14', C['tutup1'], C['tutup3'] + 1), ('3 saat', C['sunyi'] + .2, C['anggota15'] - .5), ('b16', B[16], B[17]), ('cta', C['jom'], C['qr'] - .5), ('infaq', C['qr'] + .5, D - 1.5))]
