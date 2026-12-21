# MSI — Tadabbur EP1: Bersama kesulitan ada kemudahan

Low-poly 3D vertical explainer video (1080×1920, 30 fps, 1:41) for Masjid Saujana Impian.

- Final video: `out/MSI_EP1_Bersama_Kesulitan_Ada_Kemudahan.mp4`
- Scenes (three.js, low-poly): `src/main.js`, helpers `src/lib.js`, overlay styles `src/index.html`
- Captions from voiceover word timings: `audio/build_captions.py` → `src/captions.js`
- Music/SFX bed (procedural, royalty-free) + VO mix: `audio/build_audio.py`

## Rebuild
```
python3 audio/build_captions.py
python3 audio/build_audio.py
node render.mjs stills 12 30 95      # preview frames -> out/stills
node render.mjs video 4               # renders out/part_*.mp4
cd out && ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart \
  MSI_EP1_Bersama_Kesulitan_Ada_Kemudahan.mp4
```
