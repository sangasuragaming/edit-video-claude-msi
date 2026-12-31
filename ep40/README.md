# MSI — Tadabbur EP40: Berhenti di tangan kita (Luqman 31:20)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:36), same look and pipeline as EP5–EP39. One thumb over the button “Hantar” is the thread: it freezes in babak 2, is lifted in babak 17, and in the end presses, on a message of MSI.

- Final video: `ep40/out/EP40_Video_Luqman-31-20_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep40/out/EP40_Video_Luqman-31-20_v1_QR-siri.mp4`
- Cameras, on-screen text, transitions and timeline: `src/main.js`; the dining table and the screens of the phone: `src/meja.js`; the message with its three empty places: `src/lampiran.js`; the mushaf, the scrolls: `src/kitab.js`; rain, river, trees, the noisy messages, the night road, the old footprints: `src/alam.js`; ear, eye, heart and the phones over the city: `src/ramai.js`; the hall of books: `src/ruang.js`. The phone is EP36's, the hand EP7's, the kitchen EP37's, the sea EP35's, the city EP39's, the MSI model EP30's.
- Transitions: dissolve; twice the camera goes through the screen of the phone (2→3 and 17→18).
- Timing: `audio/build_captions.py` adds 8.6 s of silence inside the natural pauses of the supplied MP3 (for the 1.5 s of silence of babak 2 and 17 and for the changes of scene). The voice itself is unchanged: nothing cut, stretched or re-spoken. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small things, wind, rain, sea and night only; no music, no recitation, no call to prayer. While time stands still nothing but the voice is heard.
- Arabic text: `src/ayat.js`, copied by script from quran-json (17:36, parts of 31:20 and 31:21). Meaning of the verses: Abdullah Muhammad Basmeih, as in the storyboard. The hadith of babak 15 is the text of the storyboard.
- No human figure in babak 8, 9 and 15: books, scrolls, old footprints and lamps stand for them. The chat application is invented, without any real logo; the content of the forwarded message is blurred on purpose.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:10 | Telefon bergetar di meja makan; mesej grup “Keluarga”; ibu jari di atas butang Hantar |
| 2 Satu saat | 0:10–0:14 | Semua beku, wap kopi pun tergantung; “Dari mana?” |
| 3 Luqman 31:20 (petikan) | 0:14–0:31 | Kamera masuk ke dalam skrin; عِلْمٍ, هُدًى, كِتَٰبٍ menyala |
| 4 Membantah tentang keesaan-Nya | 0:31–0:42 | Matahari, hujan, sungai, buah; gelembung mesej menutup semuanya |
| 5 Tiada · tiada · tiada | 0:42–0:50 | Tiga ruang lampiran kosong; gelombang suara makin besar |
| 6 Ibnu Asyur 21/175 | 0:50–1:01 | Tiga ruang terisi: meja belajar, sejadah berdepan, rak kitab |
| 7 “Munir” | 1:01–1:10 | Lampu jalan menyala, laluan batu kelihatan |
| 8 Kisah Rustam dan Isfandiar | 1:10–1:20 | Gulungan dalam bayang; mushaf tertutup di atas rehal bercahaya |
| 9 Luqman 31:21 (petikan) | 1:20–1:36 | Tapak kaki lama di atas pasir masuk ke dalam kabus |
| 10 Bawa pulang | 1:36–1:46 | Kamera berpusing dari skrin ke kerusi kita |
| 11 Al-Isra’ 17:36 | 1:46–2:02 | Telinga, mata, hati menyala satu demi satu |
| 12 Qatadah | 2:02–2:18 | “Aku lihat.” “Aku dengar.” “Aku tahu.” pudar jadi serpihan |
| 13 Muqaddimah Sahih Muslim | 2:18–2:27 | Laut tenang waktu pagi, tiada notifikasi |
| 14 1 → 10 → 100 | 2:27–2:35 | Mesej bercabang di atas bandar; semua bergetar, kemudian senyap |
| 15 HR al-Bukhari 100, Muslim 2673 | 2:35–3:01 | Lampu dewan ilmu padam satu demi satu; tinggal pembesar suara |
| 16 Tiga soalan | 3:01–3:12 | Tiga tanda semak; kad rujukan video ini |
| 17 Berhenti di tangan kita | 3:12–3:19 | Masa bergerak semula; telefon diterbalikkan di atas meja |
| 18 CTA | 3:19–3:36 | Ibu jari menekan; cahaya skrin membuka model MSI waktu senja; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 1, 3, 5 to 10, 12, 13, 15 and 16, the translations and the page numbers 21/175 and 17/208). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep40/audio/transcribe.py        # only for a new voiceover
python3 ep40/audio/build_captions.py
node ep40/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep40/audio/export_cues.mjs         # audio/cues.json
python3 ep40/audio/build_audio.py
EP=ep40 RANGE=0,205.6 node render.mjs video 4                 # keep the parts of each run apart
EP=ep40 RANGE=205.6,216.3 node render.mjs video 4             # infaq screen, empty slot
EP=ep40 RANGE=205.6,216.3 Q='qr=1' node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-4dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP40_Video_Luqman-31-20_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=abc` builds only the sets with these letters, for quick stills. Check the finished film for single broken frames, and the panels of babak 3, 7, 9, 11 and 15 for the Arabic text.
