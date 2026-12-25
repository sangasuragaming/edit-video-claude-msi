"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP13).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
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
# storyboard: no music in babak 1; a soft pad once the engine is off; it stops in babak 6 and stays away until babak 9
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']; G0, G1 = CUE['gelap']
music /= np.abs(music).max()
g = np.interp(t, [BB[2] + .9, BB[2] + 3.4, BB[5], G0 - .3, G1 - .2, BB[9] + .3, BB[9] + 3, BB[11], BB[12], BB[13] - .3, BB[13] + 1.2, BB[14], BB[14] + 2, DUR - 3, DUR], [0, .55, .6, .55, 0, 0, .45, .5, .4, .4, .85, .9, 1.2, 1.2, .3])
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
# 1-2 engine, tyres and hot wind; the car slows down and the engine is switched off -> sudden silence
def motor(a0, b0, vt, amp, fi=.15, fo=.12):  # vt: [(time, speed km/h)]
    b = tt(b0 - a0); v = np.interp(b + a0, *zip(*vt)); f = 27 + v * .38 + .5 * np.sin(2 * np.pi * .6 * b); ph = 2 * np.pi * np.cumsum(f) / R
    x = sum(a_ * np.sin(ph * k_ + k_) for k_, a_ in [(1, .5), (2, 1), (3, .45), (4, .6), (6, .3), (8, .16)]) * (1 + .12 * np.sin(ph * .5)); x *= .35 + .4 * v / 90
    n = rng.standard_normal(len(b)); lo = lowpass(n, 420); hi = lowpass(n, 1500) - lowpass(n, 600); road = lo / np.abs(lo).max() * 1.5 + hi / np.abs(hi).max() * .55
    add(a0, amp * (x * .5 + road * (v / 90) ** 1.2) * np.clip(b / fi, 0, 1) * np.clip((b0 - a0 - b) / fo, 0, 1))
def angin(a0, b0, amp, cut=900, fi=.6, fo=.8):
    b = tt(b0 - a0); x = lowpass(rng.standard_normal(len(b)), cut) - lowpass(rng.standard_normal(len(b)), 160); x = x / np.abs(x).max(); add(a0, amp * x * np.clip(b / fi, 0, 1) * np.clip((b0 - a0 - b) / fo, 0, 1) * (.65 + .35 * np.sin(2 * np.pi * .23 * b + 1)))
T1 = CUE['tiba']; OFF = BB[2] + .12
motor(0, OFF, [(0, 90), (T1 - 3.4, 90), (T1 - 1.7, 45), (T1, 0), (OFF, 0)], .16, .25, .06); angin(0, OFF, .09, 1100, .4, .1)
tok(OFF, .22, 74, 0); tok(OFF + .09, .12, 60, 0)
tok(CUE['pintu'], .16, 240); tok(CUE['pintu'] + .05, .1, 120, 0); tok(CUE['kaki'], .22, 95, 0); noise(CUE['kaki'], CUE['kaki'] + .16, .05, 900, 5000, .01, .12)
tok(CUE['sentuh'], .2, 105, 0); noise(CUE['sentuh'] + .15, CUE['angkat'] - .1, .045, 1200, 6000, .15, .3, .5); noise(CUE['angkat'] + .1, CUE['angkat'] + 1.0, .02, 2500, 8000, .05, .7)
# 3: no effect sound
# 4 bottle, running feet and heavy breath, faster and faster, then nothing
b0, b1 = CUE['botol']
for u in np.linspace(0, 1, 13): x = b0 + (b1 - b0) * (1 - np.sqrt(1 - u * .985)); a_ = .10 * (1 - .75 * u); tok(x, a_, 620 + 50 * rng.random()); noise(x, x + .07, a_ * .25, 1500, 7000, .01, .05)
TP = CUE['tapak']
for i, x in enumerate(TP): q = .13 + .1 * i / len(TP); tok(x, q, 78, 0); noise(x - .02, x + .15, q * .55, 700, 4200, .02, .1)
def nafas(a0, d, amp, keluar):
    L = int(d * R); x = rng.standard_normal(L); lo, hi = (500, 2100) if keluar else (1100, 3600); x = lowpass(x, hi) - lowpass(x, lo); e = np.sin(np.pi * np.linspace(0, 1, L) ** (.55 if keluar else 1.3)) ** 1.5; add(a0, amp * x / np.abs(x).max() * e)
x, d = BB[4] + .45, .62; o = 0
while x < TP[-3]: nafas(x, d * .8, .085 + .012 * o, o % 2 == 0); x += d; d = max(.3, d * .93); o += 1
nafas(TP[-1] + .5, .95, .09, True)
# 5 the sack is filled three times, like counting
for i, x in enumerate(CUE['guni']):
    puff(x + .1, .5, .13 + .02 * i, 2400); tok(x + .32, .2, 92 + 12 * i, 0)
    for k in range(10): tok(x + .12 + rng.random() * .35, .03, 700 + 500 * rng.random())
# 7 the wind wipes one track, then the other
for x in CUE['sebab']: puff(x - .1, 1.5, .17, 1000); puff(x + .1, 1.1, .035, 5000)
# 8: no effect sound. 9-10 the engine again; three notifications, each further away
S11 = CUE['simpang']; P12 = CUE['pusing']; motor(BB[9] + .1, BB[13] + .1, [(BB[9], 60), (BB[11] - .1, 58), (S11, 0), (P12 + .5, 0), (BB[13], 26)], .085, .9, .3)
keep = sfx; sfx = np.zeros(N)
for i, x in enumerate(CUE['noti']):
    a_ = [.2, .11, .055][i]
    for d_, f in [(0, 1318), (.1, 1760)]: b = tt(.7); add(x + d_, a_ * np.exp(-b * 8) * (np.sin(2 * np.pi * f * b) + .3 * np.sin(4 * np.pi * f * b) * (1 - .45 * i)))
    s_ = int((x + .85) * R); a = int(x * R); sfx[a:s_] = reverb(sfx[a:s_], .8, .15 + .3 * i)
sfx = keep + sfx
# 11-12 indicator: tik, tok
x = BB[11] + .25
while x < BB[13] - .2: tok(x, .085 if x < BB[12] else .06, 1150); tok(x + .37, .065 if x < BB[12] else .045, 840); x += .74
for x in CUE['papan']: tok(x, .16, 330); ping(x + .03, 784 if x == CUE['papan'][0] else 988, .045, 4)
# 13-14 the tap, then real water for the first time; it stays under the CTA
tok(CUE['paip'] + .05, .07, 900); puff(CUE['paip'], .4, .03, 5000); w0 = CUE['air']; water(w0, BB[14] + 2.6, .085, .12, 1.6, 26); water(BB[14] + 1.2, DUR - .3, .026, 1.2, 1.5, 14)
D = CUE['rm']; noise(D - .25, D + .35, .05, 1800, 7000, .08, .25, .6); tok(D + .42, .12, 170)
for i, f in enumerate([1046, 1318, 1568, 2093]): ping(D + .55 + i * .1, f, .032, 3)
wet = reverb(sfx, 1.2, .12); dry = np.clip((t - OFF) / .02, 0, 1); sfx = sfx * (1 - dry) + wet * dry
for a_, z_ in [(3, 4), (8, 9)]: sfx *= 1 - np.clip((t - BB[a_] - .15) / .3, 0, 1) * np.clip((BB[z_] - t) / .1, 0, 1)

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
