"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP6). Run build_vo.py first."""
import json, numpy as np, soundfile as sf, pathlib
R = 44100; DUR = 126.0; N = int(R * DUR); here = pathlib.Path(__file__).resolve().parent; root = here.parent
H = json.load(open(here / 'holds.json')); S = lambda x: x + sum(b for a, b, _ in H if a <= x)
rng = np.random.default_rng(16); t = np.arange(N) / R
def env(a, b, fi, fo): return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)
def lowpass(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (f / cut) ** 4), len(x))
def reverb(x, sec=2.2, mix=.35):
    n = int(R * sec); ir = lowpass(rng.standard_normal(n) * np.exp(-np.arange(n) / R * 3.2), 5000); ir /= np.sqrt((ir ** 2).sum())
    F = 1 << (len(x) + n - 1).bit_length(); return x * (1 - mix) + np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)] * mix * 1.6
note = lambda m: 440 * 2 ** ((m - 69) / 12)
# pad + bells (D - Bm - G - A), enters with babak 5; the darker chords (Bm - G - Em - F#m) carry babak 8-9
A = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]; D = [[47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [40, 47, 52, 55, 59], [42, 49, 54, 57, 61]]
pad = np.zeros(N); bell = np.zeros(N); s = S(33.9) - .4; k = 0
while s < DUR:
    dark = S(58.4) < s < S(77.6); ch = (D if dark else A)[k % 4]; a = int(s * R); b = min(N, int((s + 5.5) * R)); tt = np.arange(b - a) / R; e = np.clip(tt / 1.4, 0, 1) * np.clip((5.5 - tt) / 1.5, 0, 1)
    for m in ch: f = note(m); pad[a:b] += e * (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.003 * tt + 1) + .2 * np.sin(4 * np.pi * f * tt)) / 5
    for j, m in enumerate([ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[3] + 12]):
        o = int((s + j) * R); L = min(N - o, int(2.5 * R))
        if L > 0: tb = np.arange(L) / R; f = note(m); bell[o:o + L] += np.exp(-tb * 2.2) * (np.sin(2 * np.pi * f * tb) + .25 * np.sin(2 * np.pi * f * 2.01 * tb)) * (.2 if dark else .5)
    k += 1; s += 4
music = reverb(lowpass(pad * .8 + bell * .35, 4500)); music /= np.abs(music).max()
g = env(S(33.9) - .4, DUR, 2, 3.5)
g *= 1 - env(S(40.1), S(43.4), .5, .8)                        # silent around kalla
g *= 1 - .6 * env(S(58.4), S(67.2), .8, .8) - .6 * env(S(67.4), S(72.6), .2, .8)   # low under the ayat
g *= 1 - .45 * env(S(88.9), S(93.6), 1, 1.2); g *= 1 + .25 * env(S(107), DUR, 1, 3)
music *= .2 * g
x = np.zeros(N)
def puff(at, d, amp, cut, hp=0):
    a = int(at * R); L = int(d * R); tw = np.arange(L) / L; n = rng.standard_normal(L); y = lowpass(n, cut) - (lowpass(n, hp) if hp else 0); y *= np.sin(np.pi * tw ** .5) ** 2; x[a:a + L] += y / np.abs(y).max() * amp
def ping(at, f, amp, dec=6):
    a = int(at * R); L = min(N - a, int(1.5 * R)); tb = np.arange(L) / R; x[a:a + L] += amp * np.exp(-tb * dec) * (np.sin(2 * np.pi * f * tb) + .6 * np.sin(2 * np.pi * f * 2.76 * tb) + .3 * np.sin(2 * np.pi * f * 5.4 * tb))
def thud(at, amp, f=95, dec=16):
    a = int(at * R); L = int(.4 * R); tb = np.arange(L) / R; x[a:a + L] += amp * np.exp(-tb * dec) * np.sin(2 * np.pi * (f * tb - f * .4 * tb ** 2)) ; puff(at, .07, amp * .5, 1800)
