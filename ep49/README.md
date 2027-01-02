# MSI — Tadabbur EP49: Pindah (At-Takathur 102:1–8)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:40), same look and pipeline as EP5–EP48. One house on the night before a move: twenty boxes, and one box, “Bekalan”, for the move that has no lorry.

- Final video: `ep49/out/EP49_Video_At-Takathur-102-1-8_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep49/out/EP49_Video_At-Takathur-102-1-8_v1_QR-siri.mp4`
- Cameras, light, on-screen text and transitions: `src/main.js`; the boxes, the tape, the plate, the shirt, the giving hand and the tags: `src/kotak.js`; the room with its door, window and wardrobe: `src/bilik.js`; the night sky with كَلَّا, the three things on their stands, the road at dusk, the dark edge and the steps of MSI: `src/alam.js`. The MSI model, the houses and the phone come from earlier episodes.
- Timing: `audio/build_captions.py` adds silence (4.35 s in all) only inside eight natural pauses of the supplied MP3. The voice itself is unchanged: nothing cut, stretched or re-spoken. All times are taken from the MP3, not from the storyboard. The infaq screen (~7 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small sounds only; no music, no recitation. Packing tape is pulled in babak 1 and stops dead at “tak ada lori”; it is absent in the verses, the hadith and the tafsir; it comes back exactly once, in babak 11, when the box “Bekalan” is closed.
- Arabic text: `src/ayat.js`, verses 102:1–8 copied by script from quran-json. Meaning: Abdullah Muhammad Basmeih, with his brackets, as in the storyboard. The two hadith and the words of At-Tabari are the text of the storyboard. All Arabic is set in Amiri.
- Nobody is shown: no figure, no face, no body. The golden hand of babak 4 is an icon for giving, as in the storyboard. The Prophet, the companion, angels and Allah are not shown in any form. There is no grave and no bier, and the Fire of 102:6–7 is not drawn: babak 9 is a dark picture with a weak glow at the lower edge.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:16 | Kotak ke-1 sampai ke-20; pintu terbuka; “Satu lagi pindah: tak ada lori.” |
| 2 Tambah lagi | 0:16–0:28 | Rumah, kereta, simpanan, pengikut; “Sampai bila?” |
| 3 At-Takathur 102:1–2 | 0:28–0:46 | Ayat penuh di langit malam |
| 4 Sahih Muslim 2958 | 0:46–1:12 | Pinggan, baju lusuh, tangan memberi menyala ikut hadis |
| 5 Tiga je | 1:12–1:28 | Dua puluh kotak jadi kelabu; dua tinggal, satu ruang kosong bercahaya |
| 6 Al-Bukhari 6514, Muslim 2960 | 1:28–1:47 | Tiga cahaya di jalan senja; dua berpatah balik, amal tinggal |
| 7 At-Takathur 102:3–4 | 1:47–2:06 | كَلَّا menyala dua kali |
| 8 At-Takathur 102:5 | 2:06–2:25 | Ayat penuh; kotak terbuka; “Bekalan: dah kemas?” |
| 9 At-Takathur 102:6–7 | 2:25–2:44 | Ayat penuh atas latar hampir hitam |
| 10 At-Takathur 102:8 | 2:44–3:04 | Ayat penuh; Tafsir At-Tabari: “Dari mana?”, “Untuk apa?” |
| 11 Ajakan | 3:04–3:26 | Subuh masuk bilik; almari dibuka; baju elok masuk kotak; pita ditarik sekali |
| 12 CTA | 3:26–3:40 | Kotak sampai di tangga MSI; lampu menyala; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open (the points marked [PERLU SAH]). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep49/audio/transcribe.py        # only for a new voiceover
python3 ep49/audio/build_captions.py    # out/vo.wav, src/captions.js
node ep49/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
python3 ep49/audio/build_huruf.py       # src/huruf.js
node ep49/audio/export_cues.mjs         # audio/cues.json
python3 ep49/audio/build_audio.py
EP=ep49 node render.mjs video 4                             # keep the parts of each run apart (out/r1, out/rq)
EP=ep49 RANGE=210,220.3 Q='qr=1' node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP49_Video_At-Takathur-102-1-8_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=RL` builds only the sets with these letters, for quick stills (neighbouring sets are needed for a still inside a transition). v1 was joined from the full run plus two pieces drawn again after a fix (71–88.5 s and 184–187.5 s); a fresh full run gives the same film. Check the finished film for single broken frames, and the panels of babak 3, 4, 6, 7, 8, 9 and 10 for the Arabic text.
