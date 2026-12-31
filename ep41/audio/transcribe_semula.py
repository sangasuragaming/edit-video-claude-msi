"""EP41: the first pass jumped over a stretch around 2:18-2:46 (end of 13:24, start of the hadith). Hears that stretch again in short pieces cut at pauses and puts the words back into words_whisper.json."""
import json, pathlib, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
e = np.sqrt(np.convolve(x ** 2, np.ones(320) / 320, 'same'))[::160]; q = np.flatnonzero(e < .008); runs = [r for r in np.split(q, np.where(np.diff(q) > 1)[0] + 1) if len(r) >= 25]
A, Z = 133.0, 166.5
mid = [(r[0] + r[-1]) / 200 for r in runs if A < r[0] / 100 < Z]; print('pauses', [(round(r[0] / 100, 2), round(r[-1] / 100, 2)) for r in runs if A < r[0] / 100 < Z])
cut = [mid[0]]
for m in mid[1:]:
    if m - cut[-1] > 5: cut.append(m)
print('cuts', [round(c, 2) for c in cut], flush=True)
M = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=1, num_workers=4)
def dengar(i):
    a, b = cut[i], cut[i + 1]; seg, _ = M.transcribe(x[int(a * 16000):int(b * 16000)], language='ms', word_timestamps=True, beam_size=3, condition_on_previous_text=False)
    return [[round(float(w.start) + a, 2), round(float(w.end) + a, 2), w.word] for s in seg for w in s.words]
with ThreadPoolExecutor(4) as ex: R = list(ex.map(dengar, range(len(cut) - 1)))
for a, r in zip(cut, R): print(round(a, 2), ''.join(w[2] for w in r))
lama = json.load(open(here / 'words_whisper.json')); baru = [w for w in lama if w[1] <= cut[0] + .3] + [w for r in R for w in r] + [w for w in lama if w[0] >= cut[-1] - .3]
json.dump(baru, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
