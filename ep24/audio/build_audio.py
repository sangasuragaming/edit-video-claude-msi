"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP24 Tiga panggilan mak).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].strip('“').lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(1723)
t = np.arange(N) / R

def env(a, b, fi, fo):
    return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)

def lowpass(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R)
    X *= 1 / (1 + (f / cut) ** 4); return np.fft.irfft(X, len(x))

def reverb(x, sec=2.2, mix=.35):
    n = int(R * sec); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / R * 3.2)
    ir = lowpass(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
    return x * (1 - mix) + wet * mix * 1.6

# --- ambient pad (nasyid-like, no vocals) : D - Bm - G - A
def note(f): return 440 * 2 ** ((f - 69) / 12)
chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]
pad = np.zeros(N); bell = np.zeros(N)
s = 0.0; cl = 4.0; k = 0
while s < DUR:
    ch = chords[k % 4]; a = int(s * R); b = min(N, int((s + cl + 1.5) * R)); tt = np.arange(b - a) / R
    e = np.clip(tt / 1.4, 0, 1) * np.clip((cl + 1.5 - tt) / 1.5, 0, 1)
    for m in ch:
        f = note(m)
        pad[a:b] += e * (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.003 * tt + 1) + .2 * np.sin(4 * np.pi * f * tt)) / len(ch)
    for j, m in enumerate([ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[3] + 12]):
        o = int((s + j * 1.0) * R); L = min(N - o, int(2.5 * R))
        if L > 0:
            tb = np.arange(L) / R; f = note(m)
            bell[o:o + L] += np.exp(-tb * 2.2) * (np.sin(2 * np.pi * f * tb) + .25 * np.sin(2 * np.pi * f * 2.01 * tb)) * .5
    k += 1; s += cl
music = reverb(lowpass(pad * .8 + bell * .35, 4500))
# the bed is low while the verse and the hadith are spoken
CUE = json.loads((root / 'audio' / 'cues.json').read_text()); BB = CUE['B']; C = CUE
music /= np.abs(music).max()
K = [(0, .55), (C['undur'], .5), (C['tanya'], .42), (BB[2] - .3, .75), (BB[2] + 1.5, .5), (BB[3], .6), (C['hati'], .35), (C['balik'], .45), (BB[4], .5), (C['doa'], .32), (BB[5] - .3, .4), (C['fitnah'], .22), (C['selamat'] - .2, .2), (C['selamat'] + .5, .8), (C['tapi'], .22), (C['satu'], .16), (BB[6], .4), (C['condong'], .42), (BB[7], .42), (BB[8], .4), (C['lampu'][3] + .8, .6), (BB[9] - .3, .5), (BB[9] + .4, .28), (C['ayat'] - .3, .26), (BB[10] - .4, .28), (BB[10] + .3, .5), (C['ibadah'], .7), (C['peluang'], .42), (C['esok'] + 1, .25), (BB[11], .5), (C['langkah'][2] + .6, .75), (BB[12], .5), (C['sambung'], .7), (C['tiada'], .35), (BB[13] - .4, .45), (BB[13] + 1.4, .9), (DUR - 3, 1.1), (DUR, .25)]
music = .15 * music * np.interp(t, [x for x, _ in K], [y for _, y in K])

sfx = np.zeros(N)
def add(at_, x):
    a = int(at_ * R); x = x[:max(0, N - a)]; sfx[a:a + len(x)] += x
def tt(d): return np.arange(int(d * R)) / R
def puff(at_, d, amp, cut):
    L = int(d * R); x = lowpass(rng.standard_normal(L), cut) * np.sin(np.pi * (np.arange(L) / L) ** .5) ** 2; add(at_, x / np.abs(x).max() * amp)
def ping(at_, f, amp, dec=6):
    b = tt(1.5); add(at_, amp * np.exp(-b * dec) * (np.sin(2 * np.pi * f * b) + .6 * np.sin(2 * np.pi * f * 2.76 * b) + .3 * np.sin(2 * np.pi * f * 5.4 * b)))
