"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP21).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].strip('“').lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(21)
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
# storyboard: everything stops for a moment on "berhenti"; the bed is low while the hadith and the verses are spoken
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']
music /= np.abs(music).max()
a_, b_ = CUE['beku']
K = [(0, .5), (a_ - .15, .7), (a_ + .1, .0), (b_, .0), (b_ + .8, .75), (BB[2], .9), (BB[3], .8), (BB[3] + 1, .5), (BB[6], .55), (BB[6] + 1, .32), (BB[7] - .3, .32), (BB[7] + 1, .5), (BB[8] + 1, .6), (BB[9], .6), (CUE['ada'], .7), (CUE['ada'] + 1, 1.0), (BB[10] + 2, 1.15), (DUR - 3, 1.15), (DUR, .25)]
g = np.interp(t, [x for x, _ in K], [y for _, y in K])
music = .15 * music * g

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
def step(at_, amp):  # bare feet on a grassy bund: soft thud and a brush of dry grass
    tok(at_, amp, 82, 0); noise(at_ - .02, at_ + .13, amp * .3, 900, 5200, .02, .09)
def drop(at_, amp):
    b = tt(.22); f_ = 620 + 900 * (b / .22) ** .6; add(at_, amp * np.sin(2 * np.pi * np.cumsum(f_) / R) * np.exp(-b * 20))
def rainbed(a0, b0, amp, fi, fo):  # hiss plus single drops
    noise(a0, b0, amp, 900, 7500, fi, fo); L = b0 - a0
    for x in a0 + rng.random(int(L * 26)) * L:
        k = min(1, (x - a0) / fi, (b0 - x) / fo); b = tt(.03); add(x, amp * 1.2 * k * rng.random() * np.sin(2 * np.pi * (1800 + 2600 * rng.random()) * b) * np.exp(-b * 190))
def tik(at_, amp): b = tt(.09); x = np.sin(2 * np.pi * 2350 * b) * np.exp(-b * 95) + .7 * np.sin(2 * np.pi * 3720 * b) * np.exp(-b * 140); add(at_, x * amp); tok(at_, amp * .45, 520)
def water(a0, b0, amp, fi, fo, rate=16, lo=500, hi=4200):  # a running stream: hiss plus bubbles
    noise(a0, b0, amp, lo, hi, fi, fo, .25); L = b0 - a0
    for x in a0 + rng.random(int(L * rate)) * L:
        q = min(1, (x - a0) / fi, (b0 - x) / fo); d = .05 + rng.random() * .05; b = tt(d); f0 = 380 + 900 * rng.random(); add(x, amp * 1.5 * q * rng.random() * np.sin(2 * np.pi * (f0 * b + f0 * 2.2 * b * b)) * np.sin(np.pi * b / d))
def glass(at_, amp, f=2350): ping(at_, f, amp, 11); ping(at_, f * 1.52, amp * .4, 16); tok(at_, amp * .7, 420)
def nota(at_, m_, amp):
    b = tt(3.0)
    for q, a_, dc in [(1, 1, 2.0), (2, .35, 3), (3.01, .12, 5)]: add(at_, amp * a_ * np.clip(b / .008, 0, 1) * np.exp(-b * dc) * np.sin(2 * np.pi * note(m_) * q * b))
def kertas(a0, d, amp, lo=1400, hi=8500, rough=26):  # rustle: hiss broken up by small crackles
    noise(a0, a0 + d, amp * .5, lo, hi, min(.06, d / 4), d * .4)
    for x in a0 + rng.random(int(d * rough)) * d: noise(x, x + .035, amp * (.4 + .6 * rng.random()), 2200, 9500, .004, .025)
def kaca(at_, amp):  # glazed cabinet door: wooden knock, rattling pane
    tok(at_, amp, 145); tok(at_ + .012, amp * .5, 95, 0)
    for k, d in enumerate([.0, .045, .085, .13]): ping(at_ + d, 2700 + 260 * k, amp * .16 * .7 ** k, 34)
def engsel(a0, b0, amp):  # soft hinge
    b = tt(b0 - a0); f = 310 + 70 * np.sin(2 * np.pi * 1.3 * b) + 130 * b / (b0 - a0); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / R)) * (rng.random(len(b)) > .4); x = lowpass(x, 1500) - lowpass(x, 280); add(a0, amp * x / np.abs(x).max() * np.sin(np.pi * b / (b0 - a0)) ** 1.5 * (.6 + .4 * np.sin(2 * np.pi * 17 * b)))
