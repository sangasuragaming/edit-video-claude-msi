"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP27 Resit yang tak lengkap).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].strip('“').lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(1727)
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
K = [(0, .5), (C['kosong'] - .2, .42), (C['mana'], .18), (BB[2] - .2, .5), (BB[2] + 1.2, .42), (C['ikon'][0] - .8, .26), (BB[3] - .3, .26), (C['syaitan'], .2), (BB[4] - .3, .18), (BB[4] + .5, .45), (C['haknya'] + .4, .5), (BB[5], .5), (C['soal'], .42), (C['kemana'], .22), (BB[6], .48), (BB[7] - .3, .42), (C['ingkar'], .2), (C['lawan'] - .3, .18), (C['syukur'] + .3, .8), (C['firman'], .5), (C['ayat7'] - .3, .26), (BB[8] - .5, .28), (BB[8] + .3, .52), (BB[9] - .2, .46), (C['hadis'] - .5, .26), (BB[10] - .4, .28), (BB[10] + .3, .42), (C['ayat29'] - .5, .26), (BB[11] - .4, .24), (BB[11] + .3, .38), (C['boros11'], .32), (C['tengah'], .75), (BB[12] + .3, .42), (C['mana12'], .24), (C['tulis'][0], .5), (BB[13] - .3, .55), (C['buka'] + .9, .9), (C['tiada'], .5), (C['jom'], .6), (C['qr'], .95), (DUR - 3, 1.1), (DUR, .25)]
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
def engsel(a0, b0, amp):  # soft hinge
    b = tt(b0 - a0); f = 310 + 70 * np.sin(2 * np.pi * 1.3 * b) + 130 * b / (b0 - a0); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / R)) * (rng.random(len(b)) > .4); x = lowpass(x, 1500) - lowpass(x, 280); add(a0, amp * x / np.abs(x).max() * np.sin(np.pi * b / (b0 - a0)) ** 1.5 * (.6 + .4 * np.sin(2 * np.pi * 17 * b)))
def jangkrik(a0, b0, amp, gain):  # crickets: short trills
    for f, per, ph in [(4150, .62, 0), (4620, .83, .3)]:
        x = a0 + ph
        while x < b0 - .3:
            b = tt(.24); add(x, amp * gain(x) * (.7 + .3 * rng.random()) * np.sin(2 * np.pi * f * b) * np.sin(np.pi * b / .24) * (.5 + .5 * np.sin(2 * np.pi * 38 * b)) ** 2); x += per * (.92 + .16 * rng.random())
def angin(a0, b0, amp, fi=.6, fo=.6): noise(a0, b0, amp, 180, 900, fi, fo, .55); noise(a0, b0, amp * .35, 2200, 7000, fi, fo, .6)
def cahaya(x, m_, a_=.05): [nota(x + .07 * i, m_ + d, a_ / (1 + .4 * i)) for i, d in enumerate([0, 7, 12])]
def dentum(at_, amp, f=52): b = tt(1.6); add(at_, amp * np.sin(2 * np.pi * (f * b - 6 * b * b)) * np.exp(-b * 3.2) * np.clip(b / .02, 0, 1))
def cetak(x, d, amp):  # the printer feeds in four short pulls
    for i in range(4): a0 = max(0, x + d * i / 4); noise(a0, a0 + d / 4 * .8, amp * (.8 + .2 * rng.random()), 900, 5600, .008, .03); tok(a0 + .01, amp * .5, 240 + 30 * (i % 2))
def duit(x, amp, f=2350): ping(x, f, amp, 9); ping(x, f * 1.58, amp * .5, 13)
def pasir(x, amp): noise(x - .03, x + .2, amp, 500, 4200, .04, .14); tok(x, amp * .8, 70, 0)  # a step on dry sand
def cop(x, amp): dentum(x, amp * .8, 74); tok(x, amp, 150); kertas(x, .18, amp * .25)
def logam(x, amp): [ping(x + d, f, amp * q, 7) for d, f, q in [(0, 412, 1), (.004, 655, .7), (.09, 398, .35)]]; tok(x, amp, 120, 0)
def gores(x, d, amp):  # pen on paper
    b = tt(d); y = rng.standard_normal(len(b)); y = lowpass(y, 6800) - lowpass(y, 1900); add(x, amp * y / np.abs(y).max() * (.25 + .75 * np.abs(np.sin(2 * np.pi * 5.4 * b)) ** 1.5) * np.clip(b / .03, 0, 1) * np.clip((d - b) / .06, 0, 1))
