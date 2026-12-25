# MSI — Tadabbur EP17: Surah An-Nur 35

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:26), same look and pipeline as EP5–EP16. One oil lamp from first to last: its glass is black with soot in the hook, wiped clean in babak 9, and its light reaches the mosque in babak 10. No face and no human heart is shown; the niche, lamp and glass are shown only as the parable names them.

- Final video: `ep17/out/MSI_EP17_Tadabbur_Surah_An-Nur_35.mp4`
- Scenes: `ep17/src/main.js`; lamp with soot shader, room, niche, olive branches, path of five lights: `ep17/src/benda.js`
- Series helpers: `ep8/src/kit.js`, `ep9/src/props.js`, `ep16/src/benda.js` (stars); hand rig: `ep7/src/hand.js`; character: `src/char.js`
- Timing: the voiceover (76 s) is unedited; only the silences between babak are lengthened (`S` in `audio/build_captions.py`) towards the storyboard times.
- Sound: no music in the hook, one quiet second after the question; no recitation.
- Arabic text: `ep17/src/ayat.js`. An-Nur 35 is copied by script from quran-json; the tafsir lines were checked letter by letter against the storyboard PDF.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:11 | Lampu terpadam, mancis menyalakan pelita, bilik masih kelam |
| 2 Kaca kotor | 0:11–0:17 | Satu jari meninggalkan kesan jernih pada jelaga |
| 3 An-Nur 35 | 0:17–0:30 | Ceruk, pelita, kaca, bintang menyala mengikut suara |
| 4–5 Ibnu Kathir | 0:30–0:41 | Kaca jernih; minyak zaitun dituang |
| 6 Lima cahaya | 0:41–0:50 | Musafir dari belakang, lima lampu di jalan |
| 7 Tambah minyak | 0:50–0:59 | Tiga kali tuang, cahaya tidak berubah |
| 8 Noda | 0:59–1:03 | Tiga lapis jelaga |
| 9 Jernihkan hati | 1:03–1:10 | Kain putih mengelap kaca, bilik terang |
| 10 CTA | 1:10–1:26 | Keluar tingkap ke masjid, syiling RM1, QR + akaun 8 saat |

Before publishing: the "Perlu disahkan" list in the storyboard is still open. QR code and account number are the ones used since EP1. The mosque is the series model; no photo of the real building was supplied. The optional bridge to the CTA (An-Nur 36) is not used.

## Rebuild
```
python3 ep17/audio/transcribe.py        # only for a new voiceover
python3 ep17/audio/build_captions.py
node ep17/audio/export_cues.mjs         # audio/cues.json
python3 ep17/audio/build_audio.py
EP=ep17 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep17/` paths.
