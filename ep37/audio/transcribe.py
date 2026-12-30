"""Word timings for the EP37 voiceover -> words_whisper.json (faster-whisper large-v3-turbo, int8, CPU). The WAV is read with the wave module and handed over as an array.
The honorifics (alaihissalam, radiallahu anhu/anha, sallallahu alaihi wasallam) come back shortened from a full pass; PENUH holds their timings from a second pass over those seconds only."""
import json, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent; P = "Satu hari suntuk, kita membersihkan rumah. Sahih Al-Bukhari, Rasulullah sallallahu alaihi wasallam bersabda. Surah Al-Kahfi, ayat enam puluh dua. Nabi Musa alaihissalam. Surah Al-Insyirah, ayat tujuh dan lapan. Ali radiallahu anhu. Fatimah. batu kisar. khadam. Aisyah radiallahu anha. Surah Fatir, ayat tiga puluh lima. Subhanallah. Alhamdulillah. Allahu akbar. infaq serendah satu ringgit untuk Masjid Saujana Impian."
PENUH = {('AS', 53): [[53.08, 53.66, ' alaihissalam']], ('pun', 53): [[53.66, 53.92, ' pun']], ('RA', 97): [[97.0, 97.62, ' radiallahu'], [97.62, 97.98, ' anhu']], ('menceritakan,', 97): [[97.98, 98.7, ' menceritakan,']], ('SAW', 100): [[100.66, 101.32, ' sallallahu'], [101.32, 101.72, ' alaihi'], [101.72, 102.22, ' wasallam,']], ('RA', 135): [[135.16, 135.70, ' radiallahu'], [135.70, 136.04, ' anha']], ('berkata,', 135): [[136.04, 136.4, ' berkata,']]}
x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(here / 'vo.mp3'), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
seg, _ = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8').transcribe(x, language='ms', word_timestamps=True, beam_size=3, condition_on_previous_text=True, initial_prompt=P)
out = []
for s in seg:
    for w in s.words: out += PENUH.get((w.word.strip(), int(w.start)), [[round(w.start, 2), round(w.end, 2), w.word]])
json.dump(out, open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
