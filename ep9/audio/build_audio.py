"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP9).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
B = lambda k: 0 if k == 1 else SC[k - 1][0] - .3
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(13)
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
# storyboard: no music in the hook or on the ayat; soft pad from babak 5, thinner under ayat 7-8 (babak 7-11), off for the doa, back from babak 13
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']
music /= np.abs(music).max()
drone = np.zeros(N)
for m_, a_ in [(38, 1), (45, .5), (50, .5)]: f_ = note(m_); drone += a_ * (np.sin(2 * np.pi * f_ * t) + .6 * np.sin(4 * np.pi * f_ * 1.001 * t + 1)) * (1 + .12 * np.sin(2 * np.pi * .11 * t + m_))
drone = reverb(lowpass(drone, 700)); drone /= np.abs(drone).max()
g = env(BB[5] + .3, BB[7] + .3, 1.5, .8) + env(BB[8] + .2, BB[9] + .6, 1.0, 1.0) * .8 + env(BB[10] - .2, BB[12] + .4, 1.5, 1.6) * .8 + env(BB[13] - .2, DUR, 2, 3) * 1.25
music = .15 * music * g + .11 * drone * env(CUE['dark'], SC[3][1] + .2, 1.2, .5)   # low hum in babak 4, then silence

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
def tok(at_, amp, f=190, wood=1):   # knuckles: short body tone + click; the chest is lower and has no click
    b = tt(.3); c = lowpass(rng.standard_normal(len(b)), 2600 if wood else 500) * np.exp(-b * 160)
    x = np.exp(-b * 26) * np.sin(2 * np.pi * f * b) + .55 * np.exp(-b * 40) * np.sin(2 * np.pi * f * 2.35 * b) * wood + c / np.abs(c).max() * .5; add(at_ - .005, x * amp)
def click(at_, amp, f=2400, body=160):   # latch: two metal ticks over a wooden thud
    for d, k in [(0, 1), (.045, .7)]: ping(at_ + d, f * (1 + d * 3), amp * k, 38)
    tok(at_ + .045, amp * 2.2, body); noise(at_, at_ + .05, amp * .9, 1500, 8000, .002, .04)
def tick(at_, amp): noise(at_ - .002, at_ + .03, amp, 1800, 7000, .001, .025); tok(at_, amp * .8, 620)
# 1 hook: smoke alarm twice, bare feet, everything stops at the touch
for b0 in CUE['beep']: b = tt(.42); add(b0, .13 * np.sign(np.sin(2 * np.pi * 3100 * b)) * np.clip(b / .004, 0, 1) * np.clip((.42 - b) / .01, 0, 1) * .5 + .1 * np.sin(2 * np.pi * 3100 * b) * np.clip(b / .004, 0, 1) * np.clip((.42 - b) / .01, 0, 1))
noise(.0, CUE['touch'], .025, 60, 380, .3, .08); noise(CUE['door'], CUE['feet'] + .3, .045, 200, 1500, .5, .4)
tok(CUE['land'] - .12, .3, 85, 0); tok(CUE['land'], .34, 78, 0)
for x in np.arange(CUE['run'] - .12, CUE['touch'] - .35, .295): tok(x, .3, 88, 0); noise(x, x + .08, .035, 300, 2500, .005, .06)
puff(CUE['touch'] - .3, .36, .05, 1600)
# 2 three locks
noise(CUE['bolt'] - .36, CUE['bolt'], .07, 1200, 5000, .05, .04); click(CUE['bolt'], .13, 1900, 140); click(CUE['lock'], .14, 2900, 260); noise(CUE['gate'] - .7, CUE['gate'], .05, 900, 3800, .2, .05, .4); click(CUE['gate'], .15, 1500, 120)
# 5 lamp switch, page; 6 sejadah, phone face down
click(CUE['lamp'], .06, 3200, 420); noise(CUE['page'] - .7, CUE['page'] - .02, .13, 1800, 8500, .3, .25)
for x, a_ in [(CUE['mat1'], .13), (CUE['mat2'], .09)]: noise(x - .05, x + .75, a_, 250, 2600, .12, .5)
tok(CUE['phone'], .24, 170); tok(CUE['phone'] + .05, .08, 260)
# 7 the clock ticks until "jangan"; 8 it starts again on "sekarang"
x = BB[7] + 1.0
while x < CUE['stop'] - .05: tick(x, .13); x += 1
x = CUE['go']
while x < BB[9] - .1: tick(x, .2); x += 1
ping(CUE['go'], 587, .05, 3); ping(CUE['go'], 880, .03, 3)
# 9 water only until the ayah starts (no effect under the ayah)
noise(CUE['tap'], at(9, 'Wahai') + .2, .07, 500, 6500, .15, .8)
# 10 milk on steel, squirt by squirt, thinning to one drop
x = BB[10] + .15; T1 = CUE['thin'] + .8
while x < T1:
    k = min(1, max(0, (x - at(10, 'susu')) / (T1 - at(10, 'susu')))); noise(x, x + .3, .085 * (1 - .85 * k), 900 - 300 * k, 6000 - 2500 * k, .04, .2); ping(x + .03, 1150 - 25 * (x - BB[10]), .012 * (1 - k), 9); x += .37
