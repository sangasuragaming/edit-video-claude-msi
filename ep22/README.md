# MSI — Tadabbur EP22: Surah Al-Mulk 25 (Tarikh yang Tiada dalam Kalendar)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:55), same look and pipeline as EP5–EP21. A calendar full of marks with one empty square: the square opens into the verse, and comes back at the end with the question. Allah and the Prophet ﷺ are not shown; nobody is in the picture.

- Final video: `ep22/out/EP22_Video_Al-Mulk-25_v1.mp4`
- Scenes: `ep22/src/main.js`; calendar, room, jetty, tree, door, canyon, scroll, desert: `ep22/src/benda.js`
- Timing: the approved voiceover (106 s) is laid down whole; no silence is added or cut. Only the QR screen (~9 s) follows it.
- Sound: no recitation; no effects under the verse or the words of the hadith.
- Arabic text: `ep22/src/ayat.js`, copied by script from quran-json (17:51 is the part set in bold in the storyboard).

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:09 | Kalendar ditanda, helaian terselak, berhenti pada petak kosong bercahaya |
| 2 Ayat 25 | 0:09–0:21 | Petak menjadi panel ayat; jeti dan tasik malam |
| 3 Tafsir | 0:21–0:32 | Benih menjadi pokok; pintu cahaya tertutup di hujung jalan |
| 4 Tafsir | 0:32–0:52 | “Bila?” bergema di ngarai, menjadi asap; Al-Isra’ 17:51 |
| 5 Tafsir | 0:52–1:10 | Gulungan bermeterai terbuka: janji, “Kamu” |
| 6 Hadis | 1:10–1:28 | Dialog tipografi emas di langit subuh |
| 7 Refleksi | 1:28–1:41 | Kembali ke kalendar, lampu malap, petak berisi soalan |
| 8 CTA | 1:41–1:55 | Masjid waktu senja, lampu menyala, RM1; QR + akaun ~9 saat |

Before publishing: the "Senarai semak ustaz" in the storyboard is still open. QR code and account number are the ones used since EP1. Babak 8 uses the low-poly mosque of the series; no photo of the real building was supplied.

## Rebuild
```
python3 ep22/audio/transcribe.py        # only for a new voiceover
python3 ep22/audio/build_captions.py
node ep22/audio/export_cues.mjs         # audio/cues.json
python3 ep22/audio/build_audio.py
EP=ep22 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep22/` paths.