def denting(at_, amp, f=1660): ping(at_, f, amp, 4.2); ping(at_, f * 2.41, amp * .35, 7); ping(at_ + .004, f * 1.003, amp * .5, 4)
def tapak(at_, amp): tok(at_, amp, 96, 0); noise(at_ - .015, at_ + .11, amp * .38, 700, 4200, .012, .08)  # sandals on asphalt
def jalan(a0, b0, sp, amp, fade=0, ph=0):  # one step every half cycle of walk(t, sp) in src/char.js
    d = np.pi / (5.2 * sp); x = a0 + d / 2 - ph % d
    if x < a0: x += d
    while x < b0: tapak(x, amp * (1 - fade * (x - a0) / (b0 - a0))); x += d
def jangkrik(a0, b0, amp, gain):  # crickets: short trills
    for f, per, ph in [(4150, .62, 0), (4620, .83, .3)]:
        x = a0 + ph
        while x < b0 - .3:
            b = tt(.24); add(x, amp * gain(x) * (.7 + .3 * rng.random()) * np.sin(2 * np.pi * f * b) * np.sin(np.pi * b / .24) * (.5 + .5 * np.sin(2 * np.pi * 38 * b)) ** 2); x += per * (.92 + .16 * rng.random())
def tuang(a0, d, amp):  # oil into the lamp: soft, pitch rises as it fills
    noise(a0, a0 + d, amp * .3, 350, 2400, .08, .15, .3)
    for x in a0 + rng.random(int(d * 15)) * d:
        u = (x - a0) / d; q = .07 + .05 * rng.random(); b = tt(q); f0 = 300 + 260 * u + 160 * rng.random(); add(x, amp * (.4 + .6 * rng.random()) * np.sin(2 * np.pi * (f0 * b + f0 * 1.1 * b * b)) * np.sin(np.pi * b / q))
def gosok(a0, d, amp):  # cloth on glass
    noise(a0, a0 + d, amp, 900, 5200, d * .35, d * .4, .3)
def desir(a0, d, amp): puff(a0, d, amp, 900)
def angin(a0, b0, amp, fi=.6, fo=.6): noise(a0, b0, amp, 180, 900, fi, fo, .55); noise(a0, b0, amp * .35, 2200, 7000, fi, fo, .6)
def kicau(at_, amp, f=3100):  # far bird call
    for d, q in [(0, 1), (.13, 1.12), (.27, .94)]: b = tt(.1); add(at_ + d, amp * np.sin(2 * np.pi * (f * q * b + 1500 * b * b)) * np.sin(np.pi * b / .1) ** 2)
def kedai(a0, b0, amp, fi, fo):  # shop: air conditioning, far murmur, a scanner now and then
    noise(a0, b0, amp, 60, 420, fi, fo); noise(a0, b0, amp * .5, 300, 1500, fi, fo, .6)
    for i, x in enumerate(np.arange(a0 + .9, b0 - .5, 1.9)): b = tt(.09); add(x + .4 * rng.random(), amp * .22 * np.sin(2 * np.pi * 1850 * b) * np.clip(b / .004, 0, 1) * np.clip((.09 - b) / .02, 0, 1))
def roda(a0, b0, amp, fi=.2, fo=.3):  # trolley: small wheels over the tiles, a little rattle
    noise(a0, b0, amp * .7, 250, 1300, fi, fo, .3)
    for x in np.arange(a0 + .1, b0 - .1, .32): q = min(1, (x - a0) / fi, (b0 - x) / fo); tok(x, amp * .8 * q, 240); ping(x + .02, 3100 + 700 * rng.random(), amp * .10 * q, 40)
def bell(at_, amp, f=392):  # brass bell: strike, hum, slow decay
    b = tt(5.0); x = sum(a_ * np.sin(2 * np.pi * f * q * b * (1 + .0004 * i)) * np.exp(-b * d) for i, (q, a_, d) in enumerate([(.5, .5, .7), (1, .9, 1.0), (1.19, .55, 1.4), (1.5, .4, 1.8), (2, .7, 2.1), (2.74, .3, 3.2), (4.07, .18, 5)])); add(at_, amp * x * np.clip(b / .003, 0, 1)); tok(at_, amp * .8, 520)
