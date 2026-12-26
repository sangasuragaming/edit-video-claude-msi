"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP20).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(20)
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
# storyboard: closed eyes in babak 1, so the bed is very low until the eyes open; low again under the ayah
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']
music /= np.abs(music).max()
g = np.interp(t, [0, CUE['kira'][0], CUE['buka'], CUE['buka'] + 1.5, BB[2], BB[3], BB[3] + 1.2, BB[4], BB[4] + 1.5, CUE['malap'], CUE['malap'] + 1, BB[5], BB[6], BB[7], CUE['temu'][1], BB[8] + 1, CUE['satu'][0], CUE['satu'][1], BB[10], BB[10] + 2, DUR - 3, DUR], [.3, .16, .16, .85, .75, .75, .5, .5, .75, .7, .4, .7, .85, .8, 1.0, .8, .6, 1.0, .8, 1.2, 1.2, .25])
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
# 1 closed eyes: almost nothing, one soft tone for each count; eyes open to birds and a light wind
puff(C['pejam'][0], 1.0, .05, 700); [nota(x, m_, .055) for x, m_ in zip(C['kira'], [62, 62, 62])]
puff(C['buka'], 1.3, .10, 2400); [nota(C['buka'] + .1 + .1 * i, m_, .045) for i, m_ in enumerate([62, 69, 74, 78])]; angin(C['buka'], BB[2] + .2, .03, .8, .5)
for i, x in enumerate(np.arange(C['buka'] + .8, BB[2] - .4, 1.4)): kicau(x, .022, 2900 + 260 * (i % 3))
for x, m_ in zip(C['sinar'], [74, 78, 81]): cahaya(x, m_, .035)
# 2 the line draws three icons
a_, b_ = C['garis']; noise(a_, b_, .018, 2500, 8000, .4, .6, .4); [cahaya(a_ + (b_ - a_) * k, m_, .045) for k, m_ in [(.32, 74), (.62, 78), (.92, 81)]]
# 3 no effects on the ayah. 4 three niches light up, then a low tone as they dim
for x, m_ in zip(C['nyala'], [69, 74, 78]): puff(x - .1, .5, .05, 1500); cahaya(x, m_, .05)
nota(C['malap'] + .2, 50, .07); nota(C['malap'] + .3, 53, .04)
# 5 streams into the book, pages turn
noise(C['alir'][0], BB[6], .016, 2200, 7500, .8, .6, .5); cahaya(C['alir'][1], 74, .05); f_ = at(5, 'belajar')
for x in (f_ - .8, f_ - .1, f_ + .7): kertas(x, .55, .05)
# 6 land, sea and stars rise out of the pages
T_ = C['timbul']; kertas(T_[0] - .2, .7, .06); puff(T_[0] - .2, .7, .07, 1600); puff(T_[1], 1.0, .09, 900); ombak(T_[1], BB[7], .035, .8, .8)
[nota(T_[2] + .14 * i, m_, .035) for i, m_ in enumerate([74, 78, 81, 86, 90])]
# 7 sunrise by the sea; joints; six lights on six words; they meet on the mat
ombak(BB[7], BB[8], .032, .8, .6)
for i, x in enumerate(np.arange(BB[7] + 1.0, C['enam'][0], 1.9)): kicau(x, .018, 2900 + 260 * (i % 3))
[nota(C['sendi'] + .07 * i, 74 + [0, 4, 7][i % 3], .014) for i in range(13)]
for x, m_ in zip(C['enam'], [62, 66, 69, 74, 78, 81]): cahaya(x, m_, .045)
puff(C['temu'][0], 1.4, .07, 2200); [nota(C['temu'][1] + .08 * i, m_, .05) for i, m_ in enumerate([62, 69, 74, 78, 81])]
# 8 phone face down, mushaf opened, slow steps with a walking stick
tok(C['telefon'][1] - .05, .12, 150); a_, b_ = C['mushaf']; kertas(a_ + .3, min(1.2, b_ - a_), .05, 900, 6000); a_ = C['S8'][1]; jalan(a_, BB[9], .55, .05); [tok(x, .05, 420) for x in np.arange(a_ + .4, BB[9] - .1, 2 * np.pi / (5.2 * .55))]; [kicau(a_ + .6 + 1.5 * i, .016, 3000) for i in range(2)]
# 9 two swipes, then stillness; three lights become one
for x in (BB[9] + .15, BB[9] + .95): puff(x, .35, .05, 2600)
for x, m_ in zip(C['tiga'], [74, 78, 81]): cahaya(x, m_, .045)
puff(C['satu'][0], 1.6, .05, 1800); [nota(C['satu'][1] + .06 * i, m_, .05) for i, m_ in enumerate([62, 69, 74, 78])]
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
