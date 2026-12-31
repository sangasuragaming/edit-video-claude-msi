"""Sound bed of EP38 Siapa yang menahannya, mixed under the voiceover -> out/audio_mix.wav.
Cabin, wind, wings, sea and small things only: no music, no recitation, no alarm. In the three quiet seconds of babak 16 only the wind is heard.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(3838); t = np.arange(N) / R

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
def titis(at_, amp, pan=.55, f=880, ekor=.5):  # one drop: a bubble that rises, then the sink answers
    n = int(.55 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.5 * np.clip(b / .05, 0, 1) ** 1.5)) / R) * np.exp(-b * 42) * np.clip(b / .002, 0, 1); y += ekor * .35 * np.sin(2 * np.pi * f * 1.9 * b) * np.exp(-b * 15) * np.clip(b / .01, 0, 1)
    for d, g in ((.061, .22), (.118, .13), (.190, .07)): q = int(d * R); y[q:] += y[:-q] * g
    add(at_, pan2(y * amp / np.abs(y).max(), pan))
def sentuh(at_, amp, pan=.5):  # a fingertip on glass
    n = int(.07 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * 420 * b) * np.exp(-b * 95) + .35 * noise(n, 900, 3600) * np.exp(-b * 260); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def ombak(at_, d, amp, puncak=.42):  # far, soft water at the shore
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.8, ((1 - u) / (1 - puncak)) ** 1.5); x = np.stack([(.7 * noise(n, 180, 900) + .4 * noise(n, 900, 3600)) * e for _ in (0, 1)], 1); add(at_, x * amp)

def dengung(level):  # the hum inside a cabin: air and engines, without any single loud tone
    out = np.zeros((N, 2)); a = noise(N, 38, 210); f = noise(N, 300, 1500)
    for ch in (0, 1): out[:, ch] = .80 * a + .35 * noise(N, 60, 260) + .30 * (.6 * f + .4 * noise(N, 300, 1500))
    return out * level[:, None]
def loceng(at_, amp, fs=(988, 784), pan=.6):  # the soft cabin chime of the belt sign
    n = int(1.5 * R); y = np.zeros(n)
    for i, f in enumerate(fs): q = int(i * .34 * R); b = np.arange(n - q) / R; y[q:] += (np.sin(2 * np.pi * f * b) + .22 * np.sin(4 * np.pi * f * b)) * np.exp(-b * 3.6) * np.clip(b / .006, 0, 1)
    add(at_, pan2(y * amp / np.abs(y).max(), pan))
def kocak(at_, d, amp, pan=.6):  # water that moves in a cup
    n = int(d * R); b = np.arange(n) / R; u = b / d; e = np.sin(np.pi * u) ** 1.2; g = np.interp(b, np.linspace(0, d, max(4, int(d * 14))), .35 + .65 * rng.random(max(4, int(d * 14)))); y = (.7 * noise(n, 350, 1500) + .3 * noise(n, 1500, 4200)) * g * e; add(at_, pan2(y * amp, pan)); x = .08
    while x < d - .15: titis(at_ + x, amp * (.4 + .6 * rng.random()), pan + .2 * (rng.random() - .5), 480 + 700 * rng.random(), .15); x += .10 + .16 * rng.random()
def kepak(at_, k, amp, rate=7., pan=(.3, .7)):  # beats of small wings
    for i in range(k): d = .75 / rate; kain(at_ + i / rate, d * 1.5, amp * (.75 + .25 * rng.random()), lerp(*pan, i / max(1, k - 1)), .25, .35)
def cicit(at_, amp, pan=.5, f=3300):  # a short chirp of a bird, far away
    x = at_
    for i in range(int(2 + 3 * rng.random())):
        d = .05 + .06 * rng.random(); n = int(d * R); b = np.arange(n) / R; q = f * (.85 + .4 * rng.random()); y = np.sin(2 * np.pi * np.cumsum(q * (1 + .22 * np.sin(np.pi * b / d) * (1 if i % 2 else -1))) / R) * np.sin(np.pi * b / d) ** 1.4; add(x, pan2(y * amp, pan)); add(x + .13, pan2(y * amp * .18, 1 - pan)); x += d + .03 + .07 * rng.random()
def bidai(at_, d, amp, turun=True):  # a window shade that slides, then rests
    n = int(d * R); u = np.arange(n) / n; e = np.clip(u / .12, 0, 1) * np.clip((1 - u) / .08, 0, 1); g = .55 + .45 * np.abs(np.sin(np.pi * 11 * u)); y = (.7 * noise(n, 500, 2400) + .3 * noise(n, 2400, 6500)) * e * g; add(at_, pan2(y * amp, .5)); ketuk(at_ + d - .02, amp * 1.9, 210 if turun else 260, .5, .8)
def gores(at_, d, amp, per=.17):  # a pencil on paper
    x = 0
    while x < d: q = per * (.6 + .8 * rng.random()); n = int(q * R); u = np.arange(n) / n; add(at_ + x, pan2((.6 * noise(n, 2200, 7500) + .4 * noise(n, 700, 2200)) * np.sin(np.pi * u) ** .8 * amp * (.6 + .4 * rng.random()), .35 + .3 * rng.random())); x += q * (1.02 + .35 * rng.random())
def kilau(at_, amp, f=1568, pan=.5):  # a small glint of light
    n = int(1.1 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b) * np.exp(-b * d) for k, g, d in ((1, 1., 5), (1.5, .55, 6.5), (2.01, .35, 8), (3.02, .15, 12))) * np.clip(b / .012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def petik(at_, amp, f=220, pan=.5):  # a string
    n = int(.7 * R); b = np.arange(n) / R; y = sum(np.sin(2 * np.pi * f * k * b) / k * np.exp(-b * (5 + 3 * k)) for k in (1, 2, 3, 4)) * np.clip(b / .002, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))

# ================================================================ levels
D = DUR; M = C['larut18'][0]; T3, T7, T8, T15, T16, T17 = C['masuk3'], C['tarik7'], C['masuk8'], C['tarik15'], C['masuk16'], C['tarik17']
bed += dengung(env([(0, .019), (C['senyap1'] - .1, .018), (C['senyap1'] + .6, .0105), (C['doa1'], .0100), (B[2], .0090), (C['tenang2'] + .6, .0060), (T3[0], .0050), (T3[1], 0), (T7[0], 0), (T7[1], .0062), (T8[0], .0058), (T8[1], 0), (T15[0], 0), (T15[1], .0068), (C['doa15'] + 6, .0076), (C['ayat15'] + .8, .0080), (C['kembali15'], .0165), (C['kembali15'] + 1.6, .0150), (B[16] - .4, .0070), (T16[1], 0), (T17[0], 0), (T17[1], .0062), (C['masuk18'][0], .0054), (C['masuk18'][1], 0), (D, 0)]))
bed += angin(env([(0, .0012), (T3[0], .0012), (T3[1], .0052), (C['dongak4'][0], .0060), (C['dongak4'][1], .0092), (C['ayat4'] + 1, .0066), (B[5], .0066), (C['bidai6'][0] + .3, .0058), (C['bidai6'][0] + .55, 0), (C['bidai6'][1] - .4, 0), (C['bidai6'][1], .0042), (T7[0], .0036), (T7[0] + .8, 0), (T8[0] + .5, 0), (T8[1], .0050), (C['terbang8'] + .3, .0060), (C['terbang8'] + 2.6, .0125), (C['kembang9'], .0095), (B[10], .0095), (C['bidai11'][0] + .2, .0095), (C['bidai11'][0] + .5, 0), (C['bidai12'][1] - .4, 0), (C['bidai12'][1], .0085), (C['larut13'][0], .0085), (C['larut13'][1], .0050), (C['ayat13'], .0040), (C['langit13'], .0045), (C['langit13'] + 3, .0082), (B[14] - .3, .0088), (B[14] + 1, .0125), (C['langit14'], .0060), (C['lampu14'], .0036), (T15[0], .0036), (T15[0] + .8, 0), (T16[0] + .5, 0), (T16[1], .0110), (C['cincin16'] - .2, .0110), (C['cincin16'] + .3, .0165), (T17[0] - .3, .0160), (T17[1], 0), (C['masuk18'][0] + .5, 0), (C['masuk18'][1], .0085), (C['jom'], .0070), (C['qr'], .0065), (D, .006)]))
bed += 3.0 * jangkrik(env([(0, 0), (B[14] + 3.2, 0), (C['lampu14'], .0034), (T15[0], .0034), (T15[0] + .7, 0), (D, 0)]))
# babak 1 and 2: the water in the cup, a light rattle, the chime, a hand on the seat, the blanket
for x, d, a in ((.05, 1.3, .026), (1.1, 1.5, .028), (2.7, 1.5, .022), (4.2, 1.6, .016), (5.9, 1.7, .012), (7.5, 1.4, .006)): kocak(x, d, a)
x = .1
while x < 5.8: ketuk(x, .015 * (1 - x / 8) * (.4 + .6 * rng.random()), 900 + 900 * rng.random(), .35 + .4 * rng.random(), .9); x += .07 + .30 * rng.random() ** 1.6
loceng(C['senyap1'] - .02, .060); kain(C['genggam1'] - .05, .65, .020, .35, .6, .35); loceng(C['tenang2'] + .12, .026, (784,)); kain(C['selimut2'] - .02, 1.15, .024, .5, .5, .5)
tiup(T3[0] + .2, 1.6, .017, 300, 2800, .6)
# babak 3 to 5: morning; one bird; a phone
for x, a, q in ((C['burung3'] + .1, .010, .2), (C['burung3'] + 1.9, .013, .55), (C['burung3'] + 4.0, .009, .85), (C['surah4'] + .7, .008, .3), (C['ayat4'] + 7.4, .005, .7), (C['ayat4'] + 15.6, .005, .25), (B[5] + 4.6, .009, .7), (C['betul5'] + .3, .012, .35)): cicit(x, a, q)
kepak(C['burung3'] + .35, 8, .010, 8.5, (.1, .45)); kepak(C['burung3'] + 3.0, 7, .009, 8.5, (.6, .95)); kepak(C['tutup4'] + .3, 5, .007, 6); tiup(C['dongak4'][0] + .2, 2.4, .012, 200, 1800, .5)
kain(C['telefon5'] - .05, .7, .010, .6, .4)
for q in (1.1, 2.2, 3.1, 4.3): sentuh(C['telefon5'] + q, .020, .55)
tiup(C['bila5'] + .2, 1.6, .012, 300, 2600, .55)
# the shades: 6, 11, 12 and the one of babak 7
for k in ('bidai6', 'bidai11', 'bidai12'): a, b = C[k]; L_ = b - a; bidai(a + .20 * L_, .27 * L_, .017); bidai(a + .54 * L_, .27 * L_, .013, False)
bidai(C['tutup7'] + .05, .92, .016)
# babak 6: fine lines that appear on the skin
gores(C['kali6'] - .1, 1.5, .007, .26); gores(C['perinci6'] + .1, 1.4, .008, .13); gores(C['perinci6'] + 1.5, .9, .007, .15); gores(C['membesar6'] + .1, .8, .006, .10)
for x, a, q in ((C['rujuk6'] + 1.1, .006, .8), (C['rujuk6'] + 3.6, .006, .2), (C['membesar6'], .005, .7)): cicit(x, a, q, 2500)
tiup(T7[0], 1.5, .015, 300, 2600, .5); tiup(T8[0] + .1, 1.7, .016, 300, 2800, .6)
# babak 8 to 10: grass under the cow, wings that open, hold and fold
for i in range(9): kain(C['pertama8'] - 1.2 + i * .62, .34, .0055, .25 + .05 * i, .6)
kepak(C['terbang8'] + .02, 13, .017, 5.6, (.5, .6)); kepak(C['terbang8'] + 2.5, 5, .010, 5.0, (.5, .5)); tiup(C['kembang9'] - .5, 1.5, .017, 260, 2400, .5)
tiup(C['renang9'] + .1, 1.7, .012, 350, 1500, .45); kocak(C['renang9'] + .3, 1.5, .008, .5)
for x, w in ((C['tutup10'] + .75, .72), (C['ulang10'] + .55, .62), (C['kali10'] + .75, .56), (C['kali10'] + 2.05, .56), (C['tarik10'] + .95, .66), (C['tarik10'] + 2.55, .70)): kain(x - w, w * 1.1, .016, .45, .3, .7); kain(x + .12, w * 1.1, .013, .55, .3, .4)
# babak 11 and 12: a pencil on blue paper; strings that let go; the bird over the desk; the aeroplane
gores(C['bidai11'][0] + .9, 3.4, .011); [kilau(C[k] + .05, .018, f) for k, f in (('tulang11', 1318), ('bulu11', 1480), ('badan11', 1760))]; tiup(C['badan11'] + .3, 2.2, .010, 700, 4200, .4)
for i, f in enumerate((196, 247, 220, 262)): petik(C['tali11'] + .12 + i * .17, .013, f, .3 + .13 * i)
for i, f in enumerate((262, 220, 247, 196)): petik(C['gantung11'] + .12 + i * .10, .010, f * .75, .65 - .1 * i)
gores(C['morf12'], 2.2, .010, .14); kepak(C['burung12'] - .1, 6, .016, 6, (.15, .45)); tiup(C['burung12'] + .7, 1.3, .013, 300, 2400, .45); kepak(C['burung12'] + 1.9, 4, .012, 6, (.7, .9)); tiup(C['bidai12'][1] - .2, 3.0, .020, 60, 700, .45)
# babak 13: the sea, then the open sky
x = C['larut13'][0] - .2
while x < C['langit13'] + 2.5: d = 4.4 + 1.3 * rng.random(); ombak(x, d, (.015 if x < C['ayat13'] - 1 else .0095) * (.8 + .4 * rng.random()), .40); x += d * .66
ketuk(C['larut13'][1] + .8, .006, 150, .4, .2); tiup(C['langit13'] + .3, 3.2, .010, 200, 1600, .5)
# babak 14: the lamp of the living room
klik(C['lampu14'] + .16, .034, .6, 1700); ketuk(C['lampu14'] + .17, .011, 260, .6, .6); tiup(T15[0], 1.5, .014, 300, 2600, .55)
# babak 15: the belt, two palms, then the runway goes by
kain(C['tali15'] - .55, .8, .014, .5, .5); klik(C['klik15'] - .02, .050, .5, 1900); ketuk(C['klik15'], .030, 330, .5, .9); kain(C['doa15'] - .05, .8, .012, .5, .4)
for i in range(24): q = i / 24; ketuk(C['ayat15'] + 1.5 + 8 * q ** .62, .004 + .003 * q, 70 + 25 * rng.random(), .5, .1)
tiup(T16[0], 1.6, .016, 300, 2800, .55)
# babak 16 is only wind. babak 17: a glint on still water
tiup(T17[0], 1.5, .012, 300, 2400, .4); kilau(C['gegar17'] + .5, .011, 1480, .6); kilau(C['tenang17'] + .35, .017, 1760, .6); kilau(C['tenang17'] + .95, .011, 1976, .65)
# babak 18
tiup(C['masuk18'][0] + .1, 1.7, .017, 300, 2800, .55); tiup(C['jom'] - .1, 1.0, .011, 400, 2600); tiup(C['qr'] - .1, 1.3, .014, 500, 3800); cicit(C['infaq'] + 1.0, .006, .25); cicit(C['msi'] + .8, .006, .75)

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9

mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB (peak %.1f)' % (db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 20 * np.log10(np.abs(bed[int(a * R):int(b * R)]).max() + 1e-9)), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in (('b1', .3, 7), ('b2', B[2] + .6, T3[0]), ('b3', B[3] + .5, B[4]), ('67:19', C['ayat4'], B[5]), ('b5', B[5], C['bidai6'][0]), ('bidai6', *C['bidai6']), ('b6', C['bidai6'][1], T7[0]), ('b7', *[T7[1], T8[0]]), ('b8', T8[1], B[9]), ('b9', B[9], B[10]), ('b10', B[10], B[11]), ('b11', C['bidai11'][1], B[12]), ('b12', B[12], B[13]), ('22:65', C['ayat13'], B[14]), ('b14', B[14], T15[0]), ('b15', T15[1], C['ayat15']), ('43:13', C['ayat15'], B[16]), ('3 saat', C['cincin16'] + .2, C['cincin16'] + 2.8), ('b17', T17[1], M), ('b18', C['jom'], D - 1))]
