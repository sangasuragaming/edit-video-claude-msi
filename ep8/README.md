# MSI — Tadabbur EP8: Empat Lapis Hati (sadr, qalb, fu’ad, lubb)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:38), same look and pipeline as EP5–EP7. One continuous walk with a pelita through a rumah kampung; no faces, no depiction of prophets or angels.

- Final video: `ep8/out/MSI_EP8_Empat_Lapis_Hati.mp4`
- Scenes: `ep8/src/main.js` (one shared world for babak 1–16, series CTA for 17); series helpers: `ep8/src/kit.js`; hand rig: `ep7/src/hand.js`
- Voiceover: `ep8/audio/vo.mp3`, used untouched (it already has the storyboard's reading holds)
- Cues are looked up by spoken word (`CUE` in `main.js`); `audio/export_cues.mjs` hands them to the sound script
- Ayat and hadith text: `ep8/src/ayat.js`

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:09 | Tangan mengetuk dada; baju menjadi pintu pagar |
| 2 Empat perkataan | 0:09–0:18 | Pelita dinyalakan; empat ambang bercahaya |
| 3 Rumah kampung | 0:18–0:25 | Pelan dari atas: laman, rumah, bilik, peti |
| 4 Sadr | 0:25–0:33 | Ketuk pagar, masuk laman |
| 5 Az-Zumar 22 | 0:33–0:41 | Laluan batu menyala |
| 6 Doa Nabi Musa | 0:41–0:48 | Dinding batu menjauh, langit terbuka |
| 7 Qalb | 0:48–0:56 | Ketuk pintu rumah |
| 8 Al-Hujurat 7 | 0:56–1:04 | Tikar, langsir, ukiran menyala |
| 9 Berbolak-balik | 1:04–1:07 | Angin, daun tingkap berderap dua kali |
| 10 Seketul daging | 1:07–1:17 | Cahaya merebak ke setiap tingkap |
| 11 Fu’ad | 1:17–1:29 | Ketuk pintu bilik, api menyala |
| 12 An-Najm 11 | 1:29–1:37 | Tingkap ke langit malam, tanpa muzik |
| 13 Lubb | 1:37–1:53 | Ketuk dan buka peti |
| 14 Az-Zumar 9 | 1:53–2:06 | Cahaya peti jadi latar ayat |
| 15 Sampai lapisan mana? | 2:06–2:18 | Rumah tanpa bumbung; lapisan menyala satu demi satu |
| 16 Soalan | 2:18–2:24 | Subuh, menyapu laman |
| 17 CTA | 2:24–2:38 | RM1 ke tabung, pintu masjid terbuka, QR + akaun |

## Rebuild
```
python3 ep8/audio/transcribe.py        # only for a new voiceover
python3 ep8/audio/build_captions.py
node ep8/audio/export_cues.mjs         # audio/cues.json
python3 ep8/audio/build_audio.py
EP=ep8 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep8/` paths.
