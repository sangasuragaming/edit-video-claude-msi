# MSI — Tadabbur EP21: Surah Al-Fatihah 1-7 (Bacaan yang Ada Jawapannya)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:48), same look and pipeline as EP5–EP20. A dialogue in prayer: the verse above, a line of light, the answer of the hadith below. The answers are text only; nothing pictures them. Allah, the Prophet ﷺ and angels are not shown; no face is modelled.

- Final video: `ep21/out/EP21_Video_Al-Fatihah-1-7_v1.mp4`
- Scenes: `ep21/src/main.js`; room before dawn, ayah markers, 17 lanterns, garden, horizon, sujud, path: `ep21/src/benda.js`
- Series helpers: `ep8/src/kit.js`, `ep9/src/props.js`, mushaf and rehal of EP11, prayer mat of EP15, book, morning land and mosque of light of EP20
- Timing: the voiceover (94 s) is unedited; only silences are lengthened (`S` in `audio/build_captions.py`): the stop in babak 1, the pause between verse and answer, and time for the QR code.
- Sound: no recitation; everything stops on “berhenti”; no effects while a verse is spoken.
- Arabic text: `ep21/src/ayat.js`, copied by script from quran-json. Verse 1:1 is not in the answer scenes, as the storyboard explains.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:09 | Sejadah dalam cahaya subuh; semua gerakan berhenti pada “berhenti” |
| 2 | 0:09–0:15 | 17 pelita menyala ikut lima waktu, langit subuh ke malam |
| 3 Hadis | 0:15–0:27 | Kitab terbuka; garis cahaya membahagi skrin |
| 4 Ayat 2 | 0:27–0:36 | Matahari terbit; kad jawapan emas selepas jeda |
| 5 Ayat 3 | 0:36–0:45 | Hujan lembut di kebun |
| 6 Ayat 4 | 0:45–0:53 | Ufuk luas dan sunyi |
| 7 Ayat 5 | 0:53–1:07 | Garis pembahagi bersinar, siluet orang sujud |
| 8 Ayat 6–7 | 1:07–1:24 | Satu jalan lurus bercahaya |
| 9 Renungan | 1:24–1:34 | Kembali ke sejadah; tujuh penanda ayat menyala perlahan |
| 10 CTA | 1:34–1:48 | Cahaya membentuk masjid, RM1; QR + akaun ~10 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open. QR code and account number are the ones used since EP1.

## Rebuild
```
python3 ep21/audio/transcribe.py        # only for a new voiceover
python3 ep21/audio/build_captions.py
node ep21/audio/export_cues.mjs         # audio/cues.json
python3 ep21/audio/build_audio.py
EP=ep21 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep21/` paths.
