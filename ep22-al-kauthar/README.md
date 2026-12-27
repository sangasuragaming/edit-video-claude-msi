# MSI — Tadabbur EP22: Surah Al-Kauthar 1-3 (Nama yang Cuba Dipadam)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:21), same look and pipeline as EP5–EP22. A name they said would be forgotten turns to dust, comes back and is called around the earth. A golden thread, nearly cut in babak 2, is whole again in babak 6: the mockery is what falls. Allah and the Prophet ﷺ are not shown; the river of light is abstract, not a picture of paradise; the congregation is seen from behind.

**Episode number:** the storyboard calls this Ep22, but `ep22/` is already Al-Mulk 25. This folder has its own name so nothing is overwritten. `Q='episod=23'` renders the same video with EPISOD 23 on the brand chip.

- Final video: `ep22-al-kauthar/out/EP22_Video_Al-Kauthar-1-3_v1.mp4`
- Scenes: `src/main.js`; name in dust, azan rings, desert, thread, speech bubbles, river, mihrab, congregation, mosque: `src/benda.js`
- Series helpers: globe of EP11, prayer mat of EP15
- Mosque: modelled after the drawing on the mosque's own banner (`assets/raw/banner.png`)
- Timing: the supplied voiceover (72 s) is laid down whole; no silence is added or cut. Only the QR screen (~9 s) follows it. The final mix changes its level only, no compression.
- Sound: no recitation, no imitation of the azan; no effects under the verses, except the cut strings on “dialah yang terputus”.
- Arabic text: `src/ayat.js`, copied by script from quran-json.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Nama menjadi debu, kembali bersinar; gelombang cahaya azan dari Makkah merentas bumi |
| 2 Sebab turun | 0:08–0:20 | Malam padang pasir; buih kata gelap membebani benang emas, dua helai putus |
| 3 Ayat 1 | 0:20–0:24 | Fajar menyingsing, panel ayat dalam cahaya emas |
| 4 Al-Kauthar | 0:24–0:36 | Sungai cahaya abstrak, tiga kad |
| 5 Ayat 2 | 0:36–0:48 | Sejadah menghadap cahaya mihrab |
| 6 Ayat 3 | 0:48–0:52 | Tali buih terputus, buih pecah dan hilang; benang utuh semula |
| 7 Tadabbur | 0:52–1:05 | Jemaah dari belakang berjalan ke masjid waktu subuh |
| 8 CTA | 1:05–1:21 | Masjid Saujana Impian waktu pagi, RM1; QR + akaun ~9 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open. The storyboard marks QR and account as [MENUNGGU DARIPADA MSI]; the ones shown are from the mosque's banner, used since EP1, and need MSI's confirmation.

## Rebuild
```
python3 ep22-al-kauthar/audio/transcribe.py        # only for a new voiceover
python3 ep22-al-kauthar/audio/build_captions.py
node ep22-al-kauthar/audio/export_cues.mjs         # audio/cues.json
python3 ep22-al-kauthar/audio/build_audio.py
EP=ep22-al-kauthar node render.mjs video 4
cd ep22-al-kauthar/out && ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a -c:v copy \
  -af volume=-2.4dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP22_Video_Al-Kauthar-1-3_v1.mp4
```
