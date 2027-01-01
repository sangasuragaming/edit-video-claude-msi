# MSI — Tadabbur EP44: Lima minit lagi (Al-Isra’ 17:78)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 3:36), same look and pipeline as EP5–EP43. Two things come back through the whole film: the bed with the alarm at 5:45, and one rope with three knots that hangs over it.

- Final video: `ep44/out/EP44_Video_Al-Isra-17-78_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep44/out/EP44_Video_Al-Isra-17-78_v1_QR-siri.mp4`
- Cameras, light, on-screen text, transitions and timeline: `src/main.js`; the rope with knots that really close and open: `src/tali.js`; the bedroom: `src/bilik.js`; the book of hadith, the dusty shelf, the five lamps, the two halves of babak 8, the ewer, the note on the fridge: `src/benda.js`; the empty ground with the stone, the field with one post, the sky of two halves, the camp: `src/alam.js`. The people, the MSI model, the phone and the hands come from earlier episodes.
- Timing: `audio/build_captions.py` adds silence only inside the natural pauses of the supplied MP3 (3:14), for the quiet seconds of the script and the 1.5 seconds of the alarm in babak 15. The alarm of babak 1 stands before the first word. The voice itself is unchanged: nothing cut, stretched or re-spoken. All times are taken from the MP3, not from the storyboard. The infaq screen (~8 s) follows the last word. The final mix changes the level only, no compression.
- Sound: small sounds of the places only; no music, no recitation. The quiet seconds of the script have no sound at all.
- Arabic text: `src/ayat.js`, copied by script from quran-json (17:78). Meaning of the verse: Abdullah Muhammad Basmeih, as in the storyboard. The parts of hadith (babak 2, 5, 9, 10, 11, 14) are the text of the storyboard. All Arabic is set in Amiri.
- The Prophet, the companions, angels, Satan and the man of the dream are not shown in any form: babak 4 is an empty ground with a stone, babak 9 only sky, babak 10 a camp without people. The person in the bed is a shape under a blanket and one arm. All faces are without features, as in the whole series.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:14 | Penggera 5:45, satu ketukan, “Lima minit lagi.” |
| 2 Sahih Al-Bukhari 1142 (petikan) | 0:14–0:34 | Tali turun di atas bantal; tiga tepukan, tiga simpulan; “3” |
| 3 1142 → 1143 | 0:34–0:43 | Sehelai muka surat diselak; bayang bantal di dinding bertukar jadi batu |
| 4 Sahih Al-Bukhari 7047 (ringkasan) | 0:43–1:04 | Tanah lapang yang kosong; batu menghempap, tanah pulih, batu kembali |
| 5 Sahih Al-Bukhari 1143 | 1:04–1:15 | Mushaf tertutup dan berhabuk di atas rehal |
| 6 Satu nama | 1:15–1:25 | Lima lampu; empat malap, satu menyala terang |
| 7 Al-Isra’ 17:78 | 1:25–1:38 | Panel ayat; bayang tiang bergerak dari tengah hari ke fajar |
| 8 As-Sa’di | 1:38–1:51 | Dua belah gerbang, Al-Quran dan Solat Subuh, bercantum jadi satu |
| 9 Sahih Al-Bukhari 4717 (petikan) | 1:51–1:59 | Langit malam dan langit siang bertemu pada satu garis |
| 10 Sahih Muslim 680 (ringkasan) | 1:59–2:18 | Khemah di padang pasir; unggun padam; matahari naik |
| 11 Sahih Muslim 684 | 2:18–2:27 | Kendi, setitis air, sejadah dibentang |
| 12 Siapa “Bilal” | 2:27–2:36 | Nota di pintu peti sejuk, “OK” ditulis |
| 13 Sahih Al-Bukhari 1142 (sambungan) | 2:36–2:58 | Ingat Allah, wuduk, solat: simpulan terlerai satu-satu, lampu menyala |
| 14 Sahih Al-Bukhari 6312 | 2:58–3:13 | Selipar di tepi katil; doa bangun tidur |
| 15 Esok | 3:13–3:21 | Penggera yang sama; selimut diselak; “Alhamdulillah.” |
| 16 CTA | 3:21–3:36 | Lampu masjid menyala sebelum Subuh; tiga orang berjalan; telefon dengan ruang QR |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open (the points marked [PERLU SAH]). The QR code and account need MSI's confirmation. In babak 11 (2:20) the word “terlupa” should be listened to once: the speech models hear “terluka”.

## Rebuild
```
python3 ep44/audio/transcribe.py        # only for a new voiceover
python3 ep44/audio/build_captions.py    # out/vo.wav, src/captions.js
node ep44/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep44/audio/export_cues.mjs         # audio/cues.json
python3 ep44/audio/build_audio.py
EP=ep44 node render.mjs video 4                               # keep the parts of each run apart
EP=ep44 RANGE=205.5,216.4 Q='qr=1' node render.mjs video 4    # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-4dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP44_Video_Al-Isra-17-78_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=AR` builds only the sets with these letters, for quick stills. Check the finished film for single broken frames, and the panels of babak 2, 5, 7, 8, 9, 10, 11 and 14 for the Arabic text.
