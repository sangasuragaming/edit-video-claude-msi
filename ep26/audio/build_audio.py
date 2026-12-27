"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP26 Tanah yang sama).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR, SC, CAPS = get('DURATION'), get('SCENES'), get('CAPTIONS')
def at(k, w, n=0): return [x[0] for c in CAPS if c['k'] == k for x in c['w'] if x[2].strip('“').lower().startswith(w.lower())][n]
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(1226)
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
K = [(0, .5), (C['jatuh'][2] + .4, .5), (C['timbus'], .34), (BB[2], .5), (BB[2] + .8, .42), (C['bawah'], .22), (BB[3], .24), (C['ayat3'] - .5, .17), (BB[4] - .5, .17), (BB[4] + .6, .36), (C['tali'], .22), (C['janji'], .5), (BB[5], .4), (C['timba'][0], .42), (C['angkat'], .55), (C['keluar'], .9), (C['ayat5'] - .4, .26), (BB[6] - .3, .26), (BB[6] + .5, .4), (C['ayat6'] - .5, .17), (BB[7] - .3, .2), (BB[7] + .6, .38), (C['kibas'][0], .42), (C['susun'], .5), (C['pijak'][1], .7), (BB[8] + .2, .4), (C['uji'][0] - 1, .22), (BB[9], .22), (C['ujian'], .4), (C['sabar9'], .62), (BB[10] - .1, .42), (BB[10] + 1, .55), (C['tertunai'], .6), (C['ayat10'] - .5, .18), (BB[11] - .4, .2), (BB[11] + .4, .3), (C['tapak'][0], .34), (C['tapak'][2] + .6, .5), (BB[12], .5), (C['hari'][2], .7), (C['sama'], .9), (BB[13], .7), (BB[13] + 1.4, .85), (DUR - 3, 1.1), (DUR, .25)]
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
def benam(at_, amp, i):  # a layer of soil lands: a low hit, loose clods, and its own note
    dentum(at_, amp, 50 + 5 * i); tok(at_, amp * .8, 68 + 8 * i, 0); noise(at_, at_ + .7, amp * .30, 90, 1400, .01, .55)
    for q in at_ + .08 + 1.0 * rng.random(16) ** 1.6: tok(q, amp * (.10 + .16 * rng.random()), 90 + 130 * rng.random(), 0)
HARI = [62, 66, 69]  # Isnin, Rabu, Jumaat. The same three notes come back whenever the layers are named, tested or stepped on
def hari(times, amp, up=0):
    for x, m_ in zip(times, HARI): nota(max(x, .02), m_ + up, amp); nota(max(x, .02) + .01, m_ - 12 + up, amp * .4)
def taburan(a0, b0, amp, n):  # a thin trickle of soil
    noise(a0, b0, amp * .4, 700, 4200, .3, .6, .5)
    for q in a0 + (b0 - a0) * rng.random(n): noise(q, q + .05, amp * (.4 + .6 * rng.random()), 500, 3600, .004, .04)
def titis(at_, amp, f=900): b = tt(.5); add(at_, amp * np.sin(2 * np.pi * (f * b + 900 * b * b)) * np.exp(-b * 16))  # a drop far inside the well
def tangga(a0, m_, amp, n=7):  # a rail lights up from the bottom to the top
    for i in range(n): nota(a0 + .24 * i, m_ + [0, 2, 4, 7, 9, 12, 14][i], amp * (1 - .07 * i))
