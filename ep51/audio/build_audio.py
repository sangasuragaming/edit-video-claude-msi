"""Sound bed of EP51 Parcel depan pintu, mixed under the voiceover -> out/audio_mix.wav.
Small sounds only: no music, no recitation. Three knocks on a wooden door are the sound of this episode: tuk, tuk, tuk in babak 1, 2 and 10. They are not heard in the verses, the hadith and the tafsir; in babak 11 the latch of the door answers them.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
from scipy.fft import rfft, irfft, next_fast_len
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']; L = {(int(k) if k.isdigit() else k): v for k, v in C['L'].items()}
R = 44100; N = int(R * DUR); rng = np.random.default_rng(5151); t = np.arange(N) / R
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
def kertas(at_, d, amp, pan=.5):  # a flap or a label: stiff paper that bends
    n = int(d * R); u = np.arange(n) / n; m = max(5, int(d * 34)); lip = np.interp(u, np.linspace(0, 1, m), rng.random(m) ** 2); add(at_, pan2((.8 * noise(n, 480, 2600) + .35 * noise(n, 2600, 7000)) * lip * np.sin(np.pi * u) ** .7 * amp * 2, pan))
def engsel(at_, d, amp, pan=.5, f=310):  # a hinge that turns: soft wood, no squeal
    n = int(d * R); b = np.arange(n) / R; u = b / d; ph = np.cumsum(f * (1 + .16 * np.sin(2 * np.pi * (.7 * u + .1)) + .03 * np.interp(u, np.linspace(0, 1, 14), rng.standard_normal(14)))) / R; y = (np.sin(2 * np.pi * ph) + .5 * np.sin(4 * np.pi * ph) + .3 * np.sin(6.02 * np.pi * ph)) * np.interp(u, np.linspace(0, 1, 18), .2 + .8 * rng.random(18)) + .8 * noise(n, 200, 1300); add(at_, pan2(y * np.sin(np.pi * u) ** .8 * amp, pan))
def cengkerik(level):  # crickets, far away: three of them, each with its own beat
    out = np.zeros((N, 2))
    for f, per, pan, g in ((4150, .62, .22, 1.), (4620, .81, .80, .7), (3880, 1.13, .55, .5)):
        fase = (t / per + rng.random()) % 1; gate = np.clip(np.sin(np.pi * np.clip(fase / .46, 0, 1)), 0, 1) ** 1.2 * (.5 + .5 * np.sin(2 * np.pi * 31 * t)) * np.interp(t, np.arange(0, DUR + 3, 2.3), .35 + .65 * rng.random(len(np.arange(0, DUR + 3, 2.3)))); out += pan2(np.sin(2 * np.pi * f * t + .4 * np.sin(2 * np.pi * 5 * t)) * gate * g, pan)
    return out * level[:, None]
def syiling(at_, amp, pan=.5, f=2480, lantun=0):  # a coin: thin metal, partials that are no chord; lantun = how many small bounces
    for i in range(lantun + 1):
        n = int(.55 * R); b = np.arange(n) / R; k = f * (1 + .012 * i); y = sum(g * np.sin(2 * np.pi * k * r * b + r) * np.exp(-b * d) for r, g, d in ((1, 1., 11), (1.503, .55, 15), (2.11, .5, 19), (2.94, .28, 27), (3.71, .16, 38))) + .35 * noise(n, 2500, 9000) * np.exp(-b * 260); add(at_ + (.13 + .0) * i - .018 * i * i, pan2(y * np.clip(b / .0008, 0, 1) * amp * .46 ** i / np.abs(y).max(), pan))
def tuk(at_, amp, pan=.5, i=0):  # a knuckle on a thick wooden door: a short hollow knock, with the room behind it
    n = int(.34 * R); b = np.arange(n) / R; f = (172, 168, 176)[i % 3]; y = np.sin(2 * np.pi * (f * b + 1.1 * (1 - np.exp(-b * 90)))) * np.exp(-b * 30) + .62 * np.sin(2 * np.pi * f * 2.36 * b) * np.exp(-b * 46) + .30 * np.sin(2 * np.pi * f * 4.1 * b) * np.exp(-b * 80) + .50 * noise(n, 380, 2600) * np.exp(-b * 150); y = y * np.clip(b / .0009, 0, 1); y /= np.abs(y).max(); z = np.zeros(n + int(.12 * R)); z[:n] += y
    for d, g in ((.023, .20), (.041, .13), (.067, .08)): q = int(d * R); z[q:q + n] += y * g
    add(at_, pan2(z * amp, pan))
def selak(at_, amp, pan=.62):  # the latch: a metal tongue that lifts and springs back, then the wood lets go
    for d, f, g in ((0, 1320, .55), (.085, 980, 1.), (.125, 1510, .45)):
        n = int(.22 * R); b = np.arange(n) / R; y = sum(h * np.sin(2 * np.pi * f * r * b + r) * np.exp(-b * k) for r, h, k in ((1, 1., 52), (1.47, .6, 66), (2.33, .4, 90), (.31, .9, 40))) + .6 * noise(n, 900, 6000) * np.exp(-b * 210); add(at_ + d, pan2(y * np.clip(b / .0007, 0, 1) * amp * g / np.abs(y).max(), pan))
    ketuk(at_ + .10, amp * .6, 148, pan, .4)
def enjin(a, b, c, amp):  # a small motorbike, far down the road: it comes nearer, and is cut when we are at the door
    i, j = int(a * R), int((c + .1) * R); x = np.arange(j - i) / R; u = np.clip(x / (b - a), 0, 1); f = 58 + 16 * u + 2.2 * np.sin(2 * np.pi * 1.3 * x); ph = 2 * np.pi * np.cumsum(f) / R; y = sum(g * np.sin(k_ * ph + k_) for k_, g in ((1, .7), (2, 1.), (3, .7), (4, .55), (6, .35), (8, .2))) * (.8 + .2 * np.sin(ph / 2)) + .35 * noise(len(x), 220, 1400); y = band(y, 70, 1100); add(a, pan2(y / np.abs(y).max() * amp * (.18 + .82 * u ** 2) * np.clip(x / .5, 0, 1) * np.clip((c + .1 - a - x) / .16, 0, 1), .5))

# ================================================================ the places
D = DUR; K = C; P = .68  # where the door stands, left to right
# the air: dusk at the porch; the open night sky; the quiet table; the yard; the wall; the hill; the room; late at night; the clean dark; the mosque at night
bed += angin(env([(0, .0030), (en(1), .0026), (L[3][0], .0022), (L[3][1], .0022), (K['panel3'] + 1, .0012), (L[4][0], .0012), (L[4][1], .0004), (L['5b'][0], .0004), (L['5b'][1], .0028), (L[6][0], .0026), (L[6][1], .0012), (L[7][0], .0012), (L[7][1], .0036), (K['bukhari7'], .0022), (K['panel7'], .0014), (L[8][0], .0016), (L['8b'][0], .0012), (L['8b'][1], .0006), (L[9][0], .0005), (L[9][1], .0004), (L[10][0], .0004), (L[10][1], .0020), (L['g'][0], .0016), (L['g'][1], .0003), (L['s'][0], .0003), (L['s'][1], .0016), (K['buka12'][0], .0014), (K['lalu12'], .0036), (D, .0026)]))
bed += cengkerik(env([(0, .0011), (K['hari1'][0], .0011), (K['hari1'][0] + .3, .0004), (K['hari1'][1] - .2, .0004), (K['hari1'][1] + .2, .0015), (L[3][0], .0014), (L[3][1], .0018), (K['panel3'] + 1, .0009), (L[4][0], .0009), (L[4][1], 0), (L['5b'][0], 0), (L['5b'][1], .0017), (L[6][0], .0014), (L[6][1], .0008), (L[7][0], .0006), (L[7][1], .0009), (K['panel7'], .0006), (L[8][1], .0009), (L['8b'][0], .0008), (L['8b'][1], .0002), (L[10][0], .0002), (L[10][1], .0015), (L['g'][0], .0013), (L['g'][1], 0), (L['s'][0], 0), (L['s'][1], .0014), (K['buka12'][0], .0012), (K['lalu12'], .0017), (D, .0012)]))
# birds only in the days of the time-lapse
a, b = K['hari1']; bed += burung(env([(0, 0), (a, 0), (a + .25, .0030), (b - .3, .0030), (b, 0), (D, 0)]), env([(0, .25), (D, .25)]))
# babak 1: seven days and nights go by, each with one dry leaf; then the lamp behind the curtain, and nobody opens
for i in range(7): x = lerp(a, b, (i + .5) / 7); tiup(x - .28, .56, .0052, 420, 2600, .5); kertas(x + .18, .18, .0034, .36)
kilau(K['minggu1'], .0050, 659, .5)
for i, x in enumerate(K['tik1']): klik(x, .020, .62); kilau(x + .02, .0044, (784, 988)[i], .62)
for i, x in enumerate(K['ketuk1']): tuk(x, .115, .5, i)
klik(K['lampu1'], .026, .34); kilau(K['lampu1'] + .03, .0046, 587, .34)
# babak 2: quick turn to the road, the motorbike, quick turn back, the door flies open; rewind; three more parcels are set down
for q in ('pusing2', 'balik2'): a, b = K[q]; tiup(a - .05, b - a + .22, .0130, 380, 3600, .5)
enjin(K['motor2'][0], K['motor2'][1], K['balik2'][1], .030)
a, b = K['buka2']; selak(a - .05, .030, .5); engsel(a, .26, .0060, .5, 260); dentum(b - .02, .050, 64, .6); tiup(a, .5, .0090, 300, 2600, .3); kilau(K['saat2'] + .06, .0068, 784, .5)
a, b = K['undur2']  # the tape runs back: a falling chirp made of many short breaths
for i in range(9): x = a + (b - a) * i / 9; tiup(x, .11, .0075, 900 + 260 * i, 5200, .7)
ketuk(a + .42, .060, 132, .58, .5); ketuk(b, .012, 260, .5, .4)
for i, x in enumerate(K['kotak2']): p_ = (.56, .57, .26)[i]; ketuk(x, (.060, .050, .056)[i], (128, 146, 138)[i], p_, .35); kertas(x + .01, .14, .0050, p_)
for i, x in enumerate(K['ketuk2']): tuk(x, .100, P, i)
# babak 4: the blank label comes down and sticks; the walls let the light through
a, b = K['jatuh4']; kertas(a, 1.1, .0026, .40); kertas(a + 1.2, 1.3, .0026, .58); kertas(b - .06, .16, .0090, .5); ketuk(b, .034, 210, .5, .35); a, b = K['tembus4']; tiup(a, b - a, .0036, 300, 1900, .6); kilau(a + .6, .0044, 659, .5); kilau(b - .2, .0044, 880, .5); kilau(K['rahmat4'], .0078, 784, .5); kilau(K['rahmat4'] + .12, .0050, 1175, .5)
# babak 5: two piles of coins grow; one coin sets out, and goes home; the camel outside the fence
a, b = K['timbun5']
for i in range(13): syiling(lerp(a + .1, b, i / 12), .0080 * (.8 + .03 * i), .30, 2150 + 34 * i)
for i in range(4): syiling(lerp(a + .1, b - .2, i / 3) + .03, .0070, .72, 2120 + 40 * i)
a, b = K['jalan5']; tiup(a, 1.0, .0026, 500, 2600, .5); syiling(a, .0070, .30, 2600); syiling(K['jatuhSyiling5'] - .02, .0180, .30, 2560, 1)
engsel(K['unta5'] + .5, .34, .0016, .36, 175); tapak(K['unta5'] + .7, .010, .36, 'pasir')
# babak 6: three lamps go out; the fourth turns to gold
for i, x in enumerate(K['gelap6']): klik(x, .030, (.28, .72, .28)[i]); dentum(x + .03, .018, 56, .6)
klik(K['emas6'], .018, .72); kilau(K['emas6'] + .02, .0085, 659, .72); kilau(K['emas6'] + .14, .0060, 988, .72); kilau(K['satu6'], .0045, 784, .72)
# babak 7: the moon: only one long breath of air and a low tone. The clouds close
a, b = K['belah7']; tiup(a - .2, b - a + .9, .0052, 120, 900, .45); dentum(a, .030, 44, 1.6); kilau(a + .1, .0040, 523, .5); a, b = K['awan7']; tiup(a, b - a + .4, .0060, 160, 1300, .5)
# babak 8: the wax runs, the stamp comes down, it hardens
a, b = K['lilin8']; tiup(a, 2.2, .0024, 120, 700, .4); ketuk(K['cap8'][1], .030, 118, .5, .25); dentum(K['cap8'][1], .030, 50, .8)
for x in (.25, .55, .83): klik(lerp(*K['keras8'], x), .0045, .5)
# babak 9: the blank sheets, slowly, then fast
a, b = K['selak9']; x = L[9][1] + 1.2
while x < K['panel9'] - .4: kertas(x, .34, .0036, .70); x += 1.9
x = a
while x < L[10][0] + .1: u = np.clip((x - a) / (b - a), 0, 1); kertas(x, lerp(.30, .15, u), lerp(.0040, .0105, u), .70); x += lerp(.44, .125, u ** .8)
# babak 10: three knocks; the door opens for what is wanted, parcel after parcel; the other one is pushed aside; the dust is blown from its label
for i, x in enumerate(K['ketuk10']): tuk(x, .105, P, i)
a, b = K['buka10']; selak(a - .04, .024, .66); engsel(a, .42, .0050, .66, 250)
for i, x in enumerate(K['lari10']):
    tiup(x + .05, .5, .0050, 500, 3000, .4)
    for j, (d, g, f) in enumerate(((.27, .020, 170), (.54, .026, 150), (.81, .034, 132), (1.08, .024, 140))): ketuk(x + d, g * (.8 + .4 * rng.random()), f + 4 * (i % 4), .50 + .04 * j, .3)
b = K['tolak10']; ketuk(b, .075, 124, .42, .5); kain(b, .40, .0085, .34, 1.2); ketuk(b + .36, .026, 150, .28, .4)
a, b = K['tutup10']; engsel(a, b - a, .0050, .66, 230); dentum(b - .02, .060, 62, .7); ketuk(b - .02, .040, 130, .66, .5)
a, b = K['sapu10']; tiup(a, b - a + .5, .0110, 420, 4200, .35); kilau(b + .1, .0066, 784, .5); kilau(b + .22, .0046, 1175, .5); kilau(K['tanya10'], .0046, 659, .5)
# babak 11: after the supplication the latch answers; one strip of light
klik(K['rumah11'] + .5, .006, .5); selak(K['selak11'], .060, P); a, b = K['jalur11']; engsel(a - .05, .85, .0042, P, 225); kilau(a + .35, .0066, 659, .45); kilau(a + .50, .0046, 988, .40)
# babak 12: the door that was closing stops; it opens wide; through it, to the mosque and its lamps
a, b = K['rapat12']; engsel(a, b - a, .0042, P, 215); ketuk(b, .012, 180, P, .4); a, b = K['buka12']; engsel(a, .8, .0062, .6, 270); tiup(a + .1, 2.2, .0100, 260, 2400, .6); kilau(a + .3, .0070, 587, .5); kilau(a + .42, .0060, 880, .5)
a, b = K['lampu12']
for i in range(9): x = lerp(a, b, i / 8); klik(x, .012 * .95 ** i, .35 + .05 * i); kilau(x + .03, .0038, (587, 659, 784, 880, 988, 1175, 1319, 1568, 1760)[i], .35 + .05 * i)
tiup(K['naik12'], 1.1, .008, 400, 2600); tiup(K['qr'] - .6, 1.2, .010, 500, 3800); kilau(K['qr'] + .9, .0060, 988, .5)
# verses, hadith and the words of the tafsir: almost only the voice
TENANG = {'p3': (K['panel3'], L[4][0] - .1), 'p5': (K['panel5'], K['ulama5']), 'p7': (K['panel7'], K['awan7'][0]), 'p8': (K['panel8'][0], L['8b'][0]), 'p8b': (K['panel8'][1], L[9][0] - .1), 'p9': (K['panel9'], K['selak9'][0]), 'p11': (L['g'][1], L['s'][0])}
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
