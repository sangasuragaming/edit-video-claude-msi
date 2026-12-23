"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP8).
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
# storyboard: silence in the hook, soft pad from babak 2, off for An-Najm 11, back at the chest as one long note, full from babak 15
music /= np.abs(music).max()
drone = np.zeros(N)
for m_, a_ in [(38, .5), (50, 1), (57, .7), (62, .35)]: f_ = note(m_); drone += a_ * (np.sin(2 * np.pi * f_ * t) + .5 * np.sin(2 * np.pi * f_ * 1.002 * t + 1)) * (1 + .12 * np.sin(2 * np.pi * .11 * t + m_))
drone = reverb(lowpass(drone, 900)); drone /= np.abs(drone).max()
g1 = env(B(2) + .3, B(12) + .2, 3.0, 1.4) * (1 - .4 * env(B(5), B(6), 1, 1)) * (1 - .4 * env(B(8), B(9), 1, 1)) * (1 - .3 * env(B(10), B(11), 1, 1))
music = .15 * music * g1 + .1 * drone * env(at(13, 'peti') - .2, B(15) + 1.5, 2.5, 2.5) + .2 * music * env(B(15) - .3, DUR, 2.5, 3)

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
def creak(at_, d, amp, f0=95, f1=170):   # stick-slip: a pulse train with drifting rate through two resonances
    b = tt(d); u = b / d; rate = f0 + (f1 - f0) * (.5 - .5 * np.cos(2 * np.pi * u * 1.3)) + 14 * np.sin(2 * np.pi * 5 * b); ph = np.cumsum(rate) / R; x = (ph % 1) ** 6 * (.6 + .4 * np.sin(2 * np.pi * 9 * b)); x -= x.mean()
    F = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / R); F *= np.exp(-((q - 780) / 260) ** 2) + .6 * np.exp(-((q - 1650) / 380) ** 2); x = np.fft.irfft(F, len(x)); add(at_, x / np.abs(x).max() * amp * np.sin(np.pi * u) ** .6)
def crickets(a0, b0, amp):
    b = tt(b0 - a0); x = 0
    for f, r_, ph in [(4300, 1.55, 0), (3900, 1.2, .4), (4750, 1.9, .7)]: g = (b * r_ + ph) % 1; x = x + np.sin(2 * np.pi * f * b) * (g < .38) * np.sin(np.pi * np.clip(g / .38, 0, 1)) * (.5 + .5 * np.sin(2 * np.pi * 32 * b))
    add(a0, x * amp / 3 * np.clip(b / 1.5, 0, 1) * np.clip((b0 - a0 - b) / 1.5, 0, 1))
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']
# three knocks open every layer: chest, gate, house door, room door, and the chest lid softest of all
for x in CUE['k1']: tok(x, .62, 92, 0)
for x in CUE['k4']: tok(x, .26, 230)
for x in CUE['k7']: tok(x, .42, 185)
for x in CUE['k11']: tok(x, .36, 210)
for x in CUE['k13']: tok(x, .17, 260)
creak(CUE['gate1'], 1.9, .09); creak(CUE['gate4'] + .1, 1.4, .045); creak(CUE['door'] + .1, 1.4, .05, 70, 130); creak(CUE['room'] + .1, 1.4, .04, 75, 140); creak(CUE['lid'] + .05, 1.5, .05, 110, 200)
L_ = CUE['lampOn']; noise(L_ - .75, L_ - .35, .06, 2500, 9000, .02, .25); puff(L_ - .05, .5, .07, 1400)                 # match, wick
for x, f in zip(CUE['words'], [784, 659, 587, 523]): ping(x, f, .045, 4)                                              # four words light up
puff(BB[3] + .2, 1.2, .05, 900); puff(24.4, 1.5, .05, 900)                                                          # up to the plan and down
for w_, f in [('laman', 880), ('rumah', 988), ('bilik', 1175)]: ping(at(3, w_), f, .03, 5)
ping(at(3, 'ada', 3), 1318, .035, 5)
crickets(BB[4] + .4, BB[7] + 1.5, .035); crickets(BB[10], BB[11], .022); crickets(BB[1] + 5.4, BB[3], .018)
x = CUE['gate4'] + .7
while x < 32.4: noise(x, x + .28, .035, 500, 4200, .04, .2); x += .45                                                # footsteps in grass
noise(BB[6], BB[7], .05, 60, 420, 2.2, 1.0, .5)                                                                     # soft wind, wider
noise(BB[9] - .1, BB[10] + .2, .13, 80, 900, .4, .5, .4)
for c in CUE['clap']: tok(c, .34, 150); noise(c - .02, c + .16, .12, 300, 3000, .005, .14)                           # shutters slam twice
for i, f in enumerate([523, 659, 784, 1046]): ping(CUE['spread'] + i * .32, f, .035, 3)
puff(CUE['flare'] - .12, .75, .13, 1800); noise(CUE['flare'], BB[12], .012, 300, 2200, .3, .6)                        # flame leaps
for i, f in enumerate([784, 988, 1175]): ping(CUE['lid'] + .5 + i * .22, f, .025, 2.5)
ping(at(15, 'Islam') + .75, 587, .05, 4); ping(at(15, 'beriman'), 659, .05, 4); ping(CUE['teras'] + .15, 784, .05, 4); ping(at(15, 'bergantung'), 1175, .06, 3)
x = CUE['sweep'] + .25
while x < BB[17] - .2: noise(x, x + .5, .075, 1500, 7500, .16, .28); x += 1 / 1.55                                   # lidi on the ground
puff(BB[17] - .35, .7, .06, 2500); D = CUE['drop'] + .38
ping(D, 2100, .12, 9); ping(D + .07, 2650, .08, 8)
for i, f in enumerate([1318, 1568, 1976, 2637]): ping(D + .2 + i * .09, f, .05, 3)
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
