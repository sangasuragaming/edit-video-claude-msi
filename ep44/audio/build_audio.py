"""Sound bed of EP44 Lima minit lagi, mixed under the voiceover -> out/audio_mix.wav.
Small sounds of the places only: no music, no recitation. The alarm is heard twice, before the first word and in babak 15, as the script asks.
The quiet seconds of the script (after babak 1 to 14 and babak 15) are left without any sound.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']; L = {int(k): v for k, v in C['L'].items()}
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4444); t = np.arange(N) / R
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
def cicit(at_, amp, pan=.5, f=3300):  # a short chirp of a bird, far away
    x = at_
    for i in range(int(2 + 3 * rng.random())):
        d = .05 + .06 * rng.random(); n = int(d * R); b = np.arange(n) / R; q = f * (.85 + .4 * rng.random()); y = np.sin(2 * np.pi * np.cumsum(q * (1 + .22 * np.sin(np.pi * b / d) * (1 if i % 2 else -1))) / R) * np.sin(np.pi * b / d) ** 1.4; add(x, pan2(y * amp, pan)); add(x + .13, pan2(y * amp * .18, 1 - pan)); x += d + .03 + .07 * rng.random()
def kilau(at_, amp, f=1568, pan=.5):  # a small glint of light
    n = int(1.1 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b) * np.exp(-b * d) for k, g, d in ((1, 1., 5), (1.5, .55, 6.5), (2.01, .35, 8), (3.02, .15, 12))) * np.clip(b / .012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def pasir(at_, d, amp, puncak=.18):  # sand that runs down
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.1, ((1 - u) / (1 - puncak)) ** 1.6); m = int(d * 60); lip = np.interp(u, np.linspace(0, 1, m), .55 + .45 * rng.random(m)); add(at_, np.stack([(.7 * noise(n, 1800, 8500) + .5 * noise(n, 300, 1400)) * lip * e, (.7 * noise(n, 1800, 8500) + .5 * noise(n, 300, 1400)) * lip * e], 1) * amp)

def getar(a, b, amp):  # a phone that shakes on a mattress and rings softly; the rhythm is the one of the picture (sin(13 t) > -.55)
    n = int((b - a) * R); x = a + np.arange(n) / R; g = np.convolve((np.sin(x * 13) > -.55).astype(float), np.ones(700) / 700, 'same'); u = x - a
    y = (np.sin(2 * np.pi * 158 * u) + .55 * np.sign(np.sin(2 * np.pi * 158 * u + .4)) + .35 * np.sin(2 * np.pi * 474 * u)) * (.85 + .15 * np.sin(2 * np.pi * 27 * u)); y = band(y, 90, 1100) + .10 * noise(n, 300, 1800)
    q = np.zeros(n); k = 0
    for m in np.arange(0, b - a, .2416):  # two notes, one after the other
        i = int(m * R); l = min(n - i, int(.42 * R)); w = np.arange(l) / R; f = (1046.5, 1318.5)[k % 2]; q[i:i + l] += (np.sin(2 * np.pi * f * w) + .28 * np.sin(4 * np.pi * f * w) + .10 * np.sin(6 * np.pi * f * w)) * np.exp(-w * 10) * np.clip(w / .004, 0, 1); k += 1
    e = np.clip(u / .05, 0, 1) * np.clip((b - a - u) / .015, 0, 1); add(a, pan2((.50 * y * g + .62 * q) * e * amp, .58))
def dentum(at_, amp, f=52, d=1.1):  # something heavy comes down
    n = int(d * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * (f * b + 34 / 9 * (1 - np.exp(-b * 9)))) * np.exp(-b * 5.2) + .55 * noise(n, 60, 340) * np.exp(-b * 7) + .30 * noise(n, 400, 3200) * np.exp(-b * 16); add(at_, pan2(y * np.clip(b / .002, 0, 1) * amp / np.abs(y).max(), .5))
def golek(at_, d, amp, p0=.5, p1=.8):  # a stone that rolls
    n = int(d * R); u = np.arange(n) / n; g = np.sin(np.pi * u) ** .7 * (.55 + .45 * np.abs(np.sin(2 * np.pi * 3.1 * u * d))); y = (noise(n, 45, 260) + .25 * noise(n, 300, 1600)) * g; pn = lerp(p0, p1, u); add(at_, np.stack([y * (1.2 - pn), y * (.2 + pn)], 1) * amp)
def jangkrik(a, b, amp, f=4300, pan=.5):  # crickets, far away
    x = a + .2 * rng.random()
    while x < b:
        for i in range(3): n = int(.030 * R); w = np.arange(n) / R; add(x + i * .046, pan2(np.sin(2 * np.pi * f * w) * np.sin(np.pi * w / .030) ** 2 * amp, pan))
        x += .46 + .16 * rng.random()
def titik(at_, amp, pan=.45):  # one drop in a bowl
    n = int(.5 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * (760 * b + 620 * b ** 2 * 2.2)) * np.exp(-b * 15) + .35 * np.sin(2 * np.pi * 2280 * b) * np.exp(-b * 34); y *= np.clip(b / .003, 0, 1); add(at_, pan2(y * amp, pan)); add(at_ + .11, pan2(y * amp * .22, 1 - pan))
def tekan(at_, amp, pan=.5): ketuk(at_, amp, 420, pan, .9)  # a small switch

# ================================================================ the places
D = DUR; K = C
bed += angin(env([(0, .0010), (L[2][1], .0008), (L[3][0], .0006), (L[4][0], .0006), (L[4][1], .0052), (L[5][0], .0050), (L[5][1], .0010), (L[7][0], .0008), (L[7][1], .0048), (L[8][0], .0040), (L[8][1], .0006), (L[9][0], .0006), (L[9][1], .0056), (L[10][0], .0050), (L[10][1], .0052), (L[11][0], .0046), (L[11][1], .0012), (L[13][0], .0008), (L[16][0], .0008), (L[16][1], .0034), (D, .0040)]))
# babak 1: the alarm, a hand out of the blanket, one tap; then a dark room
getar(.06, K['tekan1'], .115); kain(.95, .85, .011, .55, .8, .5); tekan(K['tekan1'] - .01, .030, .58); kain(K['lima1'] + .9, 1.5, .008, .5, .6, .4); jangkrik(4.2, L[2][0] - .5, .0016, 4300, .25)
# babak 2: the rope comes down, three pats, three knots that draw tight, three lamps
a, b = K['turun2']; tiup(a, b - a + .2, .009, 260, 2400, .6); kain(a + .1, b - a, .007, .5, 1.2, .5); kain(K['simpul2'] - .1, 1.3, .008, .5, 1.2, .5)
for i, x in enumerate(K['tepuk2']): dentum(x - .02, .050, 74, .5); kain(x, .34, .016, .5, 1.6, .25); tekan(x + .10, .010, (.8, .7, .25)[i])
# babak 3: one leaf of the book; the shadow changes
a, b = K['selak3']; kain(a, b - a + .1, .017, .6, 1.8, .55); kain(b - .12, .22, .010, .35, 1.6, .3); a, b = K['hilang3']; tiup(a, b - a, .008, 300, 2400, .5); a, b = K['batu3']; tiup(a, b - a + .2, .012, 90, 700, .8); dentum(b - .04, .020, 62, .6)
# babak 4: the stone: air, the blow, pieces; it rolls off and is brought back; once more
for x, q in ((K['hempap4'], 1.), (K['hempap4b'], .9)):
    tiup(x - .62, .66, .020 * q, 120, 1500, .95); dentum(x - .01, .120 * q, 46, 1.5); pasir(x + .02, 1.3, .020 * q, .08)
    for _ in range(14): ketuk(x + .06 + .8 * rng.random() ** 1.5, (.008 + .012 * rng.random()) * q, 130 + 190 * rng.random(), .15 + .7 * rng.random(), .9)
a, b = K['golek4']; golek(a, b - a + .1, .026, .5, .8); a, b = K['bawa4']; golek(a, (b - a) * .7, .020, .8, .5); tiup(b - .5, .9, .007, 120, 900, .5); a, b = K['pulih4']; pasir(a, b - a + .2, .012, .5)
# babak 5: dust comes down in a quiet room
pasir(L[5][0] + .2, 2.2, .006, .2)
# babak 6: five lamps, four of them go down, one begins to shine
for i in range(5): kilau(L[6][0] + .30 + i * .16, .0050, (784, 880, 988, 1047, 1175)[i], .2 + .15 * i)
for i in range(4): tiup(K['malap6'] + .05 + i * .12, .6, .0045, 220, 1500, .3)
kilau(K['satu6'] + .3, .012, 1175, .6)
# babak 7: one day over the field: birds, then crickets, then the first light
for x, a, q in ((L[7][1] + .2, .007, .3), (at7 := K['gelincir7'] + .5, .006, .72)): cicit(x, a, q)
jangkrik(K['malam7'] + .4, K['fajar7'] + 1.0, .0030, 4250, .3); jangkrik(K['malam7'] + .6, K['fajar7'] + .8, .0022, 4620, .75); tiup(K['fajar7'] - .1, 1.6, .008, 220, 1900, .6); kilau(K['fajar7'] + .15, .012, 784, .5); cicit(K['saksi7'] + .6, .006, .66)
# babak 8: two halves that close, a long sheet
a, b = K['dekat8']; golek(a, b - a, .007, .5, .5); ketuk(b - .06, .026, 210, .5, .6); kilau(b + .02, .013, 988); kain(K['panjang8'] + .05, 1.2, .009, .5, 1.4, .45)
# babak 9: two banks of cloud, one line of light
a, b = K['temu9']; tiup(a - .2, b - a + .9, .011, 180, 2200, .75); kilau(b - .35, .012, 784, .5); kilau(b - .2, .008, 1175, .5)
# babak 10: a small fire that burns low; the sun
x = L[10][1]
while x < K['bangun10']: q = 1 - .85 * np.clip((x - K['sandar10']) / (K['bangun10'] - K['sandar10']), 0, 1); ketuk(x, (.003 + .010 * rng.random() ** 2) * q, 900 + 1500 * rng.random(), .35 + .3 * rng.random(), 1.6); x += .05 + .24 * rng.random()
a, b = K['suria10']; tiup(a, b - a + .6, .009, 200, 2200, .7); kilau(a + .5, .011, 784, .65)
# babak 11: one drop, then the mat is spread
titik(K['titis11'] + .63, .040); a, b = K['bentang11']; kain(a + .05, b - a, .016, .5, .9, .55); dentum(b - .25, .010, 92, .3)
# babak 12: a pencil on paper
a, b = K['tulis12']
for u0, u1 in ((.0, .48), (.56, .70), (.76, .86), (.92, 1.)): kain(lerp(a, b, u0), (b - a) * (u1 - u0), .008, .55, 2.4, .5)
# babak 13: every knot comes undone and a lamp goes on; the rope falls
for i, x in enumerate(K['lerai13']): kain(x - .40, .75, .014, .5, 1.5, .6); kilau(x + .18, .014, (784, 988, 1175)[i], (.3, .7, .35)[i]); tekan(x + .16, .012, (.25, .75, .3)[i])
kain(K['jatuh13'] + .15, .8, .012, .5, 1.2, .5); dentum(K['jatuh13'] + .78, .022, 88, .35)
# babak 14: the room, a bird outside
for x, a, q in ((L[14][1] + .5, .006, .8), (K['hidup14'] + 1.0, .005, .7)): cicit(x, a, q)
# babak 15: the same alarm; one tap; the blanket is thrown aside
getar(K['dering15'], K['tekan15'], .100); tekan(K['tekan15'] - .01, .028, .58); a, b = K['selak15']; kain(a, b - a, .024, .55, .9, .45); tiup(a + .1, .9, .010, 160, 1400, .4)
# babak 16: lamps, steps on the way to the mosque; the camera goes up
a, b = K['lampu16']
for i in range(9): tekan(a + .2 + (b - a) * i / 10, .008, .25 + .5 * rng.random())
for i in range(6): tapak(L[16][0] + .35 + .55 * i, .016, .42, 'tanah'); tapak(L[16][0] + .22 + .38 * i, .009, .60, 'tanah')
jangkrik(L[16][1], K['jom'] + 1.5, .0018, 4300, .7); tiup(K['jom'] - .1, 1.7, .012, 220, 2200, .5); tiup(K['naik16'], 1.1, .010, 400, 2600); tiup(K['qr'] - .1, 1.3, .014, 500, 3800)

# the quiet places of the script: after every babak from 1 to 14, and after 15
SENYAP = {str(k): (en(k) + (.05 if k != 4 else 1.05), L[k + 1][0] + .10) for k in range(1, 15)}; SENYAP['4'] = (L[5][0] + .35, L[5][1]); SENYAP['15'] = (K['selak15'][1] + .05, L[16][0] + .15)
SENYAP = {k: v for k, v in SENYAP.items() if v[1] > v[0] + .12}
z = np.ones(N)
for a, b in SENYAP.values(): z = np.where((t > a) & (t < b), 0, z)
k = np.hanning(int(.14 * R)); z = np.convolve(z, k / k.sum(), 'same'); bed *= z[:, None]

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9
mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24')
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3))
for n, a, b in [('b%d' % (i + 1), a, b) for i, (a, b) in enumerate(SCENES)] + [('senyap' + k, a + .05, b - .05) for k, (a, b) in SENYAP.items()] + [('infaq', K['qr'], D - 1)]: i, j = int(a * R), int(b * R); y = bed[i:j] * duck[i:j, None]; print(n, 'bed %.1f dB (peak %.1f)' % (db(y), 20 * np.log10(np.abs(y).max() + 1e-9)), 'vo %.1f dB' % db(vo[i:j]))
