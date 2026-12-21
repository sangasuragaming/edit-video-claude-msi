"""Procedural, royalty-free music + SFX bed mixed under the ElevenLabs voiceover -> out/audio_mix.wav"""
import numpy as np, soundfile as sf, subprocess, pathlib
R = 44100; DUR = 101.5; N = int(R * DUR)
root = pathlib.Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)
t = np.arange(N) / R

def env(a, b, fi, fo):  # 0..1 gate with fades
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

# --- rain (hook + ma'a scene)
noise = rng.standard_normal(N)
rainb = lowpass(noise, 3500) - lowpass(noise, 400)
drops = np.zeros(N); idx = rng.integers(0, N, 2600); drops[idx] = rng.uniform(.2, 1, 2600)
drops = np.convolve(drops, np.exp(-np.arange(300) / 40) * np.sin(np.arange(300) * .9), 'same')
rain = (rainb * .5 + drops * .25)
rain_g = env(0, 8.2, .3, 2.8) * 1.0 + env(54.1, 66.9, .8, 1.0) * .55
rain = rain * rain_g / np.abs(rain).max() * .16

# --- ambient pad (nasyid-like, no vocals): D - Bm - G - A
def note(f): return 440 * 2 ** ((f - 69) / 12)
chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]
pad = np.zeros(N); bell = np.zeros(N)
start = 19.2; cl = 4.0
k = 0; s = start
while s < DUR:
    ch = chords[k % 4]; a = int(s * R); b = min(N, int((s + cl + 1.5) * R)); tt = np.arange(b - a) / R
    e = np.clip(tt / 1.4, 0, 1) * np.clip((cl + 1.5 - tt) / 1.5, 0, 1)
    for m in ch:
        f = note(m)
        pad[a:b] += e * (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.003 * tt + 1) + .2 * np.sin(4 * np.pi * f * tt)) / len(ch)
    for j, m in enumerate([ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[3] + 12]):  # soft bell arpeggio
        o = int((s + j * 1.0) * R); L = min(N - o, int(2.5 * R))
        if L > 0:
            tb = np.arange(L) / R; f = note(m)
            bell[o:o + L] += np.exp(-tb * 2.2) * (np.sin(2 * np.pi * f * tb) + .25 * np.sin(2 * np.pi * f * 2.01 * tb)) * .5
    k += 1; s += cl
music = lowpass(pad * .8 + bell * .35, 4500)
music = reverb(music)
mg = env(19.3, DUR, 2.5, 3.5) * (1 - .55 * env(75.2, 84.4, 2.0, .6)) * (1 + .25 * env(84.6, DUR, 1.0, 3.0))
music = music / np.abs(music).max() * .2 * mg

# --- whooshes on wipes, coin clink + shimmer
sfx = np.zeros(N)
for w in [5.4, 19.5, 42.4, 54.1, 66.7, 75.0, 88.55]:
    a = int((w - .35) * R); L = int(.7 * R); tw = np.arange(L) / L
    sw = lowpass(rng.standard_normal(L), 2500) * np.sin(np.pi * tw) ** 2
    sfx[a:a + L] += sw / np.abs(sw).max() * .07
def ping(at, f, amp, dec=6):
    a = int(at * R); L = int(1.5 * R); tb = np.arange(L) / R
    sfx[a:a + L] += amp * np.exp(-tb * dec) * (np.sin(2 * np.pi * f * tb) + .6 * np.sin(2 * np.pi * f * 2.76 * tb) + .3 * np.sin(2 * np.pi * f * 5.4 * tb))
ping(90.75, 2100, .12, 9); ping(90.82, 2650, .08, 8)
for i, f in enumerate([1318, 1568, 1976, 2637]): ping(90.95 + i * .09, f, .05, 3)
for at in [33.45, 38.15]: ping(at, 1760, .04, 4)       # lamps light up
for at in [.74, 1.52, 2.36, 3.38]: ping(at, 220, .05, 10)  # clouds pop
ping(17.9, 880, .05, 5)

# --- voiceover
vo_path = root / 'out' / 'vo.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(root / 'audio' / 'vo.mp3'), '-ar', str(R), '-ac', '1', str(vo_path)], check=True)
vo, _ = sf.read(vo_path); vo = vo[:N]; vo = np.pad(vo, (0, N - len(vo)))
vo = vo / np.abs(vo).max() * .89
bed = rain + music + sfx
# duck the bed under speech
envv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .35 * np.clip(envv / .05, 0, 1)
mix = vo + bed * duck
fade = np.clip((DUR - t) / .8, 0, 1); mix *= fade
mix = mix / max(1, np.abs(mix).max() / .97)
st = np.stack([mix, mix], 1)
sf.write(root / 'out' / 'audio_mix.wav', st, R)
print('ok', mix.min(), mix.max())
