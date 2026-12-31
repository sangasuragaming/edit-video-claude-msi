"""Sound bed of EP41 Dari setiap pintu, mixed under the voiceover -> out/audio_mix.wav.
Doors, a house at night, rain and small glints of light only: no music, no recitation, no call to prayer. The door is slammed once and never again.
The four quiet places of the script (after babak 2, 12, 14 and 16) are left without any sound.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4141); t = np.arange(N) / R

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
lerp = lambda a, b, u: a + (b - a) * u
def cicit(at_, amp, pan=.5, f=3300):  # a short chirp of a bird, far away
    x = at_
    for i in range(int(2 + 3 * rng.random())):
        d = .05 + .06 * rng.random(); n = int(d * R); b = np.arange(n) / R; q = f * (.85 + .4 * rng.random()); y = np.sin(2 * np.pi * np.cumsum(q * (1 + .22 * np.sin(np.pi * b / d) * (1 if i % 2 else -1))) / R) * np.sin(np.pi * b / d) ** 1.4; add(x, pan2(y * amp, pan)); add(x + .13, pan2(y * amp * .18, 1 - pan)); x += d + .03 + .07 * rng.random()
def kilau(at_, amp, f=1568, pan=.5):  # a small glint of light
    n = int(1.1 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b) * np.exp(-b * d) for k, g, d in ((1, 1., 5), (1.5, .55, 6.5), (2.01, .35, 8), (3.02, .15, 12))) * np.clip(b / .012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def hujan(level):  # rain on grass
    out = np.zeros((N, 2))
    for ch in (0, 1): out[:, ch] = .8 * noise(N, 1400, 7800) + .5 * noise(N, 500, 1500)
    return out * level[:, None]
def hempas(at_, amp):  # the one slam: a low body, the crack of the wood, the frame that answers
    n = int(1.3 * R); b = np.arange(n) / R; y = 1.0 * np.sin(2 * np.pi * (58 * b + 26 * (1 - np.exp(-b * 30)) / 30)) * np.exp(-b * 9) + .55 * np.sin(2 * np.pi * 131 * b + .5) * np.exp(-b * 17) + .35 * np.sin(2 * np.pi * 287 * b) * np.exp(-b * 34) + .60 * noise(n, 160, 1300) * np.exp(-b * 42) + .34 * noise(n, 1300, 7000) * np.exp(-b * 95) + .10 * noise(n, 90, 500) * np.exp(-b * 5); y *= np.clip(b / .0009, 0, 1); y /= np.abs(y).max()
    z = np.concatenate([np.zeros(int(.011 * R)), y])[:n]; add(at_, np.stack([y + .22 * z, .94 * y + .30 * z], 1) * amp / 1.2)
def engsel(at_, d, amp, pan=.4, f0=310):  # a hinge that turns slowly: a very soft creak
    n = int(d * R); b = np.arange(n) / R; u = b / d; k = np.interp(u, np.linspace(0, 1, 9), f0 * (1 + .22 * (rng.random(9) - .5))); s = 2 * np.pi * np.cumsum(k) / R; gr = (.5 + .5 * np.sin(2 * np.pi * np.cumsum(np.interp(u, np.linspace(0, 1, 6), 16 + 22 * rng.random(6))) / R)) ** 5; y = (np.sin(s) + .6 * np.sin(2 * s + .3) + .45 * np.sin(3 * s) + .25 * noise(n, 500, 2600)) * gr * np.sin(np.pi * u) ** .8; add(at_, pan2(y * amp / np.abs(y).max(), pan))
def seret(at_, d, amp, pan=.5):  # the legs of a chair on tiles, held back
    n = int(d * R); b = np.arange(n) / R; u = b / d; k = np.interp(u, np.linspace(0, 1, 14), .35 + .65 * rng.random(14)); y = (.8 * noise(n, 180, 900) + .4 * noise(n, 900, 2600) + .5 * np.sin(2 * np.pi * 168 * b + 3 * np.sin(2 * np.pi * 23 * b))) * k * np.sin(np.pi * u) ** .7; add(at_, pan2(y * amp / np.abs(y).max(), pan))

# ================================================================ levels
D = DUR; H0, H1 = C['hempas']; L = {k: C['larut%d' % k] for k in (3, 4, 5, 6, 7, 8, 10, 13, 14, 15, 16, 17)}; M17 = C['masuk17']
# the house at night outside the window: crickets, far away; open air in 7, 13 and at the mosque
bed += angin(env([(0, .0016), (L[3][0], .0016), (L[3][1], .0006), (L[4][0], .0006), (L[4][1], .0010), (L[5][0], .0010), (L[5][1], .0034), (L[6][0], .0030), (L[6][1], .0040), (L[7][0], .0040), (L[7][1], .0052), (C['ayat7'] + 1.5, .0036), (L[8][0], .0036), (L[8][1], .0008), (L[10][0], .0008), (L[10][1], .0014), (L[13][0], .0014), (L[13][1], .0072), (C['ayat13'], .0050), (C['lerai13'][0], .0052), (L[14][0], .0066), (L[14][1], .0004), (L[15][0], .0004), (L[15][1], .0014), (L[17][1], .0012), (M17[1] - .4, .0040), (C['jom'], .0052), (D, .0046)]))
bed += 3.0 * jangkrik(env([(0, .0011), (H0, .0011), (H0 + .3, .0003), (3.2, .0013), (L[3][0], .0011), (L[3][1], 0), (L[4][0], 0), (L[4][1], .0007), (L[5][0], .0007), (L[5][0] + .4, 0), (L[13][0], 0), (L[13][1], .0012), (C['fajar13'][0], .0010), (C['fajar13'][0] + 5, .0002), (L[14][0], 0), (L[15][0], 0), (L[15][1], .0013), (L[17][1], .0012), (M17[1], .0015), (D, .0013)]))
# babak 1: one slam, the pictures on the wall answer, then the clock of the kitchen
tiup(H0 - .08, .36, .020, 160, 1500, .85); hempas(H1 - .012, .215)
for x, a, q in ((.17, .026, .7), (.33, .018, .25), (.55, .014, .75), (.86, .010, .3), (1.22, .007, .7), (1.7, .005, .3)): ketuk(H1 + x, a, 520 + 60 * rng.random(), q, .9)
def jam(a, b, amp=.0125):
    x = a; i = 0
    while x < b: klik(x, amp * (1 if i % 2 else .8), .72, 2300 if i % 2 else 1980); x += 1; i += 1
jam(2.05, C['garis2'][0] - .1); kain(C['undur1'] + .1, .9, .008, .55, .5, .5)
# babak 2: the light under the door
kilau(C['jalur2'] + .15, .010, 784, .45)
# babak 3: a glint for each of the four things
tiup(C['buka3'][0] + .5, .9, .006, 400, 2800, .4)
for i, (x, f) in enumerate(zip(C['sorot3'], (784, 988, 1175, 1318))): kilau(x + .12, .012, f, (.3, .45, .6, .7)[i])
ketuk(C['sorot3'][0] + .30, .012, 300, .4, .5); kain(C['sorot3'][1] + .2, .6, .008, .45, .7, .4)
for i in range(3): klik(C['sorot3'][2] + .30 + .16 * i, .016 - .003 * i, .6, 3300 + 250 * i)
ketuk(C['sorot3'][3] + .30, .013, 980, .65, .3); ketuk(C['sorot3'][3] + .52, .011, 1120, .72, .3)
# babak 4: two flames; the camera goes down, then back
bed += noise(N, 260, 900)[:, None] * env([(0, 0), (L[4][1], 0), (L[4][1] + .5, .0009), (L[5][0], .0009), (L[5][1], 0), (D, 0)])[:, None]
tiup(C['turun4'], 1.6, .007, 180, 1300, .5); tiup(C['dua4'], 1.6, .007, 180, 1300, .5)
# babak 5: thorns come in and drop into the pot; four flowers open
for x, a, q in ((L[5][1] + .1, .006, .25), (L[5][1] + 5.0, .005, .8), (L[6][0] - 1.4, .006, .3)): cicit(x, a, q)
for i, x in enumerate(C['duri5']): tiup(x + .1, .85, .011, 500, 4200, .8); ketuk(x + .95, .026, 170 + 14 * i, .5, .7)
kain(C['tumbuh5'], 1.6, .006, .5, .8, .5)
for i, x in enumerate(C['bunga5']): kilau(x + .10, .014, (988, 1175, 1318, 1568)[i], (.3, .7, .3, .7)[i]); kain(x - .05, .4, .007, (.3, .7, .3, .7)[i], .6, .4)
# babak 6: heavy rain; under the umbrella it is a little softer
a, b = C['buka6']; bed += hujan(env([(0, 0), (L[6][0], 0), (L[6][1], .0135), (a, .0135), (b + .2, .0092), (L[7][0], .0088), (L[7][1], 0), (D, 0)]))
kain(a - .05, .5, .024, .5, 1., .55); ketuk(b - .12, .034, 210, .5, .8); x = b + .1
while x < L[7][0] + .3: ketuk(x, .0045 + .006 * rng.random(), 700 + 500 * rng.random(), .2 + .6 * rng.random(), .8); x += .05 + .09 * rng.random()
# babak 7: morning
for x, a, q in ((L[7][1] + .2, .007, .3), (L[7][1] + 1.7, .005, .75), (L[8][0] - 2.6, .005, .6), (L[8][0] - .8, .006, .25)): cicit(x, a, q)
# babak 8 and 9: frames slide together; two of them rise and find their nails
a, b = C['rapat8']; kain(a, b - a, .008, .5, .4, .4); [ketuk(b - .1 + .13 * i, .011, 420 + 40 * i, (.25, .75, .4, .65)[i], .7) for i in range(4)]
a, b = C['naik8']; tiup(a, b - a + .3, .009, 240, 2000, .6); ketuk(b - .30, .020, 380, .42, .7); ketuk(b + .02, .020, 410, .7, .7); kilau(b + .05, .013, 1175); tiup(C['dekat9'][0], 1.6, .006, 180, 1300, .5)
# babak 10: four doors, one after another; babak 11: doors on every side; babak 12: the light gathers
for i, x in enumerate(C['pintu10']): q = (.4, .6, .2, .8)[i]; klik(x - .02, .022, q, 1500); engsel(x + .05, 1.5 if i == 0 else .9, .0085 if i == 0 else .0055, q, 250 + 30 * i); tiup(x + .1, 1.4 if i == 0 else 1.0, .012 if i == 0 else .008, 220, 2400, .45); kilau(x + .5, .012 if i == 0 else .009, (784, 988, 1175, 1318)[i], q)
a, b = C['undur11']; tiup(a, 2.6, .010, 180, 1700, .5); a, b = C['pintu11']
for i in range(46): x = a + (b - a) * ((i + .5) / 46) ** .9; q = rng.random(); klik(x, .0040 + .003 * rng.random(), q, 1300 + 500 * rng.random()); (i % 5 == 0) and kilau(x + .1, .0050, (784, 988, 1175, 1318, 1568)[(i // 5) % 5], q)
a, b = C['kumpul12']; tiup(a, b - a + .5, .015, 300, 3600, .82); kilau(C['ayat12'] + .1, .017, 988)
# babak 13: wind on the wall, a small flame; the knot opens and light goes up
bed += noise(N, 260, 900)[:, None] * env([(0, 0), (L[13][1], 0), (L[13][1] + .5, .0009), (L[14][0], .0009), (L[14][1], 0), (D, 0)])[:, None]
a, b = C['lerai13']; kain(a, 1.6, .013, .62, .8, .35); [kilau(a + .8 + .62 * i, .0085, (988, 1175, 1318, 1568, 1175, 1318)[i], .4 + .05 * i) for i in range(6)]; tiup(a + .5, 3.0, .007, 400, 3000, .5)
# babak 14: both fall to dust
for x in (C['pingat14'][0], C['syiling14'][0]): tiup(x + .40, 1.1, .010, 900, 6000, .3)
# babak 15: the same night, the same things
jam(L[15][1], C['larut16b'][0]); jam(C['larut16b'][1], SCENES[15][1] - .1, .009)
for i, x in enumerate(C['empat15']): kilau(x + .08, .012, (784, 988, 1175, 1318)[i], (.3, .5, .75, .5)[i])
for i in range(3): klik(C['empat15'][2] + .30 + .28 * i, .013 - .002 * i, .75, 3300 + 250 * i)
# babak 16: the same door, slowly this time; steps; the food cover is lifted; two chairs
a, b = C['buka16']; klik(a, .022, .42, 1300); engsel(a + .1, b - a - .1, .0080, .42, 235); kain(b - .8, .5, .006, .45, .4, .4); kain(b - .3, .5, .006, .45, .4, .4)
a, b = C['angkat16']; kain(a, b - a, .010, .6, .9, .3); tiup(a + .5, 1.3, .006, 1200, 6500, .4); a, b = C['tarik16']; seret(a, .62, .020, .4); seret(a + .22, .60, .017, .62)
# babak 17: the front door, and the doors of the mosque
a, b = C['buka17']; ketuk(a, .022, 150, .5, .6); engsel(a + .06, b - a, .0065, .4, 205); engsel(a + .12, b - a, .0055, .62, 230); tiup(a + .3, 2.2, .016, 200, 2600, .55)
a, b = C['pintu17']; tiup(a, 1.4, .009, 240, 2400, .45); kilau(a + .35, .016, 988); kilau(b - .3, .013, 1318)
a, b = C['lampu17']
for i in range(11): klik(a + (b - a) * (i + .8) / 12, .0075, .2 + .06 * i, 1700); kilau(a + (b - a) * (i + .8) / 12, .0060, 1050 + 80 * (i * 3 % 7), .2 + .06 * i)
tiup(C['naik17'], 1.1, .012, 400, 2600); tiup(C['qr'] - .1, 1.3, .014, 500, 3800)
# the quiet places of the script
SENYAP = [(C['garis2'][0] - .02, SCENES[2][0] - .15), (SCENES[11][1] + .02, SCENES[12][0] - .12), (SCENES[13][1] + .02, SCENES[14][0] - .10), (C['tarik16'][1] + .05, SCENES[16][0] - .08)]
z = np.ones(N)
for a, b in SENYAP: z = np.where((t > a) & (t < b), 0, z)
k = np.hanning(int(.16 * R)); z = np.convolve(z, k / k.sum(), 'same'); bed *= z[:, None]

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9
mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB (peak %.1f)' % (db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 20 * np.log10(np.abs(bed[int(a * R):int(b * R)]).max() + 1e-9)), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in ([('hempas', 0, .8)] + [('b%d' % (i + 1), a, b) for i, (a, b) in enumerate(SCENES)] + [('senyap%d' % k, a + .12, b - .12) for k, (a, b) in zip((2, 12, 14, 16), SENYAP)] + [('infaq', C['qr'], D - 1)])]