def noise(a0, b0, amp, lo, hi, fi=.5, fo=.8, lfo=0):
    b = tt(b0 - a0); x = rng.standard_normal(len(b)); x = lowpass(x, hi) - lowpass(x, lo); x = x / np.abs(x).max() * amp * np.clip(b / fi, 0, 1) * np.clip((b0 - a0 - b) / fo, 0, 1); add(a0, x * (1 - lfo * (.5 + .5 * np.sin(2 * np.pi * .45 * b))))
def tok(at_, amp, f=190, wood=1):
    b = tt(.3); c = lowpass(rng.standard_normal(len(b)), 2600 if wood else 500) * np.exp(-b * 160)
    x = np.exp(-b * 26) * np.sin(2 * np.pi * f * b) + .55 * np.exp(-b * 40) * np.sin(2 * np.pi * f * 2.35 * b) * wood + c / np.abs(c).max() * .5; add(at_ - .005, x * amp)
def step(at_, amp):  # bare feet on a grassy bund: soft thud and a brush of dry grass
    tok(at_, amp, 82, 0); noise(at_ - .02, at_ + .13, amp * .3, 900, 5200, .02, .09)
def nota(at_, m_, amp):
    b = tt(3.0)
    for q, a_, dc in [(1, 1, 2.0), (2, .35, 3), (3.01, .12, 5)]: add(at_, amp * a_ * np.clip(b / .008, 0, 1) * np.exp(-b * dc) * np.sin(2 * np.pi * note(m_) * q * b))
def kertas(a0, d, amp, lo=1400, hi=8500, rough=26):  # rustle: hiss broken up by small crackles
    noise(a0, a0 + d, amp * .5, lo, hi, min(.06, d / 4), d * .4)
    for x in a0 + rng.random(int(d * rough)) * d: noise(x, x + .035, amp * (.4 + .6 * rng.random()), 2200, 9500, .004, .025)
def engsel(a0, b0, amp):  # soft hinge
    b = tt(b0 - a0); f = 310 + 70 * np.sin(2 * np.pi * 1.3 * b) + 130 * b / (b0 - a0); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / R)) * (rng.random(len(b)) > .4); x = lowpass(x, 1500) - lowpass(x, 280); add(a0, amp * x / np.abs(x).max() * np.sin(np.pi * b / (b0 - a0)) ** 1.5 * (.6 + .4 * np.sin(2 * np.pi * 17 * b)))
def jangkrik(a0, b0, amp, gain):  # crickets: short trills
    for f, per, ph in [(4150, .62, 0), (4620, .83, .3)]:
        x = a0 + ph
        while x < b0 - .3:
            b = tt(.24); add(x, amp * gain(x) * (.7 + .3 * rng.random()) * np.sin(2 * np.pi * f * b) * np.sin(np.pi * b / .24) * (.5 + .5 * np.sin(2 * np.pi * 38 * b)) ** 2); x += per * (.92 + .16 * rng.random())
def angin(a0, b0, amp, fi=.6, fo=.6): noise(a0, b0, amp, 180, 900, fi, fo, .55); noise(a0, b0, amp * .35, 2200, 7000, fi, fo, .6)
def kicau(at_, amp, f=3100):  # far bird call
    for d, q in [(0, 1), (.13, 1.12), (.27, .94)]: b = tt(.1); add(at_ + d, amp * np.sin(2 * np.pi * (f * q * b + 1500 * b * b)) * np.sin(np.pi * b / .1) ** 2)
def cahaya(x, m_, a_=.05): [nota(x + .07 * i, m_ + d, a_ / (1 + .4 * i)) for i, d in enumerate([0, 7, 12])]
def dentum(at_, amp, f=52): b = tt(1.6); add(at_, amp * np.sin(2 * np.pi * (f * b - 6 * b * b)) * np.exp(-b * 3.2) * np.clip(b / .02, 0, 1))
TIGA = [69, 71, 74]  # the three calls, the three days and the three times “ibumu” share these notes
def tiga(times, amp):
    for x, m_ in zip(times, TIGA): nota(max(x, .02), m_, amp); nota(max(x, .02) + .01, m_ - 12, amp * .45)
