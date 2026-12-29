# MSI — Tadabbur EP32: Sebutir Nasi (‘Abasa 80:24–32)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:12), same look and pipeline as EP5–EP31. One grain of rice, golden, is followed backwards (spoon, pot, paddy field, bare soil, rain) and then forwards again in the order of the verses. A player bar at the bottom shows ❚❚, ◀◀ and ▶; while it shows ◀◀ the world really runs backwards: steam sinks, rice shrinks to seedlings, rain climbs.

- Final video: `ep32/out/EP32_Video_Abasa-80-24-32_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep32/out/EP32_Video_Abasa-80-24-32_v1_QR-siri.mp4`
- Cameras, on-screen text and timeline: `src/main.js`; the grain, spoon, plate, pot, glass, phone, diorama of soil and everything that grows on it: `src/benda.js`; the paddy field is EP10's, the sky dome is EP30's.
- Three sets: the open hut above the field (babak 1, 2, 4, 11–14), the round diorama (2, 3, 5–10) and MSI on a diorama of its own (15), never beside the field. The set changes only behind steam, plain sky or light.
- Mosque in the CTA: the MSI 3D model of EP30, geometry unchanged; it only rises from the ground.
- Timing: taken from the supplied voiceover, which is unchanged. The recording has no gap for “[Senyap 3 saat]”, so 3.0 s of silence were added after “tiga saat.” (2:41.3–2:44.3). The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: rain, wind and the rewind effect only, no music and no recitation, as the storyboard asks.
- Arabic text: `src/ayat.js`, copied by script from quran-json. Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard.
- Allah, the prophets and angels are not shown. Babak 10 shows land only: no graves, bones or bodies. Babak 12 shows a plate and a glass.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:09 | Butir emas di atas sudu; bar masa berhenti, kemudian ◀◀ menyala |
| 2 Putar balik | 0:09–0:18 | Sudu, periuk, sawah kuning, hijau, anak padi, tanah kosong, hujan naik ke awan |
| 3 ‘Abasa 80:24 | 0:18–0:30 | Panel ayat di langit senja; طَعَامِهِۦٓ menyala emas |
| 4 Al-Qurtubi 80:24 | 0:30–0:47 | Telefon mengambil gambar pinggan, kemudian pergi; tinggal pinggan dan cahaya |
| 5 ‘Abasa 80:25–26 | 0:47–1:01 | ▶; hujan pada ayat 25, tanah merekah pada ayat 26 |
| 6 Ibnu Kathir 80:26 | 1:01–1:17 | Keratan rentas: titisan air sampai ke biji emas, biji bercambah |
| 7 Pucuk | 1:17–1:25 | Kamera separas tanah; pucuk menolak serpihan tanah |
| 8 ‘Abasa 80:27–32 | 1:25–1:45 | Satu ayat setiap kali; diorama dipenuhi satu demi satu |
| 9 Biji-bijian | 1:45–1:51 | Kembali ke tangkai padi; butir di hujungnya bersinar |
| 10 Ibnu Kathir 80:24 | 1:51–2:10 | Tanah tandus kelabu ditimpa hujan, kemudian hijau semula |
| 11 Dua berita | 2:10–2:19 | Subuh di atas sawah |
| 12 Muslim 2734 | 2:19–2:35 | Pinggan nasi dan segelas air di atas tikar |
| 13 Amalan | 2:35–2:51 | Telefon terbalik; 3 · 2 · 1, pinggan memantulkan hujan dan sawah |
| 14 Penutup | 2:51–2:57 | Sudu babak 1, kini kosong; cahaya emas masih ada |
| 15 CTA | 2:57–3:12 | Biji emas ditanam, diorama berpusing, MSI timbul; skrin infaq |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 3, 4, 6, 8, 9, 10, 11, 12 and 13). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep32/audio/transcribe.py        # only for a new voiceover
python3 ep32/audio/build_captions.py
node ep32/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep32/audio/export_cues.mjs         # audio/cues.json
python3 ep32/audio/build_audio.py
EP=ep32 node render.mjs video 4                        # empty slot; keep the parts of each run apart
RANGE=184,192.6 Q='qr=1' EP=ep32 node render.mjs video 4 # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP32_Video_Abasa-80-24-32_v1.mp4
```
CRF 24 instead of the usual 21.5 keeps the file under GitHub's 100 MB: the moving rice leaves need many bits.
Check the finished film for single broken frames (the software renderer once drew a floor board across the picture at 2:42.8; the boards are hidden there now).
