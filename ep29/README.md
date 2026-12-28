# MSI — Tadabbur EP29: Resit Hidup Hari Ini (Al-Baqarah 2:61, Ibrahim 14:7)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:24), same look and pipeline as EP5–EP28. One paper receipt runs through the whole episode: it prints from a phone, fills a room, rolls into a spyglass, folds into stairs, becomes a thank-you card, and at the end its blank side rolls out into the lit road to Masjid Saujana Impian. Verses and hadith are always on their own panel, never printed on the receipt. Allah, the prophets and angels are not shown: no silhouette of Nabi Musa, nobody in the sea or the desert, and the characters have no face.

- Final video: `ep29/out/EP29_Video_Al-Baqarah-2-61_Ibrahim-14-7_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep29/out/EP29_Video_Al-Baqarah-2-61_Ibrahim-14-7_v1_QR-siri.mp4`
- Scenes, camera, on-screen text and timeline: `src/main.js`; receipt, phone, sea, desert, plants, trays, stairs, lamps, mosque yard: `src/benda.js`
- Mosque (babak 9–15): the series' own low-poly 3D MSI, `masjidMSI()` in `ep22-al-kauthar/src/benda.js`, modelled after the drawing on the mosque's banner. In the CTA it stays in the picture under the infaq slot.
- Timing: the supplied voiceover (194.9 s) is laid down whole; no silence is added or cut. Only the infaq screen (~9 s) follows it. The final mix changes its level only, no compression.
- Sound: no recitation. Under the verses and the hadith there is only the low music bed (small soft sounds when a plant or a lamp appears), about 30 dB below the voice.
- Arabic text: `src/ayat.js`; the verses are copied by script from quran-json, the hadith from the storyboard. Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard.
- Mint captions mark the creative sentences at the end of babak 10 and 11, which are not part of the hadith.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:10 | Pagi di taman perumahan; resit keluar dari telefon sebaris demi sebaris, tersekat pada “lambat” |
| 2 Rasa berhak | 0:10–0:18 | Resit memenuhi bilik; watak hanya memandang satu baris merah |
| 3 Bani Israil | 0:18–0:27 | Laut terbelah dengan laluan kosong; Mann pada pokok dan burung puyuh di padang pasir |
| 4 Al-Baqarah 2:61 (sebahagian) | 0:27–0:59 | Tiga panel ayat; lima tanaman tumbuh ikut sebutan |
| 5 Ibnu Kathir | 0:59–1:09 | Dua dulang; dulang Mann dan Salwa penuh tetapi semakin malap |
| 6 Kajian 2022 | 1:09–1:17 | Resit bergulung jadi teropong, dilihat terbalik, kemudian terbuka |
| 7 Sahih Muslim 2963 | 1:17–1:34 | Resit berlipat jadi tangga; kamera mendongak ke rumah besar |
| 8 Ibnu Jarir | 1:34–1:44 | Kamera turun ke bakul di anak tangga yang sama |
| 9 Sahih al-Bukhari 6464 | 1:44–1:58 | Senja; tujuh lampu kecil menyala satu demi satu |
| 10 Sahih al-Bukhari 6463 | 1:58–2:13 | Cahaya lembut; borang TUNTUTAN terlipat jadi kad TERIMA KASIH |
| 11 Sunan Abi Daud 4811 | 2:13–2:25 | Penghantar babak 1 sampai di MSI; air dan kad dihulurkan |
| 12 Ibrahim 14:7 | 2:25–2:45 | Langit malam berbintang; dua panel ayat |
| 13 Ibnu Kathir | 2:45–2:53 | Satu lampu menyalakan lampu di sebelahnya sampai seluruh jalan terang |
| 14 Tukar soalan | 2:53–3:08 | Resit diterbalikkan; belakangnya kosong, satu baris untuk diisi |
| 15 CTA | 3:08–3:24 | Resit kosong terbentang jadi jalan ke Masjid Saujana Impian waktu malam; RM1; skrin infaq ~9 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 5, 10 and 13; also babak 1, 4, 7, 8, 9, 11, 12, 14, 15 and the final check of the Arabic text). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep29/audio/transcribe.py        # only for a new voiceover
python3 ep29/audio/build_captions.py
node ep29/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep29/audio/export_cues.mjs         # audio/cues.json
python3 ep29/audio/build_audio.py
RANGE=0,195 EP=ep29 node render.mjs video 4            # keep the parts of each run apart
RANGE=195,203.9 EP=ep29 node render.mjs video 4        # infaq screen, empty slot
RANGE=195,203.9 Q='qr=1' EP=ep29 node render.mjs video 4   # infaq screen, series QR
# list the parts in order in parts.txt, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset medium -crf 21.5 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP29_Video_Al-Baqarah-2-61_Ibrahim-14-7_v1.mp4
```
