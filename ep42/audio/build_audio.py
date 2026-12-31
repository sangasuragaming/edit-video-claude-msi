"""Sound bed of EP42 Satu nafas, satu soalan, mixed under the voiceover -> out/audio_mix.wav.
Breath, a room before dawn, morning rain, a road at night, wind and small glints of light only: no music, no recitation, no call to prayer.
Babak 1 has nothing but breath. At "Mereka diam" (babak 10) every sound stops with the ring. The quiet places of the script (after babak 2, 4, 6, 10, 11, 14 and 16) are left without any sound.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4242); t = np.arange(N) / R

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
def nafas(at_, d, amp, masuk=True, pan=.5):  # one soft breath: in is thinner and rises, out is lower and falls away
    n = int(d * R); u = np.arange(n) / n; e = np.sin(np.pi * u ** (.80 if masuk else .52)) ** 1.35; a = noise(n, 420, 2600) if masuk else noise(n, 220, 1500); h = noise(n, 1800, 5200); g = np.interp(u, [0, 1], [.35, 1] if masuk else [1, .30]); y = (a * .85 + h * .28 * g) * e; w = (.8 * a + .3 * np.roll(h, 900) * g) * e; add(at_, np.stack([y * (1.2 - pan) / .7, w * (.2 + pan) / .7], 1) * amp * .7)
def dengung(at_, d, amp, f=98, pan=.5):  # a very low swell of air under the ring, no melody
    n = int(d * R); b = np.arange(n) / R; e = np.sin(np.pi * np.arange(n) / n) ** 1.6; add(at_, pan2((np.sin(2 * np.pi * f * b) + .4 * np.sin(2 * np.pi * f * 1.503 * b + 1)) * e * amp, pan))
def titis(at_, amp, pan=.5, f=900):  # one drop of water
    n = int(.22 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * (1 - np.exp(-b * 28)))) / R) * np.exp(-b * 24) * np.clip(b / .002, 0, 1); add(at_, pan2(y * amp, pan))
def denting(at_, amp, pan=.5, f=2100):  # a spoon against a plate
    n = int(.5 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b + k) * np.exp(-b * d) for k, g, d in ((1, 1., 14), (1.62, .7, 18), (2.44, .5, 26), (3.8, .25, 40))) * np.clip(b / .001, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))

# ================================================================ levels
D = DUR; L = {k: C['larut%d' % k] for k in range(2, 18) if 'larut%d' % k in C}; z0 = C['senyap10']; b0, b1 = C['brek9']
bed += angin(env([(0, 0), (L[2][0], 0), (L[2][1], .0008), (C['pagi5'][0], .0008), (C['pagi5'][1], .0022), (L[6][0], .0022), (L[6][1], 0), (L[7][0], 0), (L[7][1], .0006), (L[8][1], .0006), (L[9][0], .0006), (L[9][1], .0050), (L[10][0], .0050), (L[10][1], .0034), (z0, .0034), (z0 + .05, 0), (L[11][0], 0), (L[11][1] + .4, .0062), (C['ayat11'] - .5, .0050), (L[12][0], .0050), (L[12][1], .0020), (L[13][0], .0020), (L[13][1], .0006), (L[14][1], .0014), (L[15][0], .0014), (L[15][1], .0010), (L[16][1], .0010), (L[17][0], .0016), (L[17][1], .0050), (D, .0044)]))
bed += 3.0 * jangkrik(env([(0, 0), (L[2][0], 0), (L[2][1], .0011), (L[5][1], .0010), (C['pagi5'][0], .0008), (C['pagi5'][0] + 1.6, 0), (L[8][0], 0), (L[8][1], .0007), (L[9][0], .0007), (L[9][1], .0012), (L[10][0], .0011), (L[10][1], .0014), (z0, .0014), (z0 + .04, 0), (L[12][0], 0), (L[12][1], .0009), (L[13][0], .0008), (L[13][1], 0), (L[14][0], 0), (L[14][1], .0008), (L[15][0], .0006), (L[15][1], 0), (L[16][0], 0), (L[16][1], .0008), (L[17][0], .0006), (L[17][1], .0009), (D, .0008)]))
# babak 1: breath only
nafas(C['tarik1'], C['tahan1'] - C['tarik1'], .026, True); nafas(C['lepas1'] + .42, 1.7, .031, False)
# babak 2: a breath out for every mist on the glass
for i, x in enumerate(C['kabus2']): (i > 0) and nafas(x - .75, .62, .009, True, .45); (i > 0) and nafas(x - .05, 1.05, .015, False, .45)
# babak 3: the mist breaks into 31 points, the points are counted
a, b = C['pecah3']; tiup(a - .1, 1.1, .008, 700, 5200, .35)
for i in range(16): kilau(a + .1 + (b - a) * i / 16, .0042, (1568, 1760, 1976, 2349)[i % 4], .25 + .5 * rng.random())
a, b = C['kira3']
for i in range(31): klik(a + (b - a) * (i / 30) ** 1.35, .0045 + .002 * (i == 30), .3 + .4 * i / 30, 2500)
# babak 4: the first point
FZ = (784, 880, 988, 1175, 1318); kilau(C['titik4'], .017, 988)
# babak 5: morning light, rain, a branch, a meal, the voices of a house (only the sounds around them)
a, b = C['pagi5']; tiup(a, 2.6, .006, 180, 1400, .5)
for x, k, q in ((.6, .006, .3), (2.3, .005, .75), (3.6, .006, .4), (5.8, .005, .7), (7.2, .005, .3)): cicit(a + x, k, q)
bed += hujan(env([(0, 0), (C['hujan5'], 0), (C['hujan5'] + 1.1, .0052), (L[6][0], .0050), (L[6][1], 0), (D, 0)]))
kain(C['pokok5'], .9, .008, .7, .7, .5); ketuk(C['meja5'] + .55, .018, 240, .3, .6); denting(C['meja5'] + .85, .010, .3, 2300); denting(C['keluarga5'] + .6, .008, .35, 1950); denting(C['keluarga5'] + 1.5, .007, .3, 2450); ketuk(C['keluarga5'] + 2.2, .008, 320, .35, .5)
# babak 6: a small glint for each of the four verses, then what stands below
for i, x in enumerate(C['baris6']): kilau(x + .05, .012, (784, 880, 988, 1175)[i], (.5, .4, .6, .5)[i])
kain(C['baris6'][1] - .2, .7, .007, .5, .9, .4); kain(C['baris6'][2] - .1, .8, .005, .5, .5, .5)
# babak 7: a page, letters
kain(C['quran7'] - .1, .7, .009, .55, .9, .4); tiup(C['huruf7'], 2.2, .006, 700, 4600, .4)
for i in range(11): kilau(C['huruf7'] + .1 + .33 * i, .0062, (988, 1175, 1318, 1568, 1760)[(i * 2) % 5], .3 + .04 * i)
# babak 8: the points are lit one after another, the phone is put down
for i, x in enumerate(C['titik8']): kilau(x, .0125, FZ[(i + 1) % 5], .4 + .03 * i)
a, b = C['letak8']; kain(a, .6, .008, .4, .7, .5); ketuk(a + (b - a) * .52, .024, 260, .35, .7)
# babak 9: a car on the hill, the lamps of the sign, the brake
n0, n1 = int(L[9][0] * R), int((b1 + .1) * R); u = np.arange(n1 - n0) / R; tb = u + L[9][0]; rev = np.interp(tb, [L[9][0], C['papan9'], b0, b1], [66, 60, 54, 30]); s = 2 * np.pi * np.cumsum(rev) / R; g = np.interp(tb, [L[9][0], L[9][0] + 1.2, C['papan9'], b0, b1 - .1, b1 + .1], [0, .010, .016, .017, .006, .0035]); y = (np.sin(s) + .6 * np.sin(2 * s + .4) + .35 * np.sin(3.02 * s) + .35 * noise(len(s), 90, 700)) * g * .62; add(L[9][0], pan2(y, .42))
e_ = env([(0, 0), (b1 + .1, 0), (b1 + .15, .0035), (L[10][0], .0030), (L[10][1], 0), (D, 0)]); s = 2 * np.pi * 30 * t; bed += pan2((np.sin(s) + .6 * np.sin(2 * s + .4)) * e_ * .6, .42)
tiup(b0, b1 - b0 + .1, .020, 500, 3400, .55); m = int((b1 - b0) * R); q = np.arange(m) / R; add(b0 + .1, pan2(np.sin(2 * np.pi * np.cumsum(np.linspace(1240, 980, m) + 14 * np.sin(2 * np.pi * 31 * q)) / R) * np.sin(np.pi * np.arange(m) / m) ** 1.4 * .0042, .45)); ketuk(b1 - .02, .022, 82, .45, .3)
x = C['papan9'] + .1; i = 0
while x < C['amaran9']: klik(x, .008, .3, 1250 if i % 2 else 1050); x += .42; i += 1
kilau(C['titik9'], .015, 1318); kilau(C['amaran9'] + .1, .012, 784, .4)
# babak 10: a flame in the dark; at "Mereka diam" nothing is left
bed += noise(N, 260, 900)[:, None] * env([(0, 0), (L[10][1], 0), (L[10][1] + .5, .0011), (z0, .0011), (z0 + .04, 0), (L[12][0], 0), (L[12][1], .0009), (L[13][0], .0009), (L[13][1], 0), (D, 0)])[:, None]
# babak 11: a wide empty place; light runs over the sand
for i in range(6): tiup(C['ayat11'] + .05 + 1.05 * i, 2.2, .0085, 160, 1500, .3)
for i, x in enumerate(C['titik11']): kilau(x, .0092, FZ[(i * 2) % 5], .5 + .3 * np.sin(i * .5))
# babak 12: the flame grows
tiup(C['terang12'] - .1, 1.5, .011, 200, 1900, .4); kilau(C['terang12'] + .15, .012, 880)
# babak 13: three pictures
for i, x in enumerate(C['tiga13']): kain(x - .15, .6, .008, .35, .7, .45); kilau(x + .05, .013, (784, 988, 1175)[i], .45)
# babak 14: the ring breathes; babak 15: breath, water, a hand
nafas(L[14][1] + .3, 1.6, .006, True); nafas(L[14][1] + 2.2, 1.8, .007, False)
nafas(C['nafas15'] - .05, 1.0, .018, False); a = C['larutAir'][0]; [titis(a + x, k, q, f) for x, k, q, f in ((.25, .014, .45, 820), (.55, .009, .55, 1040), (1.05, .007, .5, 910))]; ketuk(a + .12, .012, 1450, .5, .2); a = C['larutKasih'][0]; kain(a + .5, .8, .011, .5, .5, .5)
# babak 16: the same breath; the last point
nafas(C['tarik16'] + .05, C['tahan16'] - C['tarik16'], .025, True); nafas(C['lepas16'] + .55, 2.1, .026, False); kilau(C['titik16'], .021, 988); kilau(C['titik16'] + .10, .013, 1318, .42); kilau(C['titik16'] + .22, .010, 1568, .6); dengung(C['titik16'] - .1, 2.4, .010)
# babak 17: the ring comes down and becomes lamps
a, b = C['turun17']; tiup(a, b - a + .4, .010, 240, 2400, .6)
for i in range(16): kilau(b - 1.3 + 1.5 * i / 16, .0052, 1050 + 80 * (i * 3 % 7), .2 + .04 * i)
for x, k, q in ((1.8, .005, .3), (4.6, .005, .75), (8.5, .004, .35)): cicit(L[17][1] + x, k, q)
tiup(C['naik17'], 1.1, .012, 400, 2600); tiup(C['qr'] - .1, 1.3, .014, 500, 3800)
# the quiet places of the script
E = lambda k: SCENES[k - 1][1]; A = lambda k: SCENES[k - 1][0]
SENYAP = [(E(2) + .02, A(3) - .55), (E(4) + .02, A(5) - .30), (E(6) + .02, A(7) - .40), (z0, A(11) - .35), (E(11) + .02, A(12) - .40), (E(14) + .02, A(15) - .30), (E(16) + .30, A(17) - .30)]
z = np.ones(N)
for a, b in SENYAP: z = np.where((t > a) & (t < b), 0, z)
k = np.hanning(int(.16 * R)); z = np.convolve(z, k / k.sum(), 'same'); bed *= z[:, None]

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9
mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB (peak %.1f)' % (db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 20 * np.log10(np.abs(bed[int(a * R):int(b * R)]).max() + 1e-9)), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in ([('nafas1', 0, 2.5), ('nafas2', 7.4, 9.0)] + [('b%d' % (i + 1), a, b) for i, (a, b) in enumerate(SCENES)] + [('senyap%d' % k, a + .12, b - .12) for k, (a, b) in zip((2, 4, 6, 10, 11, 14, 16), SENYAP)] + [('infaq', C['qr'], D - 1)])]
