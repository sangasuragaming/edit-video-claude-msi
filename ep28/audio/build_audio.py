"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP28 Satu tanah, tiga ayat).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].strip('“').lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(2962)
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
K = [(0, .5), (C['mati'], .34), (C['turun'], .3), (C['jumpa'], .55), (BB[2], .5), (C['sempit'] - .2, .46), (C['sempit'] + .4, .3), (BB[3] - .3, .4), (C['ayat62'] + 1.5, .22), (BB[4] - .5, .22), (BB[4] + .4, .5), (C['qurtubi'], .36), (C['jadi'] - .2, .36), (C['jadi'] + .4, .52), (BB[5] - .3, .4), (C['titis'] - .6, .16), (C['ayat63'] + 1, .2), (BB[6] - .5, .2), (BB[6] + .4, .44), (C['qurtubi6'], .34), (BB[7] - .3, .5), (C['benih'], .36), (C['cukup'], .44), (C['tunas'] + .3, .75), (C['bunga'] + .8, 1.05), (C['kering'], .7), (BB[8] + .3, .42), (C['ayat64'] + 1, .22), (BB[9] - .5, .22), (BB[9] + .3, .42), (C['surai'], .3), (BB[10], .2), (C['sinar'] - .4, .22), (C['sinar'] + 1, .85), (C['penuh'], .9), (BB[11] - .2, .55), (C['tikar'], .36), (C['hadis'] - .4, .22), (BB[12] - .5, .22), (BB[12] + .3, .42), (C['nikmat'], .36), (C['syukur'], .6), (BB[13] - .3, .5), (C['subuh'] + 2.4, .85), (C['jom'], .6), (C['qr'], .95), (DUR - 3, 1.1), (DUR, .25)]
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
# 1 dry wind over the cracked land; the ground opens; a light beats in the dark
angin(0, C['turun'] + 1.2, .020, .3, 1.2); tok(.02, .05, 80, 0); puff(C['angkat'], 1.9, .030, 900); puff(C['turun'], 2.0, .036, 520); denyut(C['jumpa'] - .1, .10); denyut(C['jumpa'] + 1.15, .07); nota(C['jumpa'], 74, .038); nota(C['jumpa'] + .08, 81, .02)
# 2 up again: the neighbour's land turns green, ours stays dry
puff(C['naik2'], 1.6, .030, 1100); [nota(C['hijau'] + .16 * i, m_, .022) for i, m_ in enumerate([66, 69, 74, 78, 81])]; [kertas(C['hijau'] + .25 * i, .3, .006, 900, 6000) for i in range(5)]; angin(C['sempit'], BB[3] + .4, .016, .6, .8); nota(C['sempit'] + .1, 57, .032)
# 3 night falls; music only under the verse
puff(C['malam'], 1.8, .018, 700); jangkrik(C['malam'] + .4, C['ayat62'] + 1.2, .0026, lambda x: 1)
# 4 the two plots close into one land
puff(C['fajar'], 2.0, .022, 1300); [nota(C['fajar'] + .5 + .22 * i, m_, .022) for i, m_ in enumerate([62, 69, 74])]; dentum(C['cantum'] + .9, .07, 60); nota(C['cantum'] + .95, 66, .03); nota(C['jadi'] + .1, 69, .03); nota(C['jadi'] + .16, 62, .022)
# 5 clouds, thunder far away, the first drop. The rain itself stays far under the verse
angin(C['awan'], C['titis'], .018, .5, .6); dentum(C['awan'] + 1.1, .10, 44); dentum(C['awan'] + 1.35, .06, 38); titik(C['titis'], .075, 760); titik(C['titis'] + .11, .03, 1150); nota(C['titis'] + .02, 74, .028)
def kuat(x):  # how loud the rain is
    y = np.interp(x, [C['titis'] + .4, C['titis'] + 3.2, C['ayat63'] + 5, BB[6] - .4, BB[6] + .5, BB[6] + 2.6, C['benih'], C['cukup']], [0, .55, .42, .42, .9, .38, .3, 0]); return float(y)
