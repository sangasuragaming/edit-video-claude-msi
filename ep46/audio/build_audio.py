"""Sound bed of EP46 Yang terakhir duduk, mixed under the voiceover -> out/audio_mix.wav.
Small sounds of the house only: no music, no recitation. Babak 7 (the heavy part), the word "lebam" in babak 8 and the last words of babak 10 have the voice alone, as the storyboard asks.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']; L = {int(k): v for k, v in C['L'].items()}
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4646); t = np.arange(N) / R
st = lambda k: SCENES[k - 1][0]; en = lambda k: SCENES[k - 1][1]

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R)
    X *= 1 / (1 + (f / hi) ** 4) * (1 - 1 / (1 + (f / lo) ** 4)); return np.fft.irfft(X, len(x))
def noise(n, lo, hi): x = band(rng.standard_normal(n), lo, hi); return x / np.sqrt((x ** 2).mean())
def env(K): return np.interp(t, [k for k, _ in K], [v for _, v in K])  # keys (time, level)
bed = np.zeros((N, 2))
def add(at_, x):  # x: (n, 2)
    a = max(0, int(at_ * R)); x = x[:max(0, N - a)]; bed[a:a + len(x)] += x
lerp = lambda a, b, u: a + (b - a) * u

def angin(level):  # wind: a low breath and a leafy hiss that swell slowly, different left and right
    out = np.zeros((N, 2)); lo, hi = noise(N, 140, 620), noise(N, 1700, 6200)
    for ch in (0, 1):
        g = np.interp(t, np.arange(0, DUR + 2, 1.7), .55 + .45 * rng.random(len(np.arange(0, DUR + 2, 1.7)))); g = np.clip(g, 0, 1) ** 1.5
        out[:, ch] = (.65 * lo + .35 * noise(N, 140, 620)) * g + .26 * (.5 * hi + .5 * noise(N, 1700, 6200)) * g ** 1.6
    return out * level[:, None]
pan2 = lambda y, pan: np.stack([y * (1.2 - pan), y * (.2 + pan)], 1)
def ketuk(at_, amp, f=190, pan=.4, keras=.5):  # one thing set on another
    n = int(.28 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b + k) * np.exp(-b * d) for k, g, d in ((1, 1., 26), (1.72, .6, 38), (2.9, .35, 60), (5.1, .22 * keras, 95))) + keras * .5 * noise(n, 500, 3200) * np.exp(-b * 130); y *= np.clip(b / .0012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def tapak(at_, amp, pan=.5, jenis='lantai'):  # one step: a bare foot on tiles, or on sand and earth
    n = int(.20 * R); b = np.arange(n) / R; y = (np.sin(2 * np.pi * (92 * b + 5 * (1 - np.exp(-b * 60)))) * np.exp(-b * 34) + .50 * noise(n, 260, 1500) * np.exp(-b * 60) + .16 * noise(n, 1500, 5200) * np.exp(-b * 90)) if jenis == 'lantai' else (.55 * np.sin(2 * np.pi * 78 * b) * np.exp(-b * 36) + .8 * noise(n, 500, 3600) * np.exp(-((b - .035) / .034) ** 2) + .4 * noise(n, 180, 800) * np.exp(-b * 38)); y *= np.clip(b / .003, 0, 1); add(at_, pan2(y * amp * (.8 + .4 * rng.random()) / np.abs(y).max(), pan))
def tiup(at_, d, amp, lo, hi, puncak=.4):  # one breath of air
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.6, ((1 - u) / (1 - puncak)) ** 1.8); add(at_, np.stack([noise(n, lo, hi) * e, noise(n, lo, hi) * e], 1) * amp)
def kain(at_, d, amp, pan=.5, kasar=1., puncak=.45):  # cloth that moves
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.2, ((1 - u) / (1 - puncak)) ** 1.5); m = max(4, int(d * 17)); lip = np.interp(u, np.linspace(0, 1, m), .25 + .75 * rng.random(m) ** 1.6)
    y = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700) + .30 * kasar * noise(n, 4200, 9000)) * lip * e; z = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700)) * lip * e; add(at_, np.stack([(.7 * y + .3 * z) * (1.2 - pan), (.7 * y - .3 * z) * (.2 + pan)], 1) * amp * 1.9)
def cicit(at_, amp, pan=.5, f=3300):  # a short chirp of a bird, far away
    x = at_
    for i in range(int(2 + 3 * rng.random())):
        d = .05 + .06 * rng.random(); n = int(d * R); b = np.arange(n) / R; q = f * (.85 + .4 * rng.random()); y = np.sin(2 * np.pi * np.cumsum(q * (1 + .22 * np.sin(np.pi * b / d) * (1 if i % 2 else -1))) / R) * np.sin(np.pi * b / d) ** 1.4; add(x, pan2(y * amp, pan)); add(x + .13, pan2(y * amp * .18, 1 - pan)); x += d + .03 + .07 * rng.random()
def kilau(at_, amp, f=1568, pan=.5):  # a small glint of light
    n = int(1.1 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b) * np.exp(-b * d) for k, g, d in ((1, 1., 5), (1.5, .55, 6.5), (2.01, .35, 8), (3.02, .15, 12))) * np.clip(b / .012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def dentum(at_, amp, f=52, d=1.1):  # something heavy comes down
    n = int(d * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * (f * b + 34 / 9 * (1 - np.exp(-b * 9)))) * np.exp(-b * 5.2) + .55 * noise(n, 60, 340) * np.exp(-b * 7) + .30 * noise(n, 400, 3200) * np.exp(-b * 16); add(at_, pan2(y * np.clip(b / .002, 0, 1) * amp / np.abs(y).max(), .5))
def jangkrik(a, b, amp, f=4300, pan=.5):  # crickets, far away
    x = a + .2 * rng.random()
    while x < b:
        for i in range(3): n = int(.030 * R); w = np.arange(n) / R; add(x + i * .046, pan2(np.sin(2 * np.pi * f * w) * np.sin(np.pi * w / .030) ** 2 * amp, pan))
        x += .46 + .16 * rng.random()
def tekan(at_, amp, pan=.5): ketuk(at_, amp, 420, pan, .9)  # a small switch

def detik(at_, amp, pan=.75):  # one tick of the clock on the wall
    n = int(.06 * R); b = np.arange(n) / R; y = (np.sin(2 * np.pi * 2350 * b) + .5 * np.sin(2 * np.pi * 3710 * b)) * np.exp(-b * 190) + .4 * noise(n, 1200, 6000) * np.exp(-b * 330); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def air(a, b, amp, pan=.72):  # the kitchen tap: water on steel
    n = int((b - a) * R); u = np.arange(n) / R; m = max(4, int((b - a) * 22)); lip = np.interp(u, np.linspace(0, b - a, m), .70 + .30 * rng.random(m)); e = np.clip(u / .18, 0, 1) * np.clip((b - a - u) / .28, 0, 1)
    y = (.80 * noise(n, 700, 4200) + .45 * noise(n, 220, 760) + .22 * noise(n, 4200, 9500)) * lip * e; z = noise(n, 900, 5200) * lip * e; add(a, np.stack([(.8 * y + .2 * z) * (1.2 - pan), (.8 * y - .2 * z) * (.2 + pan)], 1) * amp)
def pinggan(at_, amp, f=1720, pan=.65):  # a plate on wood or on another plate
    n = int(.55 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b + k) * np.exp(-b * d) for k, g, d in ((1, 1., 22), (1.47, .62, 28), (2.09, .45, 36), (2.93, .26, 52))) + .45 * noise(n, 900, 5200) * np.exp(-b * 160); y *= np.clip(b / .0010, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan)); ketuk(at_, amp * .55, 260, pan, .4)
def selak(at_, d, amp, pan=.5):  # the bolt of the door: metal that slides, then meets its keeper
    n = int(d * R); u = np.arange(n) / n; add(at_, pan2((.7 * noise(n, 1500, 6200) + .5 * noise(n, 300, 900)) * np.sin(np.pi * u) ** .6 * (.7 + .3 * np.sin(2 * np.pi * 34 * u * d)) * amp * .34, pan)); ketuk(at_ + d, amp, 340, pan, 1.0); ketuk(at_ + d + .012, amp * .5, 1240, pan, .8)
def kereta(a, b, amp):  # a small car that goes away
    n = int((b - a) * R); u = np.arange(n) / n; f = lerp(38, 62, np.clip(u * 1.5, 0, 1)) * (1 - .10 * np.clip((u - .55) * 3, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / R; y = np.sin(ph) + .7 * np.sin(2 * ph + .6) + .42 * np.sin(3 * ph + 1.1) + .22 * np.sin(5 * ph); y = band(y * (.86 + .14 * np.sin(ph / 2)), 40, 520) + .30 * noise(n, 120, 900) * np.clip(u * 2, 0, 1); e = np.clip(u / .05, 0, 1) * np.clip((1 - u) / .55, 0, 1) ** 1.5; pn = lerp(.28, .85, u); add(a, np.stack([y * e * (1.2 - pn), y * e * (.2 + pn)], 1) * amp)
def api(level):  # the small flame of babak 11
    x = np.zeros((N, 2)); g = np.interp(t, np.arange(0, DUR + 1, .21), rng.random(len(np.arange(0, DUR + 1, .21)))) ** 2; y = noise(N, 180, 900) * (.35 + .65 * g); x[:, 0] = y * .8; x[:, 1] = y * 1.1; return x * level[:, None]

# ================================================================ the places
D = DUR; K = C; SP = {7: (L[7][0] + .25, L[8][0] + .30), 8: (K['kosong8'][0] - .12, L[9][0] + .15), 10: (K['tinggi10'] - .35, L[11][0] + .25)}
bed += angin(env([(0, .0010), (K['jatuh2'][0], .0010), (K['jatuh2'][1], .0022), (K['beku3'], .0016), (K['beku3'] + .6, .0005), (L[4][0], .0006), (L[4][1], .0016), (L[5][0], .0015), (K['bil5'], .0007), (K['itu5'] + .8, .0012), (L[6][0], .0016), (L[6][1], .0030), (K['tiada6'], .0022), (K['jaga6'] + 1, .0006), (L[7][0], .0), (L[8][1], .0), (L[8][1] + 1, .0004), (L[9][0], .0), (L[9][1], .0), (L[9][1] + 1.5, .0005), (L[10][0], .0005), (L[10][1], .0016), (K['naik10'][0], .0016), (K['naik10'][1] + 3, .0040), (K['langit10'], .0044), (L[11][1], .0012), (L[12][0], .0008), (L[12][1], .0026), (L[13][0], .0022), (L[13][1], .0004), (L[14][0], .0006), (L[14][1], .0024), (K['tiba14'], .0034), (D, .0040)]))
# babak 1: 11:47 at night, somebody is still working: the tap, plates, a clock
air(.02, 1.35, .010); pinggan(3.15, .030, 1650, .55); pinggan(3.62, .024, 1840, .55); pinggan(6.62, .034, 1560, .75); pinggan(6.98, .024, 1760, .75); air(7.15, K['jatuh2'][1] - .25, .0095)
for i in range(4): tapak(1.62 + .36 * i, .013, .62); tapak(5.02 + .38 * i, .013, .66)
for x in np.arange(.55, K['jatuh2'][0], 1.0): detik(x, .0060, .62)
# babak 2: the word comes down in front of the house; the lamp swings; babak 3: everything holds still
a, b = K['jatuh2']; tiup(a, b - a + .12, .030, 180, 1700, .86); dentum(b - .02, .135, 50, 1.3); tiup(b, 1.3, .016, 500, 3800, .08); pinggan(b + .05, .010, 2100, .7); kilau(b + .10, .016, 392, .5)
a, b = K['sapu2']; kilau(a, .006, 988, .8); kilau(a + .5, .006, 1175, .5); kilau(b, .007, 1319, .2); tiup(K['beku3'] - .5, .6, .009, 180, 1500, .9)
# babak 4: letters go apart, become pillars, and carry a roof
a, b = K['pisah4']; tiup(a, 1.2, .010, 300, 2600, .4)
a, b = K['tiang4']
for i in range(3): dentum(a + (b - a) * (.34 + .28 * i), .050, 62 + 7 * i, .8); kilau(a + (b - a) * (.34 + .28 * i), .006, (392, 494, 587)[i], .7 - .2 * i)
a, b = K['bumbung4']; tiup(a, b - a + .1, .010, 200, 1700, .8); dentum(b - .04, .060, 74, .7); ketuk(b - .03, .040, 200, .5, .8); kilau(K['jaga4'], .012, 784, .5); kilau(K['diri4'], .010, 587, .5)
# babak 5: one lamp at a time
for x, q in ((K['bil5'], .5), (K['pintu5'], .35), (K['anak5'], .4)): tekan(x - .20, .030, q); kilau(x - .12, .005, 659, q)
n_ = K['bayar5']; kain(n_ - .05, .30, .010, .5, 1.6, .5); ketuk(n_ + .28, .016, 300, .5, .7)
a, b = K['periksa5']; selak(a - .04, .26, .050, .45); ketuk(b + .03, .030, 360, .45, 1.0); ketuk(b + .24, .024, 330, .45, 1.0)
for i in range(3): tapak(K['anak5'] + .5 + .78 * i, .010, .4)
for x in np.arange(K['anak5'] + .4, L[6][0], 1.0): detik(x, .0050, .7)
kilau(K['diri5'], .012, 587, .5)
# babak 6: morning, a car that leaves; evening, a bolt
a, b = K['kereta6']; kereta(a, b + 1.0, .017); selak(a + 6.1, .30, .020, .3)
for x, q in ((L[6][1] + .2, .7), (L[6][1] + 2.7, .3), (K['panel6'] + 7.0, .8), (K['panel6'] + 10.4, .4)): cicit(x, .0050, q, 3100)
tekan(K['tiada6'] + .05, .018, .4); tapak(K['jaga6'] - 1.3, .011, .55); tapak(K['jaga6'] - .85, .011, .5); selak(K['jaga6'] + .05, .33, .050, .45)
# babak 8: cloth, and a thin line of light
kain(L[8][1] - .2, 1.2, .006, .5, .6, .4); kilau(K['had8'] + .15, .010, 659, .5)
# babak 9: small lights, far away
for i, x in enumerate(np.arange(L[9][1] + .2, K['henti9'][0] - 1, 1.15)): kilau(x, .0026, (988, 1175, 1319, 1480, 1175)[i % 5], .15 + .17 * (i % 5))
# babak 10: the strip is full; the camera goes back, the night is large
jangkrik(L[10][1], K['naik10'][1], .0013, 4300, .7); a, b = K['penuh10']; kilau(b - .1, .016, 587, .4); kilau(b + .05, .013, 880, .6); kilau(b + .2, .009, 1175, .5); tiup(K['naik10'][0], 5.5, .010, 140, 900, .6)
# babak 11: a flame; two words and their letters
bed += api(env([(0, 0), (L[11][0], 0), (L[11][1] + .4, .0030), (L[12][0], .0030), (L[12][1], 0), (D, 0)])); kilau(K['qama11'] + .1, .012, 587, .5); kilau(K['qawwam11'] + .1, .012, 587, .5); a, b = K['temu11']; tiup(a, 1.0, .010, 300, 2400, .5); kilau(b, .015, 784, .5); dentum(b, .020, 70, .6)
# babak 12: first light
for x, q in ((L[12][1] + .6, .7), (L[12][1] + 3.0, .3), (L[12][1] + 5.2, .6), (L[12][1] + 7.1, .4)): cicit(x, .0046, q, 3200)
# babak 13: the same kitchen; tonight somebody else gets up
for x in np.arange(L[13][1] + .1, K['padam13'] - .2, 1.0): detik(x, .0058, .62)
for i in range(4): tapak(K['air13'] + .02 + .24 * i, .012, .30 + .05 * i)
g_, h_ = K['bangun13'], K['gelas13']; kain(g_ - .2, .8, .012, .3, .8, .45)
for i in range(5): tapak(g_ + .75 + .42 * i, .015, .32 + .08 * i)
air(g_ + 2.95, h_ - .62, .0095)
for i, x in enumerate((3.3, 4.1, 4.9)): pinggan(g_ + x, .030, (1560, 1700, 1860)[i], .68)
pinggan(h_ - .40, .018, 2350, .7); tapak(h_ + .1, .012, .6); tapak(h_ + .5, .012, .55); ketuk(h_ + 1.25, .014, 900, .5, .7)
tekan(K['padam13'] + .02, .060, .6)
# babak 14: pillars again, then the mosque
a, b = K['msi14']; tiup(a - .2, 1.3, .010, 220, 1900, .6); kilau(b, .012, 587, .5); kilau(K['tiba14'], .012, 784, .5); kilau(K['tiba14'] + .12, .008, 1175, .6)
for i in range(6): kilau(K['rumah14'] + .2 + .34 * i, .0036, (784, 880, 988, 1175, 988, 1319)[i], .2 + .11 * i)
jangkrik(L[14][1] + 1, K['jom'] + 2.0, .0015, 4300, .7); tiup(K['naik14'], 1.1, .009, 400, 2600); tiup(K['qr'] - .6, 1.2, .013, 500, 3800)

# the silent places: babak 7, the empty second of babak 8, the sky of babak 10
SENYAP = {str(k): v for k, v in SP.items()}
z = np.ones(N)
for a, b in SENYAP.values(): z = np.where((t > a) & (t < b), 0, z)
k = np.hanning(int(.14 * R)); z = np.convolve(z, k / k.sum(), 'same'); bed *= z[:, None]

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9
mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24')
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3))
for n, a, b in [('b%d' % (i + 1), a, b) for i, (a, b) in enumerate(SCENES)] + [('senyap' + k, a + .05, b - .05) for k, (a, b) in SENYAP.items()] + [('infaq', K['qr'], D - 1)]: i, j = int(a * R), int(b * R); y = bed[i:j] * duck[i:j, None]; print(n, 'bed %.1f dB (peak %.1f)' % (db(y), 20 * np.log10(np.abs(y).max() + 1e-9)), 'vo %.1f dB' % db(vo[i:j]))
