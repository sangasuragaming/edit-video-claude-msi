# MSI — Tadabbur EP27: Resit yang Tak Lengkap (Al-Isra 17:26-27)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:51), same look and pipeline as EP5–EP24. One receipt runs through the whole episode: it prints how much, never where to. The empty line of the hook is filled in with a pen in babak 12, and the paper then opens into the mosque. Allah and the Prophet ﷺ are not shown; the devil is not shown either, only darker light. No face is modelled; the only people are two hands (babak 10) and one hand (babak 9 and 12).

- Final video: `ep27/out/EP27_Video_Al-Isra-17-26-27_v1.mp4` (QR and account slot empty, as the storyboard asks)
- Same video with the QR code and account used since EP1: `ep27/out/EP27_Video_Al-Isra-17-26-27_v1_QR-siri.mp4`
- Scenes: `src/main.js`; receipt print and paper, printer, three gifts, coins, stamps, sand trail, bin, scales, three ways, pen: `src/benda.js`
- Series helpers: hands of EP7, shop and trolley of EP19, desk of EP20, mosque of EP22 Al-Kauthar
- Mosque: modelled after the drawing on the mosque's own banner (`assets/raw/banner.png`); no photo was supplied
- Timing: the approved voiceover (161.7 s) is laid down whole; no silence is added or cut. Only the infaq screen (~9 s) follows it. The final mix changes its level only, no compression.
- Sound: no recitation, no effects under the verses and the hadith.
- Arabic text: `src/ayat.js`, copied by script from quran-json. Meaning of the verses: Tafsir Pimpinan Ar-Rahman (Basmeih), as in the storyboard.

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:09 | Resit tercetak baris demi baris; baris KE MANA? kosong dan berkelip |
| 2 Al-Isra 17:26 | 0:09–0:22 | Kad ayat; rumah, mangkuk, beg galas di atas tiga keping resit |
| 3 Al-Isra 17:27 | 0:22–0:33 | Cahaya malap, bayang di tepi resit |
| 4 Tabzir | 0:33–0:42 | Syiling jatuh di luar bulatan “haknya” |
| 5 Berapa atau ke mana | 0:42–0:58 | Resit panjang bertanda hijau, resit pendek bertanda merah |
| 6 Saudara syaitan | 0:58–1:07 | Jejak baru mengikut jejak lama di pasir |
| 7 Kufur nikmat, syukur | 1:07–1:26 | Resit nikmat RM0.00; cahaya kembali pada perkataan syukur; Ibrahim 14:7 (sebahagian) |
| 8 Resit kita | 1:26–1:39 | Tiga baris menyala, tiga anak panah ke tong sampah |
| 9 Sesuap yang jatuh | 1:39–1:52 | Sahih Muslim 2034; kotoran dibuang, suapan diangkat |
| 10 Al-Isra 17:29 | 1:52–2:10 | Tangan terikat, tangan terbuka kosong, neraca di tengah |
| 11 Dua ajakan | 2:10–2:18 | Dua simpang gelap, jalan tengah menyala |
| 12 Semak arah | 2:18–2:33 | Pen mengisi baris kosong: Kerabat, Orang miskin, Musafir |
| 13 CTA | 2:33–2:51 | Resit terbuka jadi Masjid Saujana Impian; RM1; skrin infaq ~9 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open ([PERLU SAH] on babak 5, 8 and 13, and on the page numbers, which are not shown). The QR code and account need MSI's confirmation.

## Rebuild
```
python3 ep27/audio/transcribe.py        # only for a new voiceover
python3 ep27/audio/build_captions.py
node ep27/audio/build_ayat.mjs <path to quran-json/dist/quran.json>   # src/ayat.js
node ep27/audio/export_cues.mjs         # audio/cues.json
python3 ep27/audio/build_audio.py
EP=ep27 node render.mjs video 4
cd ep27/out && ffmpeg -f concat -safe 0 -i parts.txt -i audio_mix.wav -map 0:v -map 1:a -c:v copy \
  -af volume=-3.2dB -ar 48000 -c:a aac -b:a 192k -movflags +faststart EP27_Video_Al-Isra-17-26-27_v1.mp4
# QR-siri version: keep the parts, render RANGE=161,170.6 Q='qr=1' EP=ep27, cut the last part at 161 s, join and mux the same way
```
