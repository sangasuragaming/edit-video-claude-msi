# MSI — Tadabbur EP18: Surah Al-Mulk 30

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:51), same look and pipeline as EP5–EP17. One well from first to last: the bucket comes up empty in the hook, the water sinks out of reach in babak 5 and 9, and the bucket comes up full in babak 12. The Prophet ﷺ, Hajar and Ismail are not shown; only landscape, prints, birds, camels and objects.

- Final video: `ep18/out/MSI_EP18_Tadabbur_Surah_Al-Mulk_30.mp4`
- Scenes: `ep18/src/main.js`; well, bucket, cross-section, valley, spring, camels, stream, kitchen: `ep18/src/benda.js`
- Series helpers: `ep8/src/kit.js`, `ep9/src/props.js`, props of EP11–EP14; hand rig: `ep7/src/hand.js`
- Timing: the voiceover (103 s) is unedited; only the silences between babak are lengthened (`S` in `audio/build_captions.py`).
- Sound: no music in the hook; the music stops before the answer in babak 7; no recitation.
- Arabic text: `ep18/src/ayat.js`. Al-Mulk 30 and Az-Zumar 21 are copied by script from quran-json; the hadith is typed from the storyboard PDF.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:07 | Dari dalam telaga; timba turun, naik kosong, debu jatuh |
| 2 Al-Mulk 30 | 0:07–0:21 | Panel ayat di atas mulut telaga; “kering” dan “mengalir” diserlahkan |
| 3 Kemarau | 0:21–0:30 | Lembah gersang, tanah merekah, angin pasir |
| 4 Zamzam | 0:30–0:41 | Air memancar, burung, kafilah unta berhenti |
| 5 “Kering” | 0:41–0:49 | Keratan rentas: air turun, timba tidak sampai |
| 6 “Mengalir” | 0:49–0:55 | Anak air, dua tangan mencedok |
| 7 Jawapan | 0:55–1:04 | Gambar berhenti, langit luas, senyap sebelum jawapan |
| 8 Kemarau di Mekah | 1:04–1:12 | Jejak unta; telaga kering, pokok layu |
| 9 Az-Zumar 21 | 1:12–1:18 | Awan tanpa hujan, paras telaga turun |
| 10 Hadis | 1:18–1:27 | Mushaf di bawah lampu, kiraan 1–30 |
| 11 Amalan | 1:27–1:36 | Segelas air; tangan membuka mushaf |
| 12 CTA | 1:36–1:51 | Timba penuh, pantulan masjid, syiling RM1, QR + akaun 8 saat |

Before publishing: the "Perlu disahkan" list in the storyboard is still open. QR code and account number are the ones used since EP1. The mosque is the series model; no photo of the real building was supplied.

## Rebuild
```
python3 ep18/audio/transcribe.py        # only for a new voiceover
python3 ep18/audio/build_captions.py
node ep18/audio/export_cues.mjs         # audio/cues.json
python3 ep18/audio/build_audio.py
EP=ep18 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep18/` paths.
