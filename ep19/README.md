# MSI — Tadabbur EP19: Surah At-Takathur 1–5

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:51), same look and pipeline as EP5–EP18. One trolley from first to last: full in the hook, left outside the fence in babak 4, looked at again in babak 9. The Prophet ﷺ is not shown; babak 4 shows only grass, plain markers and a path into the light.

- Final video: `ep19/out/MSI_EP19_Tadabbur_Surah_At-Takathur_1-5.mp4`
- Scenes: `ep19/src/main.js`; trolley, goods, supermarket, boxes, path, bell, "?" box, plate/shirt/coin: `ep19/src/benda.js`
- Series helpers: `src/char.js`, `ep8/src/kit.js`, `ep9/src/props.js`; prayer mat of EP15; hand rig: `ep7/src/hand.js`
- Timing: the voiceover (98.6 s) is unedited; only silences are lengthened (`S` in `audio/build_captions.py`): about 2 s after each ayah, and a pause before "Kerana hati kita mudah lupa" so it is not heard as Al-Mawardi's words (his source label leaves the screen there too).
- Sound: no recitation; shop sounds stop when the ayah panel appears and return quietly in babak 9.
- Arabic text: `ep19/src/ayat.js`, copied by script from quran-json.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:07 | Dua troli; watak menoleh ke troli sebelah yang lebih tinggi |
| 2 Ayat 1–2 | 0:07–0:18 | Panel ayat; barang terus jatuh ke dalam troli |
| 3 At-Tabari | 0:18–0:27 | Timbunan kotak menutup sejadah |
| 4 Ziarah | 0:27–0:39 | Troli di luar pagar, jalan menuju cahaya |
| 5 Ayat 3–4 | 0:39–0:50 | “Kalla” menyala, kali kedua lebih terang |
| 6 Al-Mawardi | 0:50–0:59 | Loceng dua kali; watak berhenti dan menoleh |
| 7 Ayat 5 | 0:59–1:13 | Kotak “?” terbuka pada “Nescaya” |
| 8 Hadis | 1:13–1:27 | Pinggan kosong, baju lusuh, sedekah bercahaya |
| 9 Amalan | 1:27–1:35 | Barang diletak semula, tidak menoleh ke sebelah |
| 10 CTA | 1:35–1:51 | Syiling RM1, tabung, masjid; QR + akaun 8 saat |

Before publishing: the "Perlu disahkan" list in the storyboard is still open. QR code and account number are the ones used since EP1. The mosque is the series model; no photo of the real building was supplied.

## Rebuild
```
python3 ep19/audio/transcribe.py        # only for a new voiceover
python3 ep19/audio/build_captions.py
node ep19/audio/export_cues.mjs         # audio/cues.json
python3 ep19/audio/build_audio.py
EP=ep19 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep19/` paths.
