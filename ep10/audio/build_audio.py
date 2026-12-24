"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP10).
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
# storyboard: no music in the hook; soft pad from babak 2, stops before babak 5; one long tone from babak 10, full pad from babak 11
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']
music /= np.abs(music).max()
drone = np.zeros(N)
for m_, a_ in [(50, 1), (57, .5), (62, .35)]: f_ = note(m_); drone += a_ * (np.sin(2 * np.pi * f_ * t) + .4 * np.sin(4 * np.pi * f_ * 1.001 * t + 1)) * (1 + .1 * np.sin(2 * np.pi * .11 * t + m_))
drone = reverb(lowpass(drone, 1200)); drone /= np.abs(drone).max()
g = env(BB[2] + .8, BB[5] - .1, 2, 1.4) * .85 + env(BB[11] - .4, DUR, 2.2, 3) * 1.2
music = .15 * music * g + .1 * drone * env(BB[10] + .1, BB[11] + 1.2, 1.6, 1.6)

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
# 1 one camera click, then dry wind once the phone is down
S0 = CUE['shutter']; noise(S0, S0 + .03, .3, 1200, 8000, .001, .025); tok(S0, .2, 420); noise(S0 + .07, S0 + .11, .24, 900, 6500, .001, .035); tok(S0 + .07, .16, 300)
noise(CUE['low'] + .2, BB[2] + .8, .17, 180, 1500, .9, .9, .5); noise(CUE['low'] + .4, BB[2] + .5, .035, 2500, 8000, .8, .7, .6)
# 2 time runs back (soft swell), rain; it thins out under babak 3 and stops in babak 4. No effect sound on the five objects.
puff(CUE['rewind'], 1.7, .07, 2400); rainbed(CUE['rain'], BB[3] + 1.2, .085, 1.0, 1.6); rainbed(BB[3] - .6, CUE['layu'] + .4, .034, 1.6, 3.0)
# 6 brittle straw: clusters of tiny cracks
for c in CUE['crush']:
    noise(c, c + .5, .07, 2200, 9000, .06, .35)
    for x in c + np.sort(rng.random(26)) ** 1.3 * .6: b = tt(.02); add(x, (.05 + .13 * rng.random()) * lowpass(rng.standard_normal(len(b)), 7000) * np.exp(-b * (260 + 300 * rng.random())))
# 7 and 11 footsteps, faster and faster
for l, a_ in [(CUE['step7'], .2), (CUE['step11'], .2)]:
    for i, x in enumerate(l): step(x, a_ * (.8 + .2 * (i % 2)) * (.8 + .4 * i / len(l)))
noise(BB[7], BB[8], .03, 150, 900, 1.2, .5, .4)
# 8 storm: wind, rain, distant thunder; it dies down into babak 9
noise(BB[8], BB[9] + 1.6, .12, 90, 850, .8, 2.0, .45); rainbed(BB[8], BB[9] + 1.2, .05, .8, 1.8)
for i, x in enumerate(CUE['thunder']):
    b = tt(3.6); r_ = lowpass(rng.standard_normal(len(b)), 110) * (np.clip(b / .25, 0, 1) * np.exp(-b * 1.0)) * (1 + .5 * np.sin(2 * np.pi * 1.7 * b + i)); add(x, r_ / np.abs(r_).max() * [.26, .17, .22][i])
# 9 the last drop
drop(CUE['drop'], .26)
# 12 wipe, scan chime, the light opens, doors
puff(BB[12] - .35, .7, .06, 2500); D = CUE['scan']; ping(D, 1568, .11, 7); ping(D + .11, 2093, .1, 6)
puff(D + .2, 1.2, .06, 2200)
for i, f in enumerate([1046, 1318, 1568, 2093]): ping(D + .55 + i * .1, f, .035, 3)
tok(CUE['open'], .08, 140); puff(CUE['open'], 1.3, .04, 900)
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
