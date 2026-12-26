"""Word timings for the EP19 voiceover -> words_whisper.json"""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
m = WhisperModel('small', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
    initial_prompt="Troli dah penuh. Surah At-Takathur, ayat satu dan dua. Kamu telah dilalaikan oleh perlumbaan memperbanyakkan dunia. Imam At-Tabari menjelaskan. Allah menggunakan perkataan ziarah. Sekali-kali tidak. Kata Imam Al-Mawardi. Nabi bersabda, wahai anak Adam, apa yang kamu sedekahkan lalu kekal. infaq serendah RM1 untuk Masjid Saujana Impian.")
out = []
for s in segs:
    for w in s.words: out.append([round(w.start, 2), round(w.end, 2), w.word])
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
print(' '.join(f'{a:.2f}{w}' for a, b, w in out))
