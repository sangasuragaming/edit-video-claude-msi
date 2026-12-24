"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP12).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(12)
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
# storyboard: no music in babak 1-3; a soft pad from babak 4, lower in 6, almost silent in 11, full in the CTA
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']
music /= np.abs(music).max()
g = np.interp(t, [BB[4], BB[4] + 2, BB[6], BB[6] + 1.5, BB[7] - 1, BB[7] + 1, BB[11] - .5, BB[11] + 1.2, BB[12], BB[12] + 2, BB[13], BB[13] + 2, BB[14], BB[14] + 2, DUR - 3, DUR], [0, .6, .6, .38, .38, .55, .55, .1, .1, .4, .4, .7, .8, 1.2, 1.2, .3])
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
# 1-2 drops on wood; from babak 2 every drop lands on a tick of the clock
for x in CUE['titis']: drop(x, .3); tok(x, .1, 300)
for i, x in enumerate(CUE['detik']): tik(x, .17 if i % 2 else .22)
# 3: no effect sound at all
# 4 a coin into a palm; leather dragged off wood
ping(CUE['sedekah'] + .22, 2637, .07, 11); puff(CUE['ambil'] - .05, .5, .07, 2600); tok(CUE['ambil'] - .05, .07, 170)
# 5 water falling into the drain, with a long echo (own bus); quieter under babak 6
keep = sfx; sfx = np.zeros(N); a5 = CUE['longkang'][0]; water(a5, BB[6] + .3, .05, .5, .5, 26, 250, 2600)
for x in np.arange(a5 + .4, BB[6], .37): drop(x + rng.random() * .15, .06)
sfx = keep + reverb(sfx, 2.6, .55); water(BB[6], BB[7] + .7, .035, .6, .9)
# 6 one clear drop on "umur"
drop(CUE['umur'], .5); ping(CUE['umur'] + .02, 1174, .07, 3)
# 7 four taps of glass
for x, f in zip(CUE['ketuk'], [2100, 2360, 2230, 2500]): glass(x, .2, f)
# 8-10 four notes, each higher; together a D major melody
for x, m_ in zip(CUE['isi'], [62, 66, 69, 74]): nota(x, m_ + 12, .13); nota(x, m_, .07)
water(BB[8] - .3, CUE['isi'][0], .03, .3, .3); water(CUE['tuang8'][0], CUE['tuang8'][1], .06, .12, .3)
# 10 wind rises, then dies down before the fourth note has faded
a_, z_ = CUE['angin']; b = tt(z_ - a_ + .5); x = lowpass(rng.standard_normal(len(b)), 620); hw = lowpass(rng.standard_normal(len(b)), 1500) - lowpass(rng.standard_normal(len(b)), 700); x = x / np.abs(x).max() + .3 * hw / np.abs(hw).max(); add(a_, .3 * x * np.clip(b / 1.5, 0, 1) * np.clip((z_ - a_ + .3 - b) / 1.2, 0, 1) * (.7 + .3 * np.sin(2 * np.pi * .7 * b)))
# 12 footsteps in sand
for x in CUE['tapak']: tok(x, .1, 78, 0); noise(x - .02, x + .17, .06, 700, 4200, .03, .11)
# 13 typing, then the message goes out
for i, x in enumerate(CUE['taip']): tok(x, .055 + .015 * (i % 3), 900 + 60 * (i % 4))
puff(CUE['hantar'], .32, .07, 3800)
for d_, f in [(0, 880), (.09, 1318)]: b = tt(.4); add(CUE['hantar'] + d_, .13 * np.exp(-b * 11) * np.sin(2 * np.pi * f * b))
# 14 the water of the cup, strongest on "terus mengalir"; then the coin
w0, w1 = CUE['air14']; water(w0, w1, .06, .3, 1.0, 24); water(at(14, 'terus') - .3, w1, .06, .4, .9, 22)
D = CUE['syiling'] + .3; ping(D, 2637, .17, 9); ping(D + .07, 3520, .11, 11); ping(D + .16, 2960, .07, 12); tok(D + .05, .12, 230)
for i, f in enumerate([1046, 1318, 1568, 2093]): ping(D + .45 + i * .1, f, .03, 3)
sfx = np.where(t < BB[3], sfx, reverb(sfx, 1.4, .16)); sfx *= 1 - np.clip((t - BB[3]) / .2, 0, 1) * np.clip((BB[4] - t) / .1, 0, 1)  # babak 3 stays silent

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
