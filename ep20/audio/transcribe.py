"""Word timings for the EP20 voiceover -> words_whisper.json"""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
m = WhisperModel('small', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
    initial_prompt="Cuba pejamkan mata. Tiga saat sahaja. Surah Al-Mulk, ayat dua puluh tiga. Katakanlah: Dialah yang menciptakan kamu. Imam At-Tabari menerangkan. Kata Imam An-Nasafi, kerana inilah alat ilmu. Nabi sallallahu alaihi wasallam bersabda, dalam riwayat Muslim. tasbih, tahmid, tahlil, takbir, solat Duha. Alhamdulillah. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.")
out = []
for s in segs:
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
print(' '.join(f'{a:.2f}{w}' for a, b, w in out))
