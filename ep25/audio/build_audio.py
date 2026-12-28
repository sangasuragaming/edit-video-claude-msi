"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP25 Bila dia sampai).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].strip('“').lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(4912)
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
K = [(0, .4), (C['senyap'] - .12, .42), (C['senyap'] + .02, .05), (C['betul'], .10), (BB[2] - .3, .3), (C['buka2'] + .5, .5), (C['pinggan'], .42), (C['turun'][0], .24), (BB[3] - .3, .3), (BB[3] + .5, .34), (C['panel3'], .26), (BB[4] - .3, .26), (BB[4] + 1, .36), (C['mati'], .26), (C['tahu'], .22), (BB[5], .34), (C['sabda'], .27), (BB[6], .36), (C['retak'], .26), (BB[7], .34), (C['quran7'], .27), (C['hari'], .3), (BB[8], .32), (C['pindah'], .3), (BB[9], .22), (C['tukar'] - .2, .55), (C['ayat9'] - .5, .28), (BB[10] - .4, .28), (BB[10] + .3, .5), (C['pintu10'] + .5, .75), (C['langkah'][2] + .5, .6), (BB[11], .42), (C['hadis11'], .28), (BB[12] - .3, .3), (BB[12] + .5, .45), (C['pintu12'] - .1, .42), (C['pintu12'] + .1, .08), (C['duduk'], .10), (BB[13] - .3, .14), (BB[13] + 1.2, .9), (DUR - 3, 1.1), (DUR, .25)]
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
def pop(x, amp, f=420):  # a bubble opens
    b = tt(.16); add(max(x, .01), amp * np.sin(2 * np.pi * (f * b + f * 2.6 * b * b)) * np.sin(np.pi * np.clip(b / .15, 0, 1)) ** 1.2)
def gumam(a0, b0, amp, fo=.06):  # murmur of a room: shaped noise, no voice is imitated
    b = tt(b0 - a0); x = np.zeros(len(b))
    for lo, hi, w, ph in [(170, 420, 4.3, 0), (300, 700, 5.6, 1.7), (600, 1300, 3.7, 3.1)]: q = lowpass(rng.standard_normal(len(b)), hi) - lowpass(rng.standard_normal(len(b)), lo) * .5; x += q / np.abs(q).max() * (.35 + .65 * np.clip(np.sin(2 * np.pi * w * b + ph + 2 * np.sin(1.3 * b)), 0, 1))
    add(a0, amp * x * np.clip(b / .1, 0, 1) * np.clip((b0 - a0 - b) / fo, 0, 1))
