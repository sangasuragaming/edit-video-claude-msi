"""Sound bed of EP48 Jejak, mixed under the voiceover -> out/audio_mix.wav.
Small sounds only: no music, no recitation. Steps on sand are the sound of this episode: they go in (1) and stop; they are not heard in the verse, the hadith, the tafsir and the whole of babak 6; they come back in babak 9, and go the other way.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']; L = {float(k): v for k, v in C['L'].items()}
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4848); t = np.arange(N) / R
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
def kilau(at_, amp, f=1568, pan=.5):  # a small glint of light
    n = int(1.1 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b) * np.exp(-b * d) for k, g, d in ((1, 1., 5), (1.5, .55, 6.5), (2.01, .35, 8), (3.02, .15, 12))) * np.clip(b / .012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def dentum(at_, amp, f=52, d=1.1):  # something heavy comes down
    n = int(d * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * (f * b + 34 / 9 * (1 - np.exp(-b * 9)))) * np.exp(-b * 5.2) + .55 * noise(n, 60, 340) * np.exp(-b * 7) + .30 * noise(n, 400, 3200) * np.exp(-b * 16); add(at_, pan2(y * np.clip(b / .002, 0, 1) * amp / np.abs(y).max(), .5))
def titis(at_, amp, pan=.5):  # one drop on still water
    n = int(.9 * R); b = np.arange(n) / R; y = np.zeros(n)
    for dt, f0, f1, g in ((.0, 520, 1180, 1.), (.085, 760, 1620, .45), (.19, 640, 1350, .22)):
        m = int(dt * R); u = b[:n - m]; y[m:] += g * np.sin(2 * np.pi * np.cumsum(f1 - (f1 - f0) * np.exp(-u * 42)) / R) * np.exp(-u * 24) * np.clip(u / .003, 0, 1)
    y += .10 * noise(n, 900, 5000) * np.exp(-b * 60); add(at_, pan2(y * amp / np.abs(y).max(), pan)); add(at_ + .16, pan2(y * amp * .25 / np.abs(y).max(), 1 - pan)); add(at_ + .31, pan2(y * amp * .12 / np.abs(y).max(), pan))
def klik(at_, amp, pan=.5): ketuk(at_, amp, 420, pan, .9)  # a lamp comes on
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
    # a little air around them
    basah = np.zeros_like(out)
    for d, g in ((.031, .30), (.067, .22), (.113, .16), (.181, .10)): q = int(d * R); basah[q:] += out[:-q, ::-1] * g
    out += basah; redup = np.stack([band(out[:, c], 300, 1900) for c in (0, 1)], 1) * 1.5
    return out * (1 - tutup)[:, None] + redup * tutup[:, None]
def langkah(a, b, d0, d1, amp, pan0=.5, pan1=.5, e0=1., e1=1.):  # steps from a to b; the time between them goes from d0 to d1, the place and the level too
    x, i = a, 0
    while x < b: u = (x - a) / (b - a); tapak(x, amp * lerp(e0, e1, u) * (.88 + .24 * rng.random()), np.clip(lerp(pan0, pan1, u) + (.06 if i % 2 else -.06), .05, .95), 'pasir'); x += lerp(d0, d1, u) * (.97 + .06 * rng.random()); i += 1
def pasir(at_, d, amp, pan=.5, lo=260, hi=3200):  # sand and gravel that run down
    n = int(d * R); u = np.arange(n) / n; m = max(6, int(d * 60)); lip = np.interp(u, np.linspace(0, 1, m), rng.random(m) ** 2.2); add(at_, pan2((noise(n, lo, hi) * lip + .35 * noise(n, 90, 420)) * np.clip(u / .12, 0, 1) * (1 - u) ** 1.4 * amp, pan))

# ================================================================ the places
D = DUR; K = C
# the air: the night in front of the cave; still at "Awak nak masuk?"; the room of the book; the open desert; the valley; dawn
bed += angin(env([(0, .0032), (K['tajuk1b'], .0034), (K['henti1'] + .2, .0010), (K['undur2'], .0010), (K['tajuk2'], .0026), (L[2][0], .0022), (L[2][1], .0006), (L[3][0], .0008), (L[3][1], .0016), (K['panel3'], .0014), (L[4][0], .0010), (L[4][1], .0028), (L[5][0], .0026), (L[5][1], .0022), (K['dua5'], .0034), (L[6][0], .0034), (L[6][1], .0040), (K['panel6'], .0026), (K['pantas6'], .0028), (K['pantas6'] + .8, .0060), (K['lepas6'], .0056), (L[7][1], .0014), (K['kamu8'], .0016), (K['tanda8'], .0022), (K['fajar8'], .0016), (L[9][0], .0018), (L[9][1], .0026), (K['panel9'], .0018), (L[10][0], .0016), (L[10][1], .0020), (K['cermin10'], .0012), (K['patah10'], .0014), (L[11][1], .0020), (D, .0026)]))
# babak 1: somebody walks, with the many, to the door. At the line of the shadow the steps stop
langkah(.15, K['tajuk1'], .46, .56, .030, .46, .5, .9, 1.); langkah(K['tajuk1'] + .05, K['henti1'] - .1, .58, .98, .032, .5, .5, 1., .8); dentum(K['henti1'] + .12, .030, 44, 1.3)
# many more, far in front, always away from us
for i in range(26): x = .3 + 7.6 * rng.random(); tapak(x, .006 * (1 - x / 11), .2 + .6 * rng.random(), 'pasir')
# babak 2: one step back; the book: lights on the rows, and the cover
langkah(K['undur2'] + .5, K['tajuk2'] - .9, .9, .8, .014, .5, .5); kilau(K['cukup2'], .010, 587, .5)
for i in range(6): kilau(K['kitab2'] + .35 + i * .42, .0050, (784, 880, 988, 1175, 1319, 1568)[i], .68 - .08 * i)
a, b = K['tutup2']; kain(a - .05, b - a + .1, .009, .55, .8, .7); ketuk(b - .03, .060, 130, .5, .35); dentum(b - .03, .034, 62, .5)
# babak 4: five stones come up, one by one
for i, x in enumerate(K['nama4']): pan = (.25, .75, .28, .72, .5)[i]; pasir(x - .5, 1.0, .0095, pan); dentum(x + .12, .050 - .004 * i, 50 + 2 * i, .8); kilau(x + .1, .0045, (523, 587, 659, 698, 784)[i], pan)
kilau(K['kenal4'][1], .009, 988, .5); kilau(K['kenal4'][1] + .12, .006, 1319, .5)
# babak 5: only dust moves. A light comes on, left, then right
klik(K['batu5'], .016, .25); pasir(K['batu5'] + .5, 1.8, .0026, .3, 700, 5200); klik(K['benam5'], .016, .75); pasir(K['benam5'] + .4, 2.2, .0030, .7, 500, 4200)
# babak 6: wind, and no step at all. Then the air goes past, fast
tiup(L[6][0], 1.6, .012, 700, 5200, .5); tiup(K['pantas6'] - .15, K['lepas6'] - K['pantas6'] + .9, .017, 220, 2600, .55); tiup(K['pantas6'] + .2, 2.4, .006, 1800, 7000, .5)
# babak 7: two knocks under the word
for i, x in enumerate(K['tegas7']): ketuk(x, .085, 150 - 12 * i, (.62, .38)[i], .7); dentum(x, .060, 56, .7); kilau(x + .02, .008, (784, 880)[i], (.62, .38)[i])
kilau(K['dusta7'], .006, 440, .5)
# babak 8: the word goes away from us; the first line of light
a, b = K['mereka8']; tiup(a, b - a + .7, .010, 240, 1900, .55); kilau(K['fajar8'], .006, 587, .4); kilau(K['fajar8'] + .5, .007, 784, .5); kilau(K['fajar8'] + 1.0, .006, 988, .6); kilau(K['sedar8'], .006, 1175, .5)
# babak 9: they come, close to the door; a turn; and the steps go the other way
langkah(K['datang9'] - .2, K['pusing9'] - .15, .44, .56, .026, .20, .42, .6, 1.); langkah(K['datang9'] - .05, K['pusing9'] - .25, .47, .58, .015, .28, .50, .6, 1.)
pasir(K['pusing9'] + .05, .7, .0070, .5, 500, 3600); langkah(K['pusing9'] + .75, K['panel9'] + .9, .46, .40, .026, .58, .88, 1., .35); langkah(K['pusing9'] + .95, K['panel9'] + .6, .48, .42, .015, .52, .80, 1., .3); kilau(K['keluar9'], .010, 784, .6); kilau(K['keluar9'] + .14, .007, 1047, .7)
# babak 10: one walks up to the water and stands; then back
langkah(L[10][1] - .5, K['cermin10'] - .25, .62, .78, .024, .68, .52); titis(K['cermin10'] + .02, .050, .5)
for i in range(4): kilau(K['air10'] + .1 + i * .36, .0042, (988, 1175, 1319, 1568)[i], .35 + .1 * i)
titis(K['patah10'] - .05, .030, .45); langkah(K['patah10'] + .25, L[11][1] + .3, .62, .54, .026, .48, .28, 1., .8); kilau(K['patah10'] + .1, .010, 784, .45)
# babak 11: to the mosque; the lamps come on one after another; birds of the morning
langkah(L[11][1], K['qr'] - 2.0, .50, .46, .018, .40, .56, 1., .5)
T0, T1 = K['sampai11'] + .55, K['qr'] - .1
for i in range(9): x = lerp(T0, T1, i / 9); klik(x, .016 * .95 ** i, .35 + .05 * i); kilau(x + .03, .0042, (587, 659, 784, 880, 988, 1175, 1319, 1568, 1760)[i], .35 + .05 * i)
bed += burung(env([(0, 0), (L[11][0], 0), (L[11][1] + .6, .0045), (K['naik11'], .0060), (D, .0050)]), env([(0, 0), (D, 0)]))
tiup(K['naik11'], 1.1, .009, 400, 2600); tiup(K['qr'] - .6, 1.2, .012, 500, 3800)
# verses, hadith and the words of the scholars: almost only the voice
TENANG = {'p3': (K['panel3'], L[4][0] - .1), 'p6': (K['panel6'], K['panel6b'] - .9), 'p6b': (K['panel6b'], K['pantas6'] - .3), 'p7': (K['tegas7'][1] + .9, L[7][1] + 12.1), 'p9': (K['panel9'] + 1.0, L[10][0] - .1)}
def halus_(x, k):  # np.convolve(x, k / k.sum(), 'same') by FFT: seconds, not minutes
    m = len(k); n = 1 << int(np.ceil(np.log2(len(x) + m))); y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(k / k.sum(), n), n); a = (m - 1) // 2; return y[a:a + len(x)]
z = np.ones(N)
for a, b in TENANG.values(): z = np.where((t > a) & (t < b), .55, z)
k = np.hanning(int(.5 * R)); z = halus_(z, k); bed *= z[:, None]

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = halus_(np.abs(vo), np.ones(6615)); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9
mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24')
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3))
for n, a, b in [('b%d' % (i + 1), a, b) for i, (a, b) in enumerate(SCENES)] + [(k, a + .05, b - .05) for k, (a, b) in TENANG.items()] + [('infaq', K['qr'], D - 1)]: i, j = int(a * R), int(b * R); y = bed[i:j] * duck[i:j, None]; print(n, 'bed %.1f dB (peak %.1f)' % (db(y), 20 * np.log10(np.abs(y).max() + 1e-9)), 'vo %.1f dB' % db(vo[i:j]))
