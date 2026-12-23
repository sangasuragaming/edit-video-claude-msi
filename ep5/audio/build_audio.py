"""Procedural, royalty-free music + SFX bed mixed under the ElevenLabs voiceover -> out/audio_mix.wav (EP5)"""
import numpy as np, soundfile as sf, subprocess, pathlib
R = 44100; DUR = 92.5; N = int(R * DUR)
root = pathlib.Path(__file__).resolve().parent.parent
rng = np.random.default_rng(13)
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

# --- ambient pad (nasyid-like, no vocals) from the first ayah, lower while the ayat are read: D - Bm - G - A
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
# softer while the meaning of the ayat is read (babak 2, 5, 7)
ayat = env(5.6, 18.9, .8, .8) + env(38.8, 50.2, .8, .8) + env(59.7, 66.5, .8, .8)
mg = env(0, DUR, 1.5, 3.5) * (1 - .55 * ayat) * (1 + .25 * env(81.95, DUR, 1.0, 3.0))
music = music / np.abs(music).max() * .2 * mg

# --- whooshes on wipes, chimes, coin clink
sfx = np.zeros(N)
def puff(at, d, amp, cut):
    a = int(at * R); L = int(d * R); tw = np.arange(L) / L
    x = lowpass(rng.standard_normal(L), cut) * np.sin(np.pi * tw ** .5) ** 2; sfx[a:a + L] += x / np.abs(x).max() * amp
def ping(at, f, amp, dec=6):
    a = int(at * R); L = min(N - a, int(1.5 * R)); tb = np.arange(L) / R
    sfx[a:a + L] += amp * np.exp(-tb * dec) * (np.sin(2 * np.pi * f * tb) + .6 * np.sin(2 * np.pi * f * 2.76 * tb) + .3 * np.sin(2 * np.pi * f * 5.4 * tb))
for w in [5.3, 18.95, 28.72, 38.5, 50.3, 59.45, 81.95]: puff(w - .35, .7, .07, 2500)
for i in range(10): ping(.25 + i * .5, [2100, 1650][i % 2], .035, 70)                  # clock
ping(1.42, 880, .04, 6); ping(3.85, 1175, .04, 6)                                      # options A, B
puff(13.0, .9, .03, 1500)                                                              # leaves fall
for i in range(6): ping(14.25 + i * .1, [1318, 1568, 1760, 1976, 2349, 2637][i], .014, 5)   # tree grows back
puff(22.2, .4, .09, 3500); puff(22.65, .4, .09, 3500); puff(27.75, .5, .09, 3500)      # pencil strokes
ping(23.95, 180, .09, 16)                                                              # kitab lands
for i, f in enumerate([1318, 1568, 2093]): ping(28.2 + i * .08, f, .045, 4)
ping(32.95, 988, .045, 5); ping(34.17, 1175, .045, 5)                                  # cards
for i in range(7): ping(41.35 + i * .27, 523 * 2 ** ([0, 2, 4, 7, 9, 12, 14][i] / 12), .028, 4)   # seven layers
for i, w in enumerate([51.5, 53.7, 55.8]): puff(w - .3, 1.2, .03, 1200); ping(w, [784, 880, 988][i], .035, 5)
ping(57.55, 1318, .045, 4); ping(57.65, 1976, .035, 4)
for i in range(13): ping(61.15 + i * .235, [1568, 1760, 1976, 2349, 2637][i * 3 % 5], .016, 5)    # stars light up
for i in range(4): ping(73.75 + i * .17, 260, .06, 30)                                 # sandals set straight
for i, f in enumerate([1568, 1976, 2349]): ping(74.5 + i * .09, f, .03, 4)
ping(75.2, 988, .04, 5); ping(76.25, 1175, .04, 5)
for i in range(10): ping(78.5 + i * .24, [1318, 1568, 1760, 1976, 2349][i % 5], .014, 4)          # lanterns along the path
d1 = 81.95 + 1.82
ping(d1, 2100, .12, 9); ping(d1 + .07, 2650, .08, 8)
for i, f in enumerate([1318, 1568, 1976, 2637]): ping(d1 + .2 + i * .09, f, .05, 3)

# --- voiceover
vo_path = root / 'out' / 'vo.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(root / 'audio' / 'vo.mp3'), '-ar', str(R), '-ac', '1', str(vo_path)], check=True)
vo, _ = sf.read(vo_path); vo = vo[:N]; vo = np.pad(vo, (0, N - len(vo)))
vo = vo / np.abs(vo).max() * .89
bed = music + sfx
envv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .35 * np.clip(envv / .05, 0, 1)
mix = vo + bed * duck
mix *= np.clip((DUR - t) / .8, 0, 1)
mix = mix / max(1, np.abs(mix).max() / .97)
sf.write(root / 'out' / 'audio_mix.wav', np.stack([mix, mix], 1), R)
print('ok', mix.min(), mix.max())
