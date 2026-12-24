# MSI — Tadabbur EP11: Surah Al-Kahfi 1 (18:1)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:50), same look and pipeline as EP5–EP10. Two glowing lines carry the story: white is the true path, orange has drifted by one degree. No airline livery, no emergency, no faces, no depiction of the Prophet or of Dajjal.

- Final video: `ep11/out/MSI_EP11_Tadabbur_Surah_Al-Kahfi_1.mp4`
- Scenes: `ep11/src/main.js`; lines, aeroplane, cabin, map, mushaf, earth, radar: `ep11/src/benda.js`; land mask: `ep11/src/dunia.js` (Natural Earth, public domain)
- Series helpers: `ep8/src/kit.js`, `ep9/src/props.js`, `ep10/src/benda.js`; hand rig: `ep7/src/hand.js`
- Timing: the voiceover (85 s) is unedited; only the silences between babak are lengthened to the storyboard times (`S` in `audio/build_captions.py`). Babak 13 starts 1.5 s later than the storyboard so the hadith can hold for 3 s.
- Ayat and hadith text: `ep11/src/ayat.js`

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:05 | Kapal terbang dari atas, garis jingga beralih 1° |
| 2 Dalam kabin | 0:05–0:09 | Air dalam cawan langsung tidak bergerak |
| 3 Seratus kilometer | 0:09–0:15 | Peta, pembilang 0 → 100 km, tersasar 1.7 km |
| 4 Makin jauh | 0:15–0:22 | Kapal memecut, garis putih keluar skrin, enjin senyap |
| 5 Pembuka ayat | 0:22–0:26 | Mushaf di atas rehal, garis putih kembali |
| 6 Al-Kahfi 1 | 0:26–0:37 | Panel ayat penuh, ‘iwaja warna emas |
| 7 Nikmat paling besar | 0:37–0:45 | Cahaya merebak ke seluruh bumi |
| 8 Bengkok yang tak nampak | 0:45–0:56 | Kayu bengkok / dua garis 1° |
| 9 Hidup yang senget | 0:56–1:04 | Radar → jejak kaki di pasir |
| 10 Pujian dan kata orang | 1:04–1:13 | Tanda suka menolak garis jingga |
| 11 Ukur dengan satu ayat | 1:13–1:22 | Telefon terbalik, mushaf dibuka, garis bertemu |
| 12 Sepuluh ayat awal | 1:22–1:34 | Sepuluh lampu landasan, hadis Muslim 809 |
| 13 CTA | 1:34–1:50 | Landasan ke masjid, syiling RM1, QR + akaun |

Before publishing: the "Perlu disahkan" list in the storyboard still needs an ustaz.

## Rebuild
```
python3 ep11/audio/transcribe.py        # only for a new voiceover
python3 ep11/audio/build_captions.py
node ep11/audio/export_cues.mjs         # audio/cues.json
python3 ep11/audio/build_audio.py
EP=ep11 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep11/` paths.