# 1 three layers fall
noise(0, BB[2], .005, 90, 480, .2, .5, .3); jangkrik(.9, BB[2] - .5, .0014, lambda x: 1); [benam(x, .20 - .02 * i, i) for i, x in enumerate(C['jatuh'])]; hari([x + .05 for x in C['jatuh']], .040)
[puff(x - .42, .5, .03, 1500) for x in C['jatuh'][1:]]; [ping(C['jatuh'][0] + .55 + d, 1244, .008, 9) for d in (0, .12, .24, 1.1, 1.22, 1.34)]; taburan(C['curah'][0] + .2, C['curah'][1], .022, 60)
# 2 the well at night, then down
angin(BB[2] - .1, C['bawah'], .016, .5, .9); puff(C['bawah'] - .75, 1.5, .05, 900); dentum(C['bawah'] + .45, .05, 46); [titis(x, a_, f) for x, a_, f in [(C['bawah'] + 1.3, .012, 880), (C['beredar'] + .5, .010, 760)]]; puff(C['beredar'], 1.4, .014, 700)
noise(C['bawah'], BB[5], .004, 70, 320, .8, .5, .3)
# 3 only the voice and the room under the verse
# 4 the stars come one by one, without a rope
S0, S1 = C['bintang']; penta = [74, 76, 78, 81, 83, 86]
for i in range(20): nota(S0 + (S1 - S0) * i / 20 + .1, penta[(i * 5) % 6] + (12 if i % 7 == 6 else 0), .009 + .004 * (i % 3 == 0))
nota(C['tali'] + .1, 57, .03); cahaya(C['janji'] + .1, 62, .045)
# 5 a caravan above, the bucket goes down and comes up again
angin(C['kafilah'], C['keluar'], .009, .8, .4); [step(x, .022) for x in np.arange(C['kafilah'] + .2, C['kafilah'] + 1.7, .31)]; T0, T1 = C['timba']; engsel(T0, T1, .010); noise(T0, T1, .006, 600, 3000, .1, .2); tok(T1, .07, 150); tok(T1 + .16, .03, 170)
engsel(C['angkat'], C['keluar'] - .2, .008); puff(C['keluar'] - .7, 1.8, .06, 1900); cahaya(C['keluar'] - .05, 62, .055); angin(C['keluar'], C['ayat5'] - .2, .010, .3, .5)
# 6 only the two rails, softly, when the verse names patience and certainty
tangga(C['sabar6'], 62, .011); tangga(C['yakin6'], 66, .011)
# 7 he brushes the soil away, the layers slide into steps, he climbs
for x in C['kibas']: [noise(x + .12 + d, x + .30 + d, .020, 900, 5200, .04, .10) for d in (0, .24, .48)]
taburan(C['kibas'][0] + .15, C['kibas'][1] + .9, .016, 34); noise(C['susun'] - .1, C['susun'] + 1.5, .05, 60, 620, .25, .7, .4); [tok(C['susun'] + .35 + .3 * i, .09, 72 + 8 * i, 0) for i in range(3)]; puff(C['susun'], 1.8, .03, 1200)
P0, P1 = C['pijak']; step(P0 + .46 * (P1 - P0), .10); step(P1, .07); nota(P0 + .46 * (P1 - P0), 62, .036); nota(P1 - .1, 69, .030); jangkrik(BB[7] + 1, BB[9] - .5, .0014, lambda x: 1)
# 8 each layer trembles when it is named: low, and out of the way of the hadith
for i, x in enumerate(C['uji']): noise(x, BB[9] + .3, .010, 45, 190, .3, .4, .4); tok(x, .035, 80, 0)
hari(C['uji'], .022)
# 9 it settles; light between the layers; one step up
noise(BB[9], C['padat'] + .4, .012, 45, 190, .1, .5, .4); dentum(C['padat'] + .1, .05, 48); [nota(C['padat'] + .25 + .16 * i, m_, .020) for i, m_ in enumerate(HARI)]; Q0, Q1 = C['naik2']; step(Q0 + .46 * (Q1 - Q0), .06); step(Q1, .045); nota(C['ujian'] + .05, 57, .026); cahaya(C['sabar9'] + .05, 62, .040)
# 10 the hall: footsteps of men who are not seen
[(tok(x, .030 * (.7 + .3 * rng.random()), 105 + 25 * rng.random(), 0)) for x in np.arange(C['masuk'] + .2, C['masuk'] + 2.5, .17)]; puff(BB[10] - .1, 1.2, .03, 1600); cahaya(C['tertunai'] + .05, 62, .042)
# 11 quiet again; three footprints of light
jangkrik(BB[11] + .3, BB[12] + .3, .0026, lambda x: 1); noise(BB[11], BB[12], .004, 90, 480, .4, .4, .3); [(nota(x + .05, m_ + 12, .034), nota(x + .06, m_, .018), puff(x, .5, .018, 2400)) for x, m_ in zip(C['tapak'], HARI)]
# 12 the same three notes, now going up; daybreak
hari(C['hari'], .044); H0, H1 = C['naik3']; step(H0 + .46 * (H1 - H0), .07); step(H1, .055); cahaya(C['sama'], 74, .032); angin(BB[12] + 1, BB[13] + .3, .010, .8, .4); [kicau(x, a_, f) for x, a_, f in [(C['sama'] + .7, .010, 3100), (C['kaki'] - .3, .008, 3400), (BB[13] + .9, .009, 3000), (C['qr'] + 1.6, .006, 3300)]]; [nota(C['kaki'] + .1 * i, m_, .026) for i, m_ in enumerate([62, 66, 69, 74])]
# 13 the mosque at dawn; the ringgit falls
cahaya(BB[13] + .15, 62, .032); D = C['rm']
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
