"""Word timings for the EP31 voiceover -> words_whisper.json"""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=4)
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
    initial_prompt="Akhir bulan. Anda kira duit dalam dompet. Satu. Dua. Tiga. Empat. Cukup ke? Kata Qatadah: orang jahiliah dahulu. Surah Al-Isra', ayat tiga puluh satu. Imam Ibnu Kathir menjelaskan. Surah Al-An'am, ayat seratus lima puluh satu. Kamilah yang memberi rezeki. Sa'ad radiallahu anhu. Nabi sallallahu alaihi wasallam bersabda. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.")
out = []
for s in segs:
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
    print(f'{s.start:.2f}-{s.end:.2f}{s.text}', flush=True)
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
