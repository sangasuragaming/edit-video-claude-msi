# MSI — Tadabbur EP35: Tingkap di rumah sendiri (Luqman 31:12)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:42), same look and pipeline as EP5–EP34. One kampung house with three board windows starts dark and is lit window by window. The morning outside never changes; only the windows do.

- Final video: `ep35/out/EP35_Video_Luqman-31-12_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep35/out/EP35_Video_Luqman-31-12_v1_QR-siri.mp4`
- Cameras, on-screen text and timeline: `src/main.js`; the house (one model, inside and outside), its windows and latch, the carved heart, mouth and hand, the shelf, the yard and path, the hall with the empty throne, the sea: `src/benda.js`. The coconut palms are EP33's, the sky dome and the MSI model EP30's, the hand EP7's, the donation box EP28's, the note EP13's.
- Light inside the house: a small shader (`dalamkan`) asks, for every point, how wide the window gap is along the sun ray, so the same model gives thin lines from closed windows and full patches from open ones. `DAUN` in `src/main.js` holds the angle of each window along time.
- MSI (the model of EP30, geometry unchanged) stands on a diorama of its own in babak 17.
- Timing: taken from the supplied voiceover. The voice is unchanged; 1.28 s of silence are added inside the pause after “Alhamdulillah” in babak 15, so that it lasts the 3 s of the storyboard. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: birds, wind and the wood of the windows only (crickets during the four short nights of babak 11), as in the storyboard; no music and no recitation.
- Arabic text: `src/ayat.js`, copied by script from quran-json. Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard. 27:40 is an excerpt, so it carries no end-of-verse sign.
- Allah, the prophets, the angels and Luqman are not shown; there is no human figure, only footprints (babak 7) and one hand (babak 15). The morning light stands for blessings, not for Allah.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:04 | Rumah kampung gelap, garis cahaya nipis dari celah tingkap |
| 2 Al-Quran menjawabnya | 0:04–0:10 | Habuk berkilau; garis cahaya bergerak ke mushaf tertutup di atas rehal |
| 3 Luqman 31:12, bahagian 1 | 0:10–0:25 | Panel ayat, bilik gelap di belakang |
| 4 Bahagian 2 | 0:25–0:30 | لِنَفْسِهِ menyala, garis cahaya di lantai melebar sedikit |
| 5 Bahagian 3 | 0:30–0:40 | Panel yang sama, latar tenang tanpa pergerakan |
| 6 Tingkap pertama | 0:40–0:49 | Tingkap ditolak; cahaya memenuhi lantai, tikar dan dinding |
| 7 Siapakah Luqman? | 0:49–1:02 | Lorong kampung waktu pagi, hanya jejak kaki |
| 8 Hikmah | 1:02–1:15 | Rak kitab separuh gelap, cahaya belum sampai |
| 9 Perkara pertama | 1:15–1:34 | Cahaya tingkap pertama menerangi kitab satu demi satu |
| 10 Hati, lisan, anggota | 1:34–1:49 | Tiga tingkap dibuka satu demi satu; ukiran hati, mulut, tangan menyala |
| 11 يَشْكُرْ | 1:49–2:02 | Malam dan pagi silih berganti; tingkap ditutup dan dibuka semula |
| 12 An-Naml 27:40 | 2:02–2:26 | Singgahsana kosong di dewan luas; فَإِنَّمَا يَشْكُرُ لِنَفْسِهِ menyala |
| 13 Muslim 2577 | 2:26–2:45 | Langit dan laut pagi yang tidak berubah |
| 14 Layak dipuji | 2:45–3:02 | Rumah dari luar; tingkap tertutup satu demi satu, pagi tetap terang |
| 15 Amalan | 3:02–3:22 | Tangan membuka selak; senyap 3 saat; tiga tingkap terbuka |
| 16 Penutup | 3:22–3:27 | Sudut babak 1, kini seluruh rumah terang |
| 17 CTA | 3:27–3:42 | Keluar melalui tingkap ke MSI, RM1 masuk ke tabung; skrin infaq |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 1, 6 to 16, and the translations of babak 7 to 11, 13 and 14). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep35/audio/transcribe.py        # only for a new voiceover
python3 ep35/audio/build_captions.py
node ep35/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep35/audio/export_cues.mjs         # audio/cues.json
python3 ep35/audio/build_audio.py
EP=ep35 node render.mjs video 4                             # empty slot; keep the parts of each run apart
RANGE=213,222 Q='qr=1' EP=ep35 node render.mjs video 4      # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf CRF_ -pix_fmt yuv420p \
  -af volume=-2.0dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP35_Video_Luqman-31-12_v1.mp4
```
If only some shots change, render those seconds with RANGE and put them in with ffmpeg's trim and concat filters; the camera path is a spline, so render from the key before the change to the key after the next one.
Check the finished film for single broken frames, and the panels of babak 3, 4, 5, 8, 9, 11, 12, 13 and 15 for the Arabic text.
