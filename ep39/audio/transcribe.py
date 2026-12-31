"""Word timings for the EP39 voiceover -> words_whisper.json (faster-whisper large-v3-turbo, int8, CPU). The WAV is handed over as an array."""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent; P = "Sepuluh. Sembilan. Lapan. Tujuh. Dalam Surah Al-Anbiya’, Allah berfirman. Kata Imam An-Nasafi. Kata Al-Ulaimi. Al-Mawardi. Rasulullah sallallahu alaihi wasallam bersabda. Dalam Surah Al-Hasyr. Kata Ibnu Kathir. Hisablah diri kamu sebelum kamu dihisab. infaq serendah satu ringgit untuk Masjid Saujana Impian."
x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
seg, _ = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8').transcribe(x, language='ms', word_timestamps=True, beam_size=3, condition_on_previous_text=True, initial_prompt=P)
out = []
for s in seg:
    print(f'{s.start:.2f}-{s.end:.2f} {s.text}', flush=True)
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
# whisper skips the long hadith of babak 12 on the full pass: hear that stretch on its own and put its words in place
A, Z = 104.4, 124.7
seg, _ = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8').transcribe(x[int(A * 16000):int(Z * 16000)], language='ms', word_timestamps=True, beam_size=3, condition_on_previous_text=False, initial_prompt="Tidak akan berganjak kedua kaki seorang hamba pada hari kiamat, sehingga dia ditanya tentang umurnya, pada apa dihabiskannya.")
hadis = []
for s in seg:
    print(f'{s.start + A:.2f}-{s.end + A:.2f} {s.text}', flush=True)
    for w in s.words: hadis.append([round(float(w.start) + A, 2), round(float(w.end) + A, 2), w.word])
out = [w for w in out if w[0] < A + .9 and w[1] < A + 1.2] + hadis + [w for w in out if w[0] > Z - .6]
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
