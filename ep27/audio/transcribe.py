"""Word timings for the EP27 voiceover -> words_whisper.json"""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
m = WhisperModel('large-v3', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
    initial_prompt="Cuba tengok resit terakhir anda. Surah Al-Isra, ayat dua puluh enam. Perkataan Arabnya, tabzir. Ibnu Mas'ud berkata. Kata Mujahid. Kata At-Tabari. Kata Ibnu Kathir. Nabi sallallahu alaihi wasallam bersabda. Kata As-Sa'di. Imam Asy-Syafi'i berkata: tiada tabzir dalam amal kebaikan. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.")
out = []
for s in segs:
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
print(' '.join(f'{a:.2f}{w}' for a, b, w in out))
