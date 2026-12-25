"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP14).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(14)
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
# storyboard: no music in babak 1-3; a soft pad from babak 4; voice only while the At-Tur card is up; a little louder in the CTA, then out
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']; K5 = CUE['kad5']
music /= np.abs(music).max()
g = np.interp(t, [BB[4] + .6, BB[4] + 4, K5 - .9, K5, BB[6] + .3, BB[6] + 2.5, BB[8], CUE['syurga'], CUE['satu'], CUE['satu'] + 1, BB[9], BB[11], BB[11] + 2.5, DUR - 3, DUR], [0, .6, .5, 0, 0, .55, .5, .55, .7, 1.0, .7, .75, 1.2, 1.2, .25])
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
# 1 ceiling fan (whoosh of three blades, faint hum) under the hook; it fades before the ayah
b = tt(BB[3] - .3); w = lowpass(rng.standard_normal(len(b)), 620) - lowpass(rng.standard_normal(len(b)), 120); w /= np.abs(w).max(); fan = w * (.45 + .55 * (.5 + .5 * np.sin(2 * np.pi * 3.1 * b)) ** 2) + .05 * np.sin(2 * np.pi * 100 * b); add(0, .085 * fan * np.clip(b / .4, 0, 1) * np.interp(b, [0, BB[2] - .2, BB[2] + .5, BB[2] + 1], [1, 1, .15, 0]))
engsel(CUE['pintu'] + .35, CUE['tutup'] - .1, .035); kaca(CUE['tutup'], .26)
# 2 one iron clang, then nothing
T = CUE['rantai'] + .1
for f_, a_, d_ in [(412, 1, 3.2), (987, .7, 4), (1530, .45, 5), (2280, .3, 7), (3370, .18, 10)]: b = tt(2.2); add(T, .085 * a_ * np.exp(-b * d_) * np.sin(2 * np.pi * f_ * b))
tok(T, .16, 260); tok(T + .09, .07, 420)
# 3: voice only. 4 the card is turned
kertas(CUE['kad'] - .3, .45, .07); tok(CUE['kad'] + .6, .13, 210); noise(CUE['kad'] + .58, CUE['kad'] + .72, .05, 1500, 7000, .005, .1)
# 5 one drop of water, then voice only
T = CUE['titis']; drop(T, .26); b = tt(.5); add(T + .05, .09 * np.sin(2 * np.pi * (420 * b + 520 * b * b)) * np.exp(-b * 11)); drop(T + .21, .06)
# 6 two scrolls
kertas(CUE['gulung1'], .8, .07); G = CUE['gulung2']; kertas(G, 1.45, .1, 900, 7500, 44); tok(G + .52, .1, 160, 0); tok(G + .95, .15, 95, 0); tok(G + 1.42, .1, 240)
# 7 a cool slow wind
b = tt(BB[8] - BB[7]); w = lowpass(rng.standard_normal(len(b)), 1300) - lowpass(rng.standard_normal(len(b)), 260); w /= np.abs(w).max(); add(BB[7], .085 * w * np.clip(b / 1.2, 0, 1) * np.clip((b[-1] - b) / 1.2, 0, 1) * (.6 + .4 * np.sin(2 * np.pi * .28 * b + 4)))
for i, x in enumerate(CUE['sifat']): ping(x, [1568, 1760, 2093][i], .022, 4)
# 8 the small padlock; the two lights meet
tok(CUE['kunci'] - .13, .07, 900); tok(CUE['kunci'], .19, 620); ping(CUE['kunci'], 3100, .03, 26); nota(CUE['satu'], 74, .035); nota(CUE['satu'], 81, .025)
# 9 one soft ting of the glass for each deed, each a little higher
for x, f in zip(CUE['baik'], [1480, 1661, 1976]): denting(x, .075, f)
# 10 the glass door opens, the glass is lifted, water is poured; the pouring runs on into babak 11
b0 = BB[10]; kaca(b0 + .32, .1); engsel(b0 + .4, b0 + 1.1, .03); denting(CUE['ambil'] + .1, .035, 2100); a0, a1 = CUE['tuang']; tok(a0 + .05, .08, 330)
def tuang(x0, x1, amp, f0, f1):  # rising pitch as the glass fills
    water(x0, x1, amp, .12, .3, 34, 500, 5200); b = tt(x1 - x0); f = np.interp(b, [0, x1 - x0], [f0, f1]) * (1 + .05 * np.sin(2 * np.pi * 7 * b)); n = lowpass(rng.standard_normal(len(b)), 30); n /= np.abs(n).max(); add(x0, amp * .5 * np.sin(2 * np.pi * np.cumsum(f) / R) * (.5 + .5 * n) * np.clip(b / .15, 0, 1) * np.clip((x1 - x0 - b) / .15, 0, 1))
tuang(a0 + .2, a1 - .15, .11, 420, 980); denting(CUE['hulur'] + 1.2, .025, 1900); tuang(BB[11] - .35, BB[11] + 2.2, .075, 520, 1040)
# 11 the note goes into the tabung
D = CUE['rm']; noise(D - .25, D + .35, .05, 1800, 7000, .08, .25, .6); tok(D + .42, .12, 170)
for i, f in enumerate([1046, 1318, 1568, 2093]): ping(D + .55 + i * .1, f, .032, 3)
sfx = reverb(sfx, 1.0, .12)
for a_, z_ in [(BB[3], BB[4]), (K5, BB[6])]: sfx *= 1 - np.clip((t - a_ - .1) / .4, 0, 1) * np.clip((z_ - t) / .1, 0, 1)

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
