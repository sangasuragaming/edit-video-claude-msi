"""Sound bed of EP45 Undur, mixed under the voiceover -> out/audio_mix.wav.
Small sounds of the places only: no music, no recitation, no call to prayer. Every time the prayer goes backwards a breath of air runs backwards.
When the marker reaches the very beginning (babak 10) every sound stops, as the storyboard asks; the dark pause of babak 6 is silent too.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
SCENES = json.loads(re.search(r'export const SCENES = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']; L = {int(k): v for k, v in C['L'].items()}
R = 44100; N = int(R * DUR); rng = np.random.default_rng(4545); t = np.arange(N) / R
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

def undur(at_, d, amp, pan0=.2, pan1=.8):  # air that runs backwards: it grows, then is cut, and slides from left to right like the picture
    n = int(d * R); u = np.arange(n) / n; e = u ** 2.4 * np.clip((1 - u) / .05, 0, 1); f = np.cumsum(lerp(190, 620, u ** 1.5)) / R; y = (.9 * noise(n, 240, 2600) + .35 * noise(n, 2600, 7600) * u) * (.72 + .28 * np.sin(2 * np.pi * np.cumsum(lerp(9, 22, u)) / R)) + .22 * np.sin(2 * np.pi * f); pn = lerp(pan0, pan1, u); add(at_, np.stack([y * e * (1.2 - pn), y * e * (.2 + pn)], 1) * amp)
def detik(at_, amp, pan=.75):  # one tick of the clock on the wall
    n = int(.06 * R); b = np.arange(n) / R; y = (np.sin(2 * np.pi * 2350 * b) + .5 * np.sin(2 * np.pi * 3710 * b)) * np.exp(-b * 190) + .4 * noise(n, 1200, 6000) * np.exp(-b * 330); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def ting(at_, amp, pan=.4):  # a key on a wooden floor: metal, then one small bounce
    for dt, q, r in ((0, 1., 1.), (.155, .42, 1.04), (.245, .17, .98)):
        n = int(.9 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * r * b + f) * np.exp(-b * d) for f, g, d in ((2637, 1., 9), (4186, .62, 13), (5920, .40, 20), (7902, .2, 30))) + .5 * noise(n, 1500, 8000) * np.exp(-b * 210); y *= np.clip(b / .0008, 0, 1); add(at_ + dt, pan2(y * amp * q / np.abs(y).max(), pan)); ketuk(at_ + dt, amp * .45 * q, 210, pan, .5)
def riak(a, b, amp):  # water that will not settle in a bowl
    x = a
    while x < b:
        n = int((.10 + .16 * rng.random()) * R); w = np.arange(n) / R; f = 380 + 620 * rng.random(); y = np.sin(2 * np.pi * (f * w + f * 1.3 * w ** 2)) * np.sin(np.pi * np.arange(n) / n) ** 1.6; add(x, pan2(y * amp * (.3 + .7 * rng.random()), .25 + .5 * rng.random())); x += .07 + .24 * rng.random()
def getar45(a, d, amp):  # a phone that shakes on a wooden floor: two short pulls
    for dt in (0, .52, 1.04):
        if dt > d: break
        n = int(.34 * R); u = np.arange(n) / R; y = np.sin(2 * np.pi * 152 * u) + .5 * np.sign(np.sin(2 * np.pi * 152 * u + .4)) + .3 * np.sin(2 * np.pi * 456 * u); y = band(y, 90, 1200) * (.85 + .15 * np.sin(2 * np.pi * 27 * u)) + .16 * noise(n, 300, 2200); add(a + dt, pan2(y * np.clip(u / .03, 0, 1) * np.clip((.34 - u) / .04, 0, 1) * amp, .72))

# ================================================================ the places
D = DUR; K = C; HENTI = (K['mentok10'] + .30, L[11][0] + .25)  # the marker hits the start: nothing is heard until the next babak
bed += angin(env([(0, .0012), (L[2][1], .0009), (K['beku3'], .0008), (K['beku3'] + .5, .0), (L[4][0], .0), (L[4][1], .0010), (L[5][0], .0009), (L[5][1], .0005), (L[6][0], .0005), (L[6][1], .0), (L[7][0], .0), (L[7][1], .0009), (L[8][0], .0009), (L[9][1], .0010), (K['mentok10'], .0010), (HENTI[1], .0034), (L[12][0], .0030), (L[12][1], .0024), (L[13][0], .0016), (L[13][1], .0), (L[14][0], .0), (L[14][1], .0016), (L[15][0], .0012), (L[15][1], .0036), (D, .0040)]))
# the air that runs backwards, every time the picture is pulled back
for k in (4, 5, 6, 7, 8, 9, 10): a, b = L[k]; undur(a - .22, b - a + .16, .034)
a, b = K['undur2']; undur(a - .1, 1.15, .030); undur(a + 1.5, b - a - 1.5, .012)
# babak 1: the mat is left; a clock, an empty room
for i in range(4): tapak(.12 + .44 * i, .016 * (1 - .18 * i), .36 - .05 * i)
kain(.02, .9, .010, .45, .8, .4)
for x in np.arange(2.15, L[2][0], 1.0): detik(x, .0085)
# babak 2: birds outside; babak 3: everything holds still
cicit(K['tajuk2'] + 2.4, .006, .7); cicit(K['cari2'] - 1.1, .004, .3); tiup(K['beku3'] - .55, .6, .010, 180, 1800, .9); kilau(K['khusyuk3'], .010, 784, .5)
# babak 4: three things come in; the key falls exactly on its word
for x, q in ((L[4][1] + .1, .3), (L[4][1] + .6, .5), (L[4][1] + 1.1, .7)): tiup(x, .5, .006, 300, 2600, .5)
kain(K['tiga4'] - .2, .5, .006, .5, 2.0, .4); ting(K['ting4'], .055); a, b = K['pudar4']; tiup(a, b - a + .2, .007, 250, 2000, .5)
# babak 5: a drop, water that will not rest; three times back; then it is still
titik(K['titis5'] + .10, .046); riak(K['titis5'] + .3, K['panel5'] - .3, .0085); riak(K['panel5'] - .3, K['tenang5'] - .5, .0060); riak(K['tenang5'] - .5, K['tenang5'] + .1, .0025)
for x in K['patah5']: undur(x - .62, .70, .018); titik(x + .06, .018, .5)
kilau(K['tenang5'] + .35, .010, 659, .5)
# babak 6: two panels
kilau(K['panel6'], .007, 784, .4); kilau(K['panel6b'], .007, 988, .6)
# babak 7: sleeves of somebody who lifts the hands; a clock
kain(K['angkat7'] - .2, .9, .012, .5, .9, .45)
for x in np.arange(K['hati7'] + .5, L[8][0] - .3, 1.0): detik(x, .0060)
# babak 8: one line of light over cloth, the other cloth; a phone on the floor
a, b = K['kilat8']; kilau(a + .2, .008, 1175, .5); a, b = K['tukar8']; kain(a, b - a + .1, .015, .5, 1.2, .5); getar45(K['getar8'], 1.1, .050)
# babak 9: a plate, steam, a door that stands open
ketuk(K['nasi9'] - .05, .030, 640, .5, .9); ketuk(K['nasi9'] + .12, .012, 1250, .6, .9); tiup(K['nasi9'] + .3, 2.2, .005, 1500, 6800, .3); titik(K['perut9'] + .5, .012, .25); titik(K['pintu9'] + .2, .012, .25); golek(K['pintu9'] - .1, .8, .006, .3, .25)
# babak 10: the marker stops
dentum(K['mentok10'] - .01, .090, 66, .8); ketuk(K['mentok10'] - .01, .050, 240, .2, .8)
# babak 11: crickets far away; three things in a box, the lid, a light that moves
for i, x in enumerate(K['masuk11']): kain(x + .05, .45, .008, .5, 1.4, .5); ketuk(x + .74, .030, (150, 330, 210)[i], .25, (.5, 1.2, .9)[i])
ting(K['masuk11'][1] + .74, .010, .25); dentum(K['tutup11'] + .42, .026, 96, .35); kilau(K['gerak11'] + .2, .010, 784, .5); jangkrik(K['gerak11'], L[12][0], .0011, 4300, .6)
# babak 12: evening behind the window
cicit(L[12][1] + .5, .004, .7); jangkrik(L[12][1], L[13][0], .0014, 4300, .35); kilau(K['dgn12'], .012, 988, .5)
# babak 13: two lamps, first and last
kilau(K['buka13'], .011, 784, .5); kilau(K['sama13'], .011, 784, .4); kilau(K['sama13'] + .02, .011, 1175, .6)
# babak 14: forward again: a plate, a phone that goes dark, footsteps to the mat, a light that arrives
tiup(K['maju14'] - .1, .9, .010, 260, 2600, .5); a = K['makan14']
for i, x in enumerate((.10, .42, .66, .90)): ketuk(a + x, .011, 1500 + 210 * i, .5, .8)
tekan(K['senyap14'] + .12, .024, .4)
for i in range(3): tapak(K['hati14'][0] + .25 + .5 * i, .014, .5)
tiup(K['naik14'], 1.3, .008, 220, 1800, .7); kilau(K['penuh14'] + .1, .017, 784, .5); kilau(K['penuh14'] + .25, .010, 1175, .5); kain(K['takbir14'] - .15, .9, .012, .5, .9, .45)
# babak 15: lamps of the houses go to the mosque
for i in range(7): kilau(K['rumah15'] + .15 + .32 * i, .0040, (784, 880, 988, 1175, 988, 1319, 1175)[i], .2 + .1 * i)
kilau(K['tiba15'], .011, 784, .5); jangkrik(L[15][1], K['jom'] + 2.0, .0018, 4300, .7); tiup(K['naik15'], 1.1, .010, 400, 2600); tiup(K['qr'] - .1, 1.3, .014, 500, 3800)

# the silent places: the dark pause of babak 6, and everything after the marker stops in babak 10
SENYAP = {'6': (K['gelap6'][0] + .05, K['gelap6'][1] - .05), '10': HENTI}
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
