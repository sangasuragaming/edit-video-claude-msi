"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP7).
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
# storyboard: no music in the hook or on the ayat; it enters in babak 7, stays low in 8, stops at the end of 11, returns in 13
off = SC[10][1]
mg = env(at(7, 'Imam'), off, 3.0, 1.2) * (1 - .45 * env(B(8), B(9), 1.0, 1.0)) + env(B(13) + .8, DUR, 2.0, 3.0) * (1 + .3 * env(B(15), DUR, 1.5, 3))
music = music / np.abs(music).max() * .2 * mg

# --- whooshes on wipes, chimes, coin clink
sfx = np.zeros(N)
def puff(at, d, amp, cut):
    a = int(at * R); L = int(d * R); tw = np.arange(L) / L
    x = lowpass(rng.standard_normal(L), cut) * np.sin(np.pi * tw ** .5) ** 2; sfx[a:a + L] += x / np.abs(x).max() * amp
def ping(at, f, amp, dec=6):
    a = int(at * R); L = min(N - a, int(1.5 * R)); tb = np.arange(L) / R
    sfx[a:a + L] += amp * np.exp(-tb * dec) * (np.sin(2 * np.pi * f * tb) + .6 * np.sin(2 * np.pi * f * 2.76 * tb) + .3 * np.sin(2 * np.pi * f * 5.4 * tb))
def noise(a0, b0, amp, lo, hi, fi=.5, fo=.8):
    a, b = int(a0 * R), int(b0 * R); x = rng.standard_normal(b - a); x = lowpass(x, hi) - lowpass(x, lo); tt = np.arange(b - a) / R
    sfx[a:b] += x / np.abs(x).max() * amp * np.clip(tt / fi, 0, 1) * np.clip((b0 - a0 - tt) / fo, 0, 1)
def coin_(at_, amp, f=2300): ping(at_, f, amp, 14); ping(at_ + .035, f * 1.27, amp * .7, 16)
for k in [2, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16]: puff(B(k) - .35, .7, .06, 2500)
# 1 heartbeat, faster once the coins are gone; coins fall
lose = at(1, 'hilang') - .1; hb = .12
while hb < B(2) - .2:
    for d_, a_ in [(0, .34), (.2, .22)]:
        i = int((hb + d_) * R); L = int(.22 * R); tb = np.arange(L) / R; sfx[i:i + L] += a_ * np.exp(-tb * 20) * np.sin(2 * np.pi * (52 + 40 * np.exp(-tb * 40)) * tb) * 1.5
    hb += .87 if hb < lose else .62
for i in range(5): coin_(lose + .55 + i * .13, .05, 2000 + 170 * i)
# 2-4: no effects while the ayat are read
puff(B(5) + .35, .6, .10, 3800); puff(B(5) + .95, .6, .10, 3800)                       # pages turn
T1 = at(5, 'Allah')
for i, f in enumerate([1318, 1568, 1976, 2349]): ping(T1 + .5 + i * .25, f, .03, 4)      # line of light
ping(at(6, 'Bila'), 740, .035, 6); ping(at(6, 'Bila', 1), 988, .035, 6); puff(SC[5][1], .9, .05, 1200); ping(SC[5][1] + .75, 660, .05, 3)
x = B(7) + .6
while x < B(8) - .4: coin_(x, .035, 2300); coin_(x + .3, .02, 1700); x += .56            # coins in, coins out
noise(B(8), B(9), .035, 30, 160, 1.5, 1.0)                                               # night rumble
for i, f in enumerate([1318, 1568, 2093]): ping(at(9, 'senang') + .1 + i * .1, f, .03, 4)
noise(at(9, 'susah') - .2, B(10), .045, 1200, 7000, 1.0, 1.0)                            # soft rain
def splash(t0, amp):
    noise(t0, t0 + .35 + amp * 3, amp, 300, 4200, .01, .3 + amp * 2.5); i = int(t0 * R); L = int(.3 * R); tb = np.arange(L) / R
    sfx[i:i + L] += amp * 1.2 * np.exp(-tb * 14) * np.sin(2 * np.pi * (260 * tb + 900 * tb ** 2))
splash(at(10, 'mendapati') + .05, .07); splash(at(10, 'dua') - .05, .2)                  # the second one is stronger
noise(at(11, 'Yang') - .2, at(11, 'Yang') + 1.6, .02, 200, 900, .3, .6)                  # door
ping(B(13) + 1.05, 210, .10, 28); noise(B(13) + 1.75, B(13) + 4.2, .06, 500, 3500, .3, .5)   # phone down, sejadah unrolls
T0 = SC[13][0] + .25; TE = at(14, 'milik') - .1
for i in range(5): ping(T0 + (TE - T0) * i / 4 + .1, [523, 587, 659, 784, 1046][i], .05, 3)
for i, f in enumerate([1046, 1318, 1568]): ping(at(14, 'menggenggam') - .1 + i * .12, f, .035, 3)
ping(at(15, 'Tunggu'), 880, .04, 5); T = at(15, 'asingkan')
for a_ in [T - .55, T + .75, T + 1.75]: puff(a_ + .35, .4, .05, 3500)
D = at(16, 'mengalir') - .3 + .38
ping(D, 2100, .12, 9); ping(D + .07, 2650, .08, 8)
for i, f in enumerate([1318, 1568, 1976, 2637]): ping(D + .2 + i * .09, f, .05, 3)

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
