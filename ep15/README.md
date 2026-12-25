# MSI — Tadabbur EP15: Surah Al-Baqarah 186

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:15), same look and pipeline as EP5–EP14. One room, one prayer mat, from the dark of night to Subuh. The person is seen only from behind; no face is modelled.

- Final video: `ep15/out/MSI_EP15_Tadabbur_Surah_Al-Baqarah_186.mp4`
- Scenes: `ep15/src/main.js`; room, lamp, mat, path to the mosque, whisper line, ayah cards: `ep15/src/benda.js`
- Series helpers: `ep8/src/kit.js`, `ep9/src/props.js`, `ep13/src/benda.js` (RM1); hand rig: `ep7/src/hand.js`; character: `src/char.js`
- Timing: the voiceover (60 s) is unedited; only silences are lengthened (`S` in `audio/build_captions.py`) for the silent second in babak 1, the pause in babak 7, the 2 s hold in babak 9 and the QR code.
- Arabic text: `ep15/src/ayat.js`, copied by script from quran-json. The translation has no "(beritahu kepada mereka)" because babak 7 depends on it.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Tangan menadah, garis suara mengecil, semua bunyi berhenti |
| 2 Untuk siapa | 0:08–0:13 | Kamera berundur, seorang di atas sejadah |
| 3–5 Ayat 186 | 0:13–0:33 | Panel sama, tiga bahagian; lampu bertambah terang |
| 6 Katakanlah | 0:33–0:40 | Tiga kad (2:189, 2:215, 2:222), "qul" menyala |
| 7 Tiada "katakanlah" | 0:40–0:47 | Kad 2:186, ruang kosong; "Aku dekat" tanpa bunyi kesan |
| 8 Dua hala | 0:47–0:51 | Skrin terbahagi: berdoa / menyahut |
| 9 Soalan hari ini | 0:51–0:58 | Subuh di tingkap, bangun, buka pintu |
| 10 CTA | 0:58–1:15 | Jalan ke Masjid Saujana Impian, RM1, QR + akaun 9 saat |

Before publishing: the "Perlu disahkan" list in the storyboard is still open. QR code and account number are the ones used since EP1.

## Rebuild
```
python3 ep15/audio/transcribe.py        # only for a new voiceover
python3 ep15/audio/build_captions.py
node ep15/audio/export_cues.mjs         # audio/cues.json
python3 ep15/audio/build_audio.py
EP=ep15 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep15/` paths.
