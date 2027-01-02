# MSI — Tadabbur EP48: Jejak (Al-Mulk 67:18)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:21), same look and pipeline as EP5–EP47. One cave, and footprints that only go in. White prints are the people before us; golden prints are the ones who turned back.

- Final video: `ep48/out/EP48_Video_Al-Mulk-67-18_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep48/out/EP48_Video_Al-Mulk-67-18_v1_QR-siri.mp4`
- Cameras, light, on-screen text and transitions: `src/main.js`; the prints and their light: `src/jejak.js`; the cave: `src/gua.js`; the book whose rows turn into prints: `src/kitab.js`; the desert, the five stones, the two pieces of land, the valley: `src/tinggalan.js`; the pool that mirrors the sky: `src/kolam.js`; the path to MSI: `src/masjid.js`. The MSI model, the houses and the phone come from earlier episodes.
- Timing: `audio/build_captions.py` adds silence (7.5 s in all) only inside fourteen natural pauses of the supplied MP3 (3:06). The voice itself is unchanged: nothing cut, stretched or re-spoken. All times are taken from the MP3, not from the storyboard. The infaq screen (~7 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small sounds only; no music, no recitation. Steps on sand are heard in babak 1 and stop at the line of the shadow; they are absent in the verse, the hadith, the tafsir and the whole of babak 6; they come back in babak 9 and go the other way.
- Arabic text: `src/ayat.js`, verses 67:18 and 10:98 copied by script from quran-json. Meaning: Abdullah Muhammad Basmeih, with his brackets, as in the storyboard. The two hadith and the words of Ibnu Asyur are the text of the storyboard. All Arabic is set in Amiri.
- Nobody is shown: no figure, no face, no body, no hand. The Prophet, angels and Allah are not shown in any form; babak 6 has the valley and the panels only. The stones of babak 4 are broken slabs with the names of the peoples, not graves.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:12 | Gua malam, jejak semuanya masuk; “Semua masuk. Tak ada yang keluar.” |
| 2 Jejak dah cukup | 0:12–0:30 | Kamera undur; baris cahaya dalam kitab jadi jejak; kitab ditutup |
| 3 Al-Mulk 67:18 | 0:30–0:49 | Ayat penuh di langit malam |
| 4 Ibnu Asyur, 29/36 | 0:49–1:03 | Lima batu: Aad, Thamud, kaum Nabi Nuh, kaum Nabi Lut, penduduk Ar-Rass |
| 5 Ayat 16–17 | 1:03–1:13 | Dua bidang tanah: dihujani batu, dibenamkan; “Pernah berlaku.” |
| 6 Al-Bukhari 433 · 4419 | 1:13–1:43 | Lembah Al-Hijr tanpa manusia; dua panel hadis; kamera keluar dengan laju |
| 7 Ibnu Asyur, 29/37 | 1:43–1:56 | وَلَقَدْ dengan dua garis cahaya; “Sebabnya satu: mendustakan.” |
| 8 Ibnu Asyur, 29/36 | 1:56–2:12 | “kamu” jadi “mereka”; cahaya fajar; “Allah tidak pernah menahan nasihat.” |
| 9 Yunus 10:98 | 2:12–2:44 | Gua yang sama waktu subuh; jejak emas berpatah balik; ayat penuh |
| 10 Ajakan | 2:44–3:06 | Kolam jadi cermin; “Tanya diri: adakah saya serupa?”; jejak emas pulang |
| 11 CTA | 3:06–3:21 | Jejak emas sampai ke MSI; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open (the points marked [PERLU SAH]). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep48/audio/transcribe.py        # only for a new voiceover
python3 ep48/audio/build_captions.py    # out/vo.wav, src/captions.js
node ep48/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
python3 ep48/audio/build_huruf.py       # src/huruf.js
node ep48/audio/export_cues.mjs         # audio/cues.json
python3 ep48/audio/build_audio.py
EP=ep48 node render.mjs video 4                             # keep the parts of each run apart
EP=ep48 RANGE=191.5,201.2 Q='qr=1' node render.mjs video 4  # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP48_Video_Al-Mulk-67-18_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=GL` builds only the sets with these letters, for quick stills (neighbouring sets are needed for a still inside a transition). Check the finished film for single broken frames, and the panels of babak 3, 6 and 9 for the Arabic text.
