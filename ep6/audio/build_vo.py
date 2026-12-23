"""vo.mp3 + short holds at the silences listed in holds.json -> out/vo.wav.
Speech itself is untouched. A recitation can be dropped in later by raising a hold and mixing it there."""
import json, pathlib, subprocess, numpy as np, soundfile as sf
R = 44100
here = pathlib.Path(__file__).parent; out = here.parent / 'out'; out.mkdir(exist_ok=True)
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', str(R), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.float32).copy()
f = int(.02 * R); parts = []; prev = 0
for at, add, _ in json.load(open(here / 'holds.json')):
    i = int(at * R); lvl = np.sqrt((x[i - f:i + f] ** 2).mean()); assert lvl < .012, (at, lvl)   # must cut in silence
    seg = x[prev:i].copy(); seg[-f:] *= np.linspace(1, 0, f)
    if prev: seg[:f] *= np.linspace(0, 1, f)
    parts += [seg, np.zeros(int(round(add * R)), np.float32)]; prev = i
seg = x[prev:].copy(); seg[:f] *= np.linspace(0, 1, f); parts.append(seg)
y = np.concatenate(parts); sf.write(out / 'vo.wav', y, R); print(len(x) / R, '->', len(y) / R)
