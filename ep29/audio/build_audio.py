"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP29 Resit hidup hari ini).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].strip('“').lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(2961)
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
K = [(0, .55), (C['lambat'] - .1, .55), (C['lambat'] + .25, .14), (BB[2] - .2, .2), (BB[2] + .6, .4), (C['berhak'], .3), (BB[3] - .2, .36), (C['belah'], .52), (C['gurun'], .5), (C['mann'], .56), (BB[4] - .4, .4), (C['p1'] - .3, .22), (BB[5] - .5, .22), (BB[5] + .5, .42), (C['hasan'], .34), (BB[6] - .2, .32), (BB[6] + .6, .46), (C['naik'], .58), (BB[7] - .2, .5), (C['ubah'], .5), (C['muslim'] - .8, .4), (C['muslim'] + .6, .2), (BB[8] - .4, .2), (BB[8] + .5, .42), (C['atas'], .36), (C['bawah'] + .4, .56), (BB[9] - .3, .46), (C['sedar'], .44), (C['b64'] - .6, .36), (C['b64'] + .5, .2), (BB[10] - .4, .2), (C['b63'], .2), (C['ibadah'] - .4, .22), (C['ibadah'] + .4, .46), (C['jawapan'] + .6, .62), (C['ketiga'], .46), (C['adab'] - .5, .34), (C['adab'] + .4, .2), (C['termasuk'] - .4, .22), (C['termasuk'] + .5, .5), (BB[12] - .2, .42), (C['ib1'] - .4, .3), (C['ib1'] + .6, .2), (BB[13] - .5, .2), (BB[13] + .5, .46), (C['kathir'], .3), (C['pasti'], .34), (BB[14] - .3, .5), (C['patut'], .4), (C['beri'], .5), (C['terima'], .42), (C['baring'], .55), (C['hampar'] + 1.4, .85), (C['jom'], .6), (C['qr'], .95), (DUR - 3, 1.1), (DUR, .25)]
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
def nota(at_, m_, amp):
    b = tt(3.0)
    for q, a_, dc in [(1, 1, 2.0), (2, .35, 3), (3.01, .12, 5)]: add(at_, amp * a_ * np.clip(b / .008, 0, 1) * np.exp(-b * dc) * np.sin(2 * np.pi * note(m_) * q * b))
def kertas(a0, d, amp, lo=1400, hi=8500, rough=26):  # rustle: hiss broken up by small crackles
    noise(a0, a0 + d, amp * .5, lo, hi, min(.06, d / 4), d * .4)
    for x in a0 + rng.random(int(d * rough)) * d: noise(x, x + .035, amp * (.4 + .6 * rng.random()), 2200, 9500, .004, .025)
def jangkrik(a0, b0, amp, gain):  # crickets: short trills
    for f, per, ph in [(4150, .62, 0), (4620, .83, .3)]:
        x = a0 + ph
        while x < b0 - .3:
            b = tt(.24); add(x, amp * gain(x) * (.7 + .3 * rng.random()) * np.sin(2 * np.pi * f * b) * np.sin(np.pi * b / .24) * (.5 + .5 * np.sin(2 * np.pi * 38 * b)) ** 2); x += per * (.92 + .16 * rng.random())
def angin(a0, b0, amp, fi=.6, fo=.6): noise(a0, b0, amp, 180, 900, fi, fo, .55); noise(a0, b0, amp * .35, 2200, 7000, fi, fo, .6)
def cahaya(x, m_, a_=.05): [nota(x + .07 * i, m_ + d, a_ / (1 + .4 * i)) for i, d in enumerate([0, 7, 12])]
def dentum(at_, amp, f=52): b = tt(1.6); add(at_, amp * np.sin(2 * np.pi * (f * b - 6 * b * b)) * np.exp(-b * 3.2) * np.clip(b / .02, 0, 1))
def pasir(x, amp): noise(x - .03, x + .2, amp, 500, 4200, .04, .14); tok(x, amp * .8, 70, 0)  # a step on dry sand
def titik(x, amp, f=900):  # one drop of water: a short rising chirp
    b = tt(.22); add(x, amp * np.sin(2 * np.pi * (f * b + 1900 * b * b)) * np.exp(-b * 24) * np.clip(b / .003, 0, 1))
