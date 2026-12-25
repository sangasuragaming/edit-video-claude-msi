# MSI — Tadabbur EP13: Air atau Bayangan (An-Nur 39, Al-Furqan 23)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:41), same look and pipeline as EP5–EP12. One journey on one road: noon highway, desert, a fork at dusk, the wudu tap, the mosque at Maghrib. Whatever looks like water is a mirage until babak 13, the first real water in the video. No faces, no depiction of the hereafter (babak 6 is a dark screen with text). Road, sack, icons and tap are creative images, not tafsir.

- Final video: `ep13/out/MSI_EP13_Tadabbur_Air_atau_Bayangan.mp4`
- Scenes: `ep13/src/main.js`; mirage, road, car, cockpit, desert, cracked ground, sack, tracks: `ep13/src/benda.js`
- Series helpers: `ep8/src/kit.js`, `ep9/src/props.js`, `ep10/src/benda.js`, `ep11/src/benda.js`, `ep12/src/benda.js`; hand rig: `ep7/src/hand.js`
- Timing: the voiceover (68.5 s) is unedited; only the silences between babak are lengthened (`audio/build_captions.py`) so the holds in the storyboard are kept.
- Arabic text: `ep13/src/ayat.js`. It is shown in full and is not labelled "Maksud ayat": the voiceover is a short explanation, not a translation.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:09 | Lebuh raya tengah hari, "air" di hujung jalan; kereta perlahan, berhenti |
| 2 Tar kering | 0:09–0:15 | Enjin mati, tangan menyentuh jalan |
| 3 An-Nur 39 | 0:15–0:25 | Jalan menjadi padang pasir; panel ayat, tahan 4 saat |
| 4 Orang yang dahaga | 0:25–0:32 | Botol kosong, tapak kaki makin laju, tanah retak |
| 5 Kata Ibnu Kathir | 0:32–0:38 | Guni diisi tiga kali |
| 6 Tiada yang diterima | 0:38–0:45 | Skrin gelap, muzik berhenti, tahan 3 saat |
| 7 Dua sebab | 0:45–0:52 | Dua jejak tayar dipadam angin satu demi satu |
| 8 Al-Furqan 23 | 0:52–1:01 | Guni dibuka, debu berterbangan; panel ayat, tahan 4 saat |
| 9 Untuk kita juga | 1:01–1:06 | Kembali memandu, cermin pandang belakang |
| 10 Pujian, angka, tontonan | 1:06–1:09 | Tiga ikon dan pantulannya, makin jauh |
| 11 Simpang | 1:09–1:12 | Lampu isyarat berdetik |
| 12 Dua soalan | 1:12–1:20 | Untuk siapa? Ikut cara siapa? Tahan 4 saat |
| 13 Air sebenar | 1:20–1:25 | Paip wuduk |
| 14 CTA | 1:25–1:41 | Masjid waktu Maghrib, RM1, QR + akaun |

Before publishing: the "Perlu disahkan" list in the storyboard still needs an ustaz.

## Rebuild
```
python3 ep13/audio/transcribe.py        # only for a new voiceover
python3 ep13/audio/build_captions.py
node ep13/audio/export_cues.mjs         # audio/cues.json
python3 ep13/audio/build_audio.py
EP=ep13 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep13/` paths.
