"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP22 Al-Kauthar).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].strip('“').lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(108)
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
# the bed is low while the verses are spoken
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']
music /= np.abs(music).max()
K = [(0, .55), (CUE['hilang'][0], .6), (CUE['hilang'][0] + .6, .28), (CUE['balik'][0], .3), (CUE['azan'][0] + .4, .95), (BB[2], .55), (CUE['putus'][0], .4), (CUE['turun'], .45), (BB[3] - .3, .6), (BB[3] + .3, .35), (BB[4] - .2, .4), (BB[4] + 1, .75), (BB[5] - .3, .6), (BB[5] + .3, .32), (CUE['tabari'], .35), (CUE['tabari'] + .8, .7), (BB[6] - .3, .55), (BB[6] + .2, .32), (CUE['potong'] + .5, .35), (BB[7], .55), (CUE['nilai'] + 1, .75), (CUE['kira'], .8), (BB[8], .7), (BB[8] + 2, .95), (DUR - 3, 1.15), (DUR, .25)]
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
def pena(a0, d, amp): noise(a0, a0 + d, amp, 1800, 6500, .03, .08, .35)  # pen on paper
def dentum(at_, amp, f=52): b = tt(1.6); add(at_, amp * np.sin(2 * np.pi * (f * b - 6 * b * b)) * np.exp(-b * 3.2) * np.clip(b / .02, 0, 1))
def debu(a0, d, amp):  # shards of gold carried off: air and tiny sparkles
    puff(a0, d, amp, 2600)
    for x in a0 + rng.random(int(d * 24)) * d: b = tt(.12); u = (x - a0) / d; add(x, amp * .5 * np.sin(np.pi * u) * (.3 + .7 * rng.random()) * np.sin(2 * np.pi * (3200 + 3600 * rng.random()) * b) * np.exp(-b * 48))
def tegang(at_, amp, f=150):  # a strand of thread gives way: dry snap and a low string
    noise(at_ - .004, at_ + .05, amp * .8, 900, 6000, .003, .04); b = tt(.7); add(at_, amp * .7 * np.sin(2 * np.pi * f * b * (1 - .08 * b)) * np.exp(-b * 9) + amp * .3 * np.sin(2 * np.pi * f * 2.02 * b) * np.exp(-b * 14))
def gelap(at_, amp): dentum(at_, amp, 62); puff(at_ - .05, .3, amp * .35, 700)  # a dark bubble settles on the thread
# 1 the name goes to dust, returns, and light runs around the earth. No sound imitates the azan.
noise(0, BB[2], .008, 120, 700, .4, .5, .6); a_, b_ = C['hilang']; debu(a_, b_ - a_ + .3, .075); a_, b_ = C['balik']; debu(a_, b_ - a_, .045); cahaya(b_ - .25, 74, .055)
for i, m_ in enumerate([62, 66, 69, 74]): dentum(C['azan'][0] + .42 * i, .05, 60); nota(C['azan'][0] + .42 * i, m_, .035)
puff(C['azan'][0], 2.2, .035, 1200)
# 2 desert night: wind, crickets far away; the bubbles land, two strands break, one holds
angin(BB[2], BB[3], .022, .5, .6); jangkrik(BB[2] + .3, BB[3] - .8, .004, lambda x: 1)
gelap(C['buih'][0] + .28, .06); gelap(C['buih'][1] + .28, .06); gelap(C['buih'][2] + .3, .11); tegang(C['putus'][0], .10, 165); tegang(C['putus'][1], .11, 140); noise(C['lupa'], C['lupa'] + 1.0, .012, 1200, 5000, .2, .6, .8)
[nota(C['turun'] + .12 * i, m_, .03) for i, m_ in enumerate([62, 69, 74])]
# 3 dawn. Nothing on top of the verse
puff(BB[3] - .4, .9, .05, 1500); cahaya(BB[3] - .02, 62, .045); angin(BB[3], BB[4], .010, .5, .5)
# 4 river of light; a soft note for each card
puff(BB[4] - .3, .8, .045, 1700); water(BB[4], BB[5], .013, .9, .8, 12); [cahaya(x + .05, m_, .034) for x, m_ in zip(C['kad'], [69, 71, 74])]
# 5 quiet hall
noise(BB[5], BB[6], .006, 90, 500, .5, .5, .3); [nota(x, m_, .032) for x, m_ in [(C['syukur'], 66), (C['ikhlas'], 69), (C['hanya'], 74)]]
# 6 the strings of the mockery are cut, the bubbles fall apart, the thread rings whole
angin(BB[6], BB[7], .012, .4, .4); c_ = C['potong']
[noise(c_ + d - .004, c_ + d + .05, a_, 1200, 7000, .003, .04) for d, a_ in [(.02, .07), (.14, .05), (.22, .05)]]; puff(c_ + .38, .9, .07, 1300); [nota(c_ + .3 + .07 * i, m_, .034) for i, m_ in enumerate([62, 69, 74])]
# 7 before sunrise: sandals on the path, birds; the last bubbles go
jangkrik(BB[7], C['nilai'] + 1, .004, lambda x: 1); jalan(BB[7] + .15, BB[8] - .1, .98, .045, .55); jalan(BB[7] + .32, BB[8] - .1, 1.05, .03, .55); puff(C['nilai'] + .2, 1.0, .045, 1400)
for x, f in [(C['nilai'] + 1.6, 3000), (C['nilai'] + 3.3, 3400), (C['kira'] + .5, 3150)]: kicau(x, .010, f)
[nota(x + .1, m_, .034) for x, m_ in [(C['kira'], 69), (C['sujud'], 71), (C['bersyukur'], 74)]]
# 8 morning at the mosque; the ringgit falls
kicau(BB[8] + .8, .012); kicau(BB[8] + 2.0, .010, 3400); cahaya(BB[8] + .2, 62, .035)
D = C['rm']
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
