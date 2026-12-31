"""Sound bed of EP40 Berhenti di tangan kita, mixed under the voiceover -> out/audio_mix.wav.
Small things, wind, rain and sea only: no music, no recitation, no call to prayer. When time stops (babak 2) nothing is heard at all; it starts again in babak 17.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4040); t = np.arange(N) / R

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R)
    X *= 1 / (1 + (f / hi) ** 4) * (1 - 1 / (1 + (f / lo) ** 4)); return np.fft.irfft(X, len(x))
def noise(n, lo, hi): x = band(rng.standard_normal(n), lo, hi); return x / np.sqrt((x ** 2).mean())
def env(K): return np.interp(t, [k for k, _ in K], [v for _, v in K])  # keys (time, level)
bed = np.zeros((N, 2))
def add(at_, x):  # x: (n, 2)
    a = max(0, int(at_ * R)); x = x[:max(0, N - a)]; bed[a:a + len(x)] += x

# ---------------------------------------------------------------- wind: a low breath and a leafy hiss that swell slowly, different left and right
def angin(level):
    out = np.zeros((N, 2)); lo, hi = noise(N, 140, 620), noise(N, 1700, 6200)
    for ch in (0, 1):
        g = np.interp(t, np.arange(0, DUR + 2, 1.7), .55 + .45 * rng.random(len(np.arange(0, DUR + 2, 1.7)))); g = np.clip(g, 0, 1) ** 1.5
        out[:, ch] = (.65 * lo + .35 * noise(N, 140, 620)) * g + .26 * (.5 * hi + .5 * noise(N, 1700, 6200)) * g ** 1.6
    return out * level[:, None]
# ---------------------------------------------------------------- the night: crickets in short trills, near and far
def jangkrik(level):
    out = np.zeros((N, 2)); idx = np.flatnonzero(level > 1e-5)
    if not len(idx): return out
    for f, per, ph, pan, k in ((4150, .62, 0, .30, 1.), (4620, .83, .3, .72, .8), (3880, 1.27, .5, .55, .45), (5100, 1.9, .9, .15, .3)):
        x = idx[0] / R + ph
        while x < idx[-1] / R:
            a = int(x * R); g = level[min(a, N - 1)]
            if g > 1e-5:
                n = min(int(.24 * R), N - a); b = np.arange(n) / R; y = g * k * (.7 + .3 * rng.random()) * np.sin(2 * np.pi * f * b) * np.sin(np.pi * b / .24) * (.5 + .5 * np.sin(2 * np.pi * 38 * b)) ** 2; out[a:a + n, 0] += y * (1.2 - pan); out[a:a + n, 1] += y * (.2 + pan)
            x += per * (.92 + .16 * rng.random())
    return out

# ---------------------------------------------------------------- single sounds
pan2 = lambda y, pan: np.stack([y * (1.2 - pan), y * (.2 + pan)], 1)
def ketuk(at_, amp, f=190, pan=.4, keras=.5):  # one thing set on another
    n = int(.28 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b + k) * np.exp(-b * d) for k, g, d in ((1, 1., 26), (1.72, .6, 38), (2.9, .35, 60), (5.1, .22 * keras, 95))) + keras * .5 * noise(n, 500, 3200) * np.exp(-b * 130); y *= np.clip(b / .0012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def klik(at_, amp, pan=.5, f=2600):  # plastic: a plug, a button
    n = int(.05 * R); b = np.arange(n) / R; y = noise(n, 1200, 7000) * np.exp(-b * 210) + .6 * np.sin(2 * np.pi * f * b) * np.exp(-b * 160); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def tiup(at_, d, amp, lo, hi, puncak=.4):  # one breath of air
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.6, ((1 - u) / (1 - puncak)) ** 1.8); add(at_, np.stack([noise(n, lo, hi) * e, noise(n, lo, hi) * e], 1) * amp)
def kain(at_, d, amp, pan=.5, kasar=1., puncak=.45):  # cloth that moves: a soft hiss broken into many small folds
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.2, ((1 - u) / (1 - puncak)) ** 1.5); m = max(4, int(d * 17)); lip = np.interp(u, np.linspace(0, 1, m), .25 + .75 * rng.random(m) ** 1.6); m2 = max(4, int(d * 5)); lip *= np.interp(u, np.linspace(0, 1, m2), .5 + .5 * rng.random(m2))
    y = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700) + .30 * kasar * noise(n, 4200, 9000)) * lip * e; z = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700)) * lip * e; add(at_, np.stack([(.7 * y + .3 * z) * (1.2 - pan), (.7 * y - .3 * z) * (.2 + pan)], 1) * amp * 1.9)
lerp = lambda a, b, u: a + (b - a) * u
def sentuh(at_, amp, pan=.5):  # a fingertip on glass
    n = int(.07 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * 420 * b) * np.exp(-b * 95) + .35 * noise(n, 900, 3600) * np.exp(-b * 260); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def dengung(level):  # the hum inside a cabin: air and engines, without any single loud tone
    out = np.zeros((N, 2)); a = noise(N, 38, 210); f = noise(N, 300, 1500)
    for ch in (0, 1): out[:, ch] = .80 * a + .35 * noise(N, 60, 260) + .30 * (.6 * f + .4 * noise(N, 300, 1500))
    return out * level[:, None]
def loceng(at_, amp, fs=(988, 784), pan=.6):  # the soft cabin chime of the belt sign
    n = int(1.5 * R); y = np.zeros(n)
    for i, f in enumerate(fs): q = int(i * .34 * R); b = np.arange(n - q) / R; y[q:] += (np.sin(2 * np.pi * f * b) + .22 * np.sin(4 * np.pi * f * b)) * np.exp(-b * 3.6) * np.clip(b / .006, 0, 1)
    add(at_, pan2(y * amp / np.abs(y).max(), pan))
def cicit(at_, amp, pan=.5, f=3300):  # a short chirp of a bird, far away
    x = at_
    for i in range(int(2 + 3 * rng.random())):
        d = .05 + .06 * rng.random(); n = int(d * R); b = np.arange(n) / R; q = f * (.85 + .4 * rng.random()); y = np.sin(2 * np.pi * np.cumsum(q * (1 + .22 * np.sin(np.pi * b / d) * (1 if i % 2 else -1))) / R) * np.sin(np.pi * b / d) ** 1.4; add(x, pan2(y * amp, pan)); add(x + .13, pan2(y * amp * .18, 1 - pan)); x += d + .03 + .07 * rng.random()
def kilau(at_, amp, f=1568, pan=.5):  # a small glint of light
    n = int(1.1 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b) * np.exp(-b * d) for k, g, d in ((1, 1., 5), (1.5, .55, 6.5), (2.01, .35, 8), (3.02, .15, 12))) * np.clip(b / .012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def ramai(level):  # a crowd far below: many soft swells, no voice that can be understood
    out = np.zeros((N, 2)); idx = np.flatnonzero(level > 1e-5)
    if not len(idx): return out
    n = idx[-1] + 1; b = np.arange(n) / R
    for lo, hi, g in ((220, 520, 1.), (480, 950, .8), (900, 1900, .35)):
        for ch in (0, 1):
            for _ in range(2): k = np.arange(0, n / R + 1, .19); out[:n, ch] += g * .5 * noise(n, lo, hi) * np.interp(b, k, .35 + .65 * rng.random(len(k)))
    return out * level[:, None]

def getar(at_, d, amp, pan=.5, kayu=1.):  # a phone that buzzes; kayu: on a wooden table
    n = int(d * R); b = np.arange(n) / R; f = 158 * (1 + .012 * np.sin(2 * np.pi * 9 * b)); s = 2 * np.pi * np.cumsum(f) / R; y = .8 * np.sin(s) + .45 * np.sin(2 * s + .6) + .28 * np.sin(3 * s + 1.1) + kayu * .22 * noise(n, 700, 2600) * (.5 + .5 * np.sin(s)) ** 3; y *= np.clip(b / .025, 0, 1) * np.clip((d - b) / .06, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def gelembung(at_, amp, pan=.5, f=520):  # a message that pops up
    n = int(.12 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.1 * b / .12)) / R) * np.exp(-b * 34) * np.clip(b / .003, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def hujan(level):  # rain on grass
    out = np.zeros((N, 2))
    for ch in (0, 1): out[:, ch] = .8 * noise(N, 1400, 7800) + .5 * noise(N, 500, 1500)
    return out * level[:, None]
def sungai(level):  # a small river: a soft hiss with many slow bubbles
    out = np.zeros((N, 2)); k = np.arange(0, DUR + 1, .09)
    for ch in (0, 1): out[:, ch] = noise(N, 420, 1700) * np.interp(t, k, .35 + .65 * rng.random(len(k))) + .35 * noise(N, 1700, 5200)
    return out * level[:, None]
def ombak(level, per=5.6):  # the sea: slow waves that come and go
    out = np.zeros((N, 2)); a = noise(N, 160, 900); h = noise(N, 1200, 6000)
    for ch in (0, 1): w = .5 - .5 * np.cos(2 * np.pi * (t / per + .13 * ch)); out[:, ch] = (.7 * a + .3 * noise(N, 160, 900)) * (.35 + .65 * w) + .34 * (.6 * h + .4 * noise(N, 1200, 6000)) * w ** 2.4
    return out * level[:, None]

# ================================================================ levels
D = DUR; T0 = C['beku2']; M3, J17, T17, A18, M18 = C['masuk3'], C['jalan17'], C['turun17'], C['angkat18'], C['masuk18']; L = {k: C['larut%d' % k] for k in (4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17)}
# the room and the open air
bed += angin(env([(0, .0024), (T0 - .06, .0024), (T0 + .10, 0), (M3[0], 0), (M3[1], .0050), (C['ayat3'] + 1, .0038), (L[4][0], .0038), (L[4][1], .0030), (C['tutup4'][0], .0026), (C['tutup4'][1], 0), (L[7][0], 0), (L[7][1], .0046), (C['lampu7'], .0046), (L[8][0], .0040), (L[8][1], .0016), (L[9][0], .0016), (L[9][1], .0085), (C['jawab9'] - 1.2, .0100), (C['jawab9'], .0062), (L[10][0], .0066), (L[10][1], 0), (L[13][0], 0), (L[13][1], .0030), (L[14][0], .0030), (L[14][1], .0026), (C['getar14'], .0026), (C['sunyi14'], 0), (L[15][0], 0), (L[15][1], .0012), (C['padam15'][-2] - .1, .0012), (C['suara15'], .0030), (L[16][0], .0030), (L[16][1], 0), (J17 - .05, 0), (J17 + .55, .0026), (M18[0], .0026), (M18[1], .0056), (C['jom'], .0052), (D, .005)]))
bed += 3.0 * jangkrik(env([(0, 0), (M3[1], 0), (M3[1] + .5, .0015), (L[4][0], .0013), (L[4][1], 0), (L[7][0] + .2, 0), (L[7][1], .0036), (C['lampu7'], .0034), (L[8][0], .0026), (L[8][1], 0), (M18[1], 0), (C['msi'], .0016), (D, .0014)]))
# babak 1: the clock of the kitchen ticks; the phone buzzes on the table and rings its two tones
x = .52
while x < T0: klik(x, .015, .3, 2300); x += 1
for a, b in zip(C['getar1'], (.38, .36)): getar(a, b, .070, .45)
loceng(.10, .034, (1047, 1397), .45); kain(C['angkat1'][0] - .35, .9, .017, .7, .6, .5); ketuk(C['angkat1'][0] + .15, .018, 240, .5, .5); sentuh(C['buka1'], .024, .55); tiup(C['buka1'], .45, .007, 700, 4200, .3); tiup(C['ibu1'][0] + .3, 1.3, .006, 300, 2200, .6)
# babak 2: time stops. A breath that is cut off, then nothing
tiup(T0 - .95, .95, .016, 220, 2600, .93)
# babak 3: through the screen
tiup(M3[0], 1.7, .024, 260, 3800, .72); kilau(M3[1] - .05, .012, 988)
for c in ('ilmu3', 'petunjuk3', 'kitab3'): kilau(C[c], .0065, 1175)
# babak 4: birds, rain, the river; then the messages cover everything
P4 = lambda a, b: env([(0, 0), (a - .7, 0), (a, 1), (b, 1), (b + 1.1, 0), (D, 0)])
bed += hujan(.0050 * P4(L[4][1] + 1.1, L[4][1] + 2.5)); bed += sungai(.0062 * P4(L[4][1] + 2.6, C['tutup4'][0] + .6))
for x, a, q in ((L[4][1] - .1, .009, .25), (L[4][1] + .9, .007, .7), (L[4][1] + 3.4, .009, .4), (C['tutup4'][0] - .5, .008, .8)): cicit(x, a, q)
a, b = C['tutup4']; bed += ramai(env([(0, 0), (a, 0), (lerp(a, b, .55), .0075), (b, .0175), (L[5][0], .0175), (L[5][1], 0), (D, 0)]))
for i in range(34): u = i / 34; gelembung(a + (b - a) * u ** .8, .016 + .012 * u, .12 + .76 * rng.random(), 400 + 420 * rng.random())
# babak 5: three empty places, then only a loud voice
for i, x in enumerate(C['tiada5']): ketuk(x + .10, .050, 128 - 8 * i, .35, .15); tiup(x + .1, .7, .006, 200, 1100, .3)
x = C['suara5']
while x < C['tukar6'] - .15: q = .55 + .45 * rng.random(); tiup(x, .30, .0135 * q, 240, 1300, .3); getar(x + .02, .20, .0085 * q, .72, 0); x += .24 + .10 * rng.random()
# babak 6: the three places are filled
tiup(C['tukar6'], .8, .010, 300, 2600, .5)
for i, x in enumerate(C['isi6']): klik(x + .02, .026, .35, 1700); kilau(x + .12, .013, (988, 1175, 1318)[i], .35); ketuk(x + .42, .024, 190 + 20 * i, .35, .5); kain(x + .30, .5, .010, .35, .8, .4)
# babak 7: the lamp
klik(C['lampu7'] + .02, .032, .75, 1700); kilau(C['lampu7'] + .10, .020, 1175, .7); tiup(C['lampu7'], 2.0, .012, 200, 1900, .4)
# babak 8: the mushaf shines, the scrolls stay in the shade
kilau(C['mushaf8'], .015, 988, .65); tiup(C['mushaf8'] - .1, 1.8, .009, 300, 2600, .45); kain(C['gulung8'], .9, .015, .25, 1.1, .4); ketuk(C['gulung8'] + .75, .020, 210, .25, .6)
# babak 9: steps in the sand, far apart
x = L[9][1] + .5; i = 0
while x < C['jawab9'] - .5: kain(x, .30, .011, (.42, .58)[i % 2], .5, .22); x += 1.05; i += 1
for c in ('turut9', 'datuk9'): kilau(C[c], .0065, 1175)
# babak 10: the table is still frozen: only the move of the camera, and the light on our chair
a, b = C['putar10']; tiup(a, b - a, .0105, 180, 1500, .55); kilau(C['apa10'] - .15, .015, 784)
# babak 11 and 12: ear, eye, heart; three claims that fade
tiup(L[11][0], 1.1, .008, 300, 2400, .5)
for i, c in enumerate(('telinga11', 'mata11', 'hati11')): kilau(C[c], .015, (1047, 1175, 1318)[i], (.2, .5, .8)[i])
tiup(C['pindah12'][0], 1.6, .010, 300, 2800, .5)
for i, (x, y) in enumerate(zip(C['muncul12'], C['pudar12'])): gelembung(x, .046, (.65, .35, .65)[i], 430); tiup(y, 1.1, .012, 500, 5200, .25)
# babak 13: the sea. No notice of any phone here
bed += ombak(env([(0, 0), (L[13][0], 0), (L[13][1], .0095), (C['hadis13'], .0085), (L[14][0], .0085), (L[14][1], 0), (D, 0)]))
# babak 14: one, ten, a hundred; they all buzz at once; then nobody asks
gelembung(L[14][1] - .15, .040, .5, 480); a, b = C['sepuluh14']
for i in range(10): gelembung(a + (b - a) * i / 10 + .05, .022, .2 + .6 * rng.random(), 460 + 30 * i)
a, b = C['seratus14']
for i in range(70): gelembung(a + (b - a) * (i / 70) ** .85 + .04 * rng.random(), .010 + .006 * rng.random(), rng.random(), 480 + 420 * rng.random())
for i in range(16): getar(C['getar14'] + .06 * rng.random(), C['sunyi14'] - C['getar14'] - .10, .017, .1 + .8 * rng.random(), .3)
# babak 15: the lamps go out one after another; then one loudspeaker
bed += .9 * dengung(env([(0, 0), (L[15][0], 0), (L[15][1], .0030), (min(C['padam15']), .0030), (max(C['padam15']) + .3, .0010), (C['suara15'], .0010), (C['suara15'] + .3, .0046), (L[16][0], .0046), (L[16][1], 0), (D, 0)]))
for i, x in enumerate(sorted(C['padam15'])): klik(x, .030, .25 + .5 * (i % 2), 1300); tiup(x, .5, .0055, 200, 1200, .15)
klik(C['suara15'], .050, .5, 900); ketuk(C['suara15'] + .02, .040, 96, .5, .3)
x = C['suara15'] + .5
while x < L[16][0] - .3: tiup(x, .9, .0075, 160, 900, .25); x += 1.35
# babak 16: three questions, three ticks; the references
tiup(C['semak16'][0], .9, .009, 300, 2600, .5)
for i, x in enumerate(C['tanda16']): klik(x + .02, .034, .4, 2100); kilau(x + .06, .016, (1047, 1175, 1318)[i], .4)
kain(C['rujuk16'] - .05, .55, .017, .5, 1., .4); ketuk(C['rujuk16'] + .38, .016, 260, .5, .5)
# babak 17: time moves again; the phone is turned over and laid down
tiup(J17 - .1, 1.0, .015, 220, 2600, .25); x = J17 + .35
while x < M18[0]: klik(x, .015, .3, 2300); x += 1
kain(T17[0], 1.2, .017, .6, .7, .5); ketuk(T17[1] - .03, .075, 150, .5, .6); klik(T17[1] - .02, .018, .5, 1500)
# babak 18: up again, one press, and the light
kain(A18[0] - .1, 1.4, .015, .6, .7, .5); sentuh(C['tekan18'], .060, .55); klik(C['tekan18'] + .01, .030, .55, 1900); kilau(C['tekan18'] + .05, .026, 988); kilau(C['tekan18'] + .22, .018, 1318); tiup(M18[0] - .2, 2.0, .024, 260, 3800, .6)
a, b = C['lampu18']
for i in range(11): klik(a + (b - a) * (i + .8) / 12, .0085, .2 + .06 * i, 1700); kilau(a + (b - a) * (i + .8) / 12, .0065, 1050 + 80 * (i * 3 % 7), .2 + .06 * i)
tiup(C['naik18'], 1.1, .012, 400, 2600); tiup(C['qr'] - .1, 1.3, .014, 500, 3800); cicit(C['qr'] + 2.6, .005, .7)
# while time stands still, nothing at all
z = np.ones(N); z = np.where((t > T0 + .10) & (t < M3[0]), 0, z); z = np.where((t > C['sunyi14']) & (t < L[15][0]), 0, z); z = np.convolve(z, np.ones(1323) / 1323, 'same'); bed *= z[:, None]

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9

mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB (peak %.1f)' % (db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 20 * np.log10(np.abs(bed[int(a * R):int(b * R)]).max() + 1e-9)), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in ([('b%d' % (i + 1), a, b) for i, (a, b) in enumerate(SCENES)] + [('beku2', T0 + .2, M3[0] - .1), ('senyap14', C['sunyi14'] + .1, L[15][0] - .1), ('senyap17', SCENES[16][1] + .1, SCENES[17][0] - .1), ('infaq', C['qr'], D - 1)])]
