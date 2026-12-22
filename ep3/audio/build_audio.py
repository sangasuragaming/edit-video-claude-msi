"""Procedural, royalty-free music + SFX bed mixed under the ElevenLabs voiceover -> out/audio_mix.wav (EP3)"""
import numpy as np, soundfile as sf, subprocess, pathlib
R = 44100; DUR = 85.5; N = int(R * DUR)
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

# --- rain: hook (fades out in babak 2) and the umbrella scene; waves on the beach
noise = rng.standard_normal(N)
rn = lowpass(noise, 7000) - lowpass(noise, 700); rn /= np.abs(rn).max()
under = env(23.95, 27.9, .4, .3)                      # under the open umbrella: softer
rain = rn * (env(0, 9.0, .4, 4.4) + env(21.2, 28.0, .5, .8) * (1 - .4 * under)) * .26
sea = lowpass(rng.standard_normal(N), 1100); sea /= np.abs(sea).max()
sg = env(37.9, 47.3, 1.2, 1.0) * .3
for c in [38.35, 41.15, 43.95]: sg = sg + env(c + 1.3, c + 3.1, .75, 1.0) ** 2 * .8
fire = lowpass(rng.standard_normal(N), 300); fire = fire / np.abs(fire).max() * env(14.0, 21.4, .6, .4) * .12
wind = rain + sea * sg * .24 + fire

# --- ambient pad (nasyid-like, no vocals) from babak 3a, silent for the ayah: D - Bm - G - A
def note(f): return 440 * 2 ** ((f - 69) / 12)
chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]
pad = np.zeros(N); bell = np.zeros(N)
s = 14.2; cl = 4.0; k = 0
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
# storyboard: ambient stops completely in babak 4 (ayah), back with the waves in babak 5
mg = (env(14.2, 27.9, 2.5, 1.0) + env(38.0, DUR, 2.0, 3.5)) * (1 - .55 * env(63.6, 70.4, 1.5, .8)) * (1 + .25 * env(74.0, DUR, 1.0, 3.0))
music = music / np.abs(music).max() * .2 * mg

# --- whooshes on wipes, chimes, coin clink
sfx = np.zeros(N)
for w in [4.4, 14.2, 27.7, 37.95, 47.0, 57.3, 63.2, 74.0]:
    a = int((w - .35) * R); L = int(.7 * R); tw = np.arange(L) / L
    sw = lowpass(rng.standard_normal(L), 2500) * np.sin(np.pi * tw) ** 2
    sfx[a:a + L] += sw / np.abs(sw).max() * .07
def ping(at, f, amp, dec=6):
    a = int(at * R); L = min(N - a, int(1.5 * R)); tb = np.arange(L) / R
    sfx[a:a + L] += amp * np.exp(-tb * dec) * (np.sin(2 * np.pi * f * tb) + .6 * np.sin(2 * np.pi * f * 2.76 * tb) + .3 * np.sin(2 * np.pi * f * 5.4 * tb))
for at, f in [(6.84, 880), (7.86, 988), (8.36, 1175)]: ping(at, f, .04, 5)          # letters
for i in range(16): ping(14.95 + 4.6 * (i / 16) ** .8, 2300 + 260 * (i * 7 % 5), .02, 16)   # iron rings
ping(20.72, 620, .09, 7); ping(20.74, 1480, .04, 9)                                 # helmet lands
def puff(at, d, amp, cut):
    a = int(at * R); L = int(d * R); tw = np.arange(L) / L
    x = lowpass(rng.standard_normal(L), cut) * np.sin(np.pi * tw ** .5) ** 2; sfx[a:a + L] += x / np.abs(x).max() * amp
puff(13.1, .6, .07, 900); puff(23.93, .4, .14, 1200); puff(63.8, .7, .06, 1200)     # cloth, umbrella opens / closes
for i in range(42): ping(49.35 + i * .186, [1318, 1568, 1760, 1976, 2349][i * 3 % 5], .012, 6)  # beads of light
ping(67.5, 420, .05, 22)                                                            # phone face down
d1 = 74.0 + 1.82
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
