"""Word timings for the EP26 voiceover -> words_whisper.json"""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
    initial_prompt="Isnin, telefon dari hospital. Rabu, surat daripada bank. Al-Quran menceritakan Nabi Yusuf alaihissalam di dasar perigi. Surah As-Sajdah. Imam Ibnu Kathir menjelaskan. Nabi sallallahu alaihi wasallam bersabda. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.")
out = []
for s in segs:
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
print(' '.join(f'{a:.2f}{w}' for a, b, w in out))
# After this run the file was patched by hand: large-v3 skipped 135.0-142.4 s (the words of Yusuf 12:90) and heard "baik." twice at 52.6 s.
# The skipped stretch was transcribed again in two short windows (133.6-139.3 s, 133.2-143.0 s) and those word times were inserted.
