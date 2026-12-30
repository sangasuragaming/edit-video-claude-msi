"""Word timings for the EP35 voiceover -> words_whisper.json. In one run the model skipped 181 to 209 s, so the last part is read again in short pieces."""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=4)
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
    initial_prompt="Bila kita bersyukur kepada Allah, siapa yang dapat faedahnya? Surah Luqman, ayat dua belas. Hikmat kebijaksanaan. Ibnu Kathir menyebut, ulama salaf berbeza pendapat. Kata As-Sa'di. Kata Ibnu Asyur. An-Nasafi merumuskan: makrifah, pujian, ketaatan. Perkataan yasykur ialah kata kerja kini. Nabi Sulaiman alaihissalam, singgahsana Ratu Saba'. Hadis qudsi riwayat Muslim. Alhamdulillah. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.")
out = [[round(w.start, 2), round(w.end, 2), w.word] for q in segs for w in q.words]; out = [w for w in out if w[0] < 172.2]
for a, b in ((172.0, 181.9), (181.2, 195.0), (194.6, 213.0)):
    for q in m.transcribe(audio[int(a * 16000):int(b * 16000)], language='ms', word_timestamps=True, beam_size=5, condition_on_previous_text=False)[0]:
        out += [[round(float(a + w.start), 2), round(float(a + w.end), 2), w.word] for w in q.words if a + w.start >= 172.2]
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
