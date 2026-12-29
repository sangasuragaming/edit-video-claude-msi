"""Procedural, royalty-free music + SFX bed mixed under the voiceover -> out/audio_mix.wav (EP31 Kiraan di meja makan).
Run build_captions.py first: it writes out/vo.wav and src/captions.js, which set every cue here."""
import json, re, numpy as np, soundfile as sf, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
js = (root / 'src' / 'captions.js').read_text()
get = lambda n: json.loads(re.search(rf'export const {n} = (.*);', js).group(1))
DUR = get('DURATION')
R = 44100; N = int(R * DUR)
rng = np.random.default_rng(3131)
t = np.arange(N) / R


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
K = [(0, .42), (C['kira'][0] - .3, .34), (C['cukup'], .2), (BB[2], .4), (C['takut'], .3), (C['marah'], .22), (BB[3] - .3, .26), (C['gurun'], .4), (C['jahiliah'], .26), (BB[4] - .6, .28), (C['ayat31'] - .1, .2), (BB[5] - .3, .2), (BB[5] + .4, .4), (C['kenapa'], .32), (BB[6] + .2, .5), (C['iaitu'], .44), (C['ditanggung'], .52), (BB[7] - .2, .4), (C['tong'], .22), (C['cukup7'], .18), (C['anam'] - .4, .26), (C['anam'] + .4, .2), (BB[8] - .5, .2), (BB[8] + .4, .44), (C['kathir'], .36), (C['kedua'], .5), (BB[9] + .3, .46), (C['penyayang'], .5), (BB[10] - .5, .34), (C['hadis'], .2), (BB[11] - .4, .2), (BB[11] + .5, .4), (C['nenek'], .46), (C['doa'], .5), (BB[12] + .3, .42), (C['tidak'], .3), (BB[13] - .3, .3), (C['kertas'], .46), (C['tahan'] - .1, .34), (C['tahan'] + .5, .2), (C['habis'] - .3, .2), (C['pagi'] + .5, .56), (C['bukan'], .5), (C['amanah'], .72), (BB[15], .8), (C['jom'], .62), (C['qr'], .95), (DUR - 3, 1.1), (DUR, .25)]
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
def burung(a0, b0, amp):  # small morning birds, far away
    x = a0
    while x < b0:
        f = 2500 + 1500 * rng.random()
        for i in range(int(rng.integers(2, 5))):
            b = tt(.09); add(x + i * .13, amp * (.6 + .4 * rng.random()) * np.sin(2 * np.pi * (f * b + 5200 * b * b * (1 if i % 2 else -1))) * np.sin(np.pi * b / .09) ** 2)
        x += .9 + 1.5 * rng.random()
def lampu(x, m_, amp=.02): tok(x, amp * .5, 420, 0); nota(x + .02, m_, amp)
def api(a0, b0, amp, gain=lambda x: 1):  # a big fire: low breath and crackles
    b = tt(b0 - a0); g = np.interp(b, np.arange(0, b0 - a0 + .1, .1), [gain(a0 + x) for x in np.arange(0, b0 - a0 + .1, .1)])
    x = rng.standard_normal(len(b)); x = lowpass(x, 700) - lowpass(x, 60); add(a0, x / np.abs(x).max() * amp * g * (.75 + .25 * np.sin(2 * np.pi * .7 * b)) * np.clip(b / .8, 0, 1) * np.clip((b0 - a0 - b) / .6, 0, 1))
    for x in a0 + .4 + rng.random(int((b0 - a0) * 9)) * (b0 - a0 - .8): noise(x, x + .03, amp * .8 * gain(x) * rng.random(), 900, 6500, .002, .025)
def langkah(x, amp=.020): tok(x, amp, 92, 0); noise(x, x + .09, amp * .35, 700, 3200, .006, .07)
def pinggan(x, amp=.012): ping(x, 1850, amp, 16); ping(x + .004, 2710, amp * .5, 20)  # a plate touched
def pensel(a0, d, amp=.008, n=7):  # pencil strokes on paper
    for i in range(n): x = a0 + d * i / n; noise(x, x + d / n * .75, amp * (.7 + .5 * rng.random()), 1900, 6800, .015, .05)
def beras(a0, d, amp, n=60):  # dry grains
    for x in a0 + rng.random(n) * d: noise(x, x + .02, amp * (.3 + .7 * rng.random()), 2600, 9800, .002, .015)
def detik(a0, b0, amp):  # wall clock
    x = a0
    while x < b0: tok(x, amp, 900); x += 1.0
