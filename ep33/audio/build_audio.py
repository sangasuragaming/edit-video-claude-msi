"""Sound bed of EP33 Goncang pokok itu, mixed under the voiceover -> out/audio_mix.wav.
The storyboard asks for wind, leaves, water and birds only: no music, no recitation. In the three quiet seconds of babak 14 only wind and leaves are heard.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(3333); t = np.arange(N) / R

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
# ---------------------------------------------------------------- leaves: a dry flutter of fronds, uneven, different left and right
def daun(level):
    out = np.zeros((N, 2)); kk = np.arange(0, DUR + 1, .11)
    for ch in (0, 1): g = np.interp(t, kk, rng.random(len(kk)) ** 2.2); out[:, ch] = noise(N, 2100, 7600) * g + .5 * noise(N, 900, 2600) * np.interp(t, kk, rng.random(len(kk)) ** 3)
    return out * level[:, None]
# ---------------------------------------------------------------- a stream: a soft rush and many small bubbles
def air(level, gelembung=34):
    x = np.stack([noise(N, 420, 2600) * .55 + noise(N, 1500, 6200) * .22 for _ in (0, 1)], 1); g = np.interp(t, np.arange(0, DUR + 1, .37), .75 + .25 * rng.random(len(np.arange(0, DUR + 1, .37)))); x *= g[:, None]; b2 = np.zeros((N, 2)); idx = np.flatnonzero(level > .001)
    for a in rng.choice(idx, int(len(idx) / R * gelembung)) if len(idx) else []:
        L = min(int(R * (.03 + .05 * rng.random())), N - a); b = np.arange(L) / R; f = 380 + 900 * rng.random() ** 1.4; y = np.sin(2 * np.pi * (f * b + f * (2 + 5 * rng.random()) * b * b)) * np.sin(np.pi * np.arange(L) / L) ** 1.5 * rng.random() ** 2 * 2.6; pan = rng.random(); b2[a:a + L, 0] += y * (1 - .7 * pan); b2[a:a + L, 1] += y * (.3 + .7 * pan)
    return (x + b2 * .55) * level[:, None]
# ---------------------------------------------------------------- single sounds
def tiup(at_, d, amp, lo, hi, balik=False, puncak=.4):  # one gust; balik: played backwards (grows, then stops)
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.6, ((1 - u) / (1 - puncak)) ** 1.8); e = np.clip((1 - np.arange(n) / n), 0, 1)[::-1] ** 2.6 * np.clip((1 - u) / .06, 0, 1) if balik else e
    add(at_, np.stack([noise(n, lo, hi) * e, noise(n, lo, hi) * e], 1) * amp)

def goncang(at_, d, amp, lembut=.5):  # hands shake the trunk: low knocks in the wood, a creak, then the fronds answer
    n = int(d * R); b = np.arange(n) / R; e_ = np.clip(b / .05, 0, 1) * np.exp(-np.maximum(0, b - d * .35) * 3.2); w = np.abs(np.sin(2 * np.pi * 3.4 * b)) ** 3
    kayu = noise(n, 60, 260) * w * 1.1 + noise(n, 260, 900) * w * .28 * lembut; d1, d2 = noise(n, 1900, 7200), noise(n, 1900, 7200); gt = np.interp(b, np.arange(0, d + .2, .07), rng.random(len(np.arange(0, d + .2, .07)))) ** 1.4
    add(at_, np.stack([(kayu + d1 * gt * .55) * e_, (kayu + d2 * gt[::-1] * .55) * e_], 1) * amp)
def tup(at_, amp, pan=.5, lo=90, hi=620):  # a date lands on sand
    n = int(.16 * R); b = np.arange(n) / R; x = noise(n, lo, hi) * np.exp(-b * 42) * np.clip(b / .002, 0, 1) * amp; add(at_, np.stack([x * (1.25 - pan * .8), x * (.45 + pan * .8)], 1))
def kepak(at_, d, amp, f=4.3, p0=.4, p1=.6):  # wing beats
    n = int(d * R); b = np.arange(n) / R; g = np.clip(np.sin(2 * np.pi * f * 2 * b), 0, 1) ** 1.6 * np.sin(np.pi * np.arange(n) / n) ** .6; x = noise(n, 260, 2400) * g * amp; q = np.linspace(p0, p1, n); add(at_, np.stack([x * (1.2 - q), x * (.2 + q)], 1))
def cicit(at_, amp, f0=3900, k=3, pan=.5):  # a small bird: a few very short falling chirps
    for i in range(k):
        n = int((.05 + .03 * rng.random()) * R); b = np.arange(n) / R; f = f0 * (1 + .12 * rng.random()); y = np.sin(2 * np.pi * (f * b - f * 2.6 * b * b)) * np.sin(np.pi * np.arange(n) / n) ** 2 * amp * (.7 + .3 * rng.random()); add(at_ + i * (.10 + .03 * rng.random()), np.stack([y * (1.2 - pan), y * (.2 + pan)], 1))

# ================================================================ levels
D = DUR; M15 = C['m15']
bed += angin(env([(0, .010), (C['pokok1'], .012), (B[2], .010), (C['morph'], .013), (C['dia'], .014), (B[3], .010), (C['hati3'], .006), (C['surah4'], .010), (C['ayat64'], .007), (B[5] - .3, .007), (C['lentera'] + 1, .009), (C['tahu5'], .007), (C['semalam'], .010), (C['duduk'], .006), (C['rasul7'], .010), (C['hadis7'], .007), (C['pulang'], .009), (C['t8'], .006), (C['kosong'], .005), (B[9] - .3, .008), (C['kembali'] + 1.5, .024), (C['maryam'], .022), (C['ayat23'], .018), (B[10] - .2, .020), (C['ayat24'], .010), (C['ayat25'], .008), (B[11], .008), (C['tenang'] + .5, .004), (C['gegar11'] - .1, .004), (C['gegar11'] + .5, .012), (C['tangan11'], .008), (B[12], .012), (C['allah12'], .010), (C['tetapi'], .007), (B[13], .010), (C['hadis13'], .007), (B[14] - .3, .008), (C['sebut'], .010), (C['janji'], .009), (C['senyap'], .012), (C['senyap'] + 1, .021), (C['mohon'] - .5, .020), (C['mohon'] + .3, .009), (M15, .010), (C['esok'], .010), (C['buah'], .008), (B[16], .010), (C['qr'], .009), (D, .008)]))
bed += daun(env([(0, .006), (C['sakit'] + .6, .010), (C['pokok1'], .003), (C['pokok1'] + 1, .002), (B[2], .006), (C['morph'], .008), (C['dia'], .004), (C['tiga'], .005), (B[4], .004), (C['ayat64'], .003), (B[5], .003), (C['duduk'], .004), (C['rasul7'], .008), (C['hadis7'], .007), (C['t8'], .007), (B[9], .007), (C['kembali'] + 1.5, .009), (B[10], .008), (C['ayat24'], .004), (B[11], .004), (C['tenang'], .001), (C['gegar11'], .001), (C['gegar11'] + .3, .014), (C['hati11'], .003), (C['tangan11'], .003), (C['tangan11'] + .4, .015), (B[12] + .5, .005), (C['tanpa'], .010), (C['goncang12'], .006), (B[13], .006), (B[14], .005), (C['senyap'], .006), (C['senyap'] + .8, .014), (C['mohon'] - .5, .013), (C['mohon'] + .3, .005), (C['esok'] + 1, .007), (C['buah'] - .3, .002), (C['urus'] - .1, .003), (C['urus'] + .4, .014), (B[16] + .3, .006), (C['qr'], .003), (D, .002)]))
bed += 1.4 * air(env([(0, 0), (C['sungai'] - .1, 0), (C['sungai'] + .8, .012), (C['bawah'] + 1.2, .024), (C['ayat25'] + .4, .016), (B[11], .016), (C['tenang'] + 1.4, .008), (B[12], .008), (C['syanqiti'], .004), (C['tanpa'], .002), (C['goncang12'], .008), (B[13] + 1, .011), (C['hadis13'], .008), (B[14] - .3, .008), (B[14] + .6, 0), (D, 0)]))
# every shake
goncang(C['goncang1'], 2.0, .075); goncang(C['morph'], 2.0, .060); goncang(C['gegar'], 3.4, .085); goncang(C['gugur'] - .1, 1.6, .050); goncang(C['gegar11'], 1.1, .040); goncang(C['tangan11'] + .1, 1.7, .070); goncang(C['goncang12'], 1.6, .075); goncang(C['kecil14'], 1.3, .040); goncang(C['goncang15'], 1.3, .075)
for x in ('panggilan', 'borang', 'janji'): goncang(C[x], .8, .026)
# the dates of 19:25 (times of main.js: gugur + a * .82, about .95 s in the air), and the single one of babak 12
for a, x in zip((0, .18, .3, .42, .55, .7, .82, .95, 1.05, 1.2, 1.3, 1.38, 1.5, 1.62, 1.75, 1.85), (1.15, .62, -.95, -1.55, 1.95, 1.75, -.35, -2.15, 2.4, .55, -1.35, -1.75, 2.55, 1.35, -2.6, .95)): tup(C['gugur'] + a * .82 + 1.05, .16 + .10 * rng.random(), .5 + x / 6)
tup(C['goncang12'] - .55, .34, .55); tup(C['goncang12'] - .02, .10, .55)
# the bird: a few calls at dawn, out in the morning, home in the evening
for x, a, q in ((C['hadis7'] - 1.2, .020, .4), (C['hadis7'] + 1.4, .016, .55), (C['burung'] - 1.5, .018, .5), (C['burung'] + .4, .022, .5), (C['keluar'] - .1, .024, .55), (C['kenyang'] + .2, .020, .45)): cicit(x, a, 3600 + 700 * rng.random(), 2 + int(rng.random() * 3), q)
kepak(C['keluar'] + .1, 1.7, .070, p0=.5, p1=.8); kepak(C['pulang'] + .3, 1.6, .060, p0=.2, p1=.5)
for x in (C['hadis13'] + 1.6, C['esok'] + 1.1, C['esok'] + 2.6, B[16] + .9): cicit(x, .012, 3500 + 900 * rng.random(), 3, rng.random())
# air carried along with the camera and the changes of the tree
tiup(C['morph'] + .1, 2.6, .030, 300, 2600); tiup(C['tiga'] - .4, 1.5, .020, 260, 1700); tiup(C['surah4'] - .5, 1.6, .022, 300, 2200); tiup(B[5] - .3, 1.8, .024, 200, 1300); tiup(C['yakin6'] + .1, 1.8, .014, 300, 1800); tiup(C['rasul7'] - .7, 1.8, .026, 260, 2000); tiup(C['t8'] - .25, .9, .030, 600, 4200)
tiup(C['kembali'] - .4, 2.6, .036, 160, 1200); tiup(C['tanpa'] - 5, 4.6, .014, 300, 1700, puncak=.7); tiup(B[14] - .4, 1.7, .024, 260, 1900); tiup(M15, 2.4, .030, 300, 2800); tiup(B[16] - .45, 1.5, .034, 400, 3600); tiup(C['jom'] - .7, .8, .022, 400, 2600); tiup(C['qr'] - .3, 1.3, .024, 500, 3800)
# one ringgit goes into the box
tiup(C['rm'] - .6, .9, .020, 1800, 6500); tiup(C['rm'] + .28, .5, .046, 1500, 6800, puncak=.25); tup(C['rm'] + .74, .30, .5, 110, 900)

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.0

mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB' % db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in (('b1', .3, 3), ('morph', 11, 13), ('64:11', 32, 48), ('hadis7', 84, 96), ('19:23', 104, 116), ('sungai', 125, 129), ('gegar', 129.5, 135), ('kuat', 148, 158), ('goncang12', 163.5, 166), ('3 saat', 189, 191.5), ('penutup', 200.5, 204), ('cta', 208, 212), ('infaq', 213, 219))]
