"""Word timings for the EP49 voiceover -> words_whisper.json (faster-whisper large-v3-turbo, int8, CPU). The WAV is handed over as an array, cut in four at long pauses and heard side by side."""
import json, pathlib, subprocess, sys, numpy as np
from concurrent.futures import ThreadPoolExecutor
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent; P = "Pernah pindah rumah tak? Masuk kotak ke dua puluh, baru kita sedar. Yang tu tak ada lori. Sementara tu, kita tambah lagi. Surah At-Takathur, ayat satu dan dua. Kamu telah dilalaikan. Seorang sahabat datang kepada Nabi sallallahu alaihi wasallam. Baginda bersabda: Anak Adam berkata, hartaku, hartaku. lusuh, sedekahkan. Tiga perkara mengiringi si mati. amalnya tinggal. Jangan sekali-kali bersikap demikian! Demi sesungguhnya! Bekalan. Kata Imam At-Tabari, memperolehnya. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian."
x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
e = np.sqrt(np.convolve(x ** 2, np.ones(320) / 320, 'same'))[::160]; q = np.flatnonzero(e < .008); runs = [r for r in np.split(q, np.where(np.diff(q) > 1)[0] + 1) if len(r) >= 35]
print('pauses', [(round(r[0] / 100, 2), round(r[-1] / 100, 2)) for r in runs])
mid = np.array([(r[0] + r[-1]) / 200 for r in runs]); D = len(x) / 16000; cut = [0] + [float(mid[np.argmin(abs(mid - D * i / 4))]) for i in (1, 2, 3)] + [D]; print('cuts', cut, flush=True)
M = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else 'large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=1, num_workers=4)
def dengar(i):
    a, b = cut[i], cut[i + 1]; seg, _ = M.transcribe(x[int(a * 16000):int(b * 16000)], language='ms', word_timestamps=True, beam_size=3, condition_on_previous_text=False, initial_prompt=P)
    return [(s.start + a, s.end + a, s.text, [[round(float(w.start) + a, 2), round(float(w.end) + a, 2), w.word] for w in s.words]) for s in seg]
out = []
with ThreadPoolExecutor(4) as ex:
    for part in ex.map(dengar, range(4)):
        for s in part: print(f'{s[0]:.2f}-{s[1]:.2f} {s[2]}', flush=True); out += s[3]
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
