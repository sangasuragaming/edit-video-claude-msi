# MSI — Tadabbur EP20: Surah Al-Mulk 23 (Pejam Tiga Saat)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:23), same look and pipeline as EP5–EP19. One golden line from first to last: a sound wave behind closed eyelids, then ear, eye and heart, the book, six lights on an empty prayer mat, and the mosque. Allah, the Prophet ﷺ and angels are not shown; no face is modelled.

- Final video: `ep20/out/EP20_Video_Al-Mulk-23_v1.mp4`
- Scenes: `ep20/src/main.js`; eyelids and wave, icons, niches, book and pop-up land, veranda, phone feed, mosque made of light: `ep20/src/benda.js`
- Series helpers: `src/char.js`, `ep8/src/kit.js`, `ep9/src/props.js`, phone of EP10, mushaf and rehal of EP11, prayer mat of EP15; hand rig: `ep7/src/hand.js`
- Timing: the voiceover (125 s) is unedited; only silences are lengthened (`S` in `audio/build_captions.py`): the closed-eyes pause to the 3 s of the storyboard, time to read the Arabic, and 8 s for the QR code.
- Sound: no recitation; almost silent while the eyes are closed; no effects under the ayah.
- Arabic text: `ep20/src/ayat.js`, copied by script from quran-json.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:18 | Kelopak tertutup, 3 · 2 · 1, gelombang suara; terbuka kepada cahaya pagi |
| 2 | 0:18–0:24 | Garis cahaya melukis telinga, mata, hati |
| 3 Ayat 23 | 0:24–0:39 | Teks Arab baris demi baris, kemudian makna |
| 4 At-Tabari | 0:39–0:52 | Tiga ceruk menyala, malap pada “sedikit sekali” |
| 5 An-Nasafi | 0:52–1:03 | Tiga aliran cahaya masuk ke buku |
| 6 | 1:03–1:15 | Gunung, laut dan bintang timbul dari buku |
| 7 Hadis | 1:15–1:42 | Matahari terbit, sendi menyala, enam cahaya bertemu pada sejadah |
| 8 | 1:42–1:55 | Telefon ditutup, mushaf dibuka, orang tua dibantu |
| 9 | 1:55–2:08 | Ibu jari berhenti; tiga cahaya bersatu |
| 10 CTA | 2:08–2:23 | Cahaya membentuk masjid, syiling RM1; QR + akaun 8 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open. The references of babak 4–6 are marked [PERLU SAH] there; the mark itself is not shown on screen. QR code and account number are the ones used since EP1.

## Rebuild
```
python3 ep20/audio/transcribe.py        # only for a new voiceover
python3 ep20/audio/build_captions.py
node ep20/audio/export_cues.mjs         # audio/cues.json
python3 ep20/audio/build_audio.py
EP=ep20 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep20/` paths.