hujan(C['titis'] + .4, C['cukup'] + .2, kuat)
# 6 down through the soil with the water
puff(C['turun6'], 2.2, .034, 480); [titik(x, .022 * (.6 + .4 * rng.random()), 480 + 260 * rng.random()) for x in np.arange(C['turun6'] + 1.2, C['sampai'], .46)]; [denyut(C['sampai'] - .1 + 1.2 * i, .06) for i in range(2)]; nota(C['sampai'], 74, .034); nota(C['sampai'] + .08, 78, .024)
# 7 the light is a seed: it splits, climbs, and the land is in flower
nota(C['benih'] + .1, 66, .026); denyut(C['benih'] + .9, .05); denyut(C['benih'] + 2.2, .05); tok(C['cukup'] + .2, .045, 300); kertas(C['cukup'] + .25, .7, .009, 900, 5200); [nota(C['tunas'] + .13 * i, m_, .026) for i, m_ in enumerate([62, 66, 69, 74, 78, 81, 86])]; puff(C['tunas'], 1.9, .034, 1500); cahaya(C['bunga'], 62, .05); puff(C['bunga'], 2.6, .030, 2600); [ping(C['bunga'] + .3 + .17 * i, 1300 + 320 * ((i * 3) % 5), .010, 5) for i in range(11)]; nota(C['kering'] + .1, 69, .03)
# 8 the petals fall; nothing on top of the verse
[nota(C['gugur'] + .45 * i, m_, .022) for i, m_ in enumerate([81, 78, 74])]; angin(BB[8], C['ayat64'] + .6, .012, .5, .8)
# 9 dusk: the swing keeps moving
angin(C['senja'], C['sinar'] - .4, .014, .8, 1.2); [noise(x, x + .16, .006, 700, 2100, .05, .09) for x in np.arange(C['senja'] + 1.4, C['sinar'] - 1.2, 1.337)]; nota(C['surai'] + .3, 62, .03); nota(C['surai'] + .34, 57, .022)
# 10 light from the horizon
puff(C['sinar'] - .5, 3.0, .050, 1500); cahaya(C['sinar'], 62, .06); [nota(C['sinar'] + .35 + .3 * i, m_, .03) for i, m_ in enumerate([69, 74, 78, 81])]; nota(C['penuh'], 74, .03); nota(C['penuh'] + .1, 81, .02)
# 11 the mat is unrolled; no effects under the hadith
puff(C['pagi'], 1.6, .020, 1400); kertas(C['tikar'] - .3, 1.5, .020, 700, 5600); kertas(C['bekas'] + .2, .5, .008, 500, 3600); nota(C['bekas'] + .1, 62, .022); puff(C['hadis'] - .5, 1.0, .018, 900)
# 12 night on the road
puff(C['malam2'], 2.0, .020, 800); jangkrik(C['malam2'] + 1, C['subuh'] + .5, .0026, lambda x: 1); [tok(x, .022, 230 + 40 * (i % 3), 0) for i, x in enumerate(np.arange(C['jalan'] + .3, C['jalan'] + 3.2, .27))]; nota(C['nikmat'], 69, .028); nota(C['syukur'], 74, .034); nota(C['syukur'] + .1, 78, .024)
# 13 the road reaches the mosque; one small seed falls and sprouts
puff(C['subuh'], 2.8, .046, 1300); cahaya(C['subuh'] + 1.6, 62, .05); tok(C['jatuh'] + 1.13, .085, 150, 0); ping(C['jatuh'] + 1.15, 1568, .024, 4); [nota(C['tumbuh'] + .25 + .13 * i, m_, .024) for i, m_ in enumerate([74, 78, 81, 86])]; jangkrik(C['subuh'] + 3, DUR - 1.5, .0024, lambda x: 1 if x < C['qr'] else .5); puff(C['qr'], .9, .024, 1600)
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