def kaca(x, amp, f=2300): ping(x, f, amp, 11); ping(x, f * 1.31, amp * .4, 15)  # glass or a plate
def pintu(x, amp=1): engsel(x, x + .5, .016 * amp); tok(x, .06 * amp, 120); dentum(x + .3, .10 * amp, 55)
def butir(a0, b0, amp, n): [ping(x, rng.choice([1568, 1865, 2093, 2637]), amp * (.4 + .6 * rng.random()), 9) for x in a0 + np.sort(rng.random(n)) * (b0 - a0)]
S = C['senyap']; src = (root / 'src' / 'main.js').read_text(); CAKAP = [float(x) for x in re.findall(r"\[(-?[.\d]+), '(?:kiri|kanan|depan)'", src)]
# 1 the table is loud, then nothing: every sound stops with the word "Semua"
gumam(0, S, .05); [pop(x, .06, 330 + 60 * (i % 5)) for i, x in enumerate(CAKAP) if x > -.3]; [kaca(x, .018, f) for x, f in [(.35, 2300), (1.45, 2700), (2.05, 2100)]]; pintu(C['pintu'])
noise(S + .1, BB[2], .003, 90, 420, .3, .4, .2); pop(C['tanya'], .05, 380); [pop(C['takde'] + .13 * i, .03, 260 + 30 * i) for i in range(3)]; nota(C['betul'] + .3, 50, .04)
# 2 the clock runs back; four bubbles; they land on the plates
puff(C['undur'] - .2, 1.6, .05, 1500); [tok(x, .035, 900) for x in np.concatenate([[C['undur'] - .2 + .0], C['undur'] + 1.15 * np.linspace(0, 1, 15) ** .8])]; gumam(C['buka2'] + .4, C['bual'][0] - .3, .012, .4); [pop(x, .05, 340 + 50 * i) for i, x in enumerate(C['bual'])]; noise(C['buka2'], BB[3], .003, 90, 420, .4, .5, .2)
[(kaca(x + .6, .030, 1900 + 160 * i), tok(x + .6, .05, 240)) for i, x in enumerate(C['turun'])]; dentum(C['makan'], .07, 48)
# 3 nothing on top of the verse
# 4, 5 the empty chair; the thread
nota(BB[4] + .5, 50, .035); [puff(BB[4] + 2.2 + 1.12 * i, 1.4, .010, 800) for i in range(8)]; nota(C['tahu'], 57, .035); pop(C['buih5'], .05, 360); [nota(C['benang'] + .2 * i, m_, .012) for i, m_ in enumerate([74, 76, 78, 81, 83])]; nota(C['sampai5'], 62, .03)
# 6 the bubble breaks in two; two cards turn
pop(C['soal'] - .1, .05, 300); tok(C['retak'], .14, 260); noise(C['retak'], C['retak'] + .35, .035, 1200, 7000, .01, .3); [(puff(x, .7, .03, 1800), tok(x + .55, .07, f)) for x, f in [(C['kuning'], 200), (C['merah'], 120)]]; nota(C['kuning'] + .5, 62, .025); nota(C['merah'] + .5, 53, .03)
# 7 the page turns; the coins go one by one
kertas(C['hari'] - .35, .8, .030); nota(C['hari'] + .5, 69, .022); [kaca(x + .1, .010, 2500 - 90 * i) for i, x in enumerate(C['syiling'])]
# 8 the scales
engsel(C['ambil'] + .6, C['ambil'] + 1.8, .008); butir(C['ambil'] + .2, C['ambil'] + 2.8, .006, 16); [tok(x + .1, .06, 210 - 25 * i) for i, x in enumerate(C['solat'])]; engsel(C['pindah'], C['pindah'] + 1.3, .010); butir(C['pindah'], C['umpat'] - .2, .008, 18); [tok(C['pindah'] + 1.1 + .28 * i, .07, 170 - 15 * i) for i in range(3)]
# 9 light, then nothing on top of the verse
puff(C['tukar'] - .5, 1.4, .035, 1500); cahaya(C['tukar'] - .1, 62, .035)
# 10 the door opens
engsel(C['pintu10'] - .1, C['pintu10'] + .9, .012); cahaya(C['pintu10'] + .25, 66, .042); [(tok(x + .15, .07, 130 + 20 * i, 0), nota(x + .1, m_, .028)) for i, (x, m_) in enumerate(zip(C['langkah'], [62, 66, 69]))]
# 11 steps, the hand, the shield
[step(x, .05) for x in np.arange(BB[11] + .25, C['bela'] - .1, .42)]; dentum(C['bela'] + .3, .11, 58); puff(C['bela'] + .2, .5, .04, 2200); [nota(C['bela'] + .45 + .08 * i, m_, .028) for i, m_ in enumerate([62, 69, 74])]; [puff(max(C['bela'] + .32, C['umpat11'] + .85 + 1.5 * i), .35, .010, 1400) for i in range(1, 5)]
# 12 one bubble is taken back; the door; the chair is pulled out for him
noise(BB[12], C['pintu12'], .003, 90, 420, .3, .2, .2); pop(C['sebut'], .05, 360); puff(C['diri'] + .05, .4, .02, 1200); pintu(C['pintu12'])
D = C['duduk']; noise(D, D + .45, .022, 250, 1500, .05, .15); [step(x, .05) for x in (D + .1, D + .5, D + .85)]; tok(D + 1.4, .07, 110, 0); nota(D + 1.5, 57, .025)
# 13 light gathers into the mosque; the ringgit falls
cahaya(BB[13] + .1, 62, .04); butir(BB[13] + .1, BB[13] + 1.7, .006, 18); jangkrik(BB[13] + 1.2, DUR - 1.5, .0026, lambda x: 1 if x < C['qr'] else .5); D = C['rm']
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
