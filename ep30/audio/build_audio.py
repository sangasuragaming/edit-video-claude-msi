"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP30 Sehelai daun malam tadi).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].strip('“').lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(3059)
t = np.arange(N) / R

def env(a, b, fi, fo):
    return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)

def lowpass(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R)
    X *= 1 / (1 + (f / cut) ** 4); return np.fft.irfft(X, len(x))

def reverb(x, sec=2.2, mix=.35):
    n = int(R * sec); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / R * 3.2)
    ir = lowpass(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
    return x * (1 - mix) + wet * mix * 1.6

# --- ambient pad (nasyid-like, no vocals) : D - Bm - G - A
def note(f): return 440 * 2 ** ((f - 69) / 12)
chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]
pad = np.zeros(N); bell = np.zeros(N)
s = 0.0; cl = 4.0; k = 0
while s < DUR:
    ch = chords[k % 4]; a = int(s * R); b = min(N, int((s + cl + 1.5) * R)); tt = np.arange(b - a) / R
    e = np.clip(tt / 1.4, 0, 1) * np.clip((cl + 1.5 - tt) / 1.5, 0, 1)
    for m in ch:
        f = note(m)
        pad[a:b] += e * (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.003 * tt + 1) + .2 * np.sin(4 * np.pi * f * tt)) / len(ch)
    for j, m in enumerate([ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[3] + 12]):
        o = int((s + j * 1.0) * R); L = min(N - o, int(2.5 * R))
        if L > 0:
            tb = np.arange(L) / R; f = note(m)
            bell[o:o + L] += np.exp(-tb * 2.2) * (np.sin(2 * np.pi * f * tb) + .25 * np.sin(2 * np.pi * f * 2.01 * tb)) * .5
    k += 1; s += cl
music = reverb(lowpass(pad * .8 + bell * .35, 4500))
# the bed is low while the verse and the hadith are spoken
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']; C = CUE
music /= np.abs(music).max()
K = [(0, .5), (C['allahTahu'] - .3, .34), (C['allahTahu'] + .5, .55), (C['anam'] - .4, .34), (C['anam'] + .5, .2), (BB[3] - .4, .2), (BB[3] + .6, .55), (C['kathir'], .4), (C['manusia'], .44), (C['semua'], .5), (C['masukBeg'], .3), (BB[5] + .3, .22), (C['kenapa'], .16), (BB[6], .3), (C['taubah1'] + .3, .2), (C['terang'] + 1, .22), (BB[7] - .4, .22), (BB[7] + .6, .46), (C['baqarah'] - .3, .3), (C['baqarah'] + .4, .2), (BB[8] - .5, .22), (BB[8] + .4, .44), (C['bukhari'], .24), (BB[9] - .2, .24), (C['anbiya'] - .2, .24), (C['anbiya'] + .4, .2), (BB[10] - .4, .2), (BB[10] + .6, .46), (C['imran'] - .4, .32), (C['imran'] + .4, .2), (BB[11] - .5, .22), (BB[11] + .5, .42), (C['padam2'], .26), (C['sendiri'], .22), (C['wakil'], .44), (BB[12] - .3, .5), (BB[12] + .5, .46), (C['kaki'], .6), (BB[13], .5), (C['risau1'], .38), (C['kalimah'], .28), (C['tahan'] - .1, .24), (C['tahan'] + .5, .16), (C['habis'] - .3, .16), (BB[14] + .5, .5), (C['apatah'], .62), (BB[15], .8), (C['jom'], .6), (C['qr'], .95), (DUR - 3, 1.1), (DUR, .25)]
music = .15 * music * np.interp(t, [x for x, _ in K], [y for _, y in K])

sfx = np.zeros(N)
def add(at_, x):
    a = int(at_ * R); x = x[:max(0, N - a)]; sfx[a:a + len(x)] += x
