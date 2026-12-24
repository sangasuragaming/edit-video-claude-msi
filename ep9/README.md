# MSI — Tadabbur EP9: Surah At-Tahrim 6–8 (66:6-8)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:28), same look and pipeline as EP5–EP8. One terrace house from 3 am to subuh; no faces, no house fire, no depiction of angels, hellfire or the companions.

- Final video: `ep9/out/MSI_EP9_Tadabbur_Surah_At-Tahrim_6-8.mp4`
- Scenes: `ep9/src/main.js`; clocks, window, doors, bed: `ep9/src/props.js`; series helpers: `ep8/src/kit.js`; hand rig: `ep7/src/hand.js`
- Timing: `ep9/audio/build_captions.py` aligns the script to whisper timings and adds the storyboard's reading holds as silence between babak (2:04 → 2:28, no word changed)
- Cues are looked up by spoken word (`CUE` in `main.js`); `audio/export_cues.mjs` hands them to the sound script
- Ayat text: `ep9/src/ayat.js`, from the `quran-json` package named in the storyboard

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:10 | Jam 3:00, asap di bawah pintu, turun katil, koridor, tangan di bahu anak |
| 2 Kunci pintu | 0:10–0:18 | Selak, mangga, pagar; pintu bilik anak renggang |
| 3 At-Tahrim 6 | 0:18–0:32 | Koridor malap, panel ayat |
| 4 Penjaga neraka | 0:32–0:41 | Latar hitam, teks sahaja |
| 5 Ajar dan didik | 0:41–0:47 | Lampu meja, dua jari pada baris yang sama |
| 6 Suruh dan larang | 0:47–0:53 | Dua sejadah; telefon ditelangkupkan |
| 7 At-Tahrim 7 | 0:53–1:04 | Jarum saat berhenti |
| 8 Peluangnya sekarang | 1:04–1:10 | Jarum bergerak semula, langit biru gelap |
| 9 At-Tahrim 8 | 1:10–1:26 | Pili dibuka, air wuduk |
| 10 Susu yang diperah | 1:26–1:38 | Baldi keluli, titisan terakhir |
| 11 Cahaya mereka | 1:38–1:49 | Cahaya di depan dan kanan |
| 12 Doa | 1:49–2:01 | Cahaya memenuhi skrin |
| 13 Bermula dengan diri | 2:01–2:08 | Lampu koridor menyala satu demi satu |
| 14 Soalan untuk esok | 2:08–2:14 | Jam 6:00, sudut sama seperti hook |
| 15 CTA | 2:14–2:28 | Syiling RM1, pintu terbuka ke masjid, QR + akaun |

Before publishing: the "Perlu disahkan" list in the storyboard (translations in babak 7, 9, 11, 12; the source labels in babak 5, 6 and 10) still needs an ustaz.

## Rebuild
```
python3 ep9/audio/transcribe.py        # only for a new voiceover
python3 ep9/audio/build_captions.py
node ep9/audio/export_cues.mjs         # audio/cues.json
python3 ep9/audio/build_audio.py
EP=ep9 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep9/` paths.
