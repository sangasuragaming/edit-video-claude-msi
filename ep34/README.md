# MSI — Tadabbur EP34: Akar yang tidak kelihatan (Ibrahim 14:24–27)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:29), same look and pipeline as EP5–EP33. One round diorama is cut open like a cake: the ground line, the world we see above it, the roots below it. One date palm grows from the shoot of babak 1; its roots light up gold in babak 5 and stay lit to the end.

- Final video: `ep34/out/EP34_Video_Ibrahim-14-24-27_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep34/out/EP34_Video_Ibrahim-14-24-27_v1_QR-siri.mp4`
- Cameras, on-screen text and timeline: `src/main.js`; the cake that opens, the root network, the shoot, the dark trees, the second tree: `src/benda.js`. The palm and the kampung house are EP33's, the sky dome and the MSI model EP30's, the donation box EP28's, the note EP13's.
- The second tree stands on a dry cake of its own. In babak 11 it stands upright again beside the palm, so that the two can be compared; only what is below the ground differs.
- The root that stays lit in babak 13 is a root of the same palm: in babak 14 the camera pulls back and the two lights meet.
- MSI (the model of EP30, geometry unchanged) stands on a diorama of its own in babak 17.
- Timing: taken from the supplied voiceover, which is unchanged; the 3 s of silence in babak 15 are already in the recording. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: wind, leaves and night sounds only, as in the storyboard; no music and no recitation. In the 3 s of babak 15 only the night is heard.
- Arabic text: `src/ayat.js`, copied by script from quran-json. Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard. 14:27 is the first part only, so it carries no end-of-verse sign.
- Allah, the prophets, the angels and the companions are not shown; there is no human figure, no grave and no headstone. The kalimah is on panels above the ground line, never in the soil; captions that carry the name of Allah move above the ground line as well (babak 5, 8, 14).

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:05 | Tanah lapang waktu pagi, satu tunas kecil di tengah, kamera mendekat |
| 2 Al-Bukhari 131 | 0:05–0:21 | Empat bayang pokok sebaris; angin membawa daun tiga pokok, satu kekal |
| 3 “Ia pokok kurma.” | 0:21–0:29 | Tiga bayang pudar, yang tinggal menjadi pokok kurma berwarna |
| 4 Daun, buah, akar? | 0:29–0:39 | Kamera di daun, di buah, kemudian turun ke garis tanah |
| 5 Perhatikan akarnya | 0:39–0:47 | Tanah terbuka seperti kek dibelah; akar mula menyala emas |
| 6 Ibrahim 14:24 | 0:47–1:05 | Panel ayat; akar menyala pada أَصْلُهَا ثَابِتٌ, pelepah pada وَفَرْعُهَا فِي السَّمَاءِ |
| 7 Ibrahim 14:25 | 1:05–1:17 | Panel ayat; tamar masak dari hijau ke emas |
| 8 Ibnu Abbas | 1:17–1:31 | Dekat pada akar yang menyala |
| 9 Tafsir Ibnu Kathir | 1:31–1:50 | Siang, malam, panas, sejuk silih berganti; cahaya kecil naik dari pelepah |
| 10 Ibrahim 14:26 | 1:50–2:05 | Pokok kedua di tanah kering, condong, kemudian tercabut |
| 11 Bezanya | 2:05–2:09 | Skrin dibelah dua: penuh akar, dan kosong |
| 12 Satu lagi soalan | 2:09–2:17 | Senja; kamera berhenti di garis tanah |
| 13 Al-Bukhari 4699, 14:27 | 2:17–2:40 | Tanah gelap yang tenang, satu akar masih menyala |
| 14 Akar dan jawapan | 2:40–2:52 | Dua cahaya bertemu pada akar yang sama |
| 15 Amalan | 2:52–3:07 | Malam kampung, satu tingkap menyala; kalimah; senyap 3 saat |
| 16 Penutup | 3:07–3:12 | Subuh, sudut babak 1, kini pokok kurma yang teguh |
| 17 CTA | 3:12–3:29 | MSI dalam cahaya pagi, RM1 masuk ke tabung, akar cahaya di bawah tapaknya; skrin infaq |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 1 to 5, 7, 8, 10 to 15, and the translations of babak 2, 3, 8, 9 and 13). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep34/audio/transcribe.py        # only for a new voiceover
python3 ep34/audio/build_captions.py
node ep34/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep34/audio/export_cues.mjs         # audio/cues.json
python3 ep34/audio/build_audio.py
EP=ep34 node render.mjs video 4                             # empty slot; keep the parts of each run apart
RANGE=200,209.5 Q='qr=1' EP=ep34 node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 25.3 -pix_fmt yuv420p \
  -af volume=-2.0dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP34_Video_Ibrahim-14-24-27_v1.mp4
```
CRF 25.3 keeps the file under GitHub's 100 MB (23.6 gives 112 MB).
If only some shots change, render those seconds with RANGE and put them in with ffmpeg's trim and concat filters; the camera path is a spline, so render from the key before the change to the key after the next one.
Check the finished film for single broken frames, and the panels of babak 6, 7, 10, 13 and 15 for the Arabic text.
