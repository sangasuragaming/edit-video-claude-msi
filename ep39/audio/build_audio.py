"""Sound bed of EP39 Kira detik, mixed under the voiceover -> out/audio_mix.wav.
Small things, wind and night only: no music, no recitation, no call to prayer. When the number stops (babak 2) nothing is heard at all; in the two quiet seconds after babak 10 only the wind is left.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(3939); t = np.arange(N) / R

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
def gores(at_, d, amp, per=.17):  # a pencil on paper
    x = 0
    while x < d: q = per * (.6 + .8 * rng.random()); n = int(q * R); u = np.arange(n) / n; add(at_ + x, pan2((.6 * noise(n, 2200, 7500) + .4 * noise(n, 700, 2200)) * np.sin(np.pi * u) ** .8 * amp * (.6 + .4 * rng.random()), .35 + .3 * rng.random())); x += q * (1.02 + .35 * rng.random())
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
def hitung(at_, amp, f=74, hangat=0.):  # one count of the display: a soft thud with a short tick on top; hangat: warmer, with a tail
    n = int(1.1 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-b * 38))) / R) * np.exp(-b * (6.5 - 2 * hangat)) + .16 * np.sin(2 * np.pi * 1180 * b) * np.exp(-b * 70) + hangat * .16 * (np.sin(2 * np.pi * 392 * b) + .6 * np.sin(2 * np.pi * 588 * b)) * np.exp(-b * 4) * np.clip(b / .01, 0, 1); y *= np.clip(b / .003, 0, 1) * np.clip((1.1 - b) / .2, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), .7))
def syiling(at_, amp, pan=.5, f=3100):  # a small coin on others
    n = int(.42 * R); b = np.arange(n) / R; q = f * (.88 + .3 * rng.random()); y = sum(g * np.sin(2 * np.pi * q * k * b + k) * np.exp(-b * d) for k, g, d in ((1, 1., 17), (1.47, .7, 22), (2.09, .5, 30), (2.8, .3, 40))) * np.clip(b / .0008, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def bata(at_, amp, pan=.5):  # a brick laid in clay
    ketuk(at_, amp, 96 + 26 * rng.random(), pan, .9); n = int(.22 * R); b = np.arange(n) / R; add(at_ + .01, pan2(noise(n, 300, 1800) * np.exp(-b * 22) * amp * .30, pan))

# ================================================================ levels
D = DUR; H2, T3, T9, T17 = C['henti2'], C['dongak3'], C['skrol9'], C['buka17']
bed += ramai(env([(0, .010), (C['ramai1'], .014), (C['mengira2'], .013), (H2 - .1, .011), (H2 + .75, 0), (D, 0)]))
bed += angin(env([(0, .0030), (H2 - .1, .0030), (H2 + .75, 0), (T3[0], 0), (T3[1], .0055), (C['ayat3'] + 1, .0042), (C['larut4'][0], .0042), (C['larut4'][1], .0056), (C['larut5'][0], .0050), (C['larut5'][1], .0008), (C['larut6'][0], .0008), (C['larut6'][1], .0040), (C['umum6'], .0040), (C['semua6'] + .6, .0085), (C['larut7'][0], .0070), (C['larut7'][1], .0012), (C['kedua7'] + .3, .0012), (C['kedua7'] + 1.6, .0088), (C['larut8'][0], .0080), (C['larut8'][1], .0008), (T9[0], .0008), (T9[1], .0072), (C['kibas10'], .0060), (C['hampir10'], .0055), (C['sunyi10'] + .3, .0115), (B[11] + .6, .0110), (C['cat11'][0], .0050), (C['cat11'][1], .0008), (C['larut14'][0], .0006), (C['larut14'][1], .0052), (C['esok14'], .0045), (C['esok14'] + 1.5, .0070), (C['larut15'][1], .0075), (C['buka15'], .0060), (C['larut16'][0], .0050), (C['larut16'][1], .0040), (C['satu16'], .0042), (T17[1], .0085), (C['jom'], .0070), (D, .006)]))
bed += 3.0 * jangkrik(env([(0, 0), (T3[0] + .6, 0), (T3[1] + .4, .0020), (C['larut4'][0], .0020), (C['larut5'][0], .0026), (C['larut5'][1], 0), (C['larut6'][0] + .2, 0), (C['larut6'][1], .0030), (C['umum6'], .0026), (C['semua6'], .0010), (C['larut7'][1], 0), (C['larut14'][0], 0), (C['larut14'][1], .0034), (C['esok14'] - .5, .0030), (C['esok14'] + 2.2, 0), (C['larut16'][0], 0), (C['larut16'][1], .0016), (C['satu16'], .0010), (T17[0], 0), (D, 0)]))
# babak 1: the counts. babak 2: nothing
for i, x in enumerate(C['kira1']): hitung(x + .02, .105 - .006 * i)
# babak 3: the camera lifts to the stars
tiup(T3[0] + .1, 2.3, .012, 200, 1800, .5)
# babak 4: blocks of time go dark one after another, faster and faster
def aras(K, x):  # the same curve as in src/main.js
    for (a, u), (b, v) in zip(K, K[1:]):
        if x < b: q = min(1, max(0, (x - a) / (b - a))); return u + (v - u) * (4 * q ** 3 if q < .5 else 1 - (-2 * q + 2) ** 3 / 2)
    return K[-1][1]
KB = [(C['larut4'][0], .06), (C['nasafi4'], .16), (C['baki4'], .40), (C['pendek4'] + .75, 1)]; xs = np.arange(KB[0][0], KB[-1][0], .01); n0 = 0
for x in xs:
    q = int(aras(KB, x) * 36)
    if q > n0: n0 = q; ketuk(x, .010 + .010 * q / 36, 150 + 3.2 * q, .35 + .3 * rng.random(), .25)
tiup(C['pendek4'] - .3, 1.3, .013, 160, 1200, .7)
# babak 5: the clock ticks, then stops; the figures let go
x = np.ceil(C['larut5'][1])
while x < C['tiada5'] + 1.2: klik(x, .020, .5, 2300); x += 1
tiup(C['tiada5'] + .15, 1.9, .015, 500, 4200, .35); kilau(C['hanya5'] - .15, .011, 1175)
# babak 6: one lamp, then thousands
klik(C['larut6'][0] + .75, .030, .5, 1700); tiup(C['umum6'] + .1, 2.4, .017, 200, 2000, .55)
for i in range(46): u = i / 46; kilau(C['umum6'] + .75 + 1.9 * u ** .75, .0042 + .003 * rng.random(), 1200 + 1500 * rng.random(), rng.random())
# babak 7: two doors
for x, hi in ((C['pertama7'], 2600), (C['kedua7'], 1400)):
    klik(x + .06, .034, .35 if hi > 2000 else .65, 1500); n = int(1.2 * R); u = np.arange(n) / n; f = 210 + 60 * np.sin(np.pi * u) + 9 * np.sin(2 * np.pi * 7 * u); y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / R)) * .3; y = band(y, 300, 1600) * np.sin(np.pi * u) ** 1.3 * (.5 + .5 * np.abs(np.sin(2 * np.pi * 9 * u))); add(x + .14, pan2(y * .016, .3 if hi > 2000 else .7)); tiup(x + .2, 1.5, .015, 200, hi, .5)
bed += .40 * dengung(env([(0, 0), (C['pertama7'] + .2, 0), (C['pertama7'] + 1.4, .010), (C['kedua7'], .009), (C['kedua7'] + 1.4, .004), (C['larut8'][1], 0), (D, 0)]))
for i in range(9): kilau(C['pertama7'] + .7 + i * .34, .0045, 900 + 220 * (i * 5 % 7), .15 + .3 * rng.random())
# babak 8: the phone. Its notice is two plain tones, not a call to prayer
kain(C['larut8'][0] + .05, .8, .011, .6, .4)
for k, d in (('tahu8', .1), ('ayat8', -.15), ('skrol8', 0), ('skrol8', .55), ('skrol8', .98)): sentuh(C[k] + d + .02, .022, .55); tiup(C[k] + d, .42, .008, 800, 5200, .25)
loceng(C['azan8'] + .08, .040, (880, 1175), .5); sentuh(C['buang8'], .026, .5); tiup(C['buang8'] + .02, .55, .013, 600, 5200, .3); tiup(T9[0], 1.2, .021, 400, 5000, .45)
# babak 9 and 10: bricks and clay under the sun
for i, x in enumerate(C['bata9']): bata(x + .86, .062, .45 + .3 * rng.random())
x = C['bata9'][0] + 1.2
while x < C['kibas10'] - .6: gores(x, .42, .0085, .15); x += .95 + .3 * rng.random()
for x, a, q in ((C['riwayat9'] + 1.6, .006, .15), (C['riwayat9'] + 6.4, .006, .8), (C['baca10'] + 1.1, .005, .3)): cicit(x, a, q, 2800)
for d in (.03, .30, .55): kain(C['kibas10'] + d, .22, .026, .5, .8, .25)
tiup(C['kibas10'] + .2, 2.0, .012, 700, 5000, .25); ketuk(C['letak10'] + 1.0, .050, 880, .55, .6); ketuk(C['letak10'] + 1.03, .035, 170, .55, .6)
# babak 11: five strokes of paint; then the clock of our house
a, b = C['cat11']
for i in range(5): kain(a + (b - a) * i * .62 / 3.48 + .02, (b - a) / 3.48 * 1.1, .021, .1 + .2 * i, .9, .5)
x = np.ceil(b)
while x < C['larut12'][0]: klik(x, .018, .4, 2300); x += 1
# babak 12 and 13: cards that turn, sheets, lines that write themselves
for i, x in enumerate(C['kad12']): kain(x, .5, .018, (.35, .65)[i % 2], .8, .5); ketuk(x + .74, .040, 260, (.35, .65)[i % 2], .5); kilau(x + .95, .010, (1175, 1318, 1480, 1568)[i], (.35, .65)[i % 2])
for i, x in enumerate(C['kertas13']): kain(x, .45, .019, (.35, .65)[i % 2], 1.2, .45); ketuk(x + .55, .014, 300, (.35, .65)[i % 2], .8)
for i in range(3): gores(C['jawab13'] + .1 + .16 * i, 2.7, .0075, .15)
# babak 14: the first birds with the first light
for x, a, q in ((C['esok14'] + .9, .008, .2), (C['esok14'] + 2.9, .010, .7), (C['hisab14'] + 1.4, .008, .4), (C['larut15'][0] - .6, .008, .85)): cicit(x, a, q)
kilau(C['esok14'] + .1, .016, 1175); tiup(C['esok14'] - .1, 2.6, .010, 200, 1500, .5)
# babak 15: the cloth, gold, silver, clothes, wheat, dates, half a date
ketuk(C['larut15'][1] + .9, .008, 200, .5, .2); kain(C['buka15'], 1.6, .026, .5, .7, .55)
for i in range(11): syiling(C['dinar15'] + i * .065 + .50, .017, .25 + .1 * rng.random()); syiling(C['dirham15'] + i * .065 + .50, .016, .45 + .1 * rng.random(), 3900)
for i in range(3): kain(C['baju15'] + i * .17 + .40, .30, .020, .72, .3, .3); ketuk(C['baju15'] + i * .17 + .50, .022, 110, .72, .1)
ketuk(C['gandum15'] + .50, .046, 170, .3, .6); n = int(.7 * R); b = np.arange(n) / R; add(C['gandum15'] + .48, pan2(noise(n, 2600, 8500) * np.exp(-b * 6) * (.4 + .6 * rng.random(n)) * .010, .3))
ketuk(C['kurma15'] + .50, .040, 210, .7, .5); [ketuk(C['kurma15'] + .62 + .45 * rng.random(), .012, 240 + 60 * rng.random(), .7, .2) for _ in range(12)]
kilau(C['separuh15'] + .9, .015, 1318); ketuk(C['separuh15'] + .98, .016, 260, .5, .2)
# babak 16: the display lives again, warmer
for x in (C['tiga16'], C['dua16'], C['satu16']): hitung(x + .02, .100, 82, 1.); tiup(x + .1, 1.3, .010, 300, 2600, .4)
for i in range(30): u = i / 30; kilau(C['satu16'] + .1 + 1.2 * u, .0035 + .002 * rng.random(), 1300 + 1300 * rng.random(), rng.random())
# babak 17: a slit of light, lamps one by one, the phone
tiup(T17[0] - .05, 1.9, .024, 260, 3600, .45); kilau(T17[0] + .15, .018, 988); a, b = C['lampu17']
for i in range(11): klik(a + (b - a) * (i + .8) / 12, .0085, .2 + .06 * i, 1700); kilau(a + (b - a) * (i + .8) / 12, .0065, 1050 + 80 * (i * 3 % 7), .2 + .06 * i)
tiup(C['masuk17'], 1.1, .012, 400, 2600); tiup(C['qr'] - .1, 1.3, .014, 500, 3800)
for x, a, q in ((T17[1] + .9, .008, .25), (C['jom'] + 1.6, .006, .75), (C['msi'] + .9, .006, .3), (C['qr'] + 3.2, .006, .7)): cicit(x, a, q)
# the silence of babak 2 is complete
z = np.ones(N); z = np.where((t > H2 + .75) & (t < T3[0]), 0, z); z = np.convolve(z, np.ones(2205) / 2205, 'same'); bed *= z[:, None]

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9

mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB (peak %.1f)' % (db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 20 * np.log10(np.abs(bed[int(a * R):int(b * R)]).max() + 1e-9)), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in (('b1', .3, 7), ('b2', B[2], H2), ('senyap2', H2 + .9, T3[0] - .1), ('21:1', C['ayat3'], B[4]), ('b4', B[4], B[5]), ('b5', B[5], B[6]), ('b6', B[6], B[7]), ('b7', B[7], B[8]), ('b8', B[8], T9[0]), ('b9', B[9], B[10]), ('b10', B[10], C['sunyi10']), ('sunyi10', C['sunyi10'] + .2, SCENES[10][0] - .1), ('b11', B[11], B[12]), ('b12', B[12], B[13]), ('b13', B[13], B[14]), ('59:18', C['ayat14'], C['kathir14']), ('b14', C['kathir14'], B[15]), ('b15', B[15], B[16]), ('b16', B[16], B[17]), ('b17', B[17], C['jom']), ('infaq', C['jom'], D - 1))]
