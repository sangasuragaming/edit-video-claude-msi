"""Procedural, royalty-free music + SFX bed mixed under the ElevenLabs voiceover -> out/audio_mix.wav (EP4)"""
import numpy as np, soundfile as sf, subprocess, pathlib
R = 44100; DUR = 157.2; N = int(R * DUR)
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

def norm(x): return x / (np.abs(x).max() + 1e-9)
def load(name): # recorded-style effects generated with ElevenLabs sound effects
    out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(root / 'audio' / name), '-ar', str(R), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return norm(np.frombuffer(out, np.float32).astype(float))
def place(x, at, amp, fi=.05, fo=.6, trim=None):
    if trim: x = x[int(trim[0] * R):int(trim[1] * R)]
    a = int(at * R); L = min(len(x), N - a); tt = np.arange(L) / R
    out = np.zeros(N); out[a:a + L] = x[:L] * np.clip(tt / fi, 0, 1) * np.clip((L / R - tt) / fo, 0, 1) * amp; return out

# --- night crickets: babak 1 (fades out in babak 2) and softly under the walk in babak 11
cr = np.zeros(N)
for f, per, ph, am in [(4300, .62, 0, 1), (4720, .81, .3, .7), (3900, 1.13, .55, .5)]:
    pulse = np.clip(np.sin(2 * np.pi * 27 * t), 0, 1) * (((t + ph) % per) < per * .42)
    cr += am * np.sin(2 * np.pi * f * t) * np.convolve(pulse, np.ones(200) / 200, 'same')
crickets = norm(cr) * .05 * (env(-1, 20.6, .5, 3.0) + .4 * env(118.4, 142, 2, 4))
# --- boiling pot: peaks at "tegang" (45.4), gone after "menyejukkan" (46.8)
nz = rng.standard_normal(N)
bub = norm(lowpass(nz, 900) - lowpass(nz, 180)); hiss = norm(lowpass(rng.standard_normal(N), 9000) - lowpass(nz, 3500))
bo = np.interp(t, [38.3, 38.8, 45.3, 46.8, 48.0, 48.4], [0, .3, 1, .9, .08, 0])
boil = (bub * (.6 + .4 * np.sin(2 * np.pi * 7.3 * t) * np.sin(2 * np.pi * 4.1 * t)) * .22 + hiss * .035) * bo
# --- wind in the leaves, babak 6; quiet market air, babak 8
leaves = norm(lowpass(rng.standard_normal(N), 5200) - lowpass(nz, 900)) * .035 * env(73.05, 87.6, 1, 1) * (.7 + .3 * np.sin(2 * np.pi * .23 * t))
warung, kids = load('sfx_warung.mp3'), load('sfx_kanak.mp3')
CR = int(np.argmax(np.abs(warung))) / R  # moment the tray hits the floor
amb = crickets + boil + leaves + place(kids, 78.0, .15, 1.2, 1.5, (0, 9.4))
a0 = max(0, CR - .9); amb += place(warung, 53.72 - (CR - a0), .2, .3, 1.5, (a0, min(len(warung) / R, CR + 3.2)))
mk = lowpass(warung[:max(R, int((CR - .4) * R))], 2200) if CR > 1.6 else lowpass(rng.standard_normal(R * 2), 900)
amb += place(norm(np.tile(mk, 12)), 98.6, .05, .8, .8, (0, 8.6))

# --- ambient pad (nasyid-like, no vocals): enters in babak 3, silent for the ayah: D - Bm - G - A
def note(f): return 440 * 2 ** ((f - 69) / 12)
chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]
pad = np.zeros(N); bell = np.zeros(N)
s = 45.8; cl = 4.0; k = 0
while s < DUR:
    ch = chords[k % 4]; a = int(s * R); b = min(N, int((s + cl + 1.5) * R)); tt = np.arange(b - a) / R
    e = np.clip(tt / 1.4, 0, 1) * np.clip((cl + 1.5 - tt) / 1.5, 0, 1)
    for m in ch:
        f = note(m); pad[a:b] += e * (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.003 * tt + 1) + .2 * np.sin(4 * np.pi * f * tt)) / len(ch)
    for j, m in enumerate([ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[3] + 12]):
        o = int((s + j) * R); L = min(N - o, int(2.5 * R))
        if L > 0:
            tb = np.arange(L) / R; f = note(m); bell[o:o + L] += np.exp(-tb * 2.2) * (np.sin(2 * np.pi * f * tb) + .25 * np.sin(2 * np.pi * f * 2.01 * tb)) * .5
    k += 1; s += cl
