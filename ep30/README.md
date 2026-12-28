# MSI — Tadabbur EP30: Sehelai Daun Malam Tadi (Al-An’am 6:59, At-Taubah 9:51)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:05), same look and pipeline as EP5–EP29. It plays as one shot: the camera follows a golden leaf from a housing estate at night into a bedroom at 3 a.m., through a storm, the desert and two counters, back to the bedroom at dawn, and on to Masjid Saujana Impian. The set changes only where the picture is dark, all sky, all light, or covered by the leaf.

- Final video: `ep30/out/EP30_Video_Al-Anam-6-59_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep30/out/EP30_Video_Al-Anam-6-59_v1_QR-siri.mp4`
- Camera, on-screen text and timeline: `src/main.js`; sky dome, camera paths, golden leaf, clouds: `src/langit.js`; estate, room, bag, storm, fire, footprints, counters: `src/benda.js`
- Mosque in the CTA: the 3D model supplied for this episode, `src/msi.js` (geometry unchanged, 18,085 triangles). Only the surroundings beyond its plot (grass, trees, hills, sky, birds) were added.
- Timing: the supplied voiceover (171.1 s) is unchanged. The five-second pause that babak 13 of the storyboard asks for was not in the recording, so the natural silence there is made 5 s longer; the infaq screen (~9 s) follows the last word. The final mix changes its level only, no compression.
- Sound: no recitation. Under the verses there is only the low music bed, about 30 dB below the voice.
- Arabic text: `src/ayat.js`; the verses are copied by script from quran-json, the kalimah of babak 8 from the storyboard. Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard.
- Allah, the prophets, the companions and angels are not shown: nobody is near the fire, the desert road has only footprints and lamps, and the man of the story has no face.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:09 | Daun emas terlerai dari dahan, melintasi tingkap yang gelap |
| 2 Al-An’am 6:59 (sebahagian) | 0:09–0:17 | Kamera mendongak ke langit; panel ayat |
| 3 Ibnu Kathir | 0:17–0:30 | Ribuan daun, pasir dan embun bergerak serentak; satu tingkap menyala |
| 4 Risau yang disimpan | 0:30–0:38 | Kamera masuk ke bilik jam 3 pagi, terus ke dalam beg |
| 5 Ribut | 0:38–0:48 | Kerja, Keluarga, Duit jatuh sebagai batu ke dalam beg |
| 6 At-Taubah 9:51 | 0:48–1:07 | Dua panel ayat; hujan reda dan awan terbuka |
| 7 Al-Baqarah 2:286 (sebahagian) | 1:07–1:15 | Dia berhenti, menarik nafas dan berdiri tegak |
| 8 Kalimah, al-Bukhari 4563 | 1:15–1:26 | Unggun besar di kejauhan, tiada manusia |
| 9 Al-Anbiya 21:69 | 1:26–1:35 | Api bertukar biru; embun di pasir |
| 10 Ali ‘Imran 3:173 (sebahagian) | 1:35–1:56 | Obor musuh di ufuk; tapak kaki dan pelita kecil makin terang |
| 11 Al-Wakil | 1:56–2:14 | Kaunter Tanah dan Mahkamah; dua lampu padam; mendongak ke langit |
| 12 Kaki melangkah | 2:14–2:25 | Tapak kaki di pasir menjadi langkah di jalan taman |
| 13 Satu amalan malam ini | 2:25–2:40 | Beg diletak di sisi sejadah; kalimah untuk dibaca sendiri, hening 5 saat dengan pemasa |
| 14 Apatah lagi anda | 2:40–2:45 | Subuh; daun kembali dan keluar ke cahaya |
| 15 CTA | 2:45–3:05 | Daun mendarat di hadapan anjung; seluruh MSI; RM1; skrin infaq ~9 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 3, 7, 10, 11 and 13, the labels of babak 8 and 10, the reference 3:172 in babak 12, and the final check of the Arabic text). Babak 10 shows the storyboard's wording “Cukuplah Allah untuk menolong kami”; the digital copy of Basmeih checked on quran.com has “Cukuplah untuk (menolong) kami”. The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep30/audio/transcribe.py        # only for a new voiceover
python3 ep30/audio/build_captions.py
node ep30/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep30/audio/export_cues.mjs         # audio/cues.json
python3 ep30/audio/build_audio.py
RANGE=0,176 EP=ep30 node render.mjs video 4            # keep the parts of each run apart
RANGE=176,185 EP=ep30 node render.mjs video 4          # infaq screen, empty slot
RANGE=176,185 Q='qr=1' EP=ep30 node render.mjs video 4 # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset medium -crf 21.5 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP30_Video_Al-Anam-6-59_v1.mp4
```