def tt(d): return np.arange(int(d * R)) / R
def puff(at_, d, amp, cut):
    L = int(d * R); x = lowpass(rng.standard_normal(L), cut) * np.sin(np.pi * (np.arange(L) / L) ** .5) ** 2; add(at_, x / np.abs(x).max() * amp)
def ping(at_, f, amp, dec=6):
    b = tt(1.5); add(at_, amp * np.exp(-b * dec) * (np.sin(2 * np.pi * f * b) + .6 * np.sin(2 * np.pi * f * 2.76 * b) + .3 * np.sin(2 * np.pi * f * 5.4 * b)))
def noise(a0, b0, amp, lo, hi, fi=.5, fo=.8, lfo=0):
    b = tt(b0 - a0); x = rng.standard_normal(len(b)); x = lowpass(x, hi) - lowpass(x, lo); x = x / np.abs(x).max() * amp * np.clip(b / fi, 0, 1) * np.clip((b0 - a0 - b) / fo, 0, 1); add(a0, x * (1 - lfo * (.5 + .5 * np.sin(2 * np.pi * .45 * b))))
def tok(at_, amp, f=190, wood=1):
    b = tt(.3); c = lowpass(rng.standard_normal(len(b)), 2600 if wood else 500) * np.exp(-b * 160)
    x = np.exp(-b * 26) * np.sin(2 * np.pi * f * b) + .55 * np.exp(-b * 40) * np.sin(2 * np.pi * f * 2.35 * b) * wood + c / np.abs(c).max() * .5; add(at_ - .005, x * amp)
def nota(at_, m_, amp):
    b = tt(3.0)
    for q, a_, dc in [(1, 1, 2.0), (2, .35, 3), (3.01, .12, 5)]: add(at_, amp * a_ * np.clip(b / .008, 0, 1) * np.exp(-b * dc) * np.sin(2 * np.pi * note(m_) * q * b))
def kertas(a0, d, amp, lo=1400, hi=8500, rough=26):  # rustle: hiss broken up by small crackles
    noise(a0, a0 + d, amp * .5, lo, hi, min(.06, d / 4), d * .4)
    for x in a0 + rng.random(int(d * rough)) * d: noise(x, x + .035, amp * (.4 + .6 * rng.random()), 2200, 9500, .004, .025)
def jangkrik(a0, b0, amp, gain):  # crickets: short trills
    for f, per, ph in [(4150, .62, 0), (4620, .83, .3)]:
        x = a0 + ph
        while x < b0 - .3:
            b = tt(.24); add(x, amp * gain(x) * (.7 + .3 * rng.random()) * np.sin(2 * np.pi * f * b) * np.sin(np.pi * b / .24) * (.5 + .5 * np.sin(2 * np.pi * 38 * b)) ** 2); x += per * (.92 + .16 * rng.random())
def angin(a0, b0, amp, fi=.6, fo=.6): noise(a0, b0, amp, 180, 900, fi, fo, .55); noise(a0, b0, amp * .35, 2200, 7000, fi, fo, .6)
def cahaya(x, m_, a_=.05): [nota(x + .07 * i, m_ + d, a_ / (1 + .4 * i)) for i, d in enumerate([0, 7, 12])]
def dentum(at_, amp, f=52): b = tt(1.6); add(at_, amp * np.sin(2 * np.pi * (f * b - 6 * b * b)) * np.exp(-b * 3.2) * np.clip(b / .02, 0, 1))
def pasir(x, amp): noise(x - .03, x + .2, amp, 500, 4200, .04, .14); tok(x, amp * .8, 70, 0)  # a step on dry sand
def titik(x, amp, f=900):  # one drop of water: a short rising chirp
    b = tt(.22); add(x, amp * np.sin(2 * np.pi * (f * b + 1900 * b * b)) * np.exp(-b * 24) * np.clip(b / .003, 0, 1))
