"""Sound bed of EP34 Akar yang tidak kelihatan, mixed under the voiceover -> out/audio_mix.wav.
The storyboard asks for wind, leaves and night sounds only: no music, no recitation. In the three quiet seconds of babak 15 only the night is heard.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(3434); t = np.arange(N) / R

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
# ---------------------------------------------------------------- the night: crickets in short trills, near and far, and a small frog now and then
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
def katak(at_, amp, pan=.5):  # two short low croaks, far away
    for i in range(2):
        n = int(.13 * R); b = np.arange(n) / R; y = np.sin(2 * np.pi * (410 - 30 * i) * b) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 62 * b))) * np.sin(np.pi * np.arange(n) / n) * amp; y = band(np.pad(y, (0, 400)), 260, 1500); add(at_ + i * .21, np.stack([y * (1.2 - pan), y * (.2 + pan)], 1))

# ---------------------------------------------------------------- single sounds
def tiup(at_, d, amp, lo, hi, balik=False, puncak=.4):  # one gust; balik: played backwards (grows, then stops)
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.6, ((1 - u) / (1 - puncak)) ** 1.8); e = np.clip((1 - np.arange(n) / n), 0, 1)[::-1] ** 2.6 * np.clip((1 - u) / .06, 0, 1) if balik else e
    add(at_, np.stack([noise(n, lo, hi) * e, noise(n, lo, hi) * e], 1) * amp)

# ================================================================ levels
D = DUR
bed += angin(env([(0, .010), (B[2] - .2, .008), (C['hadis2'], .010), (C['gugur'], .018), (C['gugur'] + 3.5, .021), (C['beritahu2'] + 1.5, .012), (B[3], .008), (C['daun'], .008), (C['akar4'], .005), (C['belah'], .006), (B[6], .007), (C['ayat24'], .007), (C['pucuk6'], .010), (B[7], .008), (B[8], .006), (C['apa8'] + 1, .004), (B[9], .004), (C['buah9'] + .5, .010), (C['sejuk'], .015), (C['malam9'] + .5, .009), (C['angkat'], .008), (B[10], .013), (C['ayat26'], .011), (C['condong'], .024), (C['cabut'] + .8, .028), (C['tiada10'] + .5, .014), (B[11], .010), (B[12], .007), (C['bawah12'], .003), (B[13], .0025), (C['akar14'], .0025), (C['temu'], .005), (B[15], .004), (C['la15'], .003), (C['senyap'], .0028), (C['bukan15'], .003), (B[16], .006), (C['atas16'], .010), (B[17], .010), (C['jom'], .009), (C['qr'], .008), (D, .008)]))
bed += daun(env([(0, .004), (B[2], .003), (C['gugur'] - .2, .006), (C['gugur'] + .4, .018), (C['gugur'] + 4, .016), (B[3], .004), (C['ia'], .005), (C['daun'], .012), (C['daun'] + 1, .009), (C['buah4'], .009), (C['akar4'], .001), (C['belah'], .002), (B[6], .003), (C['pucuk6'], .003), (C['pucuk6'] + .5, .010), (B[7], .006), (B[8], .004), (C['apa8'] + 1, .0005), (B[9], .0005), (C['buah9'] + .8, .007), (B[10], .006), (C['ayat26'], .004), (C['condong'] - .8, .008), (C['condong'], .017), (C['cabut'] + .9, .024), (C['cabut'] + 1.5, .028), (C['cabut'] + 2.1, .009), (B[11], .005), (B[12], .004), (C['bawah12'], .0006), (C['temu'], .0006), (B[15], .002), (C['la15'], .001), (C['senyap'], .0006), (C['bukan15'], .001), (B[16], .004), (C['atas16'], .008), (B[17], .006), (C['qr'], .003), (D, .002)]))
M9 = lambda a, b, v=.0040: [(a - .25, 0), (a + .1, v), (b - .1, v), (b + .25, 0)]
bed += 2.7 * jangkrik(env([(0, 0), *M9(C['sentiasa9'] + 1.7, C['panas']), *M9(C['malam9'], C['siang9']), *M9(C['malam9b'] - .2, C['hujung9']), (C['suatu12'] + .8, 0), (C['soalan12'], .0022), (C['rasul13'] + 1, .0042), (C['hadis13'], .0032), (B[14], .0032), (C['tak14'], .0036), (B[15], .0042), (C['malam15'] + .8, .0062), (C['la15'], .0056), (C['senyap'] + .3, .0072), (C['bukan15'] - .2, .0072), (C['bukan15'] + .3, .0050), (B[16], .0044), (C['jaga'] + .8, .0016), (C['atas16'] + .6, 0), (D, 0)]))
for x, a, q in ((C['malam15'] + .9, .010, .25), (C['senyap'] + 1.15, .012, .75), (C['bukan15'] + 1.6, .008, .3), (C['itulah'] + .3, .006, .7)): katak(x, a, q)
# air carried along with the camera: only wind and leaves
tiup(B[2] - .5, 1.9, .026, 260, 2000); tiup(C['ia'] - .1, 2.3, .020, 300, 2600); tiup(C['daun'] - .3, 1.5, .020, 1200, 6000); tiup(C['tapi4'] + .1, 1.8, .024, 220, 1500); tiup(C['belah'] - .1, 2.4, .030, 120, 760); tiup(C['lihat'] - .1, 2.8, .016, 300, 1900); tiup(C['ayat24'] - .6, 1.7, .020, 260, 1700); tiup(C['pucuk6'] - .1, 1.8, .018, 1600, 6400)
tiup(B[8] - .5, 2.2, .022, 180, 1100); tiup(B[9] - .3, 1.8, .024, 300, 2200); tiup(C['sejuk'] - .2, 2.0, .030, 500, 3400); tiup(C['angkat'] - .1, 2.4, .012, 1500, 6000); tiup(B[10] - .7, 1.7, .028, 260, 1900)
# the second tree: gusts that grow, then it lies down in its own leaves
tiup(C['condong'] - .6, 1.6, .040, 200, 1700, puncak=.7); tiup(C['cabut'] - .5, 1.9, .060, 180, 2200, puncak=.75); tiup(C['cabut'] + 1.0, 1.1, .075, 900, 6500, puncak=.2)
tiup(B[11] - .4, 1.2, .024, 400, 3000); tiup(C['beza'] - .1, 1.6, .020, 140, 900); tiup(B[12] - .3, 1.6, .020, 260, 1800); tiup(C['akar14'] + .6, 2.0, .014, 260, 1700); tiup(C['temu'] - .3, 2.2, .018, 700, 4200); tiup(C['malam15'] - .3, 1.9, .016, 260, 1700)
tiup(C['jaga'] - .5, 2.0, .020, 300, 2600); tiup(B[17] - .45, 1.5, .030, 400, 3600); tiup(C['jom'] - .1, .8, .018, 400, 2600); tiup(C['rm'] + .55, 1.9, .020, 900, 5200); tiup(C['qr'] - .2, 1.3, .020, 500, 3800)

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.0

mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB' % db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in (('b1', .3, 3), ('gugur', C['gugur'], C['gugur'] + 3), ('14:24', C['ayat24'] + 1, B[7] - .5), ('akar8', C['syahadah'], B[9] - .5), ('cepat9', C['sentiasa9'], C['siang9']), ('tumbang', C['cabut'] - .3, C['cabut'] + 2), ('hadis13', C['hadis13'] + 1, B[14] - .5), ('malam15', C['malam15'] + 1, C['la15']), ('3 saat', C['senyap'] + .2, C['bukan15'] - .3), ('subuh', C['jaga'], B[17] - .5), ('cta', C['jom'], C['qr'] - .5), ('infaq', C['qr'] + .5, D - 1.5))]
