"""Word timings for the EP28 voiceover -> words_whisper.json"""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
    initial_prompt="Cuba tengok tanah ini. Kering. Merekah. Surah Al-Ankabut, ayat enam puluh dua. Imam Al-Qurtubi mencatat satu penjelasan. Ucapkanlah wahai Muhammad: Alhamdulillah. Di Gurun Atacama di Chile. Imam An-Nasafi mengibaratkannya. Al-Hayawan. Nabi sallallahu alaihi wasallam pernah tidur di atas tikar. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.")
out = []
for s in segs:
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
    print(f'{s.start:.2f}-{s.end:.2f}{s.text}', flush=True)
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