def drop(at_, amp):
    b = tt(.22); f_ = 620 + 900 * (b / .22) ** .6; add(at_, amp * np.sin(2 * np.pi * np.cumsum(f_) / R) * np.exp(-b * 20))
drop(CUE['drops'][0], .16); drop(CUE['drops'][1], .24)
# 13 light switches; 14 birds of early morning
for x in CUE['sw']: click(x, .1, 2600, 330)
def bird(at_, f0, n, amp, up=1):
    for i in range(n): b = tt(.11); u = b / .11; f_ = f0 * (1 + up * .22 * np.sin(np.pi * u) + .03 * i); add(at_ + i * .15, amp * np.sin(np.pi * u) ** 1.5 * np.sin(2 * np.pi * np.cumsum(f_) / R))
for x, f_, n_, a_, u_ in [(.35, 3300, 3, .045, 1), (1.5, 2700, 2, .03, -1), (2.35, 3700, 4, .035, 1), (3.1, 3000, 2, .05, -1), (3.75, 3400, 5, .05, 1), (4.7, 2600, 3, .04, -1), (5.35, 3600, 3, .04, 1), (7.8, 3100, 3, .025, 1), (9.0, 3500, 4, .025, -1)]: bird(BB[14] + x, f_, n_, a_, u_)
puff(CUE['touch2'] - .35, .5, .04, 1500)
puff(BB[15] - .35, .7, .06, 2500); D = CUE['drop'] + .2
ping(D, 2100, .12, 9); ping(D + .07, 2650, .08, 8)
for i, f in enumerate([1318, 1568, 1976, 2637]): ping(D + .2 + i * .09, f, .05, 3)
click(CUE['open'] - .05, .05, 1800, 150); puff(CUE['open'], 1.2, .05, 900)
sfx = reverb(sfx, 1.4, .16)

# --- voiceover
vo_path = root / 'out' / 'vo.wav'
vo, _ = sf.read(vo_path); vo = vo[:N]; vo = np.pad(vo, (0, N - len(vo)))
vo = vo / np.abs(vo).max() * .89
bed = music + sfx
envv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .35 * np.clip(envv / .05, 0, 1)
air = lowpass(rng.standard_normal(N), 900); mix = vo + bed * duck + air / np.abs(air).max() * .006  # room tone, so the silent holds do not sound like a dropout
mix *= np.clip((DUR - t) / .8, 0, 1)
mix = mix / max(1, np.abs(mix).max() / .97)
sf.write(root / 'out' / 'audio_mix.wav', np.stack([mix, mix], 1), R)
print('ok', mix.min(), mix.max())