music = norm(reverb(lowpass(pad * .8 + bell * .35, 4500)))
mg = env(45.8, 107.2, 3.5, 1.2) * (1 - .25 * env(61.6, 73, 1, 1)) + env(118.4, DUR, 3, 4) * np.interp(t, [118.4, 132, 136, 141, 143.5, 147, DUR], [.45, .5, .9, .7, .8, 1.2, 1.2])
music = music * .2 * mg * (1 - (t > 107.25) * (t < 118.4))

# --- whooshes, chimes, coin
sfx = np.zeros(N)
def whoosh(w, amp=.07, d=.7, cut=2500):
    a = int((w - d / 2) * R); L = int(d * R); tw = np.arange(L) / L; sw = lowpass(rng.standard_normal(L), cut) * np.sin(np.pi * tw) ** 2; sfx[a:a + L] += norm(sw) * amp
for w in [17.85, 38.3, 52.45, 61.6, 73.05, 87.6, 98.5, 118.4, 132.5]: whoosh(w)
whoosh(107.25, .035); whoosh(104.5, .03, .4); whoosh(105.68, .03, .4); whoosh(16.0, .035, 1.2, 900)
def ping(at, f, amp, dec=6):
    a = int(at * R); L = min(N - a, int(1.5 * R)); tb = np.arange(L) / R
    sfx[a:a + L] += amp * np.exp(-tb * dec) * (np.sin(2 * np.pi * f * tb) + .6 * np.sin(2 * np.pi * f * 2.76 * tb) + .3 * np.sin(2 * np.pi * f * 5.4 * tb))
def ignite(at, f): whoosh(at + .08, .05, .35, 1600); ping(at + .05, f, .045, 4); ping(at + .16, f * 1.5, .025, 4)
for at, f in [(7.98, 587), (9.18, 659), (10.68, 740), (50.4, 587), (60.5, 659), (86.08, 740), (98.0, 880)]: ignite(at, f)
for i in range(4): ping(34.0 + i * .22, 1175 + 120 * i, .012, 7)
for at in np.arange(41.5, 46.7, .19):                                      # rattling lid
    ping(at + rng.random() * .06, 1500 + rng.random() * 700, .004 + .016 * np.interp(at, [41.5, 45.4], [0, 1]), 28)
ping(47.25, 1250, .03, 12)
for at in [94.2, 95.88, 97.3]:                                             # rope slipping free
    whoosh(at + .2, .07, .5, 1100); ping(at + .45, 988, .02, 6)
for i in range(5): ping(103.72 + i * .07, 260 + 20 * i, .03, 26)           # fruit into the bag
for i, f in enumerate([784, 988, 1175]): ping(138.4 + i * .5, f, .02, 3)
d1 = 147.45
ping(d1, 2100, .12, 9); ping(d1 + .07, 2650, .08, 8)
for i, f in enumerate([1318, 1568, 1976, 2637]): ping(d1 + .2 + i * .09, f, .05, 3)

# --- voiceover
vo_path = root / 'out' / 'vo.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(root / 'audio' / 'vo.mp3'), '-ar', str(R), '-ac', '1', str(vo_path)], check=True)
vo, _ = sf.read(vo_path); vo = vo[:N]; vo = np.pad(vo, (0, N - len(vo)))
vo = vo / np.abs(vo).max() * .89
bed = amb + music + sfx
envv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .35 * np.clip(envv / .05, 0, 1)
mix = vo + bed * duck
mix *= np.clip((DUR - t) / .8, 0, 1)
mix = mix / max(1, np.abs(mix).max() / .97)
sf.write(root / 'out' / 'audio_mix.wav', np.stack([mix, mix], 1), R)
print('ok', mix.min(), mix.max())
