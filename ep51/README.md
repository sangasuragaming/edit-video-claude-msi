# MSI — Tadabbur EP51: Parcel depan pintu (Ar-Rum 30:58–59)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 4:23), same look and pipeline as EP5–EP50. One wooden house, one porch, and the parcel: a box with our name on it that has waited a week at the door.

- Final video: `ep51/out/EP51_Video_Ar-Rum-30-58-59_v1.mp4` (QR and account slot empty)
- Same video with the QR code and account used since EP1: `ep51/out/EP51_Video_Ar-Rum-30-58-59_v1_QR-siri.mp4`
- Cameras, light, on-screen text and transitions: `src/main.js`; the parcels, their labels, the dust and the wax seal: `src/kit.js`; the porch, the door, the road and the yard: `src/serambi.js`; the table with the blank label, the two piles of coins, the four windows, the room with the kitab: `src/meja.js`; the hill and the moon: `src/bulan.js`. The MSI model, the camel and the phone of the infaq screen come from earlier episodes.
- Timing: the supplied MP3 is used from its first to its last sample. Nothing is cut, stretched or re-spoken, and no silence is added between words; there is 0.3 s before the first word and the infaq screen (~6 s) after the last one. All times are taken from the MP3, not from the storyboard. The final mix changes the level only, no compression.
- Sound: small sounds only; no music, no recitation. Three knocks on the door (tuk, tuk, tuk) in babak 1, 2 and 10; they are absent in the verses, the hadith and the tafsir; in babak 11 the latch of the door answers them.
- Arabic text: `src/ayat.js`, copied by script from quran-json (30:58, 30:59, 29:43 and 54:2 in full; 30:28, 30:29 and 39:27 only the part that the storyboard shows). Meaning: Abdullah Muhammad Basmeih, with his brackets, as in the storyboard. The hadith and the words of the tafsir are the text of the storyboard. All Arabic is set in Amiri.
- Nobody is shown: no figure, no hand. The Prophet, the companions and the sender of the parcels are not shown, the motorbike is only a light down the road, and no box carries Arabic text or a mushaf.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:12 | Parcel di bangku, tujuh siang dan malam berlalu; nama betul, alamat betul; lampu di dalam menyala |
| 2 Yang kita pesan | 0:12–0:29 | Lampu motor di hujung jalan, pintu terbuka dalam 3 saat; kotak lain terus bertambah |
| 3 Ar-Rum 30:58 | 0:29–0:55 | Ayat penuh di langit malam; مَثَل dan ضَرَبنا menyala |
| 4 Makna darab | 0:55–1:15 | Label turun dan melekat; kotak jadi lut sinar; Ibnu Asyur, As-Sa’di |
| 5 Ar-Rum 30:28 (sebahagian) | 1:15–1:42 | Dua timbunan syiling; unta berehat di luar pagar; Ibnu Kathir, As-Sa’di |
| 6 Min kulli mathal | 1:42–2:10 | Empat tingkap: tiga gelap, satu jadi emas |
| 7 Bulan terbelah | 2:10–2:39 | Al-Bukhari 3868; bukit di antara dua belahan; Al-Qamar 54:2 |
| 8 Ar-Rum 30:59 dan 30:29 | 2:39–3:01 | Ayat penuh; lilin merah mengeras pada pintu |
| 9 Al-Ankabut 29:43 | 3:01–3:26 | Kitab dan pelita; Amr bin Murrah; helaian kosong diselak laju |
| 10 Kita pun | 3:26–3:49 | Kotak yang kita suka berlari masuk; parcel lama ditolak ke tepi; habuk ditiup |
| 11 Doa | 3:49–4:09 | At-Tirmizi 2140; selak pintu menjawab; satu jalur cahaya pada parcel |
| 12 CTA | 4:09–4:23 | Pintu terbuka luas ke MSI waktu malam; telefon dengan ruang QR |

Before publishing: the “Senarai semak ustaz” in the storyboard is still open.

- [ ] Babak 10: ayat 58 dan 59 tentang orang kafir, kemudian beralih kepada refleksi “kita pun ada yang belum dibuka”; bolehkah begitu
- [ ] Babak 8: ayat 59 bersama ayat 29; audio membaca “menurut hawa nafsu mereka” sahaja, “(melakukan syirik)” hanya di skrin
- [ ] Kiasan parcel: cukupkah beradab
- [ ] Babak 7: maksud “ayat” ikut Ibnu Kathir (bulan terbelah); Al-Qurtubi, Ibnu Asyur dan At-Tabari memaknakannya lain
- [ ] Babak 7 dan 11: terjemahan Al-Bukhari 3868 dan doa At-Tirmizi 2140 [PERLU SAH]
- [ ] Babak 6: “Tiga menyebut cara… satu menyebut tujuannya” ialah pemerhatian, bukan petikan tafsir
- [ ] Babak 9: Amr bin Murrah, sahkan status riwayat dan bahawa beliau tabiin
- [ ] Babak 7 dan 8: kurungan Basmeih “(Ini ialah)” dan “(kebenaran)” terdengar sebagai sebahagian ayat dalam audio
- [ ] Babak 4, 5, 8 dan 9: terjemahan tafsir [PERLU SAH]
- [ ] Ibnu Asyur “memujuk hati Nabi” ditinggalkan; semak kitab cetak dahulu jika mahu dimasukkan
- [ ] QR code and account: confirmation from MSI

## Rebuild
```
python3 ep51/audio/transcribe.py        # only for a new voiceover
python3 ep51/audio/build_captions.py    # out/vo.wav, src/captions.js
node ep51/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep51/audio/export_cues.mjs         # audio/cues.json
python3 ep51/audio/build_audio.py
EP=ep51 node render.mjs video 4                             # keep the parts of each run apart (out/r1, out/rq)
EP=ep51 RANGE=255,263 Q='qr=1' node render.mjs video 4      # infaq screen, series QR
# render.mjs rewrites parts.txt on every run: list the parts in order again, then
ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 23.5 -pix_fmt yuv420p \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP51_Video_Ar-Rum-30-58-59_v1.mp4
```
`?cepat=1` skips the warm-up of the page and `?set=SM` builds only the sets with these letters (S porch, K table, D coins, W windows, H hill, B room, G dark, M mosque), for quick stills; a still inside a transition needs both neighbours, and the open door of babak 12 needs `SM`. The first file is one full run. The second file is the same run up to 255.0 s, then the infaq screen with `qr=1`. Check the finished film for single broken frames, and the panels of babak 3, 5, 6, 7, 8, 9 and 11 for the Arabic text.
