"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP11).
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
# storyboard: no music until babak 7; there one long tone, then a soft pad that grows into the CTA
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']
music /= np.abs(music).max()
drone = np.zeros(N)
for m_, a_ in [(50, 1), (57, .5), (62, .35)]: f_ = note(m_); drone += a_ * (np.sin(2 * np.pi * f_ * t) + .4 * np.sin(4 * np.pi * f_ * 1.001 * t + 1)) * (1 + .1 * np.sin(2 * np.pi * .11 * t + m_))
drone = reverb(lowpass(drone, 1200)); drone /= np.abs(drone).max()
g = env(BB[8] - .5, BB[10] + .3, 2.5, 1.5) * .6 + env(BB[11] + .8, BB[13] + .8, 3, 2) * .8 + env(BB[13] - .6, DUR, 2, 3) * 1.2
music = .15 * music * g + .12 * drone * env(BB[7] + .3, BB[8] + 1.8, 2.2, 2)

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
# 1 low engine hum and the tick of one degree
def engine(a0, b0, amp, f0, f1, fi, fo, curve=2):  # turbine: rumble plus a few drifting partials, pitch rising f0 -> f1
    b = tt(b0 - a0); u = b / b[-1]; f_ = f0 + (f1 - f0) * u ** curve; ph = 2 * np.pi * np.cumsum(f_) / R; x = np.sin(ph) + .6 * np.sin(2.01 * ph + 1) + .35 * np.sin(3.02 * ph + 2) + .12 * np.sin(8.1 * ph)
    r_ = lowpass(rng.standard_normal(len(b)), 260); h_ = lowpass(rng.standard_normal(len(b)), 1500); x = x / 2.2 + 1.1 * r_ / np.abs(r_).max() + .3 * h_ / np.abs(h_).max(); return x * amp * np.clip(b / fi, 0, 1) * np.clip((b0 - a0 - b) / fo, 0, 1), u
def tik(at_, amp): b = tt(.09); x = np.sin(2 * np.pi * 2350 * b) * np.exp(-b * 95) + .7 * np.sin(2 * np.pi * 3720 * b) * np.exp(-b * 140); add(at_, x * amp); tok(at_, amp * .45, 520)
add(0, engine(0, BB[2] + .1, .17, 78, 78, .25, .3)[0]); tik(CUE['tik'], .5)
# 2 comfortable cabin hum
add(BB[2] - .1, engine(BB[2] - .1, BB[3] + .1, .085, 96, 96, .3, .3)[0]); noise(BB[2], BB[3], .022, 200, 2200, .3, .3)
# 3 the counter: fast ticks that stop exactly on 100 km
add(BB[3] - .1, engine(BB[3] - .1, BB[4] + .1, .07, 78, 82, .3, .3)[0]); K0, K1 = CUE['kira']
for n in range(4, 101, 4): # same ease in-out as the counter on screen
    q = n / 100; u = (q / 4) ** (1 / 3) if q < .5 else 1 - ((1 - q) * 2) ** (1 / 3) / 2; tok(K0 + (K1 - K0) * u, .075 if n < 100 else 0, 900, 0)
tik(K1, .34)
# 4 engine louder and louder, then silence at once
x, u = engine(BB[4] - .1, CUE['mati'], .30, 82, 176, .25, .012); add(BB[4] - .1, x * (.32 + .68 * u ** 1.5)); noise(CUE['laju'], CUE['mati'], .07, 500, 4200, 1.6, .012)
# 5 and 6: no effect sound at all. 7: only the long tone.
# 9 radar ping, gone once the footprints appear
for x in CUE['ping']: ping(x, 1180, .15, 3.6); ping(x + .32, 1180, .035, 4)
noise(CUE['tapak'], BB[10], .025, 300, 1800, .8, .5, .6)
# 10 notifications closer and closer, all stopping together
for i, x in enumerate(CUE['noti']): f_ = [1318, 1568, 1174][i % 3]; b = tt(.16); add(x, (.05 + .05 * i / len(CUE['noti'])) * np.exp(-b * 26) * (np.sin(2 * np.pi * f_ * b) + .4 * np.sin(4 * np.pi * f_ * b))); 
# 11 phone laid down, cover turned, and the tick of babak 1 when the lines meet
tok(CUE['letak'], .26, 120); puff(CUE['buka'] + .1, .9, .045, 3200); tok(CUE['buka'] + 1.1, .1, 150, 0); tik(CUE['temu'], .5)
# 12 one soft note per light, up the D major pentatonic
for x, m_ in zip(CUE['titik'], [62, 64, 66, 69, 71, 74, 76, 78, 81, 86]): b = tt(2.2); f_ = note(m_); add(x, .075 * np.clip(b / .012, 0, 1) * np.exp(-b * 2.6) * (np.sin(2 * np.pi * f_ * b) + .25 * np.sin(4 * np.pi * f_ * b)))
# 13 the coin drops into the box
D = CUE['syiling'] + .3; ping(D, 2637, .17, 9); ping(D + .07, 3520, .11, 11); ping(D + .16, 2960, .07, 12); tok(D + .05, .12, 230)
for i, f in enumerate([1046, 1318, 1568, 2093]): ping(D + .45 + i * .1, f, .03, 3)
wet = reverb(sfx, 1.4, .16); dry = t < BB[5] + .2; sfx = np.where(dry, sfx, wet)  # no reverb tail in the hook: the engine stops dead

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
