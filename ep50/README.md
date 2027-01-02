# MSI — Tadabbur EP50: Pukul berapa tadi? (Luqman 31:6–7)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 4:10), same look and pipeline as EP5–EP49. One bedroom at night, one phone on a small table, and the *syiling jam*: a gold coin with the face of a clock, one for every minute that is paid.

- Final video: `ep50/out/EP50_Video_Luqman-31-6-7_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep50/out/EP50_Video_Luqman-31-6-7_v1_QR-siri.mp4`
- Cameras, light, on-screen text and transitions: `src/main.js`; the coin, the phone with its cards and its mushaf page, the wall clock: `src/kit.js`; the bedroom: `src/bilik.js`; the lake with the door, the caravan, the camp and the steps of MSI: `src/alam.js`; the table with the kitab, the three cards, the scale: `src/meja.js`. The MSI model, the houses, the tents and the phone of the infaq screen come from earlier episodes.
- Timing: `audio/build_captions.py` adds silence (6.7 s in all) only inside 15 natural pauses of the supplied MP3. The voice itself is unchanged: nothing cut, stretched or re-spoken. All times are taken from the MP3, not from the storyboard. The infaq screen (~6 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small sounds only; no music, no recitation. The tick of a clock runs in babak 1 and stops dead at “Pukul berapa tadi?”; it is absent in the verses, the hadith and the tafsir; it comes back in babak 9 and babak 11.
- Arabic text: `src/ayat.js`, copied by script from quran-json (31:6, 31:7, the first part of 39:23, and Al-Fatihah in full for the page on the phone). Meaning: Abdullah Muhammad Basmeih, with his brackets, as in the storyboard. The hadith and the words of the tafsir are the text of the storyboard. All Arabic is set in Amiri.
- Nobody is shown: no figure, no hand. The Prophet, the companions and An-Nadr are not shown, the camels have no riders, the punishment is not drawn, and the cards on the phone carry no logo of a real app.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:10 | Telefon menyala, kad laju naik, jam dinding lari 20 minit; “Pukul berapa tadi?” |
| 2 Bayar dengan masa | 0:10–0:25 | 20 syiling jam masuk ke telefon; muka jam tinggal kosong; “Membeli… cerita.” |
| 3 Luqman 31:6 | 0:25–0:55 | Ayat penuh di langit malam; يَشْتَرِي menyala |
| 4 Dua makna membeli | 0:55–1:23 | Kitab terbuka, syiling emas dan syiling jam sama besar; At-Tabari, Qatadah |
| 5 Apa yang dibeli | 1:23–1:48 | Tiga kad; kad “Umum” melebar dan meneduhi dua yang lain |
| 6 Sebab turun ayat | 1:48–2:16 | Kafilah unta membawa gulungan; lampu khemah berpaling satu-satu |
| 7 Luqman 31:7 | 2:16–2:40 | Ayat penuh; pintu kayu tertutup sendiri; “Buat-buat pekak” |
| 8 Az-Zumar 39:23 (sebahagian) | 2:40–3:02 | Skrin terbelah dua: kad bergerak dan halaman mushaf |
| 9 Habis satu, satu lagi | 3:02–3:17 | Kafilah mengecil jadi kad; syiling jam jatuh ikut rentak ayat |
| 10 Al-Bukhari 6412 | 3:17–3:35 | Neraca: segenggam syiling jam lawan sehelai bulu; maksud مَغْبُونٌ |
| 11 Sepuluh minit | 3:35–3:55 | Lampu dipasang; sepuluh syiling pergi ke mushaf; jam tanpa jarum |
| 12 CTA | 3:55–4:10 | Tingkap terbuka, terbang ke MSI waktu senja; satu syiling ke tabung; telefon dengan ruang QR |

Before publishing: the “Senarai semak ustaz” in the storyboard is still open.

- [ ] Babak 7: makna كَأَن لَّمْ يَسْمَعْهَا tiada dalam Basmeih versi digital; semak dengan edisi cetak [PERLU SAH]
- [ ] Babak 4: “membeli tanpa duit” ialah pendapat Qatadah; At-Tabari menguatkan makna harga
- [ ] Babak 9: kaitan dengan skrol ialah refleksi, bukan tafsir; bolehkah “kita tengah membeli” dikekalkan
- [ ] Babak 5: terjemahan makna umum At-Tabari; cukupkah “Soal hukum, kita rujuk ustaz”
- [ ] Babak 6: kisah An-Nadr dengan ayat “walaupun perawinya dipertikai”
- [ ] Babak 10: “ramai” atau “kebanyakan”; penerangan “rugi orang berjual beli” [PERLU SAH]
- [ ] Babak 3: kurungan “(dirinya dan orang ramai)” terdengar sebagai sebahagian ayat dalam audio
- [ ] Babak 8: hanya bahagian awal 39:23 dibaca
- [ ] Babak 4–7: terjemahan tafsir [PERLU SAH]
- [ ] QR code and account: confirmation from MSI

## Rebuild
```
python3 ep50/audio/transcribe.py        # only for a new voiceover
python3 ep50/audio/build_captions.py    # out/vo.wav, src/captions.js
node ep50/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep50/audio/export_cues.mjs         # audio/cues.json
python3 ep50/audio/build_audio.py
EP=ep50 node render.mjs video 4                             # keep the parts of each run apart (out/r1, out/rq)
EP=ep50 RANGE=242,249.6 Q='qr=1' node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP50_Video_Luqman-31-6-7_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=RLD` builds only the sets with these letters, for quick stills. A still in babak 9 needs `D` as well, because the caravan is drawn inside the glass of the phone; a still inside a transition needs both neighbours. v1 was joined from the full run (0–236.8 s), the mosque drawn again after a fix of the camera (236.8–249.6 s) and, for the second file, the infaq screen with `qr=1`; a fresh full run gives the same film. One tree of the car park is left out of the MSI model here (`tebang` in `src/alam.js`), because it stood between the camera and the tabung. Check the finished film for single broken frames, and the panels of babak 3, 7, 8 and 10 for the Arabic text.