def hujan(a0, b0, gain):  # rain: hiss, a low wash and single drops. gain(t) in 0..1
    b = tt(b0 - a0); g = np.array([gain(a0 + x) for x in np.arange(0, b0 - a0 + .1, .1)]); g = np.interp(b, np.arange(len(g)) * .1, g)
    for lo, hi, q in [(1300, 7800, .020), (250, 1100, .016)]: x = rng.standard_normal(len(b)); x = lowpass(x, hi) - lowpass(x, lo); add(a0, x / np.abs(x).max() * q * g)
    for x in a0 + rng.random(int((b0 - a0) * 7)) * (b0 - a0 - .3): titik(x, .0045 * gain(x) * (.4 + .6 * rng.random()), 700 + 900 * rng.random())
def denyut(x, amp): dentum(x, amp, 58); dentum(x + .26, amp * .6, 54)  # two soft beats: the light in the soil
def cetak(x, amp=.02, n=9, dt=.034): [noise(x + i * dt, x + i * dt + .022, amp * (.75 + .5 * rng.random()), 1500, 6200, .003, .012) for i in range(n)]; noise(x, x + n * dt + .05, amp * .35, 500, 2400, .01, .05)  # thermal printer
def getar(x, d, amp): b = tt(d); add(x, amp * np.sign(np.sin(2 * np.pi * 148 * b)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 23 * b))) * np.clip(b / .02, 0, 1) * np.clip((d - b) / .06, 0, 1) * .5); tok(x, amp * .5, 95, 0)
def burung(a0, b0, amp):  # small morning birds, far away
    x = a0
    while x < b0:
        f = 2500 + 1500 * rng.random()
        for i in range(int(rng.integers(2, 5))):
            b = tt(.09); add(x + i * .13, amp * (.6 + .4 * rng.random()) * np.sin(2 * np.pi * (f * b + 5200 * b * b * (1 if i % 2 else -1))) * np.sin(np.pi * b / .09) ** 2)
        x += .9 + 1.5 * rng.random()
def ombak(a0, b0, amp): noise(a0, b0, amp, 120, 1500, .5, 1.0, .45); noise(a0, b0, amp * .4, 1600, 6000, .6, 1.0, .5)
def enjin(a0, d, amp):  # a small motorbike rolling in and stopping
    b = tt(d); f = np.interp(b, [0, d * .6, d], [74, 60, 40]); ph = 2 * np.pi * np.cumsum(f) / R; add(a0, lowpass(np.sign(np.sin(ph)) * .6 + np.sin(ph * 2) * .4, 420) * amp * np.clip(b / .7, 0, 1) * np.clip((d - b) / .8, 0, 1))