# 1 the receipt comes out line by line; then the printer stops at the empty line
noise(0, BB[2], .005, 90, 480, .3, .5, .3)
for i, x in enumerate(C['baris']):
    if x > -.35: cetak(x, .5 if i > 7 else .3, .024)
nota(C['jumlah'] + .15, 66, .036); nota(C['jumlah'] + .22, 74, .024); [nota(C['kosong'] + .42 + .838 * i, 69, .026) for i in range(3)]; nota(C['mana'], 62, .045); nota(C['mana'] + .02, 50, .03); puff(BB[2] - .5, 1.0, .035, 1700)
# 2, 3 the verses: music only, very low
angin(BB[2], C['ikon'][0] - .6, .010, .4, .6); puff(BB[3] - .4, .8, .02, 1000)
# 4 coins fall outside the circle
nota(C['tabzir'], 66, .034); nota(C['haknya'], 71, .034); nota(C['haknya'] + .05, 59, .022)
for i, x in enumerate(C['syiling']): f = [2350, 2210, 2480][i % 3]; duit(x + .5, .026, f); tok(x + .5, .05, 170); duit(x + .86, .014, f); duit(x + 1.06, .008, f)
# 5 the long receipt runs out, then the short one; a stamp for each
kertas(C['seluruh'], C['hijau'] - C['seluruh'] - .1, .020, rough=18); cop(C['hijau'] + .1, .11); nota(C['hijau'] + .14, 74, .03); kertas(C['secupak'] - .5, .7, .018); cop(C['merah'] + .1, .11); nota(C['merah'] + .14, 57, .034); nota(C['soal'], 66, .024); nota(C['kemana'], 62, .042); nota(C['kemana'] + .02, 50, .026)
# 6 one trail after another
angin(BB[6], BB[7], .018, .6, .6); [pasir(x, .034 * (1 - .4 * i / 14)) for i, x in enumerate(np.arange(C['jejak'], BB[7] - .3, .4))]
# 7 dark, then the word syukur; nothing on top of the verse
angin(BB[7], C['lawan'], .012, .5, 1.0); jangkrik(BB[7] + .5, C['ingkar'], .0028, lambda x: 1); cahaya(C['syukur'], 62, .06); [nota(C['syukur'] + .3 + .3 * i, m_, .034) for i, m_ in enumerate([69, 74, 78])]; puff(C['syukur'] - .3, 1.6, .035, 1500)
# 8 three lines, three ways to the bin
noise(BB[8], BB[9], .004, 90, 480, .4, .4, .3)
for i, (x, d) in enumerate(zip(C['nyala'], C['masuk'])): nota(x + .1, [69, 67, 64][i], .032); puff(x + .15, .8, .024, 2200); puff(d - .05, .8, .034, 1300); logam(d + .78, .036)
# 9 one soft fall; no effects under the hadith
tok(C['jatuh'] + .5, .06, 95, 0); kertas(C['jatuh'] + .5, .14, .012); tok(C['jatuh'] + .8, .02, 110, 0)
# 10 only the night air before the verse
angin(BB[10], C['ayat29'] - .3, .012, .4, .6); [ping(C['hujung'] - .4 + d, 1480, .008, 6) for d in (0, .5)]
# 11 two dark turnings, then the lamps of the middle way
angin(BB[11], BB[12], .016, .5, .6); jangkrik(BB[11] + .3, BB[12] - .4, .003, lambda x: 1); nota(C['bakhil'], 53, .034); nota(C['boros11'], 51, .034); cahaya(C['tengah'] - .35, 62, .05); [nota(C['tengah'] - .3 + .1 * i, m_, .02) for i, m_ in enumerate([66, 69, 74, 78, 81])]
# 12 the desk: paper, the question, the pen
noise(BB[12], BB[13], .004, 90, 480, .4, .4, .3); jangkrik(BB[12] + .5, C['ambil'], .0022, lambda x: 1); kertas(C['ambil'], .9, .024); nota(C['tanya'], 69, .026); nota(C['mana12'], 62, .042); nota(C['mana12'] + .02, 50, .026)
for x, d, m_ in zip(C['tulis'], [.62, .85, .55], [66, 69, 74]): gores(x, d, .026); nota(x + .05, m_, .034)
# 13 the paper opens, the mosque stands up; the ringgit falls
kertas(C['buka'] - .1, 1.4, .026, rough=20); puff(C['buka'] + .3, 1.5, .05, 1200); cahaya(C['buka'] + .7, 62, .045); jangkrik(BB[13] + 1.5, DUR - 1.5, .0028, lambda x: 1 if x < C['qr'] else .5); D = C['rm']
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
