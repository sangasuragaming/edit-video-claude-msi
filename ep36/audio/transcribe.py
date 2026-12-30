"""Word timings for the EP36 voiceover -> words_whisper.json (openai-whisper; the first argument is the model: large-v3-turbo)."""
import json, pathlib, sys, whisper
here = pathlib.Path(__file__).parent
m = whisper.load_model(sys.argv[1] if len(sys.argv) > 1 else 'large-v3-turbo')
r = m.transcribe(str(here / 'vo.mp3'), language='ms', word_timestamps=True, beam_size=3, fp16=False, condition_on_previous_text=True,
    initial_prompt="Telefon kita disambung ke skrin besar. Surah Al-Haqqah, ayat lapan belas. Kata Ibnu Kathir. Sahih Al-Bukhari, daripada Ibnu Umar, Rasulullah sallallahu alaihi wasallam bersabda. Kitab amal. As-Sa'di. aib. Kongsi. taubat. Jom sama-sama infaq serendah satu ringgit untuk Masjid Saujana Impian.")
json.dump([[round(float(w['start']), 2), round(float(w['end']), 2), w['word']] for s in r['segments'] for w in s['words']], open(here / 'words_whisper.json', 'w'), ensure_ascii=False)
