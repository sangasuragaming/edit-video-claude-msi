# MSI — Tadabbur EP28: Satu Tanah, Tiga Ayat (Al-Ankabut 29:62–64)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:13), same look and pipeline as EP5–EP27. One piece of land runs through the whole episode in one unbroken shot: dry and cracked, rain, flowers, petals falling, then the road to the mosque. The horizon stays on the same line of the screen; only the weather, the light and what grows change. Allah, the Prophet ﷺ and angels are not shown: the mat is empty, no rider is seen, and babak 10 shows light only (no paradise, no animal). The three children of babak 9 are dark shapes without faces.

- Final video: `ep28/out/EP28_Video_Al-Ankabut-29-62-64_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep28/out/EP28_Video_Al-Ankabut-29-62-64_v1_QR-siri.mp4`
- Scenes, camera and weather timeline: `src/main.js`; land, soil section, seed, flowers, rain, sky: `src/tanah.js`; green plot, swing, wau, mat, tree, hoof marks, road, infaq seed: `src/benda.js`
- Mosque: modelled after the drawing on the mosque's own banner (`assets/raw/banner.png`), as in the series; no photo was supplied
- Timing: the approved voiceover (183.7 s) is laid down whole; no silence is added or cut. Only the infaq screen (~9 s) follows it. The final mix changes its level only, no compression.
- Sound: no recitation. Under the verses and the hadith there is only the low music bed, and in babak 5 the rain, about 30 dB below the voice.
- Arabic text: `src/ayat.js`, copied by script from quran-json. Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard.
- Mint captions mark the connecting sentences of babak 5 and 8, which are not part of the translation.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:10 | Tanah merekah dari atas; kamera turun ke dalam tanah, ada titik cahaya |
| 2 Lapang dan sempit | 0:10–0:18 | Tanah terbelah dua: jiran menghijau, tanah kita kering |
| 3 Al-Ankabut 29:62 | 0:18–0:33 | Malam; panel ayat dan terjemahan penuh |
| 4 Bukan bukti benci | 0:33–0:46 | Fajar; dua petak bercantum jadi satu tanah |
| 5 Al-Ankabut 29:63 | 0:46–1:18 | Awan, titisan pertama, hujan di belakang dua panel ayat |
| 6 Al-Qurtubi | 1:18–1:28 | Air meresap melalui rekahan ke arah titik cahaya |
| 7 Atacama | 1:28–1:41 | Cahaya itu ialah benih; tunas naik, seluruh tanah berbunga |
| 8 Al-Ankabut 29:64 | 1:41–2:06 | Kelopak gugur satu demi satu, petang; dua panel ayat |
| 9 An-Nasafi | 2:06–2:12 | Siluet kanak-kanak, wau, kemudian tinggal buaian berayun |
| 10 Al-Hayawan | 2:12–2:23 | Cahaya merebak dari garis ufuk |
| 11 Hadis at-Tirmizi 2377 | 2:23–2:41 | Tikar kosong, pokok rendang, kesan tapak datang dan pergi |
| 12 Satu nikmat | 2:41–2:56 | Malam; jalan bersambung selepas pokok; ruang kosong untuk komen |
| 13 CTA | 2:56–3:13 | Jalan sampai ke Masjid Saujana Impian; benih jatuh dan bertunas; RM1; skrin infaq ~9 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on the wording of babak 6 and babak 11, the “qila” of babak 4, the page numbers of An-Nasafi, and the final check of the Arabic text). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep28/audio/transcribe.py        # only for a new voiceover
python3 ep28/audio/build_captions.py
node ep28/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep28/audio/export_cues.mjs         # audio/cues.json
python3 ep28/audio/build_audio.py
EP=ep28 node render.mjs video 4
cd ep28/out && ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset medium -crf 21.5 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP28_Video_Al-Ankabut-29-62-64_v1.mp4
# the parts (crf 17) come to 170 MB because of the rain and the petals, so the video is encoded once more to stay under 100 MB
# QR-siri version: keep the parts, render RANGE=183,192.7 Q='qr=1' EP=ep28, cut the last part at 183 s, join and mux the same way
```
