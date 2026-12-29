# MSI — Tadabbur EP33: Goncang pokok itu (At-Taghabun 64:11, Maryam 19:23–25)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:40), same look and pipeline as EP5–EP32. One round diorama and one tree, from dusk to the next morning. The coconut palm of babak 1 becomes a date palm, and every shake is shown with a ring of gold light at the foot of the trunk.

- Final video: `ep33/out/EP33_Video_At-Taghabun-64-11_Maryam-19-23-25_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep33/out/EP33_Video_At-Taghabun-64-11_Maryam-19-23-25_v1_QR-siri.mp4`
- Cameras, on-screen text and timeline: `src/main.js`; the ground, both palms, yard, stream, path, lantern, nest, bird, dates and ring: `src/benda.js`. The sky dome is EP30's, the donation box EP28's, the note EP13's.
- The tree changes behind the ring: clipping planes show the old tree above it and the new one below it (babak 2, and back again at the end of babak 14).
- Babak 7 alone leaves the order of time: one day of one bird, played fast. Babak 14 is night (“Malam ini”), babak 15 the morning after (“Esok”).
- MSI (the model of EP30, geometry unchanged) stands on a diorama of its own in babak 16, never beside the tree.
- Timing: taken from the supplied voiceover, which is unchanged. The recording has no gap for “[Senyap 3 saat]”, so 3.0 s of silence were added after “Satu janji temu.” (3:08.8–3:11.8). The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: wind, leaves, water and birds, with the shakes, falling dates and the note; no music and no recitation.
- Arabic text: `src/ayat.js`, copied by script from quran-json. Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard. 19:23 is the first part only, so it carries no end-of-verse sign.
- Allah, the prophets, the angels and Maryam are not shown; there is no human figure. The story of Maryam is told with a tree, a stream and dates.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:07 | Pokok kelapa di laman kampung waktu senja, dari pangkal ke pucuk; bergetar sekejap, kemudian diam |
| 2 Soalan | 0:07–0:18 | Diorama berpusing; gelang emas naik dan pokok kelapa menjadi pokok kurma di tanah lapang, malam |
| 3 Pokok kita | 0:18–0:28 | Tiga pokok kelabu: Hutang, Sakit, Urusan; cahaya kecil di pangkal satu pokok |
| 4 At-Taghabun 64:11 | 0:28–0:51 | Panel ayat, malam tenang; يَهۡدِ قَلۡبَهُۥ menyala emas |
| 5 Ibnu Abbas, At-Tabari | 0:51–1:06 | Lentera di jalan gelap, menerangi batu demi batu |
| 6 Yakin | 1:06–1:19 | Jejak di belakang pudar, jalan di depan menyala sampai ke pangkal pokok |
| 7 At-Tirmizi 2344 | 1:19–1:37 | Burung keluar dari sarang waktu pagi, pulang waktu senja |
| 8 Sarang | 1:37–1:42 | Sarang kosong dari dekat, sehelai bulu melayang turun |
| 9 Maryam 19:23 | 1:42–1:57 | Pokok kurma sendirian dari jauh, angin sahaja |
| 10 Maryam 19:24–25 | 1:57–2:16 | Anak sungai mengalir di bawah pokok; batang bergegar, buah tamar gugur |
| 11 Hati, kemudian tangan | 2:16–2:27 | Air tenang dahulu, barulah pelepah bergerak |
| 12 Asy-Syanqiti, 19:25 | 2:27–2:46 | Dari pangkal yang besar ke pucuk yang tinggi; sebiji tamar jatuh perlahan |
| 13 Muslim 2664 (petikan) | 2:46–2:58 | Cahaya pagi pertama kena pada pokok |
| 14 Amalan | 2:58–3:16 | Tiga pokok kelabu muncul semula, satu dipilih; senyap 3 saat |
| 15 Penutup | 3:16–3:24 | Kamera babak 1, kini pagi; pokok tegak, kemudian satu pelepah bergerak |
| 16 CTA | 3:24–3:40 | MSI dalam cahaya pagi, RM1 masuk ke tabung; skrin infaq |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 2, 3, 5 to 15). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep33/audio/transcribe.py        # only for a new voiceover
python3 ep33/audio/build_captions.py
node ep33/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep33/audio/export_cues.mjs         # audio/cues.json
python3 ep33/audio/build_audio.py
EP=ep33 node render.mjs video 4                             # empty slot; keep the parts of each run apart
RANGE=212.4,220.5 Q='qr=1' EP=ep33 node render.mjs video 4  # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.6 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP33_Video_At-Taghabun-64-11_Maryam-19-23-25_v1.mp4
```
If only some shots change, render those seconds with RANGE and put them in with ffmpeg's trim and concat filters; the camera path is a spline, so render from the key before the change to the key after the next one.
CRF 23.6 keeps the file under GitHub's 100 MB.
Check the finished film for single broken frames, and the panels of babak 4, 9 and 10 for the Arabic text.
