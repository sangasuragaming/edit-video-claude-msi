# MSI — Tadabbur EP42: Satu nafas, satu soalan (Ar-Rahman 55:13)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:28), same look and pipeline as EP5–EP41. The thread is a ring of 31 points of light, one for every time the question is asked in the surah. It breathes in babak 1, lights up point by point, leaves one point for the viewer (14), is completed with the last breath out (16) and becomes the lamps around the mosque (17).

- Final video: `ep42/out/EP42_Video_Ar-Rahman-55-13_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep42/out/EP42_Video_Ar-Rahman-55-13_v1_QR-siri.mp4`
- Cameras, on-screen text, transitions and timeline: `src/main.js`; the ring, its glow and its points: `src/cincin.js`; the room with the window and the mist, the child and his father, the man with the phone: `src/bilik.js`; the lake, the hill road, the empty valley: `src/alam.js`; the four stands, the lamp and the mats, the three pictures, the glass, the two hands: `src/benda.js`. The people, the MSI model, the phone and the hand come from earlier episodes.
- Which points are lit: 1 in babak 4, 2–10 in babak 8, 11 in babak 9, 12–30 in babak 11, 31 in babak 16.
- Transitions: dissolve; the ring shrinks to the mist on the glass (1→2), the mist breaks into the 31 points (3), the ring lies down on the sand (10→11), the ring comes down and stands on lamp posts around the mosque (16→17).
- Timing: `audio/build_captions.py` adds silence only inside the natural pauses of the supplied MP3, to match the time table of the approved storyboard. The voice itself is unchanged: nothing cut, stretched or re-spoken. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: breath, a room before dawn, rain, a road, wind and small glints only; no music, no recitation, no call to prayer. Babak 1 has breath only. At “Mereka diam” (babak 10) the ring stops and every sound stops.
- Arabic text: `src/ayat.js`, copied by script from quran-json (55:1–4, 55:13). Meaning of the verses: Abdullah Muhammad Basmeih, as in the storyboard. The hadith of babak 10 and 11 and the words in babak 12 are the text of the storyboard.
- The prophet ﷺ, the companions and the jinn are not shown in any form: babak 10 and 12 have empty mats and a lamp, babak 11 has only light on the sand. The punishment is not pictured: babak 9 shows a warning sign before a collapsed road. All faces are without features, as in the whole series.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Gelang cahaya mengembang, ditahan tiga saat, mengecil |
| 2 Satu nafas | 0:08–0:17 | Lelaki di tingkap sebelum Subuh; wap nafas di kaca |
| 3 31 kali | 0:17–0:23 | Wap pecah menjadi 31 titik, tersusun jadi gelang |
| 4 Ar-Rahman 55:13 | 0:23–0:33 | Ayat di tengah gelang; titik pertama menyala |
| 5 Ibnu Kathir | 0:33–0:48 | Pagi, hujan, pokok, nasi, keluarga memenuhi bingkai |
| 6 Ar-Rahman 55:1–4 | 0:48–1:09 | Empat ayat satu demi satu; cahaya, mushaf, tapak tangan bayi, gelombang suara |
| 7 As-Sa’di | 1:09–1:23 | Anak mengeja muqaddam; suara jadi huruf |
| 8 Al-Husain bin Al-Fadl, dinukilkan Al-Qurtubi | 1:23–1:33 | Titik 2–10 menyala; kepala terangkat; telefon diletakkan |
| 9 Ar-Rahman 55:36, As-Sa’di | 1:33–1:44 | Jalan bukit runtuh; papan amaran; kereta sempat berhenti; titik ke-11 |
| 10 HR At-Tirmizi 3291 | 1:44–1:57 | Tikar kosong dan pelita; gelang berhenti, semua bunyi hilang |
| 11 HR At-Tirmizi 3291 | 1:57–2:23 | Lembah kosong; riak cahaya di pasir; titik 12–30 |
| 12 Al-Mubarakfuri, Ibnu Kathir | 2:23–2:32 | Pelita yang sama, api tegak dan tenang |
| 13 As-Sa’di | 2:32–2:44 | Tangan di dada, sujud, berdoa |
| 14 Giliran kita | 2:44–2:54 | 30 titik menyala, satu malap; ruang kosong untuk penonton |
| 15 Nafas, air, kasih sayang | 2:54–3:01 | Wap di tingkap, segelas air, dua tangan |
| 16 Bagi-Mu segala puji | 3:01–3:11 | Gerakan babak 1 berulang; titik ke-31 menyala |
| 17 CTA | 3:11–3:28 | Gelang turun jadi lampu di sekeliling model MSI; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open (the points marked [PERLU SAH]). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep42/audio/transcribe.py        # only for a new voiceover
python3 ep42/audio/build_captions.py
node ep42/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep42/audio/export_cues.mjs         # audio/cues.json
python3 ep42/audio/build_audio.py
EP=ep42 RANGE=0,197.4 node render.mjs video 4                   # keep the parts of each run apart
EP=ep42 RANGE=197.4,208.4 node render.mjs video 4               # infaq screen, empty slot
EP=ep42 RANGE=197.4,208.4 Q='qr=1' node render.mjs video 4      # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-1.7dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP42_Video_Ar-Rahman-55-13_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=abc` builds only the sets with these letters, for quick stills. Check the finished film for single broken frames, and the panels of babak 4, 6, 10, 11, 12 and 16 for the Arabic text.