def hujan(a0, b0, gain):  # rain: hiss, a low wash and single drops. gain(t) in 0..1
    b = tt(b0 - a0); g = np.array([gain(a0 + x) for x in np.arange(0, b0 - a0 + .1, .1)]); g = np.interp(b, np.arange(len(g)) * .1, g)
    for lo, hi, q in [(1300, 7800, .020), (250, 1100, .016)]: x = rng.standard_normal(len(b)); x = lowpass(x, hi) - lowpass(x, lo); add(a0, x / np.abs(x).max() * q * g)
    for x in a0 + rng.random(int((b0 - a0) * 7)) * (b0 - a0 - .3): titik(x, .0045 * gain(x) * (.4 + .6 * rng.random()), 700 + 900 * rng.random())
def denyut(x, amp): dentum(x, amp, 58); dentum(x + .26, amp * .6, 54)  # two soft beats: the light in the soil
def cetak(x, amp=.02, n=9, dt=.034): [noise(x + i * dt, x + i * dt + .022, amp * (.75 + .5 * rng.random()), 1500, 6200, .003, .012) for i in range(n)]; noise(x, x + n * dt + .05, amp * .35, 500, 2400, .01, .05)  # thermal printer
def getar(x, d, amp): b = tt(d); add(x, amp * np.sign(np.sin(2 * np.pi * 148 * b)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 23 * b))) * np.clip(b / .02, 0, 1) * np.clip((d - b) / .06, 0, 1) * .5); tok(x, amp * .5, 95, 0)
def burung(a0, b0, amp):  # small morning birds, far away
    x = a0
    while x < b0:
        f = 2500 + 1500 * rng.random()
        for i in range(int(rng.integers(2, 5))):
            b = tt(.09); add(x + i * .13, amp * (.6 + .4 * rng.random()) * np.sin(2 * np.pi * (f * b + 5200 * b * b * (1 if i % 2 else -1))) * np.sin(np.pi * b / .09) ** 2)
        x += .9 + 1.5 * rng.random()
def ombak(a0, b0, amp): noise(a0, b0, amp, 120, 1500, .5, 1.0, .45); noise(a0, b0, amp * .4, 1600, 6000, .6, 1.0, .5)
def enjin(a0, d, amp):  # a small motorbike rolling in and stopping
    b = tt(d); f = np.interp(b, [0, d * .6, d], [74, 60, 40]); ph = 2 * np.pi * np.cumsum(f) / R; add(a0, lowpass(np.sign(np.sin(ph)) * .6 + np.sin(ph * 2) * .4, 420) * amp * np.clip(b / .7, 0, 1) * np.clip((d - b) / .8, 0, 1))
def lampu(x, m_, amp=.02): tok(x, amp * .5, 420, 0); nota(x + .02, m_, amp)
def lipat(x, amp=.018): kertas(x, .34, amp, 900, 7000); tok(x + .3, amp * 1.2, 240)
def guruh(x, amp, d=3.4):  # thunder: a soft crack, then a long low roll
    noise(x, x + .3, amp * .28, 300, 3800, .006, .26); noise(x + .08, x + d, amp, 18, 130, .12, d * .7, .35); dentum(x + .05, amp * .5, 44)
def api(a0, b0, amp, gain=lambda x: 1):  # a big fire: low breath and crackles
    b = tt(b0 - a0); g = np.interp(b, np.arange(0, b0 - a0 + .1, .1), [gain(a0 + x) for x in np.arange(0, b0 - a0 + .1, .1)])
    x = rng.standard_normal(len(b)); x = lowpass(x, 700) - lowpass(x, 60); add(a0, x / np.abs(x).max() * amp * g * (.75 + .25 * np.sin(2 * np.pi * .7 * b)) * np.clip(b / .8, 0, 1) * np.clip((b0 - a0 - b) / .6, 0, 1))
    for x in a0 + .4 + rng.random(int((b0 - a0) * 9)) * (b0 - a0 - .8): noise(x, x + .03, amp * .8 * gain(x) * rng.random(), 900, 6500, .002, .025)
