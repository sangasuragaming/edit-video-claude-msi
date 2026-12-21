# MSI — Tadabbur EP2: Penjagaan Allah buat Ashabul Kahfi (Al-Kahfi 18:17-21)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:13), same look and pipeline as EP1.

- Final video: `ep2/out/MSI_EP2_Penjagaan_Allah_Ashabul_Kahfi.mp4`
- Scenes: `ep2/src/main.js` (reuses `src/lib.js`, `src/char.js`, `src/three.module.min.js` and `assets/`)
- Voiceover: `ep2/audio/vo.mp3` (ElevenLabs). Word timings: `ep2/audio/transcribe.py` (faster-whisper) → `words_whisper.json`
- Captions: `ep2/audio/build_captions.py` → `ep2/src/captions.js`
- Music/SFX bed (procedural, royalty-free) + VO mix: `ep2/audio/build_audio.py`

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:03 | Pelita "iman" ditiup angin malam, api stabil pada "jaga kita" |
| 2 Ayat 17 | 0:03–0:11 | Teks Arab + karaoke; diorama gua, sinar pagi ke kanan, petang ke kiri |
| 3 Ruang lapang | 0:11–0:18 | Keratan rentas gua, angin masuk, sinar terhenti di bibir gua |
| 4 Ayat 18 | 0:18–0:29 | Pemuda berselimut (tanpa wajah, bilangan kabur), jam pasir, anjing |
| 5 Ayat 19 | 0:29–0:44 | Siluet pemuda ke bandar, pasar, أزكى → halal |
| 6 Ayat 21 | 0:44–0:51 | Kitab di rehal, cahaya ke tingkap rumah dari tengah ke tepi |
| 7 Refleksi | 0:51–0:58 | Gerai makan moden, semak halal, terima kasih; pelita iman menyala |
| 8 CTA | 0:58–1:13 | Ilmu mengalir → infaq RM1, QR + akaun kekal ~8 saat |

## Rebuild
```
python3 ep2/audio/build_captions.py
python3 ep2/audio/build_audio.py
EP=ep2 node render.mjs stills 5 22 40    # preview frames -> ep2/out/stills
EP=ep2 node render.mjs video 4            # renders ep2/out/part_*.mp4
cd ep2/out && ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart \
  MSI_EP2_Penjagaan_Allah_Ashabul_Kahfi.mp4
```
`render.mjs` needs `playwright` resolvable from the repo (e.g. `ln -s <global>/playwright node_modules/playwright`).
