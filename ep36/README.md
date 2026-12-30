# MSI — Tadabbur EP36: Skrin besar (Al-Haqqah 69:18–19)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:35), same look and pipeline as EP5–EP35. A phone is mirrored on the big screen of a hall when a message arrives; the plug is pulled. Then a plain with no cable to pull, a white cloth that covers, and a curtain that our own hand should not open.

- Final video: `ep36/out/EP36_Video_Al-Haqqah-69-18-19_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep36/out/EP36_Video_Al-Haqqah-69-18-19_v1_QR-siri.mp4`
- Cameras, on-screen text and timeline: `src/main.js`; the hall, its audience, screen, projector, cable and cloth, the plain, the chest, cabinet and phone that turn to glass, the room and its curtains, the street, the phones: `src/benda.js`. The hand is EP7's, the MSI model EP30's.
- Timing: the supplied MP3 (3:09) is the approved take without its lengthened pauses; the storyboard lists the approved start of every babak (3:28). `audio/build_captions.py` adds 17.5 s of silence inside the natural pauses so that every babak starts there. The voice itself is unchanged: nothing cut, stretched or re-spoken. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: the phone, the plug, cloth, air and the night only; no music and no recitation. In the three quiet seconds of babak 17 only the crickets are heard.
- Arabic text: `src/ayat.js`. The verses are copied by script from quran-json, the hadith from the approved storyboard (checked against its code points). Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard.
- Allah, the prophets, the angels and the record of deeds are not shown. The white cloth and the curtain only stand for "covered".
- Words that belong to the drawn screens, taken from the "Visual" column of the storyboard: “Diteruskan berkali-kali”, “Hantar”, “Padam”. Messages and names are blurred bars.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Dewan penuh, telefon di skrin besar; "1 mesej baru" |
| 2 Cabut wayar | 0:08–0:14 | Tangan mencabut wayar, skrin gelap |
| 3 Tiada wayar | 0:14–0:20 | Dewan larut menjadi dataran kosong, wayar tidak bersambung |
| 4 Al-Haqqah 69:18 | 0:20–0:34 | Panel ayat dan terjemahan |
| 5 Ibnu Kathir | 0:34–0:45 | Peti, almari dan telefon berkunci menjadi lut sinar |
| 6 Bukhari 2441, bahagian 1 | 0:45–1:01 | Dewan kosong; kain putih turun menutup skrin |
| 7–9 Bahagian 2 hingga 4 | 1:01–1:28 | Kain putih; سَتَرْتُهَا kemudian أَغْفِرُهَا menyala |
| 10 Al-Haqqah 69:19 | 1:28–1:47 | Skrin cerah; ٱقۡرَءُواْ كِتَٰبِيَهۡ menyala |
| 11 Dua keadaan | 1:47–2:03 | Skrin gelap di kiri, skrin cerah di kanan |
| 12 Jiran | 2:03–2:10 | Jalan taman, jiran lalu tanpa tahu apa-apa |
| 13 Bukhari 6069, bahagian 1 | 2:10–2:28 | Rumah yang sama, malam ke pagi, langsir masih tertutup |
| 14 Bahagian 2 | 2:28–2:42 | Tangan sendiri menyingkap langsir |
| 15 Satu butang | 2:42–2:48 | Langsir menjadi skrin telefon, butang "Kongsi" |
| 16 Bukhari 2442 | 2:48–3:02 | Mesej diteruskan masuk; ibu jari beralih dari "Hantar" ke "Padam" |
| 17 Amalan | 3:02–3:15 | Telefon diletak di sebelah sejadah; senyap 3 saat |
| 18 Penutup | 3:15–3:20 | Tangan melepaskan langsir, langsir tertutup |
| 19 CTA | 3:20–3:35 | MSI; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 1 to 3, 5 to 14, 16 and 18). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep36/audio/transcribe.py        # only for a new voiceover
python3 ep36/audio/build_captions.py
node ep36/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep36/audio/export_cues.mjs         # audio/cues.json
python3 ep36/audio/build_audio.py
EP=ep36 node render.mjs video 4                             # empty slot; keep the parts of each run apart
RANGE=199,214.6 Q='qr=1' EP=ep36 node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-2.0dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP36_Video_Al-Haqqah-69-18-19_v1.mp4
```
`?cepat=1` skips the warm-up of the page, for quick stills. Check the finished film for single broken frames, and the panels of babak 4, 6 to 10, 13, 14 and 16 for the Arabic text.