# 1 clock + single coin
for i in range(9): ping(.2 + i * .5, [2100, 1650][i % 2], .03, 70)
ping(1.24, 2500, .11, 7); ping(1.42, 2620, .05, 12)
tt = 1.6; gap = .2
while tt < S(2.78): ping(tt, 2550 + rng.uniform(-60, 60), .028, 26); gap *= .9; tt += max(gap, .035)
ping(S(2.8), 2400, .05, 10)
# 2 coins fill, then quiet; mushaf light
for i in range(26): ping(S(4.3) + i * .072 + .5, rng.uniform(1900, 3100), .026, 16)
puff(S(7.3), 1.5, .02, 900); puff(S(9.75), .8, .04, 3000, 500)
for i, f in enumerate([1175, 1480, 1760, 2349]): ping(S(10.5) + i * .16, f, .02, 3)
# 3 fruit; 4 dry wind, leaves; roots
for i in range(9): ping(S(18.26) + i * .17, [1318, 1568, 1760, 1976, 2349][i % 5], .014, 6)
wind = lowpass(rng.standard_normal(N), 700); wind -= lowpass(wind, 180); x += wind / np.abs(wind).max() * .05 * env(S(27.6), S(33.2), 1, 1.4) * (1 + .4 * np.sin(t * 1.9))
for i in range(5): thud(S(28.6) + i * .28, .03, 140, 30)
for i, f in enumerate([523, 659, 784]): ping(S(31.3) + i * .15, f, .03, 3)
# 5 two stamps
for w in (37.54, 39.04): thud(S(w), .34, 105, 14); puff(S(w), .16, .1, 2600)
# 6-7 tags fall, steps
for w in (47.9, 51.05): ping(S(w), 1400, .03, 20); thud(S(w) + .55, .09, 170, 28)
for i in range(8): thud(S(53.4) + i * .25, .05, 190, 30); ping(S(53.4) + i * .25, 523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][i] / 12), .02, 5)
for i in range(6): thud(S(56.1) + i * .24, .06, 150 - i * 9, 26)
# 8 gentle knocks, curtains
for w in (59.0, 60.6, 62.1, 63.9):
    for j in range(3): thud(S(w) + .1 + j * .27, .075, 210, 34)
for w in (62.9, 64.3, 65.3, 66.2): puff(S(w), .5, .03, 4200, 900)
# 9 paper dragged over the table
thud(S(74.5), .08, 130, 22); puff(S(74.8), .5, .05, 5000, 900); puff(S(75.75), 1.6, .10, 4500, 700); puff(S(76.2), 1.1, .05, 6500, 1500)
# 10 lanes light up, 11 coin, 12 stall, bread, door, bud
for j, w in enumerate((79.4, 82.3)):
    for i in range(6): ping(S(w) + i * .15, ([1318, 1480, 1760, 1976, 2349, 2637] if j == 0 else [988, 1175, 1318, 1480, 1760, 1976])[i], .016, 5)
ping(S(87.35), 2400, .04, 12); puff(S(90.5), 1, .025, 1500)
ping(S(94.1), 2500, .06, 10); puff(S(96.9), .25, .06, 3000, 400); puff(S(95), 1.2, .025, 800)
for i, f in enumerate([1318, 1760, 2349]): ping(S(101.98) + i * .1, f, .04, 4)
# 13 knowledge flows, RM1 drops in the box
for i in range(9): ping(S(103.6) + i * .32, [1318, 1568, 1760, 1976, 2349][i % 5], .012, 4)
d1 = S(107.0) + 1.82; ping(d1, 2100, .12, 9); ping(d1 + .07, 2650, .08, 8)
for i, f in enumerate([1318, 1568, 1976, 2637]): ping(d1 + .2 + i * .09, f, .05, 3)
for b in (35.55, 43.0, 63.2, 84.25, 92.32, 101.05, 111.15): puff(b - .35, .7, .06, 2500)
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]; vo = vo / np.abs(vo).max() * .89
en = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); mix = vo + (music + x) * (1 - .35 * np.clip(en / .05, 0, 1))
mix *= np.clip((DUR - t) / .8, 0, 1); mix /= max(1, np.abs(mix).max() / .97); sf.write(root / 'out' / 'audio_mix.wav', np.stack([mix, mix], 1), R); print('ok', np.abs(mix).max())
