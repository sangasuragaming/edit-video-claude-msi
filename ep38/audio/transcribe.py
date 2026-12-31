"""Word timings for the EP38 voiceover -> words_whisper.json (faster-whisper large-v3-turbo, int8, CPU). The WAV is handed over as an array."""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent; P = "Kapal terbang bergegar. Satu kabin tiba-tiba senyap. Dalam Surah Al-Mulk, Allah berfirman. Kata Ibnu Asyur. adik-beradik Wright. Dalam Surah Al-Hajj, Allah berfirman. Rasulullah sallallahu alaihi wasallam. Maha Suci Tuhan. infaq serendah satu ringgit untuk Masjid Saujana Impian."
x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
seg, _ = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8').transcribe(x, language='ms', word_timestamps=True, beam_size=3, condition_on_previous_text=True, initial_prompt=P)
out = []
for s in seg:
    print(f'{s.start:.2f}-{s.end:.2f} {s.text}', flush=True)
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
