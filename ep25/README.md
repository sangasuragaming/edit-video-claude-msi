# MSI — Tadabbur EP25: Bila Dia Sampai (Al-Hujurat 49:12)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:35), same look and pipeline as EP5–EP24. One red chair carries the whole episode: it belongs to the person who is talked about, stands empty from babak 1, and is taken again only in babak 12. The gossip itself is never written, the speech bubbles hold only lines or a small icon. Allah and the Prophet ﷺ are not shown; the Prophet is written as text only. No meat, no body and no fire is shown, and no face is modelled.

- Final video: `ep25/out/EP25_Video_Al-Hujurat-49-12_v1.mp4`
- Scenes: `src/main.js`; shop, chairs, speech bubbles, cards, desk calendar, coins, scales, shield of light: `src/benda.js`
- Series helpers: light that forms a building (EP20), horizon (EP21), mosque of EP22 Al-Kauthar
- Mosque: modelled after the drawing on the mosque's own banner (`assets/raw/banner.png`); no photo was supplied
- Timing: the supplied voiceover (146 s) is laid down whole after 1 s of picture; no silence inside it is added or cut. Only the QR screen (~9 s) follows it. The final mix changes its level only, no compression.
- Sound: no recitation, no imitated voices (the noise of the table is shaped noise); every sound of the shop stops with the word “Semua”; no effects under the verse.
- Arabic text: `src/ayat.js`. The verse is copied by script from quran-json; its private tanwin code points are written as the standard ones, as in EP5–EP14, because Amiri draws the originals as different marks. The hadith follow the storyboard letter by letter.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:10 | Kedai makan riuh dengan gelembung cakap; dia berdiri di pintu, semua hilang serentak; kerusi merah kosong |
| 2 Lima minit sebelum | 0:10–0:25 | Jam berundur; gelembung cakap turun satu demi satu ke atas pinggan kosong |
| 3 Al-Hujurat 49:12 (petikan) | 0:25–0:41 | Ayat di tengah, latar gelap dan tenang |
| 4 Al-Qurtubi | 0:41–0:54 | Kerusi kosong di bawah satu lampu; gelembung lalu di belakang |
| 5 Apa itu ghibah | 0:54–1:05 | Benang halus dari gelembung ke kerusi; kad hadis |
| 6 “Tapi memang betul pun” | 1:05–1:17 | Gelembung terbelah: kad kuning MENGUMPAT, kad merah MEMFITNAH |
| 7 Hari ini | 1:17–1:32 | Kalendar meja HARI INI; syiling dinar dan dirham pudar satu demi satu |
| 8 Neraca | 1:32–1:49 | Butir cahaya, SOLAT, PUASA, SEDEKAH berpindah ke sebelah kerusi merah |
| 9 Al-Hujurat 49:12 (hujung ayat) | 1:49–1:57 | Neraca pudar, cahaya naik; ayat taubat |
| 10 Pintu terbuka | 1:57–2:04 | Cahaya masuk ke meja; Berhenti → Bertaubat → Doakan kebaikan |
| 11 Belalah dia | 2:04–2:14 | Kawan menahan gelembung; perisai cahaya di depan kerusi |
| 12 Kalau dia sampai sekarang? | 2:14–2:22 | Pintu dibuka seperti babak 1; kali ini kerusi ditarik untuk dia |
| 13 CTA | 2:22–2:35 | Cahaya membentuk Masjid Saujana Impian waktu malam, RM1; QR + akaun ~9 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open. The storyboard marks the edition and page of Tafsir al-Qurtubi and the new translations in babak 6 and 7 as [PERLU SAH]; they could not be confirmed and are shown without that tag. The QR and account slot was left empty in the storyboard; the ones shown are from the mosque's banner, used since EP1, and need MSI's confirmation.

## Rebuild
```
python3 ep25/audio/transcribe.py        # only for a new voiceover
python3 ep25/audio/build_captions.py
node ep25/audio/export_cues.mjs         # audio/cues.json
python3 ep25/audio/build_audio.py
EP=ep25 node render.mjs video 4
cd ep25/out && ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a -c:v copy \
  -af volume=-3.6dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP25_Video_Al-Hujurat-49-12_v1.mp4
```