def rumput(a0, b0, amp, every=.36):  # steps on grass
    for i, x in enumerate(np.arange(a0, b0, every)): step(x, amp * (.8 + .2 * (i % 2)))
def suara(x, amp, n=4, gap=.2, m_=66):  # the call: a few soft rings going up. No voice is imitated
    for i in range(n): nota(x + gap * i, m_ + [0, 3, 8, 12][i % 4], amp / (1 + .25 * i))
def runtuh(x, d, amp):  # the tower comes down: one low hit, then stones
    dentum(x, amp * 1.1, 48); noise(x, x + d, amp * .55, 60, 700, .05, d * .7)
    for q in x + d * rng.random(46) ** 1.5: tok(q, amp * (.25 + .5 * rng.random()) * (1 - .7 * (q - x) / d), 70 + 150 * rng.random(), 0)
# 1 quiet room at night. The phone is silent: only a light note for each missed call
noise(0, BB[2], .006, 90, 480, .3, .5, .3); jangkrik(1.0, BB[2] - .5, .0016, lambda x: 1); tiga([C['kira'][0], C['kira'][1], C['kira'][2]], .042)
puff(C['undur'] - .1, 1.5, .028, 900); noise(C['toleh'], C['toleh'] + .5, .010, 1200, 5200, .12, .25); puff(BB[2] - .8, 1.3, .06, 1700); cahaya(BB[2] - .05, 62, .05)
# 2 the field at night
angin(BB[2], BB[3], .018, .8, .6); jangkrik(BB[2] + .6, BB[3] - .4, .0042, lambda x: 1)
# 3 a bright day: she walks up, calls, waits, walks home
angin(BB[3], BB[4], .012, .5, .4); [kicau(x, a_, f) for x, a_, f in [(BB[3] + .5, .012, 3100), (C['hati'] + 1.2, .008, 3400), (C['terus'] + .5, .008, 3000)]]
rumput(BB[3] + .15, BB[3] + 1.8, .05); suara(C['seru'], .034); rumput(C['balik'] + .45, BB[4] + .1, .05)
# 4 two days run past, the third night she raises her hands
tiga(C['hari'], .046); [puff(x - .45, 1.0, .045, 1500) for x in C['hari'][1:]]; suara(C['hari'][1] - .1, .02, 3); suara(C['hari'][2] + .15, .02, 3); angin(BB[4], BB[5], .013, .5, .5); jangkrik(C['doa'] + .3, BB[5] - .3, .0038, lambda x: 1); [nota(C['doa'] + .22 * i, m_, .022) for i, m_ in enumerate([62, 66, 69])]
# 5 crowd and torches, the fall; then the cradle; then one single call without an answer
noise(BB[5], C['selamat'], .016, 90, 520, .6, .3, .7); noise(BB[5], C['selamat'], .006, 1500, 5000, .6, .3, .8); runtuh(C['roboh'], 2.4, .15); puff(C['roboh'] + .3, 2.2, .05, 1100)
cahaya(C['selamat'] + .05, 67, .05); [engsel(x, x + .5, .006) for x in np.arange(C['selamat'] + .8, C['tapi'] - .6, 1.65)]; [nota(C['bayi'] + .28 * i, m_, .026) for i, m_ in enumerate([74, 78, 81])]
angin(C['tapi'], BB[6], .016, .3, .5); nota(C['satu'] - .3, 69, .055)
# 6, 7 the scales
noise(BB[6], BB[8], .004, 90, 500, .5, .5, .3); engsel(C['condong'] - .05, C['condong'] + 1.0, .012); [ping(C['condong'] + d, f, a_, 6) for d, f, a_ in [(.95, 1480, .018), (1.75, 1760, .010)]]; tok(C['condong'] + .98, .07, 130); [nota(C['condong'] + .3 + .1 * i, m_, .024) for i, m_ in enumerate([62, 69])]
tok(C['sunat'] + .1, .07, 210); tok(C['fardu'] + .1, .09, 150); nota(C['fardu'] + .1, 66, .034); nota(C['dulu'] + .05, 74, .034); nota(C['dulu'] + .05, 62, .024)
# 8 four lanterns
angin(BB[8], BB[9], .010, .5, .5); jangkrik(BB[8] + .3, BB[9] - .4, .0032, lambda x: 1); tiga(C['lampu'][:3], .046); nota(C['lampu'][3], 66, .042); nota(C['lampu'][3], 54, .022); [puff(x - .02, .4, .03, 2400) for x in C['lampu']]
# 9 nothing on top of the verse
cahaya(BB[9] + .1, 62, .03)
# 10 he bends, lifts the phone, stands up
noise(BB[10], BB[11], .005, 90, 480, .4, .4, .3); [noise(C['angkat'] + a_, C['angkat'] + b_, .010, 900, 4800, .15, .3) for a_, b_ in [(-2.0, -1.2), (-.75, .1)]]; tok(C['angkat'] - 1.0, .05, 300); [nota(C['angkat'] + .15 + .09 * i, m_, .032) for i, m_ in enumerate([66, 69, 74])]; nota(C['ibadah'], 71, .026); puff(C['tunggu'] - .1, 1.6, .025, 900); nota(C['esok'], 62, .03)
# 11 the card, then three steps
puff(BB[11] - .1, .8, .03, 1600); tok(C['kad'] + .1, .07, 180); nota(C['kad'] + .1, 62, .03); [(tok(x + .3, .10, 110 + 20 * i, 0), puff(x, .45, .03, 1300)) for i, x in enumerate(C['langkah'])]; tiga([x + .12 for x in C['langkah']], .036)
# 12 he calls her: two soft dial tones, then the line is open
for x in np.arange(C['tel'] + .25, C['sambung'] - .5, 1.3): b = tt(.55); add(x, .010 * (np.sin(2 * np.pi * 425 * b) + .5 * np.sin(2 * np.pi * 450 * b)) * np.clip(b / .05, 0, 1) * np.clip((.55 - b) / .08, 0, 1))
[nota(C['sambung'] + .08 * i, m_, .036) for i, m_ in enumerate([62, 69, 74, 78])]; nota(C['selagi'], 66, .026)
angin(C['tiada'], BB[13], .012, .5, .5); [nota(C['tiada'] + .5 * i, m_, .024) for i, m_ in enumerate([62, 66, 69])]
# 13 the mosque at night; the ringgit falls
jangkrik(BB[13] + .2, DUR - 1.5, .0030, lambda x: 1 if x < C['qr'] else .5); cahaya(BB[13] + .15, 62, .035); D = C['rm']
for d, a_ in [(.38, .07), (.47, .04), (.55, .02)]: ping(D + d, 2350, a_, 9); ping(D + d, 3720, a_ * .5, 13)
tok(D + .4, .10, 170)
for i, f in enumerate([1046, 1318, 1568, 2093]): ping(D + .62 + i * .1, f, .03, 3)
sfx = reverb(sfx, 1.0, .12)

# --- voiceover
vo_path = root / 'out' / 'vo.wav'
vo, _ = sf.read(vo_path); vo = vo[:N]; vo = np.pad(vo, (0, N - len(vo)))
bed = music + sfx
envv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .35 * np.clip(envv / .05, 0, 1)
air = lowpass(rng.standard_normal(N), 900); mix = vo + bed * duck + air / np.abs(air).max() * .005  # room tone, so the silent holds do not sound like a dropout
mix *= np.clip((DUR - t) / .8, 0, 1)
mix = mix / max(1, np.abs(mix).max() / .97)
sf.write(root / 'out' / 'audio_mix.wav', np.stack([mix, mix], 1), R)
print('ok', mix.min(), mix.max())
