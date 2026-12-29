"""Word timings for the EP33 voiceover -> words_whisper.json"""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=4)
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
    initial_prompt="Pernah goncang pokok kelapa masa kecil? Tapi dalam Al-Quran, seorang ibu yang baru bersalin disuruh menggoncang batang pokok kurma. Surah At-Taghabun, ayat sebelas. Sahabat Nabi, Ibnu Abbas, menafsirkan. Rasulullah sallallahu alaihi wasallam bersabda, riwayat At-Tirmizi. Bertawakal. Namanya Maryam. Surah Maryam. Pohon tamar (kurma). Syeikh Asy-Syanqiti berkata. Riwayat Muslim. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.")
out = []
for s in segs:
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
    print(f'{s.start:.2f}-{s.end:.2f}{s.text}', flush=True)
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
