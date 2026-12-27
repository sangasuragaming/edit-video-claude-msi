# MSI — Tadabbur EP24: Tiga Panggilan Mak (Al-Isra' 17:23)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:36), same look and pipeline as EP5–EP22. Three lights carry the whole episode: three missed calls in the hook, three days of calling in the story of Juraij, “ibumu” three times under the lanterns. Allah and the Prophet ﷺ are not shown; the Prophet is written as text only. Juraij is a shadow in a lit window, the crowd are dark shapes, no beating is shown, and no face is modelled.

- Final video: `ep24/out/EP24_Video_Al-Isra-17-23_v1.mp4`
- Scenes: `src/main.js`; living room, phone screens, sound waves, tower, mother, crowd, cradle, scales, lanterns, steps: `src/benda.js`
- Series helpers: hands of EP7, prayer mat of EP15, desk of EP20, horizon of EP21, mosque of EP22 Al-Kauthar
- Mosque: modelled after the drawing on the mosque's own banner (`assets/raw/banner.png`); no photo was supplied
- Timing: the supplied voiceover (147 s) is laid down whole; no silence is added or cut. Only the QR screen (~9 s) follows it. The final mix changes its level only, no compression.
- Sound: no recitation, no ringtone (the phone is silent), no imitated voices; no effects under the verse. The three calls, days and lanterns share the same three notes.
- Arabic text: `src/ayat.js`. The verse is copied by script from quran-json; the hadith and the words of the scholars follow the storyboard letter by letter.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:14 | Telefon senyap di tepi sejadah, kiraan 1, 2, 3; anak menoleh |
| 2 Kisah Juraij | 0:14–0:21 | Cahaya telefon menjadi cahaya tingkap tempat ibadah di padang |
| 3 Panggilan pertama | 0:21–0:36 | Gelombang suara ibu naik ke tingkap; bayang Juraij terus solat; ibu pulang |
| 4 Tiga hari | 0:36–0:48 | Matahari dan bulan silih berganti, HARI 1 · 2 · 3; ibu menadah tangan |
| 5 Fitnah, selamat | 0:48–1:02 | Tempat ibadah runtuh; cahaya lembut pada buaian; kembali ke satu gelombang suara |
| 6 Al-Qurtubi | 1:02–1:15 | Neraca seimbang, kemudian condong ke panggilan ibu |
| 7 Qadi Iyad | 1:15–1:23 | Label SUNAT dan FARDU |
| 8 Hadis | 1:23–1:35 | Tiga pelita untuk ibu, yang keempat untuk ayah |
| 9 Al-Isra' 17:23 (petikan) | 1:35–1:49 | Ayat di tengah; bahagian tauhid dahulu, kemudian ibu bapa |
| 10 Sahutlah | 1:49–2:01 | Anak angkat telefon, sejadah menunggu; bingkai gambar ibu |
| 11 Fardu | 2:01–2:12 | Kad fardu dahulu, kemudian Ringankan → Selesaikan → Sahut |
| 12 Telefon semula | 2:12–2:22 | “Memanggil Mak…” menjadi “Bersambung”; tangan menadah doa |
| 13 CTA | 2:22–2:36 | Masjid Saujana Impian waktu malam, RM1; QR + akaun ~9 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open. The storyboard marks Al-Mufhim 6/512 and Ikmal al-Mu'lim 8/10 as [PERLU SAH]; they could not be confirmed and are shown without that tag. The QR and account slot was left empty in the storyboard; the ones shown are from the mosque's banner, used since EP1, and need MSI's confirmation.

## Rebuild
```
python3 ep24/audio/transcribe.py        # only for a new voiceover
python3 ep24/audio/build_captions.py
node ep24/audio/export_cues.mjs         # audio/cues.json
python3 ep24/audio/build_audio.py
EP=ep24 node render.mjs video 4
cd ep24/out && ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a -c:v copy \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP24_Video_Al-Isra-17-23_v1.mp4
```
