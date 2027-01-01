# MSI — Tadabbur EP45: Undur (Al-Mu’minun 23:1-2)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:55), same look and pipeline as EP5–EP44. The film walks backwards through one prayer, from the salam to the moment before the takbir, to look for the heart that was not there. Two things come back through the whole film: the prayer mat with an empty circle, and the line of the prayer at the bottom with its ⏪ marker.

- Final video: `ep45/out/EP45_Video_Al-Muminun-23-1-2_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep45/out/EP45_Video_Al-Muminun-23-1-2_v1_QR-siri.mp4`
- Cameras, light, on-screen text, timeline of the prayer and transitions: `src/main.js`; the room: `src/bilik.js`; the mat, the circle, the small light, the bowl of water, the cloth, the eight bars: `src/benda.js`; the houses around MSI and the lights that go to the door: `src/alam.js`. The people, the MSI model, the phone and the hands come from earlier episodes.
- Transitions into babak 4–10 pull the picture to the right like a tape that runs back; all others dissolve. Only things and the picture go backwards. The text of ayat, hadith and zikir is never reversed or moved backwards: the panels only fade.
- Timing: `audio/build_captions.py` adds silence (3.15 s in all) only inside the natural pauses of the supplied MP3 (3:44). The voice itself is unchanged: nothing cut, stretched or re-spoken. All times are taken from the MP3, not from the storyboard. The infaq screen (~7 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small sounds of the places only; no music, no recitation, no call to prayer. Babak 10 is silent from the moment the marker stops, and so is the dark pause of babak 6.
- Arabic text: `src/ayat.js`, the verses copied by script from quran-json (23:1-2, 23:9, 1:2). Meaning of the verses: Abdullah Muhammad Basmeih, as in the storyboard. The hadith and the words of Ibnu Kathir are the text of the storyboard. All Arabic is set in Amiri.
- Allah, the Prophet, the companions, angels and Satan are not shown in any form: babak 6 is two text panels only, babak 8 only cloth, babak 12 only a window. The person who prays is seen from behind or from above and has no face.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:10 | Sejadah kosong dari atas; “Rakaat kedua tadi, surah apa?” |
| 2 Undur | 0:10–0:20 | Garis masa solat; penanda ditarik dari salam |
| 3 Al-Mu’minun 23:1-2 | 0:20–0:31 | Semua berhenti; panel ayat; “khusyuk” menyala |
| 4 Sahih Al-Bukhari 608 (petikan) | 0:31–0:54 | “3? 4?”; kunci, bil dan senarai terapung; kunci jatuh |
| 5 Sahih Al-Bukhari 793 (petikan) | 0:54–1:17 | Air beriak dalam mangkuk; patah balik tiga kali; air tenang |
| 6 Al-Fatihah 1:2 · Sahih Muslim 395 (petikan) | 1:17–1:40 | Dua panel teks sahaja; senyap dan hampir gelap |
| 7 Sahih Al-Bukhari 50 (petikan) | 1:40–1:58 | Siluet mengangkat takbir; bulatan di dada kosong |
| 8 Sahih Al-Bukhari 373 (petikan) | 1:58–2:17 | Kain bercorak jadi kain polos; telefon di tepi sejadah |
| 9 Sahih Muslim 560 | 2:17–2:30 | Nasi berwap; pintu bilik air separuh terbuka |
| 10 Ia belum pun sampai | 2:30–2:42 | Penanda cecah permulaan; cahaya kecil di luar pintu |
| 11 Tafsir Ibnu Kathir, 23:2 | 2:42–2:58 | Telefon, kunci dan bil masuk kotak; cahaya mula bergerak |
| 12 Sunan Abi Dawud 4985 | 2:58–3:07 | Tingkap senja; “dengannya” menyala, “daripadanya” malap |
| 13 Al-Mu’minun 23:2 ↔ 23:9 | 3:07–3:18 | Lapan bar; yang pertama dan terakhir menyala |
| 14 Sunan Ibni Majah 4171 (petikan) | 3:18–3:40 | Garis masa ke depan; cahaya sampai, barulah takbir |
| 15 CTA | 3:40–3:55 | MSI waktu senja; cahaya dari rumah ke pintu masjid; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open (the points marked [PERLU SAH]). The QR code and account need MSI's confirmation. Listen once to “Rukuk” (0:56), “Rukuklah” (1:14), “sibuk” (2:49) and “infaq” (3:44): the speech models hear them a little differently.

## Rebuild
```
python3 ep45/audio/transcribe.py        # only for a new voiceover
python3 ep45/audio/build_captions.py    # out/vo.wav, src/captions.js
node ep45/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep45/audio/export_cues.mjs         # audio/cues.json
python3 ep45/audio/build_audio.py
EP=ep45 node render.mjs video 4                               # keep the parts of each run apart
EP=ep45 RANGE=223,235.2 Q='qr=1' node render.mjs video 4      # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-3dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP45_Video_Al-Muminun-23-1-2_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=RM` builds only the sets with these letters, for quick stills (neighbouring sets are needed for a still inside a transition). Check the finished film for single broken frames, and the panels of babak 3 to 9 and 11 to 14 for the Arabic text.
