# MSI — Tadabbur EP10: Surah Al-Hadid 20–23 (57:20-23)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:06), same look and pipeline as EP5–EP9. One paddy field and one camera position; only the season changes, and the camera first walks at "Berlumba-lumbalah". No faces, no depiction of paradise, hellfire or the companions.

- Final video: `ep10/out/MSI_EP10_Tadabbur_Surah_Al-Hadid_20-23.mp4`
- Scenes: `ep10/src/main.js`; field, seasons and weather: `ep10/src/sawah.js`; objects, phone, straw: `ep10/src/benda.js`; series helpers: `ep8/src/kit.js`, `ep9/src/props.js`; hand rig: `ep7/src/hand.js`
- Timing: the voiceover already holds the storyboard's pauses, so it is used uncut; 4 s are added at the end for the QR code
- Cues are looked up by spoken word (`CUE` in `main.js`); `audio/export_cues.mjs` hands them to the sound script
- Ayat text: `ep10/src/ayat.js`, from the `quran-json` package named in the storyboard

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:09 | Telefon dengan gambar sawah hijau diturunkan; sawah sebenar sudah kuning |
| 2 Sawah selepas hujan | 0:09–0:16 | Masa berundur, hujan turun |
| 3 Al-Hadid 20 | 0:16–0:31 | Panel ayat; lima benda di batas |
| 4 Perumpamaan | 0:31–0:41 | Hijau → kuning → hancur; lima benda jadi debu |
| 5 Akhirat | 0:41–0:48 | Senja, langit separuh gelap separuh terang, senyap |
| 6 Ibnu Juzai | 0:48–0:59 | Tangan meramas jerami |
| 7 Al-Hadid 21 | 0:59–1:09 | Kamera melangkah di atas batas ke cahaya fajar |
| 8 Al-Hadid 22 | 1:09–1:20 | Ribut, padi rebah, panel tenang di tengah |
| 9 Al-Hadid 23 | 1:20–1:29 | Dua tapak tangan: kosong dan berisi padi |
| 10 Ibnu Abbas | 1:29–1:41 | Tangan di dada, padi separas dada |
| 11 Berlumbalah | 1:41–1:50 | Bingkai hook, kamera terus ke cahaya fajar |
| 12 CTA | 1:50–2:06 | Telefon mengimbas QR, pintu masjid terbuka, QR + akaun |

Before publishing: the "Perlu disahkan" list in the storyboard still needs an ustaz.

## Rebuild
```
python3 ep10/audio/transcribe.py        # only for a new voiceover
python3 ep10/audio/build_captions.py
node ep10/audio/export_cues.mjs         # audio/cues.json
python3 ep10/audio/build_audio.py
EP=ep10 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep10/` paths.
