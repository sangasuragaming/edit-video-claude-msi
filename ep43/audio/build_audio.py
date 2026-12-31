"""Sound bed of EP43 Perlahan sedikit, mixed under the voiceover -> out/audio_mix.wav.
Small sounds of the places only: no music, no recitation. The donkey makes no sound and the keyboard of babak 13 is silent (storyboard: “walaupun tiada bunyi”).
The quiet seconds of the script (twice in babak 1, after babak 2, 4, 8, 10, 12, 14, 15 and 16) are left without any sound.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']; L = {int(k): v for k, v in C['L'].items()}
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4343); t = np.arange(N) / R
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
def serpih(at_, amp, pan=.5):  # a small splinter
    n = int(.16 * R); b = np.arange(n) / R; f = 2300 + 2600 * rng.random(); y = (np.sin(2 * np.pi * f * b) + .6 * np.sin(2 * np.pi * f * 1.47 * b)) * np.exp(-b * 46) + .5 * noise(n, 2500, 9000) * np.exp(-b * 160); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def cawan(at_, amp, pan=.4):  # a cup that shakes on its saucer
    n = int(.13 * R); b = np.arange(n) / R; f = 2050 + 260 * rng.random(); y = (np.sin(2 * np.pi * f * b) + .55 * np.sin(2 * np.pi * f * 1.61 * b) + .3 * np.sin(2 * np.pi * f * 2.7 * b)) * np.exp(-b * 60) + .35 * noise(n, 2200, 8000) * np.exp(-b * 220); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def pasir(at_, d, amp, puncak=.18):  # sand that runs down
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.1, ((1 - u) / (1 - puncak)) ** 1.6); m = int(d * 60); lip = np.interp(u, np.linspace(0, 1, m), .55 + .45 * rng.random(m)); add(at_, np.stack([(.7 * noise(n, 1800, 8500) + .5 * noise(n, 300, 1400)) * lip * e, (.7 * noise(n, 1800, 8500) + .5 * noise(n, 300, 1400)) * lip * e], 1) * amp)

# ================================================================ the places
D = DUR; K = C
bed += angin(env([(0, .0022), (L[2][0], .0024), (L[2][1], .0008), (L[3][0], .0008), (L[3][1], .0034), (L[5][0], .0030), (L[5][1], .0042), (L[6][0], .0040), (L[7][0], .0034), (L[7][1], .0056), (L[8][0], .0056), (L[8][1], .0062), (L[9][0], .0056), (L[9][1], .0008), (L[10][1], .0010), (L[11][0], .0010), (L[11][1], .0064), (L[12][0], .0060), (L[12][1], .0056), (L[13][0], .0050), (L[13][1], 0), (L[14][0], 0), (L[14][1], .0030), (L[15][0], .0030), (L[15][1], .0010), (L[17][0], .0010), (L[17][1], .0052), (D, .0044)]))
# babak 1: the line bursts, a few splinters; the second time only air
a, b = K['kuat']; tiup(max(0, a - .1), .7, .020, 240, 2600, .22); tiup(K['kuat2'] - .04, .8, .018, 240, 2600, .2)
for x in np.sort(a + (b - a + .15) * rng.random(16)): serpih(x, .004 + .007 * rng.random(), .15 + .7 * rng.random())
a, b = K['rendah']; tiup(a - .1, 1.7, .006, 180, 1200, .5); tiup(K['dua1'][0], 1.1, .006, 260, 2200, .5)
for x, q in ((6.7, .75), (8.7, .25)): cicit(x, .0045, q)
# babak 2: feet that hurry to and fro (the same runs as in main.js), a bag, a cloth; then nothing
def lari(a, d, x0, x1, amp=.030, langkah=.62):
    n = int(abs(x1 - x0) / langkah)
    for i in range(1, n + 1): u = (i - .4) / n; x = lerp(x0, x1, u); tapak(a + d * u, amp * (1 - .35 * abs(x) / 2), .5 + .22 * x)
    kain(a + .1 * d, d * .8, .006, .5, .5, .5)
G = L[2][0]; c = K['cari2']; l = K['laju2']
for r_ in ((G + .1, 1.0, -1.7, 2.0), (G + 1.0, 1.0, 1.7, -2.0), (c + .55, 1.05, 1.9, -1.9), (c + 1.35, .95, -1.8, 1.9), (l, .72, -1.7, 1.9), (l + .62, .72, 1.8, -1.9), (l + 1.2, .75, 1.9, -1.9), (l + 1.86, .6, -1.55, .8)): lari(*r_)
a, b = K['naik2']; tiup(a, b - a + .1, .010, 260, 2600, .8)
# babak 3 and 4: the stones of the road settle, the wave goes up; one glint for each half of the verse
a, b = K['belah3']; tiup(a, b - a + .5, .011, 220, 2600, .55)
for i in range(16): ketuk(a + .3 + 1.5 * (i / 16) ** .9, .010 + .006 * rng.random(), 300 + 160 * rng.random(), .4 + .3 * rng.random(), .8)
kilau(K['langkah3'] + .05, .009, 784, .4); kilau(K['suara3'] + .05, .009, 1175, .6); kilau(K['jalan4'][0] + .1, .013, 784, .4); kilau(K['suara4'][0] + .1, .013, 1175, .6)
# babak 5: morning in the village; somebody walks, still out of the picture
for x, a, q in ((L[5][1] + .2, .008, .75), (39.6, .006, .3), (43.4, .007, .7), (47.0, .005, .4), (50.0, .006, .65)): cicit(x, a, q)
a, b = K['bayang5']; x = a; i = 0
while x < L[6][0] - .1: tapak(x, .010 + .010 * (x - a) / (b - a), .10 + .10 * (x - a) / (b - a), 'tanah'); x += .62; i += 1
kain(K['angkat5'], .5, .010, .75, .6, .4)
# babak 6: three rows of steps on the ground: too close, too far, even
for i in range(26): tapak(K['rapat6'] + 3.4 * (i + .5) / 26, .011, .22, 'tanah')
for i in range(8): tapak(K['jauh6'] + 1.35 * (i + .4) / 8, .018, .80, 'tanah')
for i in range(12): tapak(K['imbang6'] + 1.5 * (i + .5) / 14, .017, .5, 'tanah')
kilau(K['imbang6'] + .1, .013, 988)
# babak 7: it stands up stiffly, it sinks, it is level again
a, b = K['tegak7']; tiup(a, b - a + .1, .013, 300, 3600, .9); a, b = K['layu7']; tiup(a, b - a + .5, .010, 150, 900, .4); a, b = K['rata7']; tiup(a, b - a + .1, .006, 200, 1500, .5)
for x, a, q in ((62.4, .006, .3), (64.8, .005, .7)): cicit(x, a, q)
# babak 8: wind in the palms
kain(71.2, 2.4, .005, .25, .8, .5); kain(75.0, 2.6, .005, .75, .8, .5); tiup(K['condong8'] - .2, 1.1, .007, 200, 1800, .45)
# babak 9: part of the loudness is taken away
a = st(9); tiup(a - .1, 1.2, .012, 260, 3400, .8); a, b = K['turun9']; tiup(a, b - a + .3, .012, 160, 1500, .3); kilau(b, .010, 784)
# babak 10: the cups shake while the voice is too loud
def gegar(a, b, k=1.):
    x = a
    while x < b: u = (x - a) / (b - a); g = np.sin(np.pi * min(1, u * 1.15) / 1.15) ** .6; cawan(x, (.004 + .008 * rng.random()) * g * k, .22 if rng.random() < .6 else .74); x += .055 + .06 * rng.random()
gegar(K['limpah10'][0] + .4, K['susut10'][0] + .4, .8); gegar(K['limpah10b'][0] + .5, K['susut10b'][0] + .35, 1.05)
tiup(K['limpah10'][0], 1.0, .010, 260, 3000, .7); tiup(K['limpah10b'][0], 1.2, .010, 260, 3000, .7); tiup(K['susut10'][0], .8, .006, 180, 1200, .3)
# babak 11: stones are piled up beside every tent; then all of it runs down as sand
a = K['lumba11']; b = K['mulia11'] + .9; m = 62
for i in range(m): ketuk(a + (b - a) * ((i + rng.random()) / m), .008 + .008 * rng.random(), 150 + 150 * rng.random(), .15 + .7 * rng.random(), .9)
x = K['rendah11']; tiup(x - .1, 1.4, .008, 160, 1100, .4)
x = K['runtuh11']; pasir(x + .02, 2.0, .034); [ketuk(x + .12 + .9 * rng.random() ** 1.4, .010 + .010 * rng.random(), 110 + 110 * rng.random(), .2 + .6 * rng.random(), .8) for _ in range(20)]
# babak 12: a field; the donkey only eats
for x, a, q in ((L[12][1] + .6, .007, .7), (125.0, .006, .3), (128.6, .005, .75)): cicit(x, a, q)
for x in (127.6, 129.2, 130.6): kain(x, .5, .007, .5, 1., .4)
# babak 13: silent on purpose. babak 14: ten times a breath of light over the floor
a, b = K['sepuluh14']; d = (b - a) / 10
for i in range(10): tiup(a + i * d + .05, d * .95, .0040, 240, 1700, .5)
# babak 15: the same feet, slower and slower, until they stand
for x, a in ((K['L']['15'][0] + .15, .030), (162.0, .028), (162.62, .027), (163.40, .025), (164.35, .023), (165.45, .021), (166.70, .018)): tapak(x, a, .72 - .02 * (x - 161))
kilau(K['jumpa15'][1] - .5, .010, 988, .35)
# babak 16: hands, a shoe
a, b = K['hulur16']; kain(a + .3, .9, .009, .72, .5, .5); a, b = K['sambut16']; kain(a, .8, .008, .28, .5, .5); ketuk(b - .35, .012, 240, .45, .5); kain(K['beri16'][0], .6, .007, .7, .5, .4)
# babak 17: morning; two people walk on stones; the camera goes up
for x, a, q in ((L[17][1] + .1, .008, .3), (183.4, .007, .72), (185.4, .006, .4), (188.0, .005, .65)): cicit(x, a, q)
for i in range(7): tapak(L[17][0] + .45 + .52 * i, .016, .44, 'tanah'); tapak(L[17][0] + .30 + .37 * i, .009, .58, 'tanah')
tiup(K['jom'] - .1, 1.7, .012, 220, 2200, .5); tiup(K['naik17'], 1.1, .010, 400, 2600); tiup(K['qr'] - .1, 1.3, .014, 500, 3800)

# the quiet places of the script
SENYAP = {'1a': (K['kuat'][1] + .18, K['rendah'][0] - .12), '1b': (K['rendah'][1] + .10, K['dua1'][0] + .05), '2': (en(2) + .03, L[3][0] + .1), '4': (en(4) + .03, L[5][0] + .1), '8': (en(8) + .03, L[9][0] + .1), '10': (en(10) + .10, L[11][0] + .05), '12': (en(12) + .03, L[13][0] + 5), '14': (en(14) + .12, L[15][0] + .08), '15': (en(15) + .03, K['alih16'][0] + .5), '16': (en(16) + .03, L[17][0] + .08)}
SENYAP['12'] = (en(12) + .03, L[14][0] + .1)  # goes on through the silent keyboard
z = np.ones(N)
for a, b in SENYAP.values(): z = np.where((t > a) & (t < b), 0, z)
k = np.hanning(int(.16 * R)); z = np.convolve(z, k / k.sum(), 'same'); bed *= z[:, None]

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9
mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24')
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3))
for n, a, b in [('b%d' % (i + 1), a, b) for i, (a, b) in enumerate(SCENES)] + [('senyap' + k, a + .1, b - .1) for k, (a, b) in SENYAP.items()] + [('infaq', K['qr'], D - 1)]: i, j = int(a * R), int(b * R); y = bed[i:j] * duck[i:j, None]; print(n, 'bed %.1f dB (peak %.1f)' % (db(y), 20 * np.log10(np.abs(y).max() + 1e-9)), 'vo %.1f dB' % db(vo[i:j]))
