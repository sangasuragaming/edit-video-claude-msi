"""Word timings for the EP29 voiceover -> words_whisper.json"""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
    initial_prompt="Ini resit hidup anda hari ini. Udara: percuma. Itulah rasa berhak. Allah menurunkan Mann dan Salwa. Surah Al-Baqarah, sebahagian ayat enam puluh satu. Imam Ibnu Kathir menyebut. Kata Al-Hasan Al-Basri. Dalam Sahih Muslim, Nabi sallallahu alaihi wasallam bersabda. Dalam Sahih Al-Bukhari, baginda bersabda. Riwayat Abu Daud. Surah Ibrahim, ayat tujuh. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.")
out = []
for s in segs:
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
    print(f'{s.start:.2f}-{s.end:.2f}{s.text}', flush=True)
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
