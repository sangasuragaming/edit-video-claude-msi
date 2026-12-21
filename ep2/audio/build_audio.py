"""Procedural, royalty-free music + SFX bed mixed under the ElevenLabs voiceover -> out/audio_mix.wav (EP2)"""
import numpy as np, soundfile as sf, subprocess, pathlib
R = 44100; DUR = 73.0; N = int(R * DUR)
root = pathlib.Path(__file__).resolve().parent.parent
rng = np.random.default_rng(11)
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

# --- night wind (hook, fades out during ayat 17) + soft breeze into the cave (babak 3)
noise = rng.standard_normal(N)
wind = lowpass(noise, 900) - lowpass(noise, 120)
gust = 1 + .6 * np.sin(2 * np.pi * .35 * t) * np.sin(2 * np.pi * .13 * t + 1)
wind = wind * gust / np.abs(wind).max()
wind_g = env(0, 6.0, .3, 3.2) * (1 - .45 * env(2.2, 99, .5, .1)) + env(14.2, 17.6, .8, 1.4) * .5
wind = wind * wind_g * .2

# --- ambient pad (nasyid-like, no vocals) from babak 3: D - Bm - G - A
def note(f): return 440 * 2 ** ((f - 69) / 12)
chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]
pad = np.zeros(N); bell = np.zeros(N)
s = 11.2; cl = 4.0; k = 0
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
mg = env(11.2, DUR, 2.5, 3.5) * (1 - .55 * env(51.0, 58.2, 1.5, .8)) * (1 + .25 * env(62.3, DUR, 1.0, 3.0))
music = music / np.abs(music).max() * .2 * mg

# --- whooshes on wipes, chimes, coin clink
sfx = np.zeros(N)
for w in [3.15, 11.2, 17.95, 29.2, 43.8, 51.0, 62.3]:
    a = int((w - .35) * R); L = int(.7 * R); tw = np.arange(L) / L
    sw = lowpass(rng.standard_normal(L), 2500) * np.sin(np.pi * tw) ** 2
    sfx[a:a + L] += sw / np.abs(sw).max() * .07
def ping(at, f, amp, dec=6):
    a = int(at * R); L = min(N - a, int(1.5 * R)); tb = np.arange(L) / R
    sfx[a:a + L] += amp * np.exp(-tb * dec) * (np.sin(2 * np.pi * f * tb) + .6 * np.sin(2 * np.pi * f * 2.76 * tb) + .3 * np.sin(2 * np.pi * f * 5.4 * tb))
ping(2.3, 1760, .05, 4)                                   # pelita steadies
for at in [16.35, 16.45, 16.55, 16.65]: ping(at, 660, .03, 12)   # sun rays stop at the lip
ping(40.3, 1568, .05, 5); ping(40.38, 2093, .035, 5)     # HALAL
for i in range(10): ping(46.3 + i * .34, [1318, 1568, 1760, 1976, 2349][i % 5], .022, 4)  # windows light up
ping(55.98, 1568, .04, 5)
d1 = 62.3 + 1.62
ping(d1, 2100, .12, 9); ping(d1 + .07, 2650, .08, 8)
for i, f in enumerate([1318, 1568, 1976, 2637]): ping(d1 + .2 + i * .09, f, .05, 3)

# --- voiceover
vo_path = root / 'out' / 'vo.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(root / 'audio' / 'vo.mp3'), '-ar', str(R), '-ac', '1', str(vo_path)], check=True)
vo, _ = sf.read(vo_path); vo = vo[:N]; vo = np.pad(vo, (0, N - len(vo)))
vo = vo / np.abs(vo).max() * .89
bed = wind + music + sfx
envv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .35 * np.clip(envv / .05, 0, 1)
mix = vo + bed * duck
mix *= np.clip((DUR - t) / .8, 0, 1)
mix = mix / max(1, np.abs(mix).max() / .97)
sf.write(root / 'out' / 'audio_mix.wav', np.stack([mix, mix], 1), R)
print('ok', mix.min(), mix.max())
