"""Sound bed of EP47 Menepi, mixed under the voiceover -> out/audio_mix.wav.
Small sounds only: no music, no recitation. The turn signal is heard in babak 1 and babak 11 only, on the beat of the lamps in the picture.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']; L = {float(k): v for k, v in C['L'].items()}
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4747); t = np.arange(N) / R
st = lambda k: SCENES[k - 1][0]; en = lambda k: SCENES[k - 1][1]

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R)
    X *= 1 / (1 + (f / hi) ** 4) * (1 - 1 / (1 + (f / lo) ** 4)); return np.fft.irfft(X, len(x))
def noise(n, lo, hi): x = band(rng.standard_normal(n), lo, hi); return x / np.sqrt((x ** 2).mean())
def env(K): return np.interp(t, [k for k, _ in K], [v for _, v in K])  # keys (time, level)
bed = np.zeros((N, 2))
def add(at_, x):  # x: (n, 2)
    a = max(0, int(at_ * R)); x = x[:max(0, N - a)]; bed[a:a + len(x)] += x
lerp = lambda a, b, u: a + (b - a) * u

def angin(level):  # wind: a low breath and a leafy hiss that swell slowly, different left and right
    out = np.zeros((N, 2)); lo, hi = noise(N, 140, 620), noise(N, 1700, 6200)
    for ch in (0, 1):
        g = np.interp(t, np.arange(0, DUR + 2, 1.7), .55 + .45 * rng.random(len(np.arange(0, DUR + 2, 1.7)))); g = np.clip(g, 0, 1) ** 1.5
        out[:, ch] = (.65 * lo + .35 * noise(N, 140, 620)) * g + .26 * (.5 * hi + .5 * noise(N, 1700, 6200)) * g ** 1.6
    return out * level[:, None]
pan2 = lambda y, pan: np.stack([y * (1.2 - pan), y * (.2 + pan)], 1)
def ketuk(at_, amp, f=190, pan=.4, keras=.5):  # one thing set on another
    n = int(.28 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b + k) * np.exp(-b * d) for k, g, d in ((1, 1., 26), (1.72, .6, 38), (2.9, .35, 60), (5.1, .22 * keras, 95))) + keras * .5 * noise(n, 500, 3200) * np.exp(-b * 130); y *= np.clip(b / .0012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def tapak(at_, amp, pan=.5, jenis='lantai'):  # one step: a bare foot on tiles, or on sand and earth
    n = int(.20 * R); b = np.arange(n) / R; y = (np.sin(2 * np.pi * (92 * b + 5 * (1 - np.exp(-b * 60)))) * np.exp(-b * 34) + .50 * noise(n, 260, 1500) * np.exp(-b * 60) + .16 * noise(n, 1500, 5200) * np.exp(-b * 90)) if jenis == 'lantai' else (.55 * np.sin(2 * np.pi * 78 * b) * np.exp(-b * 36) + .8 * noise(n, 500, 3600) * np.exp(-((b - .035) / .034) ** 2) + .4 * noise(n, 180, 800) * np.exp(-b * 38)); y *= np.clip(b / .003, 0, 1); add(at_, pan2(y * amp * (.8 + .4 * rng.random()) / np.abs(y).max(), pan))
def tiup(at_, d, amp, lo, hi, puncak=.4):  # one breath of air
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.6, ((1 - u) / (1 - puncak)) ** 1.8); add(at_, np.stack([noise(n, lo, hi) * e, noise(n, lo, hi) * e], 1) * amp)
def kain(at_, d, amp, pan=.5, kasar=1., puncak=.45):  # cloth that moves
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.2, ((1 - u) / (1 - puncak)) ** 1.5); m = max(4, int(d * 17)); lip = np.interp(u, np.linspace(0, 1, m), .25 + .75 * rng.random(m) ** 1.6)
    y = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700) + .30 * kasar * noise(n, 4200, 9000)) * lip * e; z = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700)) * lip * e; add(at_, np.stack([(.7 * y + .3 * z) * (1.2 - pan), (.7 * y - .3 * z) * (.2 + pan)], 1) * amp * 1.9)

def kilau(at_, amp, f=1568, pan=.5):  # a small glint of light
    n = int(1.1 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b) * np.exp(-b * d) for k, g, d in ((1, 1., 5), (1.5, .55, 6.5), (2.01, .35, 8), (3.02, .15, 12))) * np.clip(b / .012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def dentum(at_, amp, f=52, d=1.1):  # something heavy comes down
    n = int(d * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * (f * b + 34 / 9 * (1 - np.exp(-b * 9)))) * np.exp(-b * 5.2) + .55 * noise(n, 60, 340) * np.exp(-b * 7) + .30 * noise(n, 400, 3200) * np.exp(-b * 16); add(at_, pan2(y * np.clip(b / .002, 0, 1) * amp / np.abs(y).max(), .5))
def jangkrik(a, b, amp, f=4300, pan=.5):  # crickets, far away
    x = a + .2 * rng.random()
    while x < b:
        for i in range(3): n = int(.030 * R); w = np.arange(n) / R; add(x + i * .046, pan2(np.sin(2 * np.pi * f * w) * np.sin(np.pi * w / .030) ** 2 * amp, pan))
        x += .46 + .16 * rng.random()

def air(a, b, amp, pan=.72):  # the kitchen tap: water on steel
    n = int((b - a) * R); u = np.arange(n) / R; m = max(4, int((b - a) * 22)); lip = np.interp(u, np.linspace(0, b - a, m), .70 + .30 * rng.random(m)); e = np.clip(u / .18, 0, 1) * np.clip((b - a - u) / .28, 0, 1)
    y = (.80 * noise(n, 700, 4200) + .45 * noise(n, 220, 760) + .22 * noise(n, 4200, 9500)) * lip * e; z = noise(n, 900, 5200) * lip * e; add(a, np.stack([(.8 * y + .2 * z) * (1.2 - pan), (.8 * y - .2 * z) * (.2 + pan)], 1) * amp)

def kereta(a, b, amp):  # a small car that goes away
    n = int((b - a) * R); u = np.arange(n) / n; f = lerp(38, 62, np.clip(u * 1.5, 0, 1)) * (1 - .10 * np.clip((u - .55) * 3, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / R; y = np.sin(ph) + .7 * np.sin(2 * ph + .6) + .42 * np.sin(3 * ph + 1.1) + .22 * np.sin(5 * ph); y = band(y * (.86 + .14 * np.sin(ph / 2)), 40, 520) + .30 * noise(n, 120, 900) * np.clip(u * 2, 0, 1); e = np.clip(u / .05, 0, 1) * np.clip((1 - u) / .55, 0, 1) ** 1.5; pn = lerp(.28, .85, u); add(a, np.stack([y * e * (1.2 - pn), y * e * (.2 + pn)], 1) * amp)
def tik(at_, amp, tok=False, pan=.45):  # the relay of the turn signal: on, off
    n = int(.07 * R); b = np.arange(n) / R; f = 1180 if tok else 1560; y = (np.sin(2 * np.pi * f * b) + .6 * np.sin(2 * np.pi * f * 1.63 * b + 1)) * np.exp(-b * 150) + .5 * noise(n, 700, 5200) * np.exp(-b * 260) + .45 * np.sin(2 * np.pi * 240 * b) * np.exp(-b * 90); y *= np.clip(b / .0006, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def isyarat(a, b, amp, pan=.45, T=.72):  # the same beat as the lamps in main.js (DETIK), off at .52
    x = a
    while x < b - .05: tik(x, amp, False, pan); x + .52 * T < b and tik(x + .52 * T, amp * .8, True, pan); x += T
def dering(at_, d, amp, pan=.5, redam=9000):  # a phone: two soft tones in turn, and the buzz of its body
    n = int(d * R); b = np.arange(n) / R; q = (b * 14).astype(int); f = np.where(q % 2, 1047., 1319.); y = np.sin(2 * np.pi * np.cumsum(f) / R) + .28 * np.sin(4 * np.pi * np.cumsum(f) / R); y *= .65 + .35 * np.cos(2 * np.pi * b * 14) ** 2; bz = np.sign(np.sin(2 * np.pi * 148 * b)) * .5 + .5 * np.sin(2 * np.pi * 74 * b); y = band(.55 * y + .45 * band(bz, 60, 700), 60, redam); y *= np.clip(b / .03, 0, 1) * np.clip((d - b) / .10, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def titis(at_, amp, pan=.5):  # one drop on still water
    n = int(.9 * R); b = np.arange(n) / R; y = np.zeros(n)
    for dt, f0, f1, g in ((.0, 520, 1180, 1.), (.085, 760, 1620, .45), (.19, 640, 1350, .22)):
        m = int(dt * R); u = b[:n - m]; y[m:] += g * np.sin(2 * np.pi * np.cumsum(f1 - (f1 - f0) * np.exp(-u * 42)) / R) * np.exp(-u * 24) * np.clip(u / .003, 0, 1)
    y += .10 * noise(n, 900, 5000) * np.exp(-b * 60); add(at_, pan2(y * amp / np.abs(y).max(), pan)); add(at_ + .16, pan2(y * amp * .25 / np.abs(y).max(), 1 - pan)); add(at_ + .31, pan2(y * amp * .12 / np.abs(y).max(), pan))
def hujan(level, lo=500, hi=5200):  # rain on glass and cloth, close and small
    x = np.zeros((N, 2)); g = np.interp(t, np.arange(0, DUR + 1, .09), .7 + .3 * rng.random(len(np.arange(0, DUR + 1, .09))))
    for ch in (0, 1): x[:, ch] = (.8 * noise(N, lo, hi) + .35 * noise(N, 140, 600)) * g
    return x * level[:, None]
def rintik(a, b, amp):  # single drops over the rain
    x = a
    while x < b: n = int(.05 * R); w = np.arange(n) / R; f = 900 + 1900 * rng.random(); y = np.sin(2 * np.pi * f * w) * np.exp(-w * 130) + .5 * noise(n, 1200, 6000) * np.exp(-w * 220); add(x, pan2(y * amp * (.3 + .7 * rng.random()), .15 + .7 * rng.random())); x += .03 + .16 * rng.random()
def enjin(level, f0):  # a small engine, seen from outside: level and turn over time
    f = np.interp(t, [a for a, _ in f0], [b for _, b in f0]); ph = 2 * np.pi * np.cumsum(f) / R; y = np.sin(ph) + .7 * np.sin(2 * ph + .6) + .42 * np.sin(3 * ph + 1.1) + .22 * np.sin(5 * ph); y = band(y * (.86 + .14 * np.sin(ph / 2)), 40, 520) + .28 * noise(N, 120, 900); z = np.roll(y, int(.011 * R)); return np.stack([.75 * y + .25 * z, .25 * y + .75 * z], 1) * level[:, None]
def hidup(at_, amp, pan=.5):  # the starter, then the engine catches
    n = int(.62 * R); b = np.arange(n) / R; y = (.7 * noise(n, 220, 1500) + .8 * np.sin(2 * np.pi * 96 * b)) * (.45 + .55 * np.sin(2 * np.pi * 10.5 * b) ** 2); y *= np.clip(b / .02, 0, 1) * np.clip((.62 - b) / .12, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan)); dentum(at_ + .56, amp * .9, 58, .6)
def klik(at_, amp, pan=.5): ketuk(at_, amp, 420, pan, .9)  # a lamp comes on

# ================================================================ the places
D = DUR; K = C; be = K['beku1']
# the air: night road; the world holds still while the phone rings; open desert; still water; night again
bed += angin(env([(0, .0030), (be[0], .0030), (be[1], .0), (L[2][0], .0), (L[2][1], .0016), (L[3][0], .0016), (L[3][1], .0034), (K['panel3'], .0026), (K['duduk3'], .0016), (K['langit3'][1], .0030), (K['panel4'], .0016), (K['turun4'], .0018), (L[5][0], .0030), (L[5][1], .0005), (L[7][0], .0005), (L[7][1], .0010), (L[8][0], .0008), (L[8][1], .0005), (L[9][0], .0010), (L[9][1], .0003), (L[9.5][0], .0003), (L[9.5][1], .0016), (L[10][0], .0016), (L[10][1], .0015), (L[11][0], .0015), (L[11][1], .0018), (L[11.5][0], .0014), (L[11.5][1], .0003), (L[12][0], .0003), (L[12][1], .0014), (K['undur12'], .0022), (D, .0026)]))
# babak 1: the hum inside the car; the call; everything stops, only the signal goes on
bed += enjin(env([(0, .0), (.35, .0062), (K['dalam1'] - .15, .0062), (K['dalam1'] + .1, .0042), (K['luar1'] - .1, .0042), (K['luar1'] + .05, .0066), (be[0] + .1, .0050), (be[1], .0), (D, 0)]), [(0, 54), (3, 58), (be[0], 58), (be[1], 30), (D, 30)])
dering(K['dering1'], .78, .030); tiup(be[0], be[1] - be[0] + .12, .013, 160, 1300, .8); dentum(be[1] - .02, .050, 48, 1.0); isyarat(K['isyarat1'], L[2][0] + .1, .034)
# babak 2: three cars, three ways of carrying it
h_ = K['henti2']; bed += enjin(env([(0, 0), (L[2][0], 0), (L[2][1], .0044), (K['kata2'][1] - .2, .0044), (K['kata2'][1] + .5, .0095), (K['kata2'][2] + .4, .0060), (L[3][0], .0042), (L[3][1] - .8, .0), (D, 0)]), [(0, 50), (K['kata2'][1] - .2, 52), (K['kata2'][1] + .9, 92), (K['kata2'][2] + .5, 74), (L[3][1], 60), (D, 60)]); dering(K['kata2'][0] + .05, .5, .011, .22, 2600); tiup(K['kata2'][1] - .05, 1.3, .011, 260, 2100, .35)
# babak 3: sand; slow steps of a beast that carries somebody we do not see; the tracks leave the road
tiup(L[3][0], 3.2, .016, 700, 5200, .45)
for i, x in enumerate(np.arange(K['jejak3'] - .9, K['panel3'] - .6, .74)): tapak(x, .020 if x < K['jejak3'] + 6 else .013, .42 + .16 * (i % 2), 'pasir')
kilau(K['tepi3'], .012, 784, .6); tiup(K['tepi3'] - .1, 1.5, .007, 300, 2400, .5); kain(K['duduk3'] - .3, 1.0, .008, .4, 1.2)
# babak 4: up, and on again
kain(K['turun4'] + .3, 1.1, .008, .45, 1.2); kilau(K['jalan4'], .012, 587, .4); kilau(K['jalan4'] + .14, .008, 784, .55)
for i, x in enumerate(np.arange(K['jalan4'] + .2, L[5][0] + .2, .52)): tapak(x, .018, .42 + .16 * (i % 2), 'pasir')
# babak 5: one drop
titis(K['titis5'], .075); dering(K['telefon5'] + .05, .9, .0105, .5, 1500); dering(K['telefon5'] + 1.35, .9, .0085, .5, 1200)
# babak 6: two words take light
kilau(K['sabar6'] + .1, .011, 587, .55); kilau(K['solat6'] + .1, .011, 784, .45)
# babak 7: two lamps, one place
klik(K['sabar7'], .034, .25); kilau(K['sabar7'] + .05, .007, 587, .25); klik(K['solat7'], .034, .75); kilau(K['solat7'] + .05, .007, 784, .75); kilau(K['temu7'][1] - .1, .012, 880, .5)
# babak 8: dry outside, rain inside; then it gets less
a, b = K['reda8']; bed += hujan(env([(0, 0), (K['hujan8'] - .1, 0), (K['hujan8'] + 1.2, .0062), (K['panel8'] + .5, .0040), (a, .0038), (b, .0002), (b + .5, 0), (D, 0)])); rintik(K['hujan8'] + .2, a + 1.5, .0044); rintik(a + 1.5, b - .6, .0022); kilau(b - .1, .009, 659, .5)
# babak 9: the lamps along the road, one after another
a, b = K['lampu9']
for i in range(7): x = lerp(a, b, i / 6); klik(x, .030 * .86 ** i, .68 - .05 * i); kilau(x + .03, .0052 * .9 ** i, (587, 659, 784, 880, 988, 1175, 1319)[i], .68 - .05 * i)
# babak 10: two ways, and one road after both
a, b = K['senang10']; kilau(a, .007, 880, .25); bed += hujan(env([(0, 0), (L[10][0], 0), (L[10][1] + .5, .0012), (K['susah10'][0], .0016), (K['susah10'][0] + .8, .0034), (K['susah10'][1] - .6, .0030), (L[11][1], 0), (D, 0)])); kilau(K['susah10'][1] - .5, .010, 784, .5)
# babak 11: the same phone; this time the signal comes before everything else
bed += enjin(env([(0, 0), (L[11][0], 0), (L[11][1], .0050), (K['menepi11'], .0046), (L[11.5][1], .0), (K['enjin11'] + .5, .0), (K['enjin11'] + .75, .0075), (K['jalan11'], .0058), (K['panel11'] + .4, .0050), (K['undur12'], .0024), (K['undur12'] + 2, .0), (D, 0)]), [(0, 54), (L[11][1], 56), (K['menepi11'] + 1.4, 42), (K['enjin11'], 30), (K['enjin11'] + .6, 34), (K['enjin11'] + .95, 62), (K['jalan11'], 46), (K['panel11'] + 2, 58), (D, 58)])
dering(K['dering11'], 1.1, .026); isyarat(K['isyarat11'], L[11.5][0] + .3, .034); kilau(K['menepi11'] + .1, .010, 784, .5)
kain(L[11.5][1] + .1, .9, .007, .5, .7); kain(K['nangis11'] + .2, 1.1, .005, .5, .6)
hidup(K['enjin11'] - .05, .040); isyarat(K['isyarat11b'], K['isyarat11b'] + 4.3, .024)
# babak 12: the mosque at night, its lamps on
jangkrik(K['undur12'] + .3, K['qr'] + 1, .0014, 4300, .7); kilau(K['garis12'], .010, 587, .45); kilau(K['garis12'] + .9, .010, 784, .55); tiup(K['naik12'], 1.1, .009, 400, 2600); tiup(K['qr'] - .6, 1.2, .012, 500, 3800)

# verses, hadith and the words of the scholars: almost only the voice
TENANG = {'p3': (K['panel3'], K['tepi3'] - .3), 'p4': (K['panel4'], K['turun4'] - .2), 'p5': (K['panel5'], K['titis5'] - .25), 'p6': (K['panel6'], L[7][0] - .2), 'p7': (K['panel7'], K['temu7'][0] - .2), 'p8': (K['panel8'], K['reda8'][0]), 'p9': (K['panel9'], K['lampu9'][0] - .4), 'p10': (K['panel10'], K['susah10'][1] - .7), 'p11': (K['panel11'] + 2.3, K['undur12'] - .4)}
z = np.ones(N)
for a, b in TENANG.values(): z = np.where((t > a) & (t < b), .55, z)
k = np.hanning(int(.5 * R)); z = np.convolve(z, k / k.sum(), 'same'); bed *= z[:, None]

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9
mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24')
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3))
for n, a, b in [('b%d' % (i + 1), a, b) for i, (a, b) in enumerate(SCENES)] + [(k, a + .05, b - .05) for k, (a, b) in TENANG.items()] + [('infaq', K['qr'], D - 1)]: i, j = int(a * R), int(b * R); y = bed[i:j] * duck[i:j, None]; print(n, 'bed %.1f dB (peak %.1f)' % (db(y), 20 * np.log10(np.abs(y).max() + 1e-9)), 'vo %.1f dB' % db(vo[i:j]))