def daun(x, amp=.014): kertas(x, .5, amp, 1800, 9000, 14)
def langkah(x, amp=.020): tok(x, amp, 92, 0); noise(x, x + .09, amp * .35, 700, 3200, .006, .07)
# 1 night: crickets; the stem lets go, the leaf turns in the air
jangkrik(.1, BB[2] + 2, .0030, lambda x: 1); angin(0, BB[2], .006, .5, 1.5); tok(C['gugur'], .040, 520); daun(C['gugur'] + .05, .022); [daun(C['gugur'] + .9 + .95 * i, .009) for i in range(5)]; cahaya(C['allahTahu'] + .05, 62, .042)
# 2 the sky; nothing on top of the verse
puff(BB[2] - .1, 2.0, .020, 700)
# 3 thousands of small things move together
puff(BB[3] - .1, 3.0, .040, 1100); angin(BB[3], BB[4] + .4, .013, 1.0, 1.0); [ping(BB[3] + .6 + .42 * i, 1300 + 210 * ((i * 3) % 7), .0055, 5) for i in range(26)]; [daun(BB[3] + .8 + 1.3 * i, .008) for i in range(8)]; nota(C['manusia'] + .1, 69, .026); tok(C['manusia'] + .05, .018, 420, 0)
# 4 through the window into the room: the clock; then the bag
puff(BB[4] + .1, 1.7, .030, 1300); [tok(BB[4] + 1.9 + i, .0085, 900) for i in range(5)]; nota(C['risau'], 62, .018); nota(C['air'], 60, .018); cahaya(C['semua'] + .05, 62, .034); puff(C['semua'] + .5, 1.6, .040, 600); dentum(C['masukBeg'] - .1, .09, 46)
# 5 storm: rain, thunder, three stones into the bag
hujan(BB[5] - .1, BB[7] + 1.6, lambda x: float(np.interp(x, [BB[5] - .1, BB[5] + .5, BB[6], C['taubah1'], C['taubah2'], BB[7] - .3, BB[7] + 1.6], [0, 1, .95, .55, .28, .16, 0]))); angin(BB[5], BB[6] + 2, .016, .4, 2.0)
guruh(C['kilat'][0] + .02, .085); guruh(C['kilat'][1] + .1, .11, 3.0); guruh(C['kilat'][2] + .1, .055, 4.0)
for i, x in enumerate(C['batu']): puff(x - .35, .55, .022, 1400); dentum(x + .30, .15 + .02 * i, 58 - 4 * i); tok(x + .29, .05, 120, 0)
# 6 and 7 the rain thins out and the clouds open; he stands up straight
nota(C['taubah2'] + .3, 62, .010); puff(BB[7] - .2, 1.7, .018, 900); burung(BB[7] + 1.0, C['baqarah'], .005); puff(C['tegak'] + .1, 1.6, .010, 700)
# 8 and 9 the fire, then the cool: the crackle stops, drops of dew
puff(C['unggun'] - .2, 1.7, .034, 700); api(C['unggun'], C['sejuk'] + 1.4, .034, lambda x: float(np.interp(x, [C['unggun'], C['unggun'] + 1.2, C['bukhari'], C['anbiya'], C['anbiya'] + .6, C['sejuk'], C['sejuk'] + 1.2], [.3, 1, .8, .7, .38, .34, 0]))); [titik(C['sejuk'] + .5 + .19 * i, .0075 * (.6 + .4 * rng.random()), 900 + 700 * rng.random()) for i in range(12)]
# 10 desert wind, far torches; steps in the sand, one small lamp after another
puff(C['toleh'], 2.4, .026, 800); angin(C['toleh'], C['masukPelita'], .008, 1.2, 1.0); [pasir(C['toleh'] + 1.7 + .62 * i, .011 if x_ else .006) for i in range(13) for x_ in [C['toleh'] + 1.7 + .62 * i < C['imran']]]; [lampu(C['menambah'] + .9 * i, m_, .0085) for i, m_ in enumerate([62, 66, 69, 74, 78, 81])]; puff(C['masukPelita'] - .9, 1.5, .034, 1500); cahaya(C['masukPelita'] - .1, 62, .030)
# 11 two counters: a stamp, a gavel; each lamp clicks off
tok(C['wakil1'] + .05, .05, 150); tok(C['padam1'] + .05, .035, 700); [tok(C['mahkamah'] + .30 + x, a_, 230) for x, a_ in [(0, .05), (.17, .035)]]; tok(C['mahkamah'] - .1, .025, 760); tok(C['padam2'] + .05, .035, 660); dentum(C['padam2'] + .2, .08, 42); [tok(C['risau3'] + .5 + i, .0075, 900) for i in range(3)]; puff(C['wakil'] - 1.4, 1.8, .024, 800); cahaya(C['wakil'] + .1, 62, .040)
# 12 steps in the sand become steps on the road
puff(BB[12] - .5, 1.4, .022, 700); angin(BB[12], C['tukarJalan'], .007, .8, .5); [pasir(BB[12] + 1.0 + .6 * i, .011) for i in range(9)]; puff(C['tukarJalan'] - .45, .95, .050, 2300); daun(C['tukarJalan'] - .1, .024); jangkrik(C['tukarJalan'], C['tahan'], .0022, lambda x: 1 if x < BB[13] else .35); [langkah(C['tukarJalan'] + .2 + .582 * i, .026) for i in range(6)]; nota(C['kaki'], 66, .024); cahaya(C['hati'], 62, .034)
# 13 up to the window; the bag is set down; five quiet seconds with one soft tone at each end
puff(BB[13] - .3, 1.8, .022, 1200); nota(C['risau1'], 62, .018); tok(C['risau1'] + .75, .045, 105, 0); kertas(C['risau1'] + .55, .35, .010, 700, 4000); nota(C['langkah1'], 64, .018); nota(C['kalimah1'], 66, .018); kertas(C['kalimah1'] - .1, .8, .007, 500, 3000); nota(C['tahan'], 74, .024); nota(C['habis'], 74, .022); nota(C['habis'] + .12, 81, .014)
# 14 dawn: birds, the leaf comes back and goes out into the light
burung(C['habis'] + .2, BB[15], .0075); puff(C['habis'] + .3, 1.6, .016, 900); daun(BB[14] + .9, .012); puff(C['keluar'] - .1, 1.6, .040, 1500); cahaya(C['apatah'] + .15, 66, .040)
# 15 the mosque in the morning
[nota(BB[15] + .1 + .22 * i, m_, .024) for i, m_ in enumerate([62, 66, 69, 74, 78, 81])]; burung(BB[15] + .4, DUR - 1.5, .0065); daun(BB[15] + 1.9, .014); puff(C['jom'] - .2, 2.6, .034, 1200); cahaya(C['jom'] + .1, 62, .034); puff(C['qr'], .9, .024, 1600)
for i, f in enumerate([1046, 1318, 1568, 2093]): ping(C['qr'] + .35 + i * .1, f, .026, 3)
sfx = reverb(sfx, 1.0, .12)

# --- voiceover
vo_path = root / 'out' / 'vo.wav'
vo, _ = sf.read(vo_path); vo = vo[:N]; vo = np.pad(vo, (0, N - len(vo)))
bed = music + sfx
envv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .35 * np.clip(envv / .05, 0, 1)
air = lowpass(rng.standard_normal(N), 900); mix = vo + bed * duck + air / np.abs(air).max() * .005  # room tone, so the silent holds do not sound like a dropout
mix *= np.clip((DUR - t) / .8, 0, 1)
mix = mix / max(1, np.abs(mix).max() / .97)
sf.write(root / 'out' / 'audio_mix.wav', np.stack([mix, mix], 1), R)
print('ok', mix.min(), mix.max())
