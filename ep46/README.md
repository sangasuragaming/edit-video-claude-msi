# MSI — Tadabbur EP46: Yang terakhir duduk (An-Nisa’ 4:34)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 4:18), same look and pipeline as EP5–EP45. One verse is read from its first word to its last. A terraced house at night, cut open like a doll's house, holds the picture; the word qawwam comes down in front of it and its letters become the pillars. Two things come back through the whole film: the lamp of each room, and the strip of the whole verse at the top, which is only full in babak 10.

- Final video: `ep46/out/EP46_Video_An-Nisa-4-34_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep46/out/EP46_Video_An-Nisa-4-34_v1_QR-siri.mp4`
- Cameras, light, on-screen text, the strip and transitions: `src/main.js`; the house, its lamps, the yard, the silhouettes: `src/rumah.js`; the 3D Arabic words, the pillars, the siwak on cloth, the small lights, the estate, the oil lamp, the dawn: `src/benda.js`. The MSI model, the phone and the hand come from earlier episodes.
- Timing: `audio/build_captions.py` adds silence (2.6 s in all) only inside four natural pauses of the supplied MP3. The voice itself is unchanged: nothing cut, stretched or re-spoken. All times are taken from the MP3, not from the storyboard. The infaq screen (~7 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small sounds of the house only; no music, no recitation. Babak 7 has the voice alone, and so have the word “lebam” (babak 8) and the last words of babak 10.
- Arabic text: `src/ayat.js`, verse 4:34 copied by script from quran-json and cut into the four parts of the storyboard (together exactly the 40 words of the verse, checked against the page). Meaning of the verse: Abdullah Muhammad Basmeih, with his brackets, as in the storyboard. The hadith and the words of Al-Qurtubi and Ibnu Kathir are the text of the storyboard. All Arabic is set in Amiri; the 3D words are made from the glyph outlines of Amiri by `audio/build_huruf.py`.
- Husband, wife and child are dark outlines without a face. Nobody is hit, no hand is raised, nobody is hurt: babak 7 to 9 have words and things only. Allah, the Prophet, his family and the companions are not shown in any form: babak 9 has small lights only, babak 11 an oil lamp and letters.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:10 | Dapur 11:47 malam; isteri masih berdiri; “Siapa paling akhir duduk?” |
| 2 qawwam | 0:10–0:18 | Perkataan qawwam turun di depan rumah; jalur ayat mula menyala |
| 3 An-Nisa’ 4:34, bahagian 1 | 0:18–0:40 | Semua berhenti; panel ayat dan terjemahan Basmeih |
| 4 Tafsir Al-Qurtubi, 4:34 | 0:40–0:56 | ق و م berpisah, jadi tiga tiang, lalu memikul bumbung |
| 5 Tafsir Al-Qurtubi, 4:34 | 0:56–1:12 | Bil, selak pintu, anak demam 3:00 pagi; “Itu pun berdiri.” |
| 6 An-Nisa’ 4:34, bahagian 2 | 1:12–1:31 | Kereta keluar pagi; petang, isteri menyelak pintu |
| 7 An-Nisa’ 4:34, bahagian 3 | 1:31–1:56 | Teks penuh Basmeih atas latar kosong; suara sahaja |
| 8 Tafsir Al-Qurtubi · Tafsir Ibnu Kathir | 1:56–2:16 | Siwak atas kain; satu garis cahaya; Talian Kasih 15999 |
| 9 Sunan Abi Dawud 2146 · Sahih Muslim 2328 (petikan) | 2:16–2:39 | Teks dan lampu-lampu kecil sahaja |
| 10 An-Nisa’ 4:34, bahagian 4 · Tafsir Ibnu Kathir, 4:34 | 2:39–3:14 | Jalur ayat penuh; rumah mengecil di bawah langit |
| 11 Sahih Al-Bukhari 6039 | 3:14–3:34 | Pelita; قَامَ dan قَوَّام bertemu pada huruf yang sama |
| 12 Jami’ At-Tirmizi 3895 | 3:34–3:44 | Teks emas di langit subuh |
| 13 Ajakan | 3:44–4:01 | Dapur yang sama; suami bangun, isteri duduk, lampu dapur tutup |
| 14 CTA | 4:01–4:18 | Tiang rumah menjadi tiang masjid; MSI; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open (the points marked [PERLU SAH]). The QR code and account need MSI's confirmation. The helpline in babak 8 was checked against the government portal (malaysia.gov.my, Talian Kasih 15999); check it once more on the day of publishing.

## Rebuild
```
python3 ep46/audio/transcribe.py        # only for a new voiceover
python3 ep46/audio/build_captions.py    # out/vo.wav, src/captions.js
node ep46/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
python3 ep46/audio/build_huruf.py       # src/huruf.js, outlines of the 3D words
node ep46/audio/export_cues.mjs         # audio/cues.json
python3 ep46/audio/build_audio.py
EP=ep46 node render.mjs video 4                             # keep the parts of each run apart
EP=ep46 RANGE=249,257.9 Q='qr=1' node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-3dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP46_Video_An-Nisa-4-34_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=HT` builds only the sets with these letters, for quick stills (neighbouring sets are needed for a still inside a transition). Check the finished film for single broken frames, and the panels of babak 3 to 11 for the Arabic text.
