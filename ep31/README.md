# MSI — Tadabbur EP31: Kiraan di Meja Makan (Al-Isra’ 17:31, Al-An’am 6:151)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:23), same look and pipeline as EP5–EP30. One house, one night, one sheet of paper: it begins as a list of deductions (Sewa −, Bil −, Dapur −, Anak −) and ends as a list of names and prayers on the fridge. Babak 14 returns to the camera angle of babak 1, now in the morning and with four people at the four plates.

- Final video: `ep31/out/EP31_Video_Al-Isra-17-31_Al-Anam-6-151_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep31/out/EP31_Video_Al-Isra-17-31_Al-Anam-6-151_v1_QR-siri.mp4`
- Camera, on-screen text and timeline: `src/main.js`; kitchen, bedroom, prayer room, rice bin, cards, lamp: `src/benda.js`; the family: `src/orang.js`
- Mosque in the CTA: the MSI 3D model of EP30, unchanged.
- Timing: the supplied voiceover is unchanged. The file is the approved take without its lengthened pauses (3:05 instead of 3:17), so silence was added between the babak to reach the approved start times, including the four quiet seconds of babak 13 (2:46.4–2:50.5). The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: no recitation. Under the verses and the hadith there is only the low music bed.
- Arabic text: `src/ayat.js`; the verses are copied by script from quran-json, the hadith from the storyboard. Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard.
- Allah, the prophets, the companions and angels are not shown: the desert of babak 3 has one far tent and nobody in it, the hadith is shown over an oil lamp.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:11 | Dompet di atas meja; empat pinggan menyala ikut kiraan. Cukup ke? |
| 2 Bila duit sempit | 0:11–0:20 | Kertas Sewa −, Bil −, Dapur −, Anak −; adik berundur dari muka pintu |
| 3 Qatadah, At-Tabari 17:31 | 0:20–0:30 | Garisan kertas menjadi padang pasir malam; sebuah khemah jauh, tiada manusia |
| 4 Al-Isra’ 17:31 (penuh) | 0:30–0:47 | Dua panel ayat di langit kosong; dua lafaz diserlahkan emas |
| 5 Susunan lafaz | 0:47–0:56 | 1 mereka, 2 kamu |
| 6 Ibnu Kathir 6:151 | 0:56–1:10 | Mangkuk kecil adik berasap di bawah lampu |
| 7 Al-An’am 6:151 (sebahagian) | 1:10–1:27 | Tong beras tinggal segenggam, kemudian panel ayat |
| 8 Ibnu Kathir 6:151, rumusan | 1:27–1:50 | Dua kad di atas meja; nombor 1 dan 2 bertukar tempat |
| 9 Ibnu Kathir 17:31 | 1:50–2:02 | Ayah menyelimutkan adik, kemudian duduk di tepi katil |
| 10 Al-Bukhari 2896 | 2:02–2:18 | Pelita di atas rak kayu |
| 11 Di rumah kita | 2:18–2:30 | Adik mengeja; nenek ke sejadah dan menadah tangan; ayah ternampak dari pintu |
| 12 Usaha tetap jalan | 2:30–2:38 | Baris “Anak −” dipadam |
| 13 Amalan malam ini | 2:38–2:50 | Kertas Nama dan Doa; kad kosong 4 saat dengan pemasa |
| 14 Penutup | 2:50–3:00 | Pagi, empat orang di empat pinggan; 4 amanah |
| 15 CTA | 3:00–3:23 | Keluarga ke halaman MSI; tangan adik memasukkan RM1; seluruh masjid; skrin infaq |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 3, 4, 6, 7, 8, 9, 10, 11, 13 and 14). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep31/audio/transcribe.py        # only for a new voiceover
python3 ep31/audio/build_captions.py
node ep31/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep31/audio/export_cues.mjs         # audio/cues.json
python3 ep31/audio/build_audio.py
EP=ep31 node render.mjs video 4                        # empty slot; keep the parts of each run apart
RANGE=195,203.5 Q='qr=1' EP=ep31 node render.mjs video 4 # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset medium -crf 21.5 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP31_Video_Al-Isra-17-31_Al-Anam-6-151_v1.mp4
```
