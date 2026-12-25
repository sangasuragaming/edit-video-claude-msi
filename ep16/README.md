# MSI — Tadabbur EP16: Surah Az-Zumar 53

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:19), same look and pipeline as EP5–EP15. One night, one road: the person who turns away from the mosque gate in babak 1 walks back in through the same gate in babak 9. Seen only from behind or from the side; no face is modelled.

- Final video: `ep16/out/MSI_EP16_Tadabbur_Surah_Az-Zumar_53.mp4`
- Scenes: `ep16/src/main.js`; person, mosque with gate, road, rain, shoe rack: `ep16/src/benda.js`
- Series helpers: `ep8/src/kit.js`, `ep9/src/props.js`, `ep13/src/benda.js` (RM1); hand rig: `ep7/src/hand.js`; character: `src/char.js`
- Timing: the voiceover (66 s) is unedited; only silences are lengthened (`S` in `audio/build_captions.py`) to the storyboard times.
- Sound as in the storyboard: footsteps only in babak 1–2, soft rain in babak 4–7, music only from babak 8.
- Arabic text: `ep16/src/ayat.js`, copied by script from quran-json.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Tangan hampir menyentuh pagar, ditarik semula; dia menunduk dan pergi |
| 2 Terlalu jauh | 0:08–0:12 | Berjalan menjauh, cahaya masjid mengecil |
| 3–4 Ayat 53 | 0:12–0:31 | Panel ayat dua bahagian, latar kabur; hujan mula turun |
| 5 Panggilan-Nya | 0:31–0:40 | "wahai pendosa" luntur dibasuh hujan; skrin gelap, WAHAI HAMBA-HAMBA-KU |
| 6 Rahmat lebih luas | 0:40–0:49 | Dari atas: bayang kekal kecil, hujan bercahaya memenuhi kawasan |
| 7 Ayat 54 | 0:49–0:54 | Berpusing semula ke arah cahaya masjid |
| 8 Soalan hari ini | 0:54–1:02 | Berjalan menuju cahaya, hujan berhenti; soalan kekal 2 saat |
| 9 CTA | 1:02–1:19 | Masuk pagar yang sama, kasut di rak, RM1, QR + akaun 8 saat |

Before publishing: the "Perlu disahkan" list in the storyboard is still open. QR code and account number are the ones used since EP1. The mosque is the series model; no photo of the real building was supplied for this episode.

## Rebuild
```
python3 ep16/audio/transcribe.py        # only for a new voiceover
python3 ep16/audio/build_captions.py
node ep16/audio/export_cues.mjs         # audio/cues.json
python3 ep16/audio/build_audio.py
EP=ep16 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep16/` paths.