def lampu(x, m_, amp=.02): tok(x, amp * .5, 420, 0); nota(x + .02, m_, amp)
def lipat(x, amp=.018): kertas(x, .34, amp, 900, 7000); tok(x + .3, amp * 1.2, 240)
# 1 morning street; the receipt prints line by line, then the phone buzzes and the paper jams
burung(.2, C['lambat'] - .6, .0085); [cetak(x, .024, 9 if i else 12) for i, x in enumerate([max(.03, x) for x in C['baris']])]; ping(C['baris'][2] + .4, 1568, .010, 5); [denyut(C['baris'][3] + .5 + .86 * i, .06) for i in range(2)]; getar(C['lambat'], .42, .040); getar(C['lambat'] + .56, .36, .034); kertas(C['lepas'], .22, .020); dentum(C['marah'], .10, 50)
# 2 paper fills the room
kertas(BB[2] - .1, 1.5, .013, 700, 6000); [cetak(BB[2] + .7 + .42 * i, .007, 9) for i in range(8)]; dentum(C['berhak'] + .2, .08, 46); kertas(C['berhak'], 1.2, .010, 700, 5000); nota(C['berhak'] + .22, 57, .028)
# 3 the sea opens; the desert morning
ombak(BB[3] - .2, C['gurun'] + .5, .022); dentum(C['belah'] + .1, .11, 42); puff(C['belah'] - .1, 1.9, .046, 900); puff(C['gurun'] - .3, 1.3, .024, 1500); angin(C['gurun'], BB[4] + .3, .010, .5, .8); [ping(C['mann'] + .15 * i, 1700 + 260 * ((i * 3) % 5), .009, 6) for i in range(9)]; burung(C['mann'] + .6, BB[4] - .5, .006)
# 4 each plant comes up with its own name; nothing else over the verse
puff(BB[4] - .2, 1.2, .018, 1200)
for i, x in enumerate(C['sayuran']): puff(x, .5, .009, 700); tok(x + .22, .020, 150 + 22 * i, 0)
nota(C['khayr'] + .1, 74, .012)
# 5 the trays go dim
tok(BB[5] + .5, .030, 210); tok(BB[5] + .95, .026, 170); nota(C['jemu'] + .2, 62, .024); nota(C['hasan'] + .1, 57, .022); puff(C['menghargai'], 2.6, .016, 420)
# 6 the receipt rolls into a spyglass, then opens
kertas(C['gulung'], 1.0, .022, 800, 7000); puff(C['terbalik'], 1.4, .020, 900); puff(C['buka'] - .1, 1.7, .036, 1700); cahaya(C['naik'], 66, .040); nota(C['turunBerhak'], 64, .024); nota(C['turunKurang'], 62, .024)
# 7 it folds into stairs; the camera looks up and stops
[tok(C['lipat'] + .12 + .115 * i, .020 + .001 * i, 200 + 14 * i) for i in range(15)]; kertas(C['lipat'], 1.9, .012, 900, 6500); nota(C['ubah'], 66, .026); puff(C['dongak'], 2.6, .022, 800)
# 8 up, then down to the basket
puff(C['atas'] - .1, 1.4, .016, 700); nota(C['atas'] + .1, 59, .022); puff(C['bawah'], 2.0, .022, 1200); cahaya(C['jelas'], 62, .046); [ping(C['jelas'] + .3 + .2 * i, 1400 + 300 * ((i * 2) % 5), .008, 5) for i in range(7)]
# 9 dusk: seven small lamps, one for each night
puff(BB[9] - .2, 1.6, .018, 700); jangkrik(BB[9] + .8, C['ibadah'], .0016, lambda x: 1); nota(C['sedar'], 66, .022); [lampu(x, m_, .017 if x < C['b64'] else .008) for x, m_ in zip(C['pelita'], [62, 66, 69, 74, 78, 81, 86])]
# 10 soft light; the claim form folds into a thank-you card
puff(C['ibadah'] - .3, 1.8, .020, 1200); [lipat(C['lipatKad'] + .1 + .62 * i, .016) for i in range(4)]; cahaya(C['jawapan'] + .9, 62, .044)
# 11 the rider from scene 1 reaches the mosque
enjin(BB[11] - .1, 3.0, .020); jangkrik(BB[11] + 1, BB[12], .0016, lambda x: 1); nota(C['ketiga'], 69, .026); kertas(C['termasuk'] + .3, .4, .009, 900, 6000); ping(C['termasuk'] + .75, 1864, .012, 4); cahaya(C['termasuk'] + 1.2, 62, .034)
# 12 stars; nothing on top of the verse
puff(BB[12] - .3, 1.8, .018, 600)
# 13 one lamp lights the next
[lampu(x, m_, .012 + .0006 * i) for i, (x, m_) in enumerate(zip(C['tiang'], [50, 57, 62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90]))]; jangkrik(BB[13], C['jom'], .0018, lambda x: 1); cahaya(C['pasti'] + 1.4, 62, .046)
# 14 the question is crossed out; the receipt is turned over
cetak(C['patut'], .008, 8); noise(C['potong'], C['potong'] + .3, .026, 1500, 7000, .02, .1); kertas(C['balik'] - .05, .8, .022, 700, 7000); puff(C['balik'], .8, .016, 1300); cahaya(C['beri'] + .3, 66, .036); noise(C['terima'] + .3, C['terima'] + 1.1, .008, 1700, 6500, .1, .3); nota(C['terima'] + .2, 69, .026); nota(C['lupa'], 74, .022)
# 15 the blank receipt rolls out into the road to MSI
kertas(C['baring'], .7, .018, 700, 6000); kertas(C['hampar'], 2.4, .016, 600, 5200); puff(C['hampar'], 2.8, .040, 1200); [nota(C['hampar'] + .3 + .28 * i, m_, .026) for i, m_ in enumerate([62, 66, 69, 74, 78, 81])]; cahaya(C['jom'] + .1, 62, .034); jangkrik(C['jom'], DUR - 1.5, .0022, lambda x: 1 if x < C['qr'] else .5); puff(C['qr'], .9, .024, 1600)
for i, f in enumerate([1046, 1318, 1568, 2093]): ping(C['qr'] + .35 + i * .1, f, .026, 3)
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
