# MSI — Tadabbur EP37: Kain lap di tangan (Fatir 35:35)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:42), same look and pipeline as EP5–EP36. One blue dishcloth carries the story of a terrace-house kitchen at night: a hand that wipes the table, another hand that takes the cloth from it, and the cloth hung up before bed.

- Final video: `ep37/out/EP37_Video_Fatir-35-35_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep37/out/EP37_Video_Fatir-35-35_v1_QR-siri.mp4`
- Cameras, on-screen text, transitions and timeline: `src/main.js`; the kitchen and its wet, mirroring table and floor, the cloth, cups, crumbs, clock, prayer mat, shore path and basket, earthen room with quern, lamp and door, thorny twig: `src/benda.js`. The hand is EP7's, the MSI model EP30's.
- The cloth crosses the picture seven times (1→2, 2→3, 3→4, 5→6, 6→7, 13→14, 17→18) and the next babak appears behind it. It never crosses while a verse or hadith panel is on screen.
- Timing: `audio/build_captions.py` adds 17.2 s of silence inside the natural pauses of the supplied MP3 (3:17) so that every babak starts at its place. The voice itself is unchanged: nothing cut, stretched or re-spoken. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: cloth on wood, drops of water, the tap, small kitchen things and the night only; no music and no recitation. In the three quiet seconds of babak 16 only the crickets are heard.
- Arabic text: `src/ayat.js`. The verses are copied by script from quran-json, the hadith from the approved storyboard (compared with its page 7). Meaning of the verses: Abdullah Muhammad Basmeih, as in the storyboard.
- Rasulullah, Nabi Musa, Fatimah, Ali and Aisyah are not shown: their babak have things and places only. Paradise is not shown: babak 15 is only the sky before dawn. The cloth stands for housework and nothing else.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Tangan mengelap meja makan, jam 11:20 malam |
| 2 Esok kotor semula | 0:08–0:16 | Meja, singki dan lantai berkilat; pagi, remah dan cawan muncul semula |
| 3 Tak ada apa-apa | 0:16–0:21 | Telefon di atas meja basah, jawapan ditaip perlahan |
| 4 Bukhari 5641, bahagian 1 | 0:21–0:36 | Jalan taman waktu malam; نَصَبٍ menyala |
| 5 Bahagian 2 | 0:36–0:44 | Ranting berduri di sudut; كَفَّرَ اللَّهُ بِهَا menyala |
| 6 Penat pun disebut | 0:44–0:56 | Sakit, Sedih, Penat ditulis pada meja basah; “Penat” tinggal |
| 7 Al-Kahfi 18:62 | 0:56–1:14 | Laluan berbatu di tepi laut dan sebuah bakul; نَصَبٗا menyala |
| 8 Ke mana | 1:14–1:20 | Laluan menjadi lantai dapur; kilatan menuju sejadah terlipat |
| 9 Al-Insyirah 94:7–8 | 1:20–1:39 | Sejadah dibentang; فَٱنصَبۡ kemudian وَإِلَىٰ رَبِّكَ menyala |
| 10 Bukhari 5361 dan 5362 | 1:39–1:57 | Batu kisar, tepung dan pelita |
| 11 Bukhari 5361, bahagian 1 | 1:57–2:11 | Pelita malap, pintu kayu dan dinding tanah |
| 12 Bahagian 2 | 2:11–2:23 | 33 · 33 · 34 naik satu demi satu |
| 13 Bukhari 6039 | 2:23–2:34 | Cahaya pagi masuk dari pintu kayu |
| 14 Ambil kain itu | 2:34–2:40 | Tangan kedua mengambil kain daripada tangan pertama |
| 15 Fatir 35:35 | 2:40–3:03 | Langit menjelang subuh; نَصَبٞ menyala, kemudian pudar |
| 16 Amalan | 3:03–3:18 | Kain disidai, tangan dibasuh, lampu padam; senyap 3 saat |
| 17 Penutup | 3:18–3:26 | Meja bersih dalam gelap, sebiji cawan kotor |
| 18 CTA | 3:26–3:42 | Kain melintas kali terakhir; MSI; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 1, 4 to 7 and 9 to 17). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep37/audio/transcribe.py        # only for a new voiceover
python3 ep37/audio/build_captions.py
node ep37/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep37/audio/export_cues.mjs         # audio/cues.json
python3 ep37/audio/build_audio.py
RANGE=0,205 EP=ep37 node render.mjs video 4                 # keep the parts of each run apart
RANGE=205,221.8 EP=ep37 node render.mjs video 4             # infaq screen, empty slot
RANGE=205,221.8 Q='qr=1' EP=ep37 node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-2.5dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP37_Video_Fatir-35-35_v1.mp4
```
`?cepat=1` skips the warm-up of the page, for quick stills. Check the finished film for single broken frames, and the panels of babak 4, 5, 7, 9 to 13 and 15 for the Arabic text.