def bungkus(at_, amp): tok(at_, amp, 120, 0); noise(at_ - .02, at_ + .12, amp * .3, 700, 4500, .01, .09)
C = CUE
def cahaya(x, m_, a_=.05): [nota(x + .07 * i, m_ + d, a_ / (1 + .4 * i)) for i, d in enumerate([0, 7, 12])]
def ombak(a0, b0, amp, fi, fo): noise(a0, b0, amp, 120, 1500, fi, fo, .75)
# 1 morning air, one light, a page that turns, stops with everything else and turns on
a_, b_ = C['beku']; angin(0, a_ + .05, .03, .4, .04); angin(b_, BB[2] + .2, .03, .3, .5); cahaya(C['satu'], 74, .04); h0, h1 = C['halaman']; kertas(h0 + .5, a_ - h0 - .5, .05); kertas(b_, 1.0, .05); kicau(1.0, .02); kicau(BB[2] - 1.2, .02, 3200); cahaya(at(1, 'jawapannya') - .1, 78, .045)
# 2 seventeen lanterns, a step higher for each prayer
P_ = [62, 66, 69, 74, 78]; W_ = C['waktu']
for x in C['lampu']: k_ = max(i for i, w in enumerate(W_) if x >= w - .01); nota(x, P_[k_], .028); tik(x, .018)
jangkrik(W_[4], BB[3], .010, lambda x: min(1, (x - W_[4]) / .5))
# 3 pages of the book, the light rises and divides the screen
for x in (BB[3] + .15, BB[3] + .8, BB[3] + 1.5): kertas(x, .6, .05)
a_, b_ = C['belah']; noise(a_, b_ + .6, .016, 2500, 8000, .5, .8, .4); [nota(a_ + .3 + .22 * i, m_, .035) for i, m_ in enumerate([62, 69, 74])]
# 4-8 one land for each verse; one soft tone in the pause, when the answer card opens. No effect while a verse is spoken
angin(BB[4], BB[5], .018, .6, .6); kicau(BB[4] + .4, .014, 3000); kicau(BB[5] - 1.0, .014, 3300)
rainbed(BB[5], BB[6] + .2, .020, .8, .8)
angin(BB[6], BB[7], .030, 1.0, 1.0); nota(BB[6] + .2, 38, .06)
jangkrik(BB[7] + .2, BB[8] - .2, .006, lambda x: 1)
angin(BB[8], BB[9], .016, .8, .8); [nota(C['jalan'][0] + .28 * i, m_, .022) for i, m_ in enumerate([62, 66, 69, 74, 78, 81])]
for x in C['jawab']: puff(x - .3, .7, .035, 1600); cahaya(x - .08, 74, .045)
# 9 seven markers, slowly; then one warm chord
angin(BB[9], BB[10], .02, .6, .5)
for x, m_ in zip(C['tanda'], [62, 64, 66, 69, 71, 74, 78]): nota(x, m_, .045)
[nota(C['ada'] + .05 * i, m_, .05) for i, m_ in enumerate([62, 69, 74, 78, 81])]
# 10 light becomes the mosque; the ringgit falls
a_, b_ = C['bentuk']; noise(a_, b_ + .5, .03, 2500, 8500, .5, .6, .4); [nota(a_ + .2 + .16 * i, m_, .03) for i, m_ in enumerate([69, 74, 78, 81, 86])]; D = C['rm']
for d, a_ in [(.38, .07), (.47, .04), (.55, .02)]: ping(D + d, 2350, a_, 9); ping(D + d, 3720, a_ * .5, 13)
tok(D + .4, .10, 170)
for i, f in enumerate([1046, 1318, 1568, 2093]): ping(D + .62 + i * .1, f, .03, 3)
sfx = reverb(sfx, 1.0, .12)

# --- voiceover
vo_path = root / 'out' / 'vo.wav'
vo, _ = sf.read(vo_path); vo = vo[:N]; vo = np.pad(vo, (0, N - len(vo)))
vo = vo / np.abs(vo).max() * .89
bed = music + sfx
envv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .35 * np.clip(envv / .05, 0, 1)
air = lowpass(rng.standard_normal(N), 900); mix = vo + bed * duck + air / np.abs(air).max() * .005  # room tone, so the silent holds do not sound like a dropout
mix *= np.clip((DUR - t) / .8, 0, 1)
mix = mix / max(1, np.abs(mix).max() / .97)
sf.write(root / 'out' / 'audio_mix.wav', np.stack([mix, mix], 1), R)
print('ok', mix.min(), mix.max())
