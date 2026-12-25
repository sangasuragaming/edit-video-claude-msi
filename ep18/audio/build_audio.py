"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP18).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(18)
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
# storyboard: the hook has only the well; a quiet bed from the ayah on, silence before the answer (babak 7), low in the drought, up for the full bucket
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']; S0, S1 = CUE['senyap']
music /= np.abs(music).max()
g = np.interp(t, [BB[2] + .3, BB[2] + 3, BB[3], BB[3] + 1.5, CUE['pancar'] - .3, CUE['pancar'] + 1.2, BB[5], BB[5] + 1.5, BB[6], BB[6] + 1.5, S0 - .5, S0 + .15, S1 + .1, S1 + 1.6, CUE['DRY'] - .3, CUE['DRY'] + 1, BB[10], BB[10] + 2, BB[12], BB[12] + 2, DUR - 3, DUR], [0, .35, .5, .4, .4, .9, .8, .55, .55, .9, .8, 0, 0, 1.0, .8, .4, .45, .75, .8, 1.2, 1.2, .25])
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
def derit(a0, b0, amp, rate=5.5):  # rope over a wooden wheel
    x = a0
    while x < b0: engsel(x, x + .16, amp * (.6 + .4 * rng.random())); x += 1 / rate * (.85 + .3 * rng.random())
def angin(a0, b0, amp, fi=.6, fo=.6): noise(a0, b0, amp, 180, 900, fi, fo, .55); noise(a0, b0, amp * .35, 2200, 7000, fi, fo, .6)
def titik(a0, b0, amp, rate):
    for x in a0 + rng.random(int((b0 - a0) * rate)) * (b0 - a0): drop(x, amp * (.4 + .6 * rng.random()))
def kicau(at_, amp, f=3100):  # far bird call
    for d, q in [(0, 1), (.13, 1.12), (.27, .94)]: b = tt(.1); add(at_ + d, amp * np.sin(2 * np.pi * (f * q * b + 1500 * b * b)) * np.sin(np.pi * b / .1) ** 2)
C = CUE
# 1 bucket down, dry knock on the bottom, up again; 2 water seeps away, then comes
derit(C['turun'], C['cecah'] - .2, .05, 4.5); tok(C['cecah'], .30, 105); tok(C['cecah'] + .17, .14, 135); derit(C['tarik'], C['kosong'], .06, 8); tok(C['kosong'] + .05, .12, 210); noise(C['kosong'] + .1, C['kosong'] + 1.1, .035, 2500, 8000, .1, .6); angin(0, BB[2] + 1, .035, .5, 1.5)
a_, b_ = C['resap']; water(a_ - 1.2, b_, .035, .5, 1.0, 8, 250, 1500); water(C['alir'], BB[3], .05, .4, .5)
# 3 wind over the valley; 4 the spring, birds, the caravan
angin(BB[3], C['pancar'] + .5, .10); puff(C['pancar'] - .05, 1.1, .16, 1500); water(C['pancar'], BB[5], .085, .35, .5, 30)
for i, x in enumerate(np.arange(BB[4] + .5, BB[5] - .5, 1.7)): kicau(x, .022, 2900 + 260 * (i % 3))
x = C['pancar'] + .9
while x < C['henti']: ping(x, 1240 + 70 * rng.random(), .010, 9); tapak(x + .1, .04); x += .42
# 5 water sinks, the rope runs out; 6 the stream, hands; 7 everything stops, then one tone
a_, b_ = C['turun5']; water(BB[5], a_ + 1.0, .03, .3, .8, 6, 250, 1500); noise(a_, b_ + .4, .045, 120, 700, .5, .8, .3); titik(a_ + .8, b_ + 2, .03, 5); derit(C['hulur'], C['hulur'] + .85, .06, 8); tok(C['hulur'] + .9, .16, 120)
water(BB[6], BB[7] + .15, .075, .35, .12, 26); puff(C['cedok'] - .15, .5, .09, 2200); titik(C['cedok'] + .3, BB[7], .06, 9)
[nota(S1 + .12 * i, m_, .06) for i, m_ in enumerate([50, 62, 69, 74])]; angin(S0, BB[8], .018, .5, .5)
# 8 prints in the sand, dry well; 9 clouds without rain
angin(BB[8], BB[9] + .3, .09); [tapak(x, .06) for x in np.arange(BB[8] + .3, C['DRY'] - .2, .55)]; engsel(C['DRY'] + .5, C['DRY'] + 1.1, .035); engsel(C['DRY'] + 1.7, C['DRY'] + 2.2, .028)
angin(BB[9], BB[10], .05); a_, b_ = C['turun9']; noise(a_, b_, .04, 120, 700, .4, .6, .3); titik(a_ + .3, b_, .03, 4)
# 10 crickets, thirty ticks, a soft tone on the thirtieth; 11 water into a glass, page
jangkrik(BB[10], BB[11], .008, lambda q: np.interp(q, [BB[10], BB[10] + 1, BB[11] - .5, BB[11]], [0, 1, 1, 0])); k0, k1 = C['kira']
for i in range(30): tik(k0 + (k1 - k0) * i / 30, .035 if i < 29 else .06)
nota(k1, 74, .05); [nota(C['tigaPuluh'] + .09 * i, m_, .05) for i, m_ in enumerate([62, 69, 74, 78])]
a_, b_ = C['tuang']; tuang(a_, b_ - a_, .10); water(a_, b_, .03, .1, .2, 22); glass(b_ + .5, .014)
jangkrik(C['MLM'], BB[12], .008, lambda q: np.interp(q, [C['MLM'], C['MLM'] + .4, BB[12] - .5, BB[12]], [0, 1, 1, 0])); kertas(C['buka'][0], 1.25, .05)
# 12 the bucket comes up full; the coin
derit(C['penuh'] - .2, C['penuh'] + 1.2, .05, 6); water(BB[12], C['TAB'], .05, .3, .5, 18); titik(C['penuh'] + .2, C['penuh'] + 2.4, .07, 8); puff(C['TAB'] - .3, .8, .08, 1800); D = C['rm']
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
