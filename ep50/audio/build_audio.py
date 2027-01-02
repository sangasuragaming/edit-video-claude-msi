"""Sound bed of EP50 Pukul berapa tadi?, mixed under the voiceover -> out/audio_mix.wav.
Small sounds only: no music, no recitation. The tick of a clock is the sound of this episode: it runs in babak 1, races while the cards race, and stops dead at "Pukul berapa tadi?"; it is not heard in the verses, the hadith and the tafsir; it comes back in babak 9 and in babak 11.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
from scipy.fft import rfft, irfft, next_fast_len
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']; L = {(int(k) if k.isdigit() else k): v for k, v in C['L'].items()}
R = 44100; N = int(R * DUR); rng = np.random.default_rng(5050); t = np.arange(N) / R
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
def detik(at_, amp, pan=.24, tak=False):  # one tick of the wall clock: a small dry click with a little wood behind it
    n = int(.11 * R); b = np.arange(n) / R; f = 1850 if tak else 2350; y = np.sin(2 * np.pi * f * b) * np.exp(-b * 210) + .6 * np.sin(2 * np.pi * f * 1.63 * b) * np.exp(-b * 300) + .55 * np.sin(2 * np.pi * (410 if tak else 520) * b) * np.exp(-b * 75) + .5 * noise(n, 2200, 8000) * np.exp(-b * 420); add(at_, pan2(y * np.clip(b / .0006, 0, 1) * amp / np.abs(y).max(), pan))
def syiling(at_, amp, pan=.5, f=2480, lantun=0):  # a coin: thin metal, partials that are no chord; lantun = how many small bounces
    for i in range(lantun + 1):
        n = int(.55 * R); b = np.arange(n) / R; k = f * (1 + .012 * i); y = sum(g * np.sin(2 * np.pi * k * r * b + r) * np.exp(-b * d) for r, g, d in ((1, 1., 11), (1.503, .55, 15), (2.11, .5, 19), (2.94, .28, 27), (3.71, .16, 38))) + .35 * noise(n, 2500, 9000) * np.exp(-b * 260); add(at_ + (.13 + .0) * i - .018 * i * i, pan2(y * np.clip(b / .0008, 0, 1) * amp * .46 ** i / np.abs(y).max(), pan))
def unggun(level):  # a small fire: a low breath and the crackle of dry twigs
    out = np.zeros((N, 2)); g = np.interp(t, np.arange(0, DUR + 2, .31), .55 + .45 * rng.random(len(np.arange(0, DUR + 2, .31)))); dalam = noise(N, 90, 520) * .5 * g
    out += pan2(dalam, .36); x = 0.
    while x < DUR - 1:
        i = int(x * R)
        if level[min(i, N - 1)] > 1e-6: m = int((.006 + .018 * rng.random()) * R); c = np.arange(m) / R; y = noise(m + 64, 900, 7000)[:m] * np.exp(-c * (260 + 300 * rng.random())) * (1.2 + 3.4 * rng.random() ** 3); out[i:i + m] += pan2(y, .30 + .14 * rng.random())[:max(0, N - i)]
        x += .03 + .22 * rng.random() ** 2
    return out * level[:, None]

# ================================================================ the places
D = DUR; K = C
# the air: a bedroom at night; the sky over the lake; a quiet table; the quiet stage; the desert; the dark room of the scale; the open window and dusk
bed += angin(env([(0, .0008), (L[3][0], .0008), (L[3][1], .0024), (K['panel3'], .0016), (L[4][0], .0016), (L[4][1], .0005), (L[5][1], .0006), (L[6][0], .0006), (L[6][1], .0034), (L['6b'][0], .0030), (L['6b'][1], .0020), (L[7][0], .0020), (L[7][1], .0024), (K['panel7'], .0016), (K['pintu7'][0], .0022), (K['pintu7'][1], .0022), (K['pintu7'][1] + .15, .0006), (L[8][0], .0006), (L[9][0], .0006), (L[9][1], .0032), (K['kecil9'][0], .0032), (K['kecil9'][1], .0005), (L[10][0], .0004), (L[11][1], .0006), (K['tingkap12'][0], .0006), (K['tingkap12'][1], .0026), (L['12b'][1], .0032), (D, .0026)]))
bed += cengkerik(env([(0, .0005), (L[3][0], .0005), (L[3][1], .0020), (K['panel3'], .0010), (L[4][0], .0010), (L[4][1], 0), (L[6][0], 0), (L[6][1], .0010), (L[7][0], .0012), (L[7][1], .0020), (K['panel7'], .0010), (K['pintu7'][0], .0020), (K['pintu7'][1], .0020), (K['pintu7'][1] + .12, .0002), (L[8][0], .0002), (L[8][1], .0005), (L[10][0], .0004), (L[10][1], 0), (L[11][0], 0), (L[11][1], .0005), (K['tingkap12'][0], .0006), (K['tingkap12'][1], .0017), (D, .0012)]))
bed += unggun(env([(0, 0), (L['6b'][0], 0), (L['6b'][1], .0060), (L[7][0], .0060), (L[7][1] - .2, 0), (D, 0)]))
# the clock. Babak 1: once a second; while the cards race it races; then it stops dead at the question
x, i = .18, 0; a, b = K['laju1']
while x < K['soal1'] - .04:
    u = np.clip((x - a) / (b - a), 0, 1); cepat = a < x < b; detik(x, (.030 if not cepat else .021) * (1.25 if x > K['eh1'] else 1), .24, i % 2); x += lerp(1, .085, np.sin(np.pi * u) ** .7) if cepat else .5; i += 1
# babak 1: the phone wakes, is lifted, the cards go by, and it is put back
kilau(K['hidup1'], .0075, 1175, .5); kilau(K['hidup1'] + .09, .0050, 1568, .5); kain(K['angkat1'][0], .5, .0036, .5, .5)
n_ = 11
for i in range(n_): x = lerp(a, b - .15, (i / (n_ - 1)) ** .85); tiup(x, .26, .0046 + .0012 * (i % 3), 700, 4200, .3)
ketuk(K['letak1'][1] - .02, .030, 165, .5); klik(K['padam1'], .016, .5); tiup(K['padam1'], .5, .0030, 160, 900, .2)
# babak 2: twenty coins leave the clock; each arrives inside the phone
for i, x in enumerate(K['syiling2']): syiling(x, .0070, .28, 2950 - 22 * i); e = x + K['TERBANG']; kilau(e - .03, .0042 + .00012 * i, 523 * 2 ** (i / 19), .5); ketuk(e, .0060, 250 + 7 * i, .5, .3)
kilau(K['minit2'], .0070, 784, .5); dentum(K['beli2'], .036, 52, 1.0); dentum(K['cerita2'], .046, 48, 1.1); kilau(K['cerita2'] + .05, .0070, 587, .5)
# babak 4: two coins of one size
syiling(K['harga4'], .0190, .24, 2350, 2); syiling(K['suka4'], .0190, .76, 2350, 2); kilau(K['tafsir4'], .0050, 784, .5); kertas(L[4][1] + .1, .7, .0040, .5)
# babak 5: three cards stand up, turn over one after another; the wide one gives shade
for i, x in enumerate(K['ada5']): ketuk(x + .42, .014, 230, (.22, .5, .78)[i], .5)
for i, x in enumerate(K['kad5']): kertas(x, .50, .0070, (.22, .78, .5)[i]); ketuk(x + .52, .016, 210, (.22, .78, .5)[i], .5); kilau(x + .5, .0052, (587, 740, 988)[i], (.22, .78, .5)[i])
a, b = K['naik5']; tiup(a, b - a, .0042, 300, 1900, .5); a, b = K['lebar5']; tiup(a, b - a + .3, .0056, 180, 1300, .6); kilau(K['teduh5'], .0055, 659, .5)
# babak 6: camels on sand, leather that creaks; the scroll opens; the lamps turn to it, one by one
def unta(a, b, amp):
    x, i = a, 0
    while x < b: g = np.interp(x, [a, a + .5, b - .6, b], [0, 1, 1, 0]); tapak(x, amp * g + 1e-6, .30 + .13 * (i % 4), 'pasir'); i += 1; x += (.27, .36)[i % 2]
    for x in np.arange(a + .7, b - .5, 1.9): engsel(x, .34, .0016, .4 + .2 * rng.random(), 190 + 30 * rng.random())
unta(L[6][0] + .1, L['6b'][1], .019); kilau(K['kitab6'], .0050, 659, .5)
a, b = K['buka6']; kertas(max(a, L['6b'][0] + .2), b - max(a, L['6b'][0] + .2), .0085, .62); ketuk(b, .012, 200, .62)
for i, x in enumerate((K['adthamud6'], K['rustam6'])): kilau(x, .0052, (659, 784)[i], .5)
for i, x in enumerate(K['lampu6']): p_ = (.36, .55, .78, .60, .28)[i]; engsel(x, .45, .0034, p_, 330 + 18 * i); klik(x + .46, .012, p_); kilau(x + .48, .0036, (587, 659, 784, 880, 988)[i], p_)
# babak 7: a wooden door closes by itself. Behind it: nothing
a, b = K['pintu7']; engsel(a, b - a, .0105, .42, 205); dentum(b - .02, .105, 62, .9); ketuk(b - .02, .070, 128, .5, .6); ketuk(b + .05, .018, 420, .62, .9)
# babak 8: the glass parts in two; the page glows
a, b = K['belah8']; tiup(a, b - a + .3, .0050, 400, 2800, .6); kilau(b - .1, .0080, 784, .66); kilau(b + .05, .0055, 1175, .66); tiup(K['lalai8'], .5, .0036, 600, 3600, .35); kilau(K['baik8'], .0060, 988, .68); kilau(K['baik8'] + .12, .0040, 1480, .68)
for i, x in enumerate((K['dua8'], K['sama8'])): kilau(x, .0050, (659, 880)[i], .5)
# babak 9: the caravan, then it is only a card; the clock is back; a coin falls on every sentence
unta(L[9][0] + .05, K['kecil9'][0] + .8, .019); a, b = K['kecil9']; tiup(a, b - a + .4, .0085, 260, 2400, .55); ketuk(b, .016, 260, .5, .5)
x, i = a + .9, 0
while x < L[10][0] + .05: detik(x, .030 * min(1, .45 + .14 * i), .22, i % 2); x += .5; i += 1
for i, x in enumerate(K['habis9']): tiup(x, .42, .0078, 700, 4400, .3); kilau(x + .1, .0030, (784, 880)[i % 2], .5)
for i, x in enumerate(K['jatuh9']): syiling(x, .030, (.24, .32, .78, .70)[i], 2380 + 70 * i, 3); ketuk(x, .014, 190, (.24, .32, .78, .70)[i], .4)
# babak 10: coins into the pan before the hadith begins; then the meaning tips the beam
for i, x in enumerate(K['syiling10']):
    if x < K['panel10']: syiling(x, .0200 - .001 * i, .28, 2250 + 60 * (i * 3 % 5), 1)
    else: syiling(x, .0050, .28, 2250, 0)
a, b = K['miring10']; engsel(a, min(1.3, b - a), .0020, .5, 240); dentum(K['rugi10'], .040, 50, 1.0); kilau(K['rugi10'] + .03, .0060, 587, .5)
# babak 11: the lamp; the clock again; ten coins come out of the glass and go to the mushaf
klik(K['lampu11'], .045, .22); kilau(K['lampu11'] + .03, .0060, 659, .25)
x, i = K['lampu11'] + .7, 0
while x < K['sempat11'] + .25: detik(x, .026 * (1.25 if x > K['jam11'] else 1), .22, i % 2); x += .5; i += 1
for i, x in enumerate(K['syiling11']): syiling(x, .0085, .46, 2500 + 30 * i); tiup(x, .3, .0020, 800, 4000, .3)
for i, x in enumerate(K['ke11']): kilau(x + .72, .0062, 587 * 2 ** ((0, 2, 4, 7, 9, 12, 14, 16, 19, 21)[i] / 12), .70)
kilau(K['soal11'], .0045, 659, .5); kilau(K['jam11'] + .2, .0042, 784, .28); kilau(K['sempat11'], .0078, 988, .5); kilau(K['sempat11'] + .14, .0052, 1480, .5)
# babak 12: the window opens, the air of dusk, the lamps of the mosque; one coin into the tabung
a, b = K['tingkap12']; klik(a, .020, .66); engsel(a + .05, b - a, .0060, .66, 285); tiup(b - .5, 1.5, .0085, 260, 2200, .45); tiup(L['12b'][0] - .2, 1.2, .0080, 300, 2600, .5)
bed += burung(env([(0, 0), (a, 0), (b, .0016), (L['12b'][1], .0032), (K['naik12'], .0036), (D, .0026)]), env([(0, 0), (a, 1), (b, .7), (L['12b'][1], .1), (D, .1)]))
a, b = K['lampu12']
for i in range(9): x = lerp(a, b, i / 8); klik(x, .014 * .95 ** i, .35 + .05 * i); kilau(x + .03, .0040, (587, 659, 784, 880, 988, 1175, 1319, 1568, 1760)[i], .35 + .05 * i)
b = K['jatuh12'][1]; syiling(b - .32, .020, .5, 2420); syiling(b - .04, .036, .5, 2380, 2); ketuk(b, .045, 150, .5, .5); kilau(b + .08, .0075, 1175, .5)
tiup(K['naik12'], 1.1, .008, 400, 2600); tiup(K['qr'] - .6, 1.2, .010, 500, 3800)
# verses, hadith and the words of the tafsir: almost only the voice
TENANG = {'p3': (K['panel3'], L[4][0] - .1), 'p7': (K['panel7'], K['pintu7'][0] - .2), 'p8': (K['panel8'], K['lalai8'] - 1.4), 'p10': (K['panel10'], K['rugi10'] - .3)}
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
