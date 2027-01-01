# MSI — Tadabbur EP47: Menepi (Al-Baqarah 2:153)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:56), same look and pipeline as EP5–EP46. One car at night, one phone that rings. Every “menepi” in the film is the same picture: a golden line that leaves the road.

- Final video: `ep47/out/EP47_Video_Al-Baqarah-2-153_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep47/out/EP47_Video_Al-Baqarah-2-153_v1_QR-siri.mp4`
- Cameras, light, on-screen text and transitions: `src/main.js`; the car, its screen, the golden line, the dark outline of a person: `src/kereta.js`; the night road with the MSI model beside it: `src/jalan.js`; the motorway and the desert: `src/padang.js`; still water, two lamp posts, rain inside the car, the fork, the prayer hall: `src/benda.js`. The MSI model, the phone and the hand come from earlier episodes.
- Timing: `audio/build_captions.py` adds silence (4.2 s in all) only inside seven natural pauses of the supplied MP3 (3:44). The voice itself is unchanged: nothing cut, stretched or re-spoken. All times are taken from the MP3, not from the storyboard. The infaq screen (~7 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small sounds only; no music, no recitation. The “tik, tik” of the turn signal is heard in babak 1 and babak 11 only, as the storyboard asks, on the beat of the lamps in the picture (`DETIK`).
- Arabic text: `src/ayat.js`, verses 2:45, 2:153 and 2:156 copied by script from quran-json. Meaning: Abdullah Muhammad Basmeih, with his brackets, as in the storyboard. The hadith and the words of Ibnu Kathir, Sa’id bin Jubair and At-Tabari are the text of the storyboard. All Arabic is set in Amiri.
- The driver is a dark outline without a face. Ibnu Abbas, the Prophet, angels and Allah are not shown in any form: babak 3 and 4 have tracks and a camel without a rider, babak 9 has the panel only. No accident, no body, no grave.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:13 | Kereta malam; telefon berbunyi; dunia terhenti, lampu isyarat berkelip; “Kita nak buat apa dulu?” |
| 2 Tiga cara | 0:13–0:19 | Tiga kereta di lebuh raya; “Telefon. Pecut. Diam.” |
| 3 Al-Baqarah 2:156 · Tafsir Ibnu Kathir | 0:19–0:50 | Jalan jadi pasir; jejak tapak; garis emas keluar dari jalan; unta tanpa penunggang |
| 4 Al-Baqarah 2:45 | 0:50–1:15 | Ayat penuh di langit senja; jejak dan garis emas sambung semula |
| 5 Sahih Al-Bukhari 1283 | 1:15–1:29 | Setitik air, satu gelombang; pantulan telefon |
| 6 Al-Baqarah 2:153 | 1:29–1:52 | Ayat penuh; بِٱلصَّبْرِ dan وَٱلصَّلَوٰةِ menyala bersama maknanya |
| 7 Tafsir Ibnu Kathir · Sunan Abi Dawud 1319 | 1:52–2:07 | Dua tiang lampu, “sabar” dan “solat”, cahaya bertemu di sejadah |
| 8 Sa’id bin Jubair, Tafsir Ibnu Kathir | 2:07–2:33 | Hujan di dalam kereta; reda, cahaya dari atas |
| 9 Tafsir At-Tabari | 2:33–2:55 | Panel sahaja; lampu jalan menyala satu demi satu; “Tak keseorangan.” |
| 10 Sahih Muslim 2999 | 2:55–3:18 | Simpang cerah dan hujan, bertemu semula jadi satu jalan |
| 11 Ajakan · hujung 2:153 | 3:18–3:41 | Telefon yang sama; “Menepi dulu.”; halaman masjid, sejadah, enjin hidup semula |
| 12 CTA | 3:41–3:56 | MSI menyala di tepi jalan malam; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open (the points marked [PERLU SAH]). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep47/audio/transcribe.py        # only for a new voiceover
python3 ep47/audio/build_captions.py    # out/vo.wav, src/captions.js
node ep47/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep47/audio/export_cues.mjs         # audio/cues.json
python3 ep47/audio/build_audio.py
EP=ep47 node render.mjs video 4                             # keep the parts of each run apart
EP=ep47 RANGE=226,235.8 Q='qr=1' node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-3.7dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP47_Video_Al-Baqarah-2-153_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=JL` builds only the sets with these letters, for quick stills (neighbouring sets are needed for a still inside a transition). Check the finished film for single broken frames, and the panels of babak 3 to 11 for the Arabic text.
