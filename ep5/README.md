# MSI — Tadabbur EP5: Surah Al-Mulk 1–5 (67:1-5)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:32), same look and pipeline as EP1–EP3.

- Final video: `ep5/out/MSI_EP5_Tadabbur_Surah_Al-Mulk_1-5.mp4`
- Scenes: `ep5/src/main.js`; voiceover: `ep5/audio/vo.mp3`
- Captions: script text aligned to whisper timings, `ep5/audio/build_captions.py`
- Ayat: `ep5/src/ayat.js`, from the `quran-json` package named in the storyboard. Its private tanwin code points
  (U+0657, U+065E, U+0656) are written as the standard U+08F0–U+08F2, otherwise Amiri draws the wrong marks.
- Music/SFX (procedural, royalty-free): `ep5/audio/build_audio.py`; softer while the ayat are read

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:05 | Watak pegang kertas soalan A / B, jam berdetik |
| 2 Ayat 1–2 | 0:05–0:19 | Ayat penuh + maksud; pokok layu dan tumbuh semula |
| 3 An-Nasafi | 0:19–0:29 | Pensel: A dipangkah, B ditanda |
| 4 Fudhail bin Iyadh | 0:29–0:38 | Kad ikhlas (hati) dan betul (tanda betul) |
| 5 Ayat 3–4 | 0:38–0:50 | Ayat penuh; tujuh lapisan langit terbentuk |
| 6 Al-Baghawi | 0:50–0:59 | Kanta pembesar 1×, 2×, 3× → Tiada retak |
| 7 Ayat 5 | 0:59–1:07 | Ayat penuh; bintang menyala satu demi satu |
| 8 Amalan hari ini | 1:07–1:18 | Menyusun selipar di masjid; kad Niat / Cara |
| 9 CTA | 1:18–1:32 | Cahaya bintang ke masjid → RM1 → QR + akaun |

Rebuild: as in `ep2/README.md`, with `EP=ep5` and `ep5/` paths.
