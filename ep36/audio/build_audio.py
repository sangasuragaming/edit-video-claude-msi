"""Sound bed of EP36 Skrin besar, mixed under the voiceover -> out/audio_mix.wav.
The storyboard asks for the "ting" of the phone, cloth and the night only: no music, no recitation. In the three quiet seconds of babak 17 only the night is heard.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(3636); t = np.arange(N) / R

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
def ting(at_, amp, pan=.5):  # the phone: two clear notes, the second a fourth higher, with a small tail of the room
    n = int(1.7 * R); y = np.zeros(n)
    for d, f, g in ((0, 1318.5, .8), (.105, 1760., 1.)):
        a = int(d * R); b = np.arange(n - a) / R; y[a:] += g * np.clip(b / .002, 0, 1) * sum(k * np.sin(2 * np.pi * f * m * b) * np.exp(-b * q) for m, k, q in ((1, 1., 5.5), (2.0, .28, 9), (2.76, .20, 14), (5.4, .07, 26)))
    for d, g in ((.043, .20), (.089, .14), (.151, .09)): q = int(d * R); y[q:] += y[:-q] * g
    add(at_, pan2(y * amp / np.abs(y).max(), pan))
def ketuk(at_, amp, f=190, pan=.4, keras=.5):  # one thing set on another
    n = int(.28 * R); b = np.arange(n) / R; y = sum(g * np.sin(2 * np.pi * f * k * b + k) * np.exp(-b * d) for k, g, d in ((1, 1., 26), (1.72, .6, 38), (2.9, .35, 60), (5.1, .22 * keras, 95))) + keras * .5 * noise(n, 500, 3200) * np.exp(-b * 130); y *= np.clip(b / .0012, 0, 1); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def klik(at_, amp, pan=.5, f=2600):  # plastic: a plug, a button
    n = int(.05 * R); b = np.arange(n) / R; y = noise(n, 1200, 7000) * np.exp(-b * 210) + .6 * np.sin(2 * np.pi * f * b) * np.exp(-b * 160); add(at_, pan2(y * amp / np.abs(y).max(), pan))
def tiup(at_, d, amp, lo, hi, puncak=.4):  # one breath of air
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.6, ((1 - u) / (1 - puncak)) ** 1.8); add(at_, np.stack([noise(n, lo, hi) * e, noise(n, lo, hi) * e], 1) * amp)
def kain(at_, d, amp, pan=.5, kasar=1., puncak=.45):  # cloth that moves: a soft hiss broken into many small folds
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.2, ((1 - u) / (1 - puncak)) ** 1.5); m = max(4, int(d * 17)); lip = np.interp(u, np.linspace(0, 1, m), .25 + .75 * rng.random(m) ** 1.6); m2 = max(4, int(d * 5)); lip *= np.interp(u, np.linspace(0, 1, m2), .5 + .5 * rng.random(m2))
    y = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700) + .30 * kasar * noise(n, 4200, 9000)) * lip * e; z = (.75 * noise(n, 900, 4200) + .45 * noise(n, 180, 700)) * lip * e; add(at_, np.stack([(.7 * y + .3 * z) * (1.2 - pan), (.7 * y - .3 * z) * (.2 + pan)], 1) * amp * 1.9)
def gelang(at_, d, amp, n_=9, pan=.5):  # the rings of the curtain on their rod
    for i in range(n_): x = at_ + d * (i + .5 * rng.random()) / n_; klik(x, amp * (.4 + .6 * rng.random()), pan + .25 * (rng.random() - .5), 3400 + 900 * rng.random())
def kaca(at_, d, amp):  # wood and metal turn into glass: a thin, breathing shimmer
    n = int(d * R); b = np.arange(n) / R; u = b / d; e = np.sin(np.pi * u) ** 1.3; y = sum(g * np.sin(2 * np.pi * f * b + 2.2 * np.sin(2 * np.pi * r * b)) * (.6 + .4 * np.sin(2 * np.pi * r2 * b + f)) for f, g, r, r2 in ((2093, 1., .7, 1.9), (3136, .6, .9, 2.7), (4186, .35, 1.1, 3.4), (5274, .2, 1.3, 4.1))); add(at_, np.stack([y * e, np.roll(y, 380) * e], 1) * amp / 2)
def padam(at_, amp):  # the light of the projector dies: a low note that sinks
    n = int(.7 * R); b = np.arange(n) / R; f = 46 + 95 * np.exp(-b * 6); y = np.sin(2 * np.pi * np.cumsum(f) / R) * np.exp(-b * 6) * np.clip(b / .004, 0, 1); add(at_, pan2(y * amp, .5))

# ================================================================ levels
D = DUR; M = B[19] + .02
bed += angin(env([(0, .0030), (C['hilang3'], .0034), (C['hilang3'] + 1.4, .013), (C['tiada3'], .012), (C['ayat4'], .0085), (B[5] - .4, .0085), (B[5] + .6, .007), (B[6] - .3, .006), (B[6] + .8, .0026), (B[12] - .3, .0024), (B[12] + 1, .0062), (B[13], .006), (C['hadis13'], .0045), (C['pagi13'] + 2, .0055), (B[14], .004), (B[15], .0026), (B[17] - .2, .0024), (B[17] + .5, .0030), (B[18], .003), (M - .2, .004), (M + .6, .0095), (C['jom'], .0075), (C['qr'], .007), (D, .006)]))
# the fan of the projector: gone with the plug
kp = env([(0, .0024), (C['cabut2'], .0024), (C['cabut2'] + .35, 0), (D, 0)]); bed += (noise(N, 160, 900) * kp * (1 + .10 * np.sin(2 * np.pi * 13 * t)) + kp * .8 * np.sin(2 * np.pi * 118 * t))[:, None] * np.array([.9, .6])
bed += 3.6 * jangkrik(env([(0, 0), (B[12] + .4, 0), (B[12] + 1.6, .0012), (B[13] - .2, .0016), (C['malam13'] + 2.2, .0052), (C['hadis13'], .0044), (C['pagi13'] + .3, .0040), (C['pagi13'] + 2.6, 0), (B[17] - .05, 0), (B[17] + .5, .0050), (C['sunyi17'] - .1, .0050), (C['sunyi17'] + .5, .0078), (C['aib17'] - .5, .0078), (C['aib17'] + .1, .0050), (B[18] - .25, .0050), (B[18] - .02, 0), (D, 0)]))
# babak 1 to 3
ting(C['ting1'], .150, .5); kain(C['laju2'] - .02, .75, .016, .7, .7); klik(C['cabut2'] - .02, .085, .45); ketuk(C['cabut2'] + .01, .030, 260, .5, .9); padam(C['cabut2'] + .02, .060); tiup(C['hilang3'], 3.3, .024, 180, 1700, .55); tiup(C['hilang3'] + .9, 2.2, .010, 1800, 6500, .5); klik(C['tiada3'] + .36, .026, .3, 1900); ketuk(C['tiada3'] + .37, .016, 230, .3, .6); klik(B[4] + .30, .020, .6, 1900)
# babak 4 and 5
tiup(C['ayat4'] - 1.2, 1.8, .009, 160, 900)
for i in range(3): ketuk(B[5] + .30 + i * .22, .034, (150, 128, 210)[i], (.3, .5, .7)[i], .4)
kaca(C['rahsia5'], C['sembunyi5'] - C['rahsia5'] + .9, .0085)
# babak 6 to 11: the cloth comes down, rests, brightens
tiup(B[6] - .35, 1.6, .017, 220, 1900); kain(C['lalu6'] - .05, C['tutup6'] - C['lalu6'] + .35, .024, .5, .8, .55); kain(C['tutup6'] - .25, 1.5, .013, .5, .5, .25)
x = C['hadis7'] + .8
while x < B[10] - 1.5: kain(x, 1.6 + 1.0 * rng.random(), .0062 * (.7 + .5 * rng.random()), .3 + .4 * rng.random(), .4); x += 2.7 + 1.6 * rng.random()
kain(B[10] - .25, 2.2, .015, .5, .7, .35); tiup(B[10] + .1, 2.3, .013, 500, 4200, .6); tiup(C['ayat10'] - .5, 1.5, .009, 180, 1000); tiup(B[11] - .35, 1.4, .012, 260, 1700); tiup(B[12] - 1.0, 1.6, .018, 300, 3000, .65)
# babak 12 and 13: cloth at the edges of the frame
kain(B[12] - .1, 1.8, .020, .5, .7, .3); kain(C['jiran12'] + 1.0, 1.6, .008, .15, .4); kain(C['allah12'] - .3, 1.7, .009, .85, .4); kain(B[13] - .6, 1.9, .018, .5, .6, .35); tiup(B[14] - .8, 1.2, .013, 300, 2200, .65)
# babak 14: a hand on the edge of the curtain
kain(C['lalu14'] + .1, 1.0, .013, .6, .7); kain(C['singkap14'] - .25, 1.25, .020, .65, .8, .4); gelang(C['singkap14'] - .05, .8, .010, 7, .65); kain(B[15] - .6, .9, .014, .6, .7, .3)
# babak 15 and 16: the phone
tiup(C['hari15'] + .15, 2.0, .013, 260, 1900, .5); tiup(C['hari15'] + .75, .7, .010, 900, 4800, .5); klik(C['kongsi15'] - .15, .012, .7); tiup(B[16] - .25, .7, .009, 700, 4200, .5); ting(C['masuk16'], .125, .5); tiup(C['hadis16'] - .6, 1.2, .009, 220, 1400); klik(C['allah16'] + 1.33, .050, .65); tiup(C['allah16'] + 1.45, .75, .014, 700, 5200, .3)
# babak 17: put down beside the prayer mat, then only the night. 18: the hand lets go, the curtain closes
kain(B[17] + .3, 1.2, .010, .65, .6); ketuk(C['letak17'] - .02, .055, 165, .62, .5); klik(C['letak17'] - .01, .014, .62, 1500); kain(C['letak17'] + .3, .9, .009, .7, .6); kain(B[18] + .05, .9, .009, .6, .5); klik(C['lepas18'] - .02, .008, .6); kain(C['lepas18'] - .02, 1.35, .026, .55, .8, .35); gelang(C['lepas18'] + .10, .85, .012, 9, .55); kain(C['lepas18'] + 1.2, 1.2, .009, .5, .4, .25)
# babak 19
tiup(M - .9, 1.7, .024, 300, 2800, .6); tiup(C['jom'] - .5, 1.0, .013, 400, 2600); tiup(C['qr'] - .1, 1.3, .017, 500, 3800)

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 2.9

mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB (peak %.1f)' % (db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 20 * np.log10(np.abs(bed[int(a * R):int(b * R)]).max() + 1e-9)), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in (('b1', .3, 5), ('ting', C['ting1'], C['ting1'] + .6), ('cabut', C['cabut2'] - .1, C['cabut2'] + .4), ('hilang', C['hilang3'], C['tiada3']), ('69:18', C['ayat4'], B[5]), ('b5', C['rahsia5'], B[6]), ('kain6', C['lalu6'], C['tutup6']), ('b7-9', B[7], B[10]), ('69:19', C['ayat10'], B[11]), ('b12', B[12] + 1, B[13]), ('malam13', C['hadis13'], C['pagi13']), ('b14', B[14], B[15]), ('b16', C['masuk16'], B[17]), ('b17', C['letak17'], C['taubat17']), ('3 saat', C['sunyi17'] + .2, C['aib17'] - .2), ('b18', C['lepas18'], B[19] - .5), ('infaq', C['qr'] + .5, D - 1.5))]