# 1 the wallet on the table, notes, then one plate after another in the lamp light
jangkrik(.1, BB[3] - .2, .0022, lambda x: 1); tok(C['letak'], .045, 120, 0); [kertas(C['duit'] + .35 * i, .26, .016, 900, 7500) for i in range(4)]; puff(C['naik'], 1.9, .026, 900); detik(4.6, BB[2] + .1, .0065)
for i, x in enumerate(C['kira']): pinggan(x + .08, .013); nota(x + .06, [62, 64, 66, 69][i], .026)
nota(C['cukup'] + .1, 57, .032); dentum(C['cukup'] + .1, .07, 48)
# 2 the pencil; fear, then anger; the small one steps back from the door
pensel(BB[2] + .8, 1.1, .006); pensel(C['sempit'] - .5, 1.3, .010, 6); pensel(C['dapur'] + .1, 1.5, .010, 7); tok(C['takut'] + .05, .04, 95, 0); dentum(C['takut'] + .05, .09, 50); dentum(C['marah'] + .05, .14, 44); nota(C['marah'] + .1, 50, .022); [langkah(C['undur'] + .32 * i, .014) for i in range(3)]
# 3 into the paper: its lines become dunes; wind over the tent, no figures
puff(C['masuk'], 1.1, .044, 1600); kertas(C['masuk'] + .1, .7, .012, 700, 5000); puff(C['morf'], 1.7, .034, 800); angin(C['morf'], BB[4] + .5, .012, 1.0, 1.0); dentum(C['jahiliah'] + .1, .07, 44)
# 4 the sky; nothing on top of the verse
puff(BB[4] - .2, 1.9, .020, 700)
# 5 the two words take their places
[(puff(x - .1, .8, .016, 1500), ping(x + .62, f, .010, 5), nota(x + .62, m_, .028)) for x, f, m_ in [(C['satu'], 1318, 66), (C['dua'], 1175, 62)]]
# 6 the small bowl is slid across the table; the lamp warms
noise(C['mangkuk'] - .1, C['mangkuk'] + 1.2, .014, 200, 1500, .25, .4); tok(C['mangkuk'] + 1.2, .035, 210); pinggan(C['mangkuk'] + 1.22, .010); jangkrik(BB[6] + .3, BB[7], .0018, lambda x: 1); cahaya(C['iaitu'], 62, .024); cahaya(C['ditanggung'] + .05, 66, .034)
# 7 the lid; the cup scrapes an almost empty bin; the grains rise into the sky
tok(C['tong'] + .5, .03, 160, 0); noise(C['buka'], C['buka'] + .5, .020, 300, 2600, .08, .3); tok(C['buka'] + .55, .035, 130, 0); dentum(C['cukup7'] + .1, .09, 46); beras(C['cukup7'] + .3, 1.0, .012, 34); puff(C['naikBeras'], 1.7, .034, 1300); beras(C['naikBeras'], 1.5, .010, 70); [ping(C['naikBeras'] + .16 * i, 1500 + 190 * ((i * 3) % 7), .0045, 6) for i in range(9)]
# 8 two cards stand up; the numbers trade places
[(tok(C['kad'] + x, .040, 190), kertas(C['kad'] + x - .1, .25, .010)) for x in (.25, .5)]; puff(C['tukar'] + .1, .9, .020, 1700); [ping(C['tukar'] + x, f, .010, 6) for x, f in [(.35, 1175), (1.45, 1318)]]; ping(C['k2'] + .05, 1318, .009, 6); ping(C['m2'] + .05, 1175, .009, 6); nota(C['esok'] + .1, 64, .020); nota(C['susah'] + .1, 62, .020); cahaya(C['kedua'] + .1, 62, .032)
# 9 the blanket is drawn up
jangkrik(BB[9], BB[10], .0020, lambda x: 1); noise(C['selimut'] + .2, C['selimut'] + 1.9, .016, 300, 2600, .4, .7, .3); noise(C['duduk'] - .1, C['duduk'] + .5, .010, 200, 1400, .1, .3); cahaya(C['penyayang'] + .1, 62, .030)
# 10 one oil lamp; nothing on top of the hadith
lampu(C['hadis'] - .15, 62, .014); api(BB[10] + .2, BB[11] - .1, .0045)
# 11 a finger on the page; a stick on the floor; a door ajar
kertas(BB[11] + .7, .5, .009, 900, 6000); [tok(C['eja'] + .45 * i, .012, 260) for i in range(3)]; [(tok(C['nenek'] + .5 + 1.05 * i, .026, 175), langkah(C['nenek'] + .85 + 1.05 * i, .014)) for i in range(3)]; noise(C['doa'] - .1, C['doa'] + .7, .007, 500, 1500, .2, .3); cahaya(C['doa'] + .25, 62, .026)
# 12 the pencil again; then the line for the children is rubbed out
detik(BB[12] + .3, C['tidak'], .0055); nota(C['ya'] + .5, 66, .024); pensel(C['ya'] + 1.7, 1.6, .006); nota(C['tidak'] + .3, 57, .022); [noise(C['padam'] + .21 * i, C['padam'] + .21 * i + .16, .015, 500, 3200, .03, .07) for i in range(7)]
# 13 a new sheet; writing; four quiet seconds with one soft tone at each end
kertas(C['kertas'] - .15, .7, .020, 700, 8000); pensel(C['tulis'], 1.6, .010, 8); pensel(C['tulisDoa'], 1.7, .010, 10); nota(C['tahan'], 74, .024); nota(C['habis'] - .05, 74, .022); nota(C['habis'] + .07, 81, .014)
# 14 morning: birds, spoons, the same count again
burung(C['pagi'] + .1, BB[15], .0070); puff(C['pagi'] + .7, 1.7, .022, 1000); [pinggan(x, .0055) for x in C['pagi'] + 2.0 + np.sort(rng.random(9)) * 6.6]
for i, x in enumerate(C['kira14']): pinggan(x + .08, .010); nota(x + .06, [66, 69, 74, 78][i], .028)
puff(C['bukan'] + .7, .5, .018, 1800); cahaya(C['amanah'] + .1, 66, .046)
# 15 to the mosque; a small hand and one note; the drone view
burung(BB[15] + .2, DUR - 1.5, .0065); [langkah(BB[15] + .25 + .52 * i, .013) for i in range(8)]; kertas(C['tangan'] + .1, .5, .013, 900, 7500); noise(C['masukRM'] - .3, C['masukRM'] + .3, .014, 900, 5200, .1, .2); tok(C['masukRM'] + .3, .040, 150); cahaya(C['masukRM'] + .32, 66, .032); puff(C['jom'] - .1, 2.6, .034, 1200); cahaya(C['rm'] + .05, 62, .032); puff(C['qr'], .9, .024, 1600)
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
