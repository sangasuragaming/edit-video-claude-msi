# MSI — Tadabbur EP38: Siapa yang menahannya? (Al-Mulk 67:19)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:44), same look and pipeline as EP5–EP37. One oval aeroplane window frames the whole episode: the night outside, the bird over our own roofs, the first elephant, the sea, the runway and at last Masjid Saujana Impian.

- Final video: `ep38/out/EP38_Video_Al-Mulk-67-19_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep38/out/EP38_Video_Al-Mulk-67-19_v1_QR-siri.mp4`
- Cameras, on-screen text, transitions and timeline: `src/main.js`; the cabin, cup, blanket and belt: `src/kabin.js`; the swallow with its folding wings and the lines of the swimmer: `src/burung.js`; elephant, field, lake, ship, runway and a plain airliner: `src/alam.js`; the drawing on the desk: `src/pelan.js`. The terrace houses and the phone are EP36's, the hand EP7's, the MSI model EP30's, the infaq scene EP37's.
- The picture outside changes behind the window: the camera goes through it (1→3, 7→8, 15→16, 17→18), comes back out (6→7, 14→15, 16→17), or the shade closes and opens (5→6, 10→11, inside 12). Never while a verse panel is on screen.
- Turbulence is shown only by the water in the cup. No accident, masks, smoke or screams. No airline, no logo.
- Timing: `audio/build_captions.py` adds silence inside the natural pauses of the supplied MP3 so that every babak starts at its place (3 seconds in babak 16). The voice itself is unchanged: nothing cut, stretched or re-spoken. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: cabin hum, belt chime, wind, wings, sea and small things only; no music and no recitation. In the three quiet seconds of babak 16 only the wind is heard.
- Arabic text: `src/ayat.js`, copied by script from quran-json (67:19, 22:65, 43:13–14). Meaning of the verses: Abdullah Muhammad Basmeih, as in the storyboard. The chips of babak 6 and 8 to 11 carry the name “Ibnu Asyur” before the page of the storyboard.
- Babak 15 shows a passenger of today only. The men of babak 12 are not shown.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Kabin malam, air dalam cawan berkocak, tangan genggam pemegang kerusi |
| 2 Tenang semula | 0:08–0:13 | Air rata, lampu malap, selimut ditarik |
| 3 Seekor burung | 0:13–0:21 | Tingkap jadi langit pagi rumah teres; orang tunduk pada telefon |
| 4 Al-Mulk 67:19 | 0:21–0:47 | Langit luas; فَوْقَهُمْ kemudian مَا يُمْسِكُهُنَّ menyala |
| 5 Bila kali terakhir | 0:47–0:55 | Telefon diturunkan, langit terpantul pada skrin |
| 6 Gajah | 0:55–1:08 | Garis halus: kedut, bulu mata, hujung belalai |
| 7 Kali pertama, kali kesepuluh | 1:08–1:15 | Dua tingkap: satu terbuka, satu ditutup |
| 8 فَوْقَهُمْ | 1:15–1:26 | Lembu berjalan; kamera naik bersama burung |
| 9 صَـٰٓفَّـٰتٍ | 1:26–1:32 | Sayap terbuka dari atas; garis perenang bertindih |
| 10 وَيَقْبِضْنَ | 1:32–1:43 | Sayap tutup dan buka berulang; anak panah tarikan bumi |
| 11 Pelan burung | 1:43–2:00 | Tulang, bulu, bentuk badan menyala satu demi satu; tali dilepaskan |
| 12 Kenali Penciptanya | 2:00–2:12 | Pelan burung jadi pelan kapal terbang lama; burung sebenar melintas |
| 13 Al-Hajj 22:65 | 2:12–2:39 | Laut dan sebuah kapal jauh, kemudian langit; وَيُمْسِكُ السَّمَاءَ menyala |
| 14 Langit rumah kita | 2:39–2:49 | Turun ke rumah teres yang sama; lampu ruang tamu menyala |
| 15 Doa naik kenderaan | 2:49–3:12 | Tali pinggang, tapak tangan, landasan di luar tingkap |
| 16 Berhenti 3 saat | 3:12–3:23 | Burung melayang, bulatan 3 saat, bunyi angin sahaja |
| 17 Penutup | 3:23–3:29 | Cawan babak 1, air rata dan berkilau |
| 18 CTA | 3:29–3:44 | MSI dilihat dari tingkap; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 1, 2, 5, 6, 10 to 15 and 17, the translations and the page numbers). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep38/audio/transcribe.py        # only for a new voiceover
python3 ep38/audio/build_captions.py
node ep38/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep38/audio/export_cues.mjs         # audio/cues.json
python3 ep38/audio/build_audio.py
EP=ep38 node render.mjs video 4                             # keep the parts of each run apart
RANGE=210,224 Q='qr=1' EP=ep38 node render.mjs video 4      # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-2.5dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP38_Video_Al-Mulk-67-19_v1.mp4
```
`?cepat=1` skips the warm-up of the page, for quick stills. Check the finished film for single broken frames, and the panels of babak 4, 8 to 10, 13 and 15 for the Arabic text.
