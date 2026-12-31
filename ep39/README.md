# MSI — Tadabbur EP39: Kira detik (Al-Anbiya’ 21:1)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:24), same look and pipeline as EP5–EP38. One display of numbers is the thread: 10 · 9 · 8 · 7 over an invented city, then — —, and at the end 3 · 2 · 1, which opens into Masjid Saujana Impian.

- Final video: `ep39/out/EP39_Video_Al-Anbiya-21-1_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep39/out/EP39_Video_Al-Anbiya-21-1_v1_QR-siri.mp4`
- Cameras, on-screen text, transitions and timeline: `src/main.js`; the seven-segment display: `src/paparan.js`; the city, the people behind their phones and the map: `src/bandar.js`; the brick wall, our own wall and the cloth of alms: `src/dinding.js`; the bar of time, the two doors, the desk, the dawn and the feed: `src/benda.js`. The phone is EP36's, the hand EP7's, the MSI model EP30's, the infaq scene EP37's.
- Transitions: dissolve; the picture is scrolled away like a feed (8→9); strokes of paint turn the brick wall into the wall of our house (11); a slit of light opens from the “1” (16→17).
- Timing: `audio/build_captions.py` adds 6.75 s of silence inside the natural pauses of the supplied MP3 (1.60 s of it before babak 11, for the two quiet seconds of the storyboard). The voice itself is unchanged: nothing cut, stretched or re-spoken. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small things, wind and night only; no music, no recitation, no call to prayer (the notice of the phone is two plain tones). In babak 2 nothing but the voice is heard after the number stops; after babak 10 only the wind.
- Arabic text: `src/ayat.js`, copied by script from quran-json (21:1, parts of 7:187 and 59:18). Meaning of the verses: Abdullah Muhammad Basmeih, as in the storyboard.
- No companion of the Prophet is shown in babak 9 and 10, not even as a shadow: bricks, clay and trowel move by themselves. The bar of time has no number or percentage. The writing of babak 13 cannot be read and does not stand for the record of deeds. The city is invented; no brand, no real app.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Bandar rekaan waktu malam; 10 · 9 · 8 · 7 di langit, lampu telefon di bawah |
| 2 Kita dihisab | 0:08–0:14 | Nombor berhenti pada 7, semua bunyi hilang, nombor jadi — — |
| 3 Al-Anbiya’ 21:1 | 0:14–0:26 | Kamera dongak ke langit; ٱقْتَرَبَ kemudian غَفْلَةٍ menyala |
| 4 Baki yang pendek | 0:26–0:38 | Bar masa panjang yang gelap; hujungnya sahaja menyala |
| 5 Al-A‘raf 7:187 (petikan) | 0:38–0:44 | Jam, telefon, kalendar; angkanya hilang |
| 6 لِلنَّاسِ | 0:44–0:53 | Satu lampu di peta bandar, kemudian ribuan |
| 7 Dua maksud lalai | 0:53–1:06 | Dua pintu: cahaya skrin dan papan iklan; kabus |
| 8 Dengar. Kemudian skrol. | 1:06–1:14 | Notis waktu solat ditolak ke atas, skrol diteruskan |
| 9 Dinding separuh siap | 1:14–1:25 | Bata tersusun satu demi satu di bawah matahari |
| 10 “Demi Allah…” | 1:25–1:38 | Debu gugur, sudip diletak, bata terakhir di tanah; 2 saat senyap |
| 11 Apa yang berubah? | 1:38–1:46 | Dinding bata dicat menjadi dinding rumah kita |
| 12 Empat soalan | 1:46–2:09 | Kad umur, ilmu, harta, tubuh dibuka satu demi satu |
| 13 Jawapannya | 2:09–2:17 | Empat kertas kosong; baris tulisan muncul sendiri |
| 14 Al-Hasyr 59:18 (petikan) | 2:17–2:35 | Langit sebelum subuh; لِغَدٍ menyala bersama cahaya pertama |
| 15 Separuh kurma | 2:35–2:55 | Dinar, dirham, pakaian, gandum, kurma di atas kain |
| 16 3 · 2 · 1 | 2:55–3:07 | Paparan hidup semula dengan warna hangat |
| 17 CTA | 3:07–3:24 | Cahaya subuh membuka model MSI; lampu menyala satu demi satu; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 1, 4, 6, 7, 9 to 12 and 14 to 16, the translations and the page numbers). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep39/audio/transcribe.py        # only for a new voiceover
python3 ep39/audio/build_captions.py
node ep39/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep39/audio/export_cues.mjs         # audio/cues.json
python3 ep39/audio/build_audio.py
EP=ep39 RANGE=0,190 node render.mjs video 4                 # keep the parts of each run apart
EP=ep39 RANGE=190,203.6 node render.mjs video 4             # infaq screen, empty slot
EP=ep39 RANGE=190,203.6 Q='qr=1' node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-4dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP39_Video_Al-Anbiya-21-1_v1.mp4
```
`?cepat=1` skips the warm-up of the page, for quick stills. Check the finished film for single broken frames, and the panels of babak 3, 5, 6 and 14 for the Arabic text.
