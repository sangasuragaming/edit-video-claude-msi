# MSI — Tadabbur EP26: Tanah Yang Sama (Yusuf 12:15, 12:21, 12:90 · As-Sajdah 32:24)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:53), same look and pipeline as EP5–EP24. One motif carries the episode: three layers of soil marked Isnin, Rabu, Jumaat. In babak 1 they bury a man; in babak 7 the same soil becomes steps; in babak 12 it is under his feet. The circle of sky over the well returns as the round window in babak 10.

- Final video: `ep26/out/EP26_Video_Yusuf-12-15_As-Sajdah-32-24_v1.mp4`
- Scenes: `src/main.js`; soil, signs, well, caravan shadows, stone stairs, hall, footprints: `src/benda.js`
- Series helpers: phone of EP10, well, bucket and camels of EP18, clothes of EP20, mosque of EP22 Al-Kauthar
- Not shown: Allah, the Prophet ﷺ, Nabi Yusuf, angels and revelation. The well, the bucket and the stairs are empty; the brothers and the caravan are dark shapes at the rim, and only shadows on the floor in the hall. The man is seen from behind.
- Mosque: modelled after the drawing on the mosque's own banner (`assets/raw/banner.png`); no photo was supplied
- Timing: the supplied voiceover (163.6 s) is laid down whole; no silence is added or cut. Only the QR screen (~9 s) follows it. The final mix changes its level only, no compression.
- Sound: no recitation, no imitated voices, no effects under the verses except a soft rise when 32:24 names patience and certainty. The three layers, the three trials, the footprints and the last three days share the same three notes.
- Arabic text: `src/ayat.js`. The verses are copied by script from quran-json; the hadith and the words of the scholars follow the storyboard letter by letter.
- Word times: Whisper skipped Yusuf 12:90 (135.0–142.4 s) although it is spoken; those words were timed from shorter windows, see `audio/transcribe.py`.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:13 | Tiga lapisan tanah jatuh: telefon hospital, surat bank, beg sekolah; lelaki tertimbun |
| 2 Perigi | 0:13–0:21 | Perigi waktu malam, kamera turun ke dasar; bayang di bibir perigi, kemudian beredar |
| 3 Yusuf 12:15 (petikan) | 0:21–0:39 | Dinding perigi yang gelap dan tenang di belakang ayat |
| 4 Tafsir Ibn Kathir | 0:39–0:57 | Bulatan langit; bintang menyala satu demi satu, tali belum turun |
| 5 Yusuf 12:21 (petikan) | 0:57–1:11 | Bayang kafilah, timba turun, kamera naik ke cahaya fajar arah Mesir |
| 6 As-Sajdah 32:24 | 1:11–1:32 | Tangga batu kosong; pemegang kiri menyala pada “sabar”, kanan pada “yakin” |
| 7 Kata ulama | 1:32–1:45 | Lelaki mengibas tanah di bahu; lapisan menjadi anak tangga; langkah pertama |
| 8 Hadis | 1:45–1:58 | Papan ISNIN, RABU, JUMAAT berpusing menjadi TUBUH, HARTA, ANAK |
| 9 Sambungan hadis | 1:58–2:07 | Tanah memadat, cahaya di celah lapisan, langkah kedua |
| 10 Yusuf 12:90 (petikan) | 2:07–2:24 | Balai kosong di Mesir; tingkap bulat; bayang tetamu di lantai |
| 11 Satu langkah esok | 2:24–2:33 | Tiga tapak kaki bercahaya: Doa, Solat, Minta tolong |
| 12 Tanah yang sama | 2:33–2:40 | Tiga lapisan di bawah kaki, matahari terbit, tunas tumbuh |
| 13 CTA | 2:40–2:53 | Masjid Saujana Impian waktu fajar, RM1; QR + akaun ~9 saat |

Before publishing: the “Senarai semak ustaz” in the storyboard is still open. The storyboard marks two translations as [PERLU SAH] (Ibn Kathir's explanation in babak 4 and the scholars' words in babak 7); they are shown and spoken without that tag. Also open: whether 32:24 (about leaders of Bani Israil) may be linked to daily trials, the meaning of “kedudukan” in the hadith, its wording and its grading. The QR and account slot was left empty in the storyboard; the ones shown are from the mosque's banner, used since EP1, and need MSI's confirmation.

## Rebuild
```
python3 ep26/audio/transcribe.py        # only for a new voiceover
python3 ep26/audio/build_captions.py
node ep26/audio/export_cues.mjs         # audio/cues.json
python3 ep26/audio/build_audio.py
EP=ep26 node render.mjs video 4
cd ep26/out && ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a -c:v copy \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP26_Video_Yusuf-12-15_As-Sajdah-32-24_v1.mp4
```
