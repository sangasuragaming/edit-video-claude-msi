"""Sound bed of EP49 Pindah, mixed under the voiceover -> out/audio_mix.wav.
Small sounds only: no music, no recitation. Packing tape is the sound of this episode: it is pulled over the boxes in babak 1 and stops dead at "tak ada lori"; it is not heard in the verses, the hadith and the tafsir; it comes back exactly once, in babak 11, when the box for the next world is closed.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
from scipy.fft import rfft, irfft, next_fast_len
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']; L = {float(k): v for k, v in C['L'].items()}
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4949); t = np.arange(N) / R
st = lambda k: SCENES[k - 1][0]; en = lambda k: SCENES[k - 1][1]

def band(x, lo, hi):
    n = next_fast_len(len(x), True); X = rfft(x, n); f = np.arange(len(X)) * R / n  # a good FFT length: seconds, not minutes
    X *= 1 / (1 + (f / hi) ** 4) * (1 - 1 / (1 + (f / np.float64(lo)) ** 4)); return irfft(X, n)[:len(x)]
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
def pita(at_, d, amp, pan=.5, putus=False):  # packing tape pulled off its roll: a dense crackle that climbs a little, and the snap of the cut
    n = int(d * R); b = np.arange(n) / R; u = b / d; laju = .55 + .45 * np.sin(np.pi * np.clip(u * 1.05, 0, 1)) ** .6; laju *= np.interp(u, np.linspace(0, 1, max(4, int(d * 9))), .80 + .20 * rng.random(max(4, int(d * 9))))
    butir = np.zeros(n); ph = np.cumsum(190 + 240 * laju) / R; butir[1:][np.diff(np.floor(ph + .35 * rng.random(n))) > 0] = 1; butir *= .4 + .6 * rng.random(n)  # the glue lets go in small jumps
    k = np.exp(-np.arange(int(.006 * R)) / R * 900) * rng.standard_normal(int(.006 * R)); g = np.convolve(butir, k)[:n]; g /= np.sqrt((g ** 2).mean()) + 1e-9
    y = .62 * band(g, 900, 7600) + .36 * noise(n, 1500, 6800) * laju + .20 * band(g, 260, 900); y *= laju * np.clip(b / .03, 0, 1) * (1. if putus else 1) * np.clip((d - b) / (.006 if putus else .05), 0, 1); add(at_, pan2(y * amp / np.sqrt((y ** 2).mean()), pan))
    if not putus: m = int(.07 * R); c = np.arange(m) / R; add(at_ + d, pan2(noise(m, 1400, 9000) * np.exp(-c * 110) * amp * 2.2, pan))
def kadbod(at_, amp, pan=.5, f=96, berat=1.):  # a full cardboard box set down: a hollow thump, the flaps, a little air
    n = int(.42 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * (f * b + .9 * (1 - np.exp(-b * 40)))) * np.exp(-b * 19 / berat) + .5 * np.sin(2 * np.pi * f * 1.9 * b + .6) * np.exp(-b * 30) + .62 * noise(n, 170, 900) * np.exp(-b * 32) + .26 * noise(n, 900, 4200) * np.exp(-((b - .018) / .016) ** 2); add(at_, pan2(y * np.clip(b / .0018, 0, 1) * amp / np.abs(y).max(), pan))
def kertas(at_, d, amp, pan=.5):  # a flap or a label: stiff paper that bends
    n = int(d * R); u = np.arange(n) / n; m = max(5, int(d * 34)); lip = np.interp(u, np.linspace(0, 1, m), rng.random(m) ** 2); add(at_, pan2((.8 * noise(n, 480, 2600) + .35 * noise(n, 2600, 7000)) * lip * np.sin(np.pi * u) ** .7 * amp * 2, pan))
def engsel(at_, d, amp, pan=.5, f=310):  # a hinge that turns: soft wood, no squeal
    n = int(d * R); b = np.arange(n) / R; u = b / d; ph = np.cumsum(f * (1 + .16 * np.sin(2 * np.pi * (.7 * u + .1)) + .03 * np.interp(u, np.linspace(0, 1, 14), rng.standard_normal(14)))) / R; y = (np.sin(2 * np.pi * ph) + .5 * np.sin(4 * np.pi * ph) + .3 * np.sin(6.02 * np.pi * ph)) * np.interp(u, np.linspace(0, 1, 18), .2 + .8 * rng.random(18)) + .8 * noise(n, 200, 1300); add(at_, pan2(y * np.sin(np.pi * u) ** .8 * amp, pan))
def cengkerik(level):  # crickets, far away: three of them, each with its own beat
    out = np.zeros((N, 2))
    for f, per, pan, g in ((4150, .62, .22, 1.), (4620, .81, .80, .7), (3880, 1.13, .55, .5)):
        fase = (t / per + rng.random()) % 1; gate = np.clip(np.sin(np.pi * np.clip(fase / .46, 0, 1)), 0, 1) ** 1.2 * (.5 + .5 * np.sin(2 * np.pi * 31 * t)) * np.interp(t, np.arange(0, DUR + 3, 2.3), .35 + .65 * rng.random(len(np.arange(0, DUR + 3, 2.3)))); out += pan2(np.sin(2 * np.pi * f * t + .4 * np.sin(2 * np.pi * 5 * t)) * gate * g, pan)
    return out * level[:, None]

# ================================================================ the places
D = DUR; K = C; C_ = K
# the air: a room at night; outside the door; the night sky; the quiet stage; the road at dusk; almost nothing at babak 9; dawn
bed += angin(env([(0, .0009), (K['pintu1'], .0009), (K['satu1'] + .6, .0026), (K['tak1'], .0030), (K['balik2'], .0026), (K['balik2'] + 1, .0008), (L[3][0], .0008), (L[3][1], .0020), (K['panel3'], .0014), (L[4][0], .0012), (L[4][1], .0005), (L[5][0], .0005), (L[5][1], .0008), (L[6][0], .0008), (L[6][1], .0030), (K['panel6'], .0018), (L[7][0], .0022), (L[7][1], .0014), (L[8][0], .0012), (L[8][1], .0007), (L[9][0], .0006), (L[9][1], .0004), (L[10][0], .0004), (L[10][1], .0014), (L[11][0], .0014), (L[11][1], .0008), (K['tingkap11'][0], .0008), (K['tingkap11'][1], .0020), (L[12][0], .0018), (L[12][1], .0026), (D, .0028)]))
bed += cengkerik(env([(0, .0006), (K['pintu1'], .0006), (K['satu1'] + .6, .0024), (K['tak1'] + 1.2, .0026), (K['balik2'], .0022), (K['balik2'] + 1, .0006), (L[3][0], .0005), (L[3][1], .0016), (K['panel3'], .0008), (L[4][0], .0008), (L[4][1], 0), (L[6][0], 0), (L[6][1], .0010), (K['panel6'], .0005), (L[7][1], .0009), (K['panel7'], .0006), (L[8][0], .0006), (L[8][1], 0), (L[10][0], 0), (L[10][1], .0006), (L[11][0], 0), (D, 0)]))
# babak 1: one box, twenty boxes: each comes down; the tape closes some of them
pan_ = lambda i: (.5, .22, .78, .35, .66, .15, .86)[i % 7]
for i, x in enumerate(K['kotak1']): kadbod(x, (.085 if i in (0, 19) else .060 * (1 - .012 * i)) * (.85 + .3 * rng.random()), pan_(i) if i < 19 else .5, 88 + 9 * (i * 5 % 7), 1.25 if i in (0, 19) else .9)
a, b = K['pita1']; pita(a, b - a, .020, .5)
for i, (a, d) in enumerate(K['pita1b']): pita(a, d, (.008, .012, .012)[i], (.72, .30, .66)[i])
engsel(K['pintu1'] + .1, .9, .0042, .35, 250); ketuk(K['pintu1'] + 1.0, .016, 150, .3)
# the long pull: it stops dead. Nothing after it but the night
a, b = K['tarik1']; pita(a, b - a, .021, .5, True)
# babak 2: back inside; four big boxes, each heavier
tiup(K['balik2'], 1.5, .005, 220, 1500, .5)
for i, x in enumerate(K['atas2']): kadbod(x, .085 + .012 * i, .5, 84 - 7 * i, 1.5 + .25 * i); dentum(x + .01, .030 + .010 * i, 50 - 3 * i, .8); kilau(x + .12, .0040, (523, 587, 659, 784)[i], .6)
kertas(K['soal2'] - .15, .8, .0036, .5)
# babak 4: three lights come on over the things
for i, x in enumerate(K['ikon4']): klik(x, .012, (.2, .5, .8)[i]); kilau(x + .04, .0068, (587, 740, 988)[i], (.2, .5, .8)[i])
# babak 5: the twenty go grey; one, two, and the empty place
a, b = K['kelabu5']; tiup(a, b - a + .5, .0062, 160, 1100, .5)
for i, x in enumerate(K['satu5']): kilau(x, (.0080, .0080, .0105)[i], (587, 740, 988)[i], (.28, .72, .5)[i])
for i, x in enumerate(K['kad5']): klik(x, .010, .5)
kilau(K['satu5'][2] + .16, .0075, 1319, .5); kilau(K['satu5'][2] + .34, .0050, 1568, .5)
# babak 6: three lights get a name; two go back; one stays
for i, x in enumerate(K['label6']): kilau(x, .0052, (659, 784, 988)[i], (.25, .72, .5)[i])
a, b = K['balik6']; tiup(a, b - a, .0050, 200, 1400, .5); kilau(K['tinggal6'], .0090, 988, .5); kilau(K['tinggal6'] + .15, .0060, 1480, .5)
# babak 7: the word, twice
for i, x in enumerate(K['kalla7']): dentum(x, .050 + .008 * i, 50 - 3 * i, 1.0); kilau(x + .02, .0075, (587, 523)[i], .5)
# babak 8: an open box
kertas(K['tajuk8'] - .1, .7, .0060, .4); kadbod(K['tajuk8'] + .02, .038, .5, 92, 1.1); kertas(K['soal8'] - .05, .5, .0032, .6)
# babak 10: two tags turn over
for i, x in enumerate(K['label10']): kertas(x - .1, .40, .0062, (.32, .68)[i]); kilau(x + .1, .0042, (784, 988)[i], (.32, .68)[i])
# babak 11: the window gives light; the wardrobe opens; a shirt goes in; the flaps close; tape, once
a, b = K['tingkap11']; tiup(a, b - a + .6, .0050, 500, 3600, .5)
for i in range(4): kilau(a + .5 + i * .45, .0040, (587, 740, 880, 1175)[i], .35 + .1 * i)
kilau(K['nikmat11'], .0040, 659, .5); kilau(K['saya11'], .0060, 880, .5)
a, b = K['almari11']; engsel(a, b - a, .0050, .75, 270); ketuk(a + .02, .022, 210, .75)
a, b = K['baju11']; kain(a, b - a + .1, .0085, .6, .8, .55); kain(b - .1, .5, .0060, .5, .6, .3)
a, b = K['tutup11']; kertas(a, b - a + .1, .0090, .5); kadbod(b - .02, .036, .5, 104, .8)
a, b = K['pita11']; pita(a, b - a, .020, .5)
# babak 12: the box at the steps of the mosque; the lamps come on one after another; birds of the morning
kadbod(K['sampai12'], .070, .5, 90, 1.3); kilau(K['sampai12'] + .1, .0060, 784, .5)
a, b = K['lampu12']
for i in range(9): x = lerp(a, b, i / 8); klik(x, .015 * .95 ** i, .35 + .05 * i); kilau(x + .03, .0040, (587, 659, 784, 880, 988, 1175, 1319, 1568, 1760)[i], .35 + .05 * i)
bed += burung(env([(0, 0), (K['tingkap11'][0], 0), (K['tingkap11'][1], .0022), (L[12][0], .0026), (L[12][1] + .6, .0050), (K['naik12'], .0060), (D, .0050)]), env([(0, 0), (K['tingkap11'][0], 1), (L[12][0], .8), (L[12][1], 0), (D, 0)]))
tiup(K['naik12'], 1.1, .008, 400, 2600); tiup(K['qr'] - .6, 1.2, .011, 500, 3800)
# verses, hadith and the words of At-Tabari: almost only the voice
TENANG = {'p3': (K['panel3'], L[4][0] - .1), 'p4': (K['panel4'], K['ikon4'][0] - .3), 'p6': (K['panel6'], K['label6'][0] - .3), 'p7': (K['panel7'], K['kalla7'][0] - .3), 'p8': (K['panel8'], L[8][0] - .1), 'p9': (K['panel9'], L[10][0] - .1), 'p10': (K['panel10'], L[11][0] - .1)}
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
