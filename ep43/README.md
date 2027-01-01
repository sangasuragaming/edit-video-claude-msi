# MSI — Tadabbur EP43: Perlahan sedikit (Luqman 31:19)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:17), same look and pipeline as EP5–EP41. One orange line is the thread and it never breaks: it is a wave when somebody speaks and a road when somebody walks.

- Final video: `ep43/out/EP43_Video_Luqman-31-19_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep43/out/EP43_Video_Luqman-31-19_v1_QR-siri.mp4`
- Cameras, shape of the line in every babak, on-screen text, transitions and timeline: `src/main.js`; the line itself: `src/garis.js`; the dawn over the roofs, the two roads, the village road, the three rows of steps, the field, the road of sand: `src/alam.js`; the front door, the bars of loudness, the table with two cups, the keyboard, the clay house: `src/rumah.js`; the tents and towers, the donkey: `src/gurun.js`. The people, the MSI model, the phone and the hands come from earlier episodes.
- Transitions: the pictures dissolve, the line does not. It is built in the space of the camera, so it goes from its place in one picture to its place in the next while the pictures change behind it (`gambar` in `src/main.js`).
- The waves follow the real loudness of the voiceover (`src/suara.js`, 60 values per second, written by `build_captions.py`).
- Timing: `audio/build_captions.py` adds silence only inside the natural pauses of the supplied MP3 (2:56), for the quiet seconds of the script. The voice itself is unchanged: nothing cut, stretched or re-spoken. The table “Masa sebenar voiceover” of the storyboard belongs to another take (3:18), so all times were taken again from the MP3. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small sounds of the places only; no music, no recitation. The donkey makes no sound and the keyboard of babak 13 is silent, as in the storyboard. The quiet seconds of the script have no sound at all.
- Arabic text: `src/ayat.js`, copied by script from quran-json (31:19, first word of 31:17). Meaning of the verses: Abdullah Muhammad Basmeih, as in the storyboard. The two parts of hadith (babak 8 and 14) are the text of the storyboard. The one word يَٰبُنَيَّ is set in Noto Naskh Arabic (SIL Open Font License), because in Amiri its small alef touches the damma; everything else is Amiri.
- The Prophet, the companions and Luqman are not shown in any form: babak 8 is an empty road without figure, shadow or footprint, babak 14 an empty room with sunlight. All faces are without features, as in the whole series.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:09 | Garis meledak pada “CEPAT! DAH LAMBAT!”, beralun pada “Cepat. Dah lambat.” |
| 2 Pagi yang laju | 0:09–0:16 | Garis jadi lantai; sebelah kasut di muka pintu; tapak kaki berulang-alik |
| 3 Satu ayat | 0:16–0:24 | Garis terbelah dua: jalan di bawah, gelombang di atas |
| 4 Luqman 31:19 | 0:24–0:35 | Panel ayat; jalan dan gelombang menyala ikut ayat |
| 5 Ibnu Asyur | 0:35–0:50 | Bayang sampai dahulu, kemudian suara; jiran sudah mengangkat tangan |
| 6 Ibnu Kathir | 0:50–1:01 | Tiga barisan tapak kaki dari atas; yang tengah menyala |
| 7 As-Sa’di | 1:01–1:10 | Garis menegak, terkulai, kembali rata |
| 8 Sahih Muslim 2330 (petikan) | 1:10–1:21 | Jalan berpasir yang kosong |
| 9 Ibnu Asyur | 1:21–1:32 | Gelombang diturunkan sebahagian, di antara “jeritan” dan “bisikan” |
| 10 Al-Qurtubi | 1:32–1:45 | Dua cawan; gelombang melimpah keluar tingkap, kemudian cukup sampai ke cawan di seberang |
| 11 Al-Qurtubi | 1:45–2:00 | Khemah dan menara; pada “Allah melarang” semuanya luruh jadi pasir |
| 12 Luqman 31:19 (petikan), As-Sa’di | 2:00–2:13 | Seekor keldai di padang |
| 13 Hari ini | 2:13–2:21 | Papan kekunci, CAPS LOCK, !!! |
| 14 Sahih Al-Bukhari 6038 | 2:21–2:41 | Rumah tanah liat; cahaya melintasi lantai sepuluh kali |
| 15 Perlahan sedikit | 2:41–2:50 | Muka pintu yang sama; kasut sebelah lagi di bawah kerusi |
| 16 Luqman 31:17 (petikan) | 2:50–3:01 | Tangan menghulurkan kasut, tangan kecil menyambut |
| 17 CTA | 3:01–3:17 | Garis jadi jalan ke model MSI; dua orang berjalan bersama; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open (the points marked [PERLU SAH]). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep43/audio/transcribe.py        # only for a new voiceover
python3 ep43/audio/build_captions.py    # out/vo.wav, src/captions.js, src/suara.js
node ep43/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep43/audio/export_cues.mjs         # audio/cues.json
python3 ep43/audio/build_audio.py
EP=ep43 node render.mjs video 4                               # keep the parts of each run apart
EP=ep43 RANGE=186,196.9 Q='qr=1' node render.mjs video 4      # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-3.6dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP43_Video_Luqman-31-19_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=AR` builds only the sets with these letters, for quick stills. Check the finished film for single broken frames, and the panels of babak 4, 8, 9, 12, 14 and 16 for the Arabic text.
