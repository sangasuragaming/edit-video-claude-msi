# MSI — Tadabbur EP41: Dari setiap pintu (Ar-Ra'd 13:22-24)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:59), same look and pipeline as EP5–EP40. One door is the thread: it is slammed in babak 1, a line of light stays under it, many doors open in babak 10 and 11, and in babak 16 the same door opens slowly.

- Final video: `ep41/out/EP41_Video_Ar-Rad-13-22-24_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep41/out/EP41_Video_Ar-Rad-13-22-24_v1_QR-siri.mp4`
- Cameras, on-screen text, transitions and timeline: `src/main.js`; the house, the kitchen table and the four things on it: `src/rumah.js`; the shelf, the two candles, the flower pot, the rain, the morning garden, the frames on the wall, the wall at the frontier, the medal and coins: `src/benda.js`; the doors of babak 10 to 12: `src/pintu.js`. The people, the MSI model, the phone and the hand come from earlier episodes.
- Transitions: dissolve; once a line of light under the door becomes the edge of the verse panel (2→3); once the camera goes out through the front door of the house to the mosque (17).
- Timing: `audio/build_captions.py` adds silence only inside the natural pauses of the supplied MP3 (for the quiet seconds after babak 2, 12, 14 and 16 and for the changes of scene). The voice itself is unchanged: nothing cut, stretched or re-spoken. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: doors, the house at night, rain and small glints only; no music, no recitation, no call to prayer. The door is slammed once and never again.
- Arabic text: `src/ayat.js`, copied by script from quran-json (13:22, parts of 13:23, 13:24). Meaning of the verses: Abdullah Muhammad Basmeih, as in the storyboard. The hadith of babak 13 is the text of the storyboard.
- Angels are not shown in any form, and neither are the companions: only doors, light, a lamp and a tied bundle. All faces are without features, as in the whole series.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Pintu bilik dihempas; Mak; “Nasi ada, bawah tudung saji.” |
| 2 Pintu-pintu yang lain | 0:08–0:15 | Garis cahaya di bawah pintu |
| 3 Ar-Ra’d 13:22 | 0:15–0:42 | Panel ayat; empat benda di atas para disorot satu demi satu |
| 4 As-Sa’di | 0:42–0:59 | Dua lilin: satu di bilik sunyi, satu di hadapan cermin |
| 5 Ibnu Kathir | 0:59–1:11 | Duri jatuh ke dalam pasu; empat bunga tumbuh |
| 6 Ibnu Kathir, Asy-Syura 42:41 | 1:11–1:19 | Hujan lebat; payung dibuka |
| 7 Ar-Ra’d 13:23 (petikan) | 1:19–1:34 | Taman waktu pagi |
| 8 Ibnu Kathir | 1:34–1:54 | Bingkai gambar keluarga dirapatkan pada satu aras |
| 9 Ibnu Asyur 13/132 | 1:54–2:00 | Kamera mendekati gambar ibu |
| 10 Ar-Ra’d 13:23 (petikan) | 2:00–2:10 | Empat pintu terbuka satu demi satu |
| 11 Ibnu Asyur 13/132 | 2:10–2:21 | Pintu di setiap arah |
| 12 Ar-Ra’d 13:24 | 2:21–2:36 | Cahaya dari semua pintu berkumpul |
| 13 HR Ahmad 6570 | 2:36–3:11 | Tembok sempadan waktu subuh; pelita dan bungkusan; ikatannya terlerai |
| 14 “Disebabkan kesabaran kamu” | 3:11–3:17 | Pingat dan syiling jadi serpihan |
| 15 Empat benda | 3:17–3:31 | Dapur waktu malam; empat benda disorot semula |
| 16 “Dah makan?” | 3:31–3:40 | Pintu yang sama terbuka perlahan; tudung saji diangkat |
| 17 CTA | 3:40–3:59 | Pintu depan rumah membuka ke model MSI; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open (the points marked [PERLU SAH]). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep41/audio/transcribe.py        # only for a new voiceover
python3 ep41/audio/build_captions.py
node ep41/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep41/audio/export_cues.mjs         # audio/cues.json
python3 ep41/audio/build_audio.py
EP=ep41 RANGE=0,227 node render.mjs video 4                   # keep the parts of each run apart
EP=ep41 RANGE=227,238.5 node render.mjs video 4               # infaq screen, empty slot
EP=ep41 RANGE=227,238.5 Q='qr=1' node render.mjs video 4      # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-3.6dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP41_Video_Ar-Rad-13-22-24_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=abc` builds only the sets with these letters, for quick stills. Check the finished film for single broken frames, and the panels of babak 3, 7, 9, 10, 12, 13 and 14 for the Arabic text.
