"""Sound bed of EP32 Sebutir nasi, mixed under the voiceover -> out/audio_mix.wav.
The storyboard asks for rain, wind and the rewind effect only, without music, so nothing tonal is made here.
Run build_captions.py (out/vo.wav, src/captions.js) and export_cues.mjs (cues.json) first."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
DUR = json.loads(re.search(r'export const DURATION = (.*);', js).group(1))
C = json.loads((root / 'audio' / 'cues.json').read_text()); B = C['B']
R = 44100; N = int(R * DUR); rng = np.random.default_rng(3232); t = np.arange(N) / R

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
# ---------------------------------------------------------------- rain: a steady hiss and single drops. dalam: heard from under the soil
def hujan(level, titis=95):
    hiss = np.stack([noise(N, 900, 8200) * .8 + noise(N, 260, 900) * .25 for _ in (0, 1)], 1); drops = np.zeros((N, 2))
    idx = np.flatnonzero(level > .002)
    if len(idx):
        spans = np.split(idx, np.flatnonzero(np.diff(idx) > 1) + 1)
        for s in spans:
            n = int(len(s) / R * titis)
            for a in s[0] + (rng.random(n) * len(s)).astype(int):
                L = int(R * (.008 + .022 * rng.random())); L = min(L, N - a); b = np.arange(L) / R; f = 900 + 4200 * rng.random() ** 1.6
                x = np.sin(2 * np.pi * (f * b + f * 5 * b * b)) * np.exp(-b * (150 + 240 * rng.random())) * rng.random() ** 2.2 * 5; pan = rng.random(); drops[a:a + L, 0] += x * (1 - .8 * pan); drops[a:a + L, 1] += x * (.2 + .8 * pan)
    return (hiss * .75 + drops * .42) * level[:, None]
# ---------------------------------------------------------------- transport: tape being pulled back or forward
def putar(a0, b0, amp, v0, v1, naik=.35, turun=.35):  # chattering tape; v: speed (rate of the chatter and height of the hiss) from v0 to v1
    n = int((b0 - a0) * R); b = np.arange(n) / R; v = np.interp(b, [0, naik, n / R - turun, n / R], [.25 * v0, v0, v1, .3 * v1]); ph = 2 * np.pi * np.cumsum(v) / R
    x = noise(n, 1500, 7800) * (.35 + .65 * (.5 + .5 * np.sin(ph)) ** 3) + .8 * noise(n, 420, 1500) * (.5 + .5 * np.sin(ph * .5 + 1)) ** 2
    e = np.clip(b / naik, 0, 1) * np.clip((n / R - b) / turun, 0, 1); w = .5 + .28 * np.sin(2 * np.pi * .23 * b); add(a0, np.stack([x * e * (1.2 - w), x * e * (.2 + w)], 1) * amp)
def klik(at_, amp):  # the key of the player: a short dry noise, no pitch
    for d, g in ((0, 1), (.055, .55)):
        n = int(.05 * R); b = np.arange(n) / R; x = noise(n, 500, 5200) * np.exp(-b * 190) * amp * g; add(at_ + d, np.stack([x, x], 1))
def tiup(at_, d, amp, lo, hi, balik=False, puncak=.4):  # one gust; balik: played backwards (grows, then stops)
    n = int(d * R); u = np.arange(n) / n; e = np.where(u < puncak, (u / puncak) ** 1.6, ((1 - u) / (1 - puncak)) ** 1.8); e = np.clip((1 - np.arange(n) / n), 0, 1)[::-1] ** 2.6 * np.clip((1 - u) / .06, 0, 1) if balik else e
    add(at_, np.stack([noise(n, lo, hi) * e, noise(n, lo, hi) * e], 1) * amp)

# ================================================================ levels
D = DUR
bed += angin(env([(0, .010), (C['hilang'], .010), (C['undur'], .013), (C['padi'], .016), (C['muda'], .020), (C['tanah'], .016), (C['senja'] + 1, .012), (C['ayat24'], .007), (B[4] - .4, .007), (B[4] + .3, .013), (C['tengok'] + 1.4, .009), (B[5] - .3, .009), (C['main'] + .5, .013), (C['ayat25'], .010), (B[6], .008), (C['kathir6'] + 2, .003), (C['muncul'] - .3, .003), (C['muncul'] + .6, .012), (C['terbelah'], .016), (B[8], .012), (C['a27'], .008), (C['a32'], .008), (B[9], .012), (C['biji'], .016), (B[10], .016), (C['dalil'], .014), (C['tandus'] + .5, .026), (C['hujan10'] + .8, .014), (C['kembali'] + 2, .014), (B[11] - .4, .017), (C['kiamat'], .017), (C['memberi'], .012), (B[12], .014), (C['hadis'], .006), (B[13] - .3, .006), (C['pandang'], .008), (C['tahan'] - .3, .004), (C['ingat'], .004), (C['bismillah'], .008), (B[14], .010), (C['syukur'], .012), (B[15], .014), (C['qr'], .010), (D, .009)]))
# rain. In babak 2 it is the same rain played backwards; under the soil it is heard dull
muka = env([(0, 0), (C['hujan'] - .1, 0), (C['hujan'] + .9, .021), (C['ayat26'], .024), (C['kathir6'] + .4, .022), (C['kathir6'] + 1.9, .004), (C['masuk'], .001), (C['masuk'] + .5, 0), (C['hujan10'] - .2, 0), (C['hujan10'] + .9, .021), (C['hidup10'] + .4, .021), (C['kembali'] + 2.2, 0), (C['pandang'] + .5, 0), (C['tahan'] - .5, .018), (C['tahan'] + .3, .036), (C['ingat'] - .35, .036), (C['ingat'], .024), (C['tanah13'] + .3, .008), (C['sawah13'] + .9, 0), (D, 0)])
bed += hujan(muka * 1.12)
dalam = env([(0, 0), (C['kathir6'] + .3, 0), (C['kathir6'] + 2.0, .020), (C['tersimpan'], .018), (C['muncul'] - .4, .010), (C['muncul'] + .2, 0), (D, 0)])
for ch in (0, 1): bed[:, ch] += noise(N, 90, 420) * dalam
g = env([(0, 0), (C['tanah'], 0), (C['hujan0'] + .5, .024), (C['senja'] + .5, .020), (C['ayat24'] - .2, 0), (D, 0)]); bed += hujan(g[::-1])[::-1]
# the player: stop, rewind (slowing down as it reaches the soil), play again
klik(C['hilang'] - .02, .10); tiup(C['hilang'], .55, .030, 300, 1500, puncak=.05)
klik(C['undur'], .12); putar(C['undur'] + .04, C['lepas'] - .15, .016, 9, 15); putar(C['lepas'] - .2, C['tanah'] + .3, .017, 17, 21, .3, .6); putar(C['tanah'] + .2, C['senja'] + .5, .010, 13, 5, .4, 1.1)
for x, d, a in ((C['sudu'] - .05, .9, .040), (C['periuk'] - .1, .9, .040), (C['padi'] - .85, 1.0, .060), (C['sawah'] - .1, 1.0, .034), (C['muda'] + .1, 1.2, .040), (C['tanah'] - .8, 1.0, .044)): tiup(x, d, a, 380, 3600, balik=True)
klik(C['main'] - .05, .12); putar(C['main'], C['main'] + 1.0, .015, 6, 16, .5, .4); tiup(C['main'] - .25, 1.3, .034, 400, 3200)
# gusts that carry the camera from one set to the next, the shoot, the fields growing, the falling seed
tiup(B[4] - .75, 1.7, .030, 260, 1900); tiup(C['terbelah'] - .05, 1.5, .030, 160, 900); tiup(B[8] - .1, 1.8, .022, 260, 1800)
for k in ('a27', 'a28', 'a29', 'a30', 'a31', 'a32'): tiup(C[k] - .1, 1.1, .015, 500, 3600)
tiup(B[9] - .4, 1.9, .026, 400, 3600); tiup(C['tandus'] - .3, 2.0, .034, 140, 900); tiup(C['kembali'] + .2, 2.2, .024, 500, 4200); tiup(B[11] - .8, 1.9, .032, 240, 1700); tiup(B[12] - .2, 1.8, .024, 300, 2200)
tiup(B[14] - .2, 1.3, .020, 500, 2800); tiup(B[15] - .5, 1.4, .036, 400, 3600); tiup(C['tanam15'] - 1.6, 1.7, .036, 420, 3000, balik=True); tiup(C['tanam15'] - .02, 2.6, .050, 90, 520, puncak=.03); tiup(C['tanam15'] + .3, 4.2, .030, 300, 2600, puncak=.35); tiup(C['qr'] - .4, 1.4, .026, 500, 3800)

# ================================================================ under the voice
vo, _ = sf.read(root / 'out' / 'vo.wav'); vo = vo if vo.ndim == 1 else vo[:, 0]; vo = np.pad(vo[:N], (0, max(0, N - len(vo))))
e = np.convolve(np.abs(vo), np.ones(6615) / 6615, 'same'); duck = 1 - .45 * np.clip(e / .05, 0, 1); bed *= 1.7

mix = bed * duck[:, None] + vo[:, None]; mix *= np.clip((DUR - t) / .8, 0, 1)[:, None]; pk = np.abs(mix).max()
sf.write(root / 'out' / 'audio_mix.wav', mix / max(1, pk / .985), R, subtype='PCM_24'); sf.write(root / 'out' / 'bed.wav', bed * duck[:, None], R)
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('peak', round(pk, 3)); [print(n, 'bed %.1f dB' % db(bed[int(a * R):int(b * R)] * duck[int(a * R):int(b * R), None]), 'vo %.1f dB' % db(vo[int(a * R):int(b * R)])) for n, a, b in (('b1', .3, 3), ('undur', 8, 16), ('hujan0', 16.8, 18), ('ayat24', 21, 29), ('ayat25', 54, 60), ('dalam', 65, 73), ('ayat27-32', 88, 104), ('hujan10', 122, 125), ('hadis', 143, 154), ('3 saat', 161.4, 164.2), ('cta', 180, 184))]
