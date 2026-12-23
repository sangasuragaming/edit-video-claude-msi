# MSI — Tadabbur EP6: Rezeki Senang dan Sempit, Dua-dua Ujian (Al-Fajr 89:15-19)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:06), same look and pipeline as EP1–EP5.

- Final video: `ep6/out/MSI_EP6_Rezeki_Senang_dan_Sempit.mp4`
- Scenes: `ep6/src/main.js`; helpers carried over from EP4/EP5: `ep6/src/kit.js`
- Voiceover: `ep6/audio/vo.mp3` (no recitation in it: the ayat appear as text while their meaning is read)
- `ep6/audio/holds.json`: short pauses added inside existing silences, for the holds the storyboard asks for. Captions, scenes and SFX all follow it,
  so to add a recitation later, raise the hold before each meaning and mix the recitation there.
- Ayat: `ep6/src/ayat.js`, from the `quran-json` package (tanwin code points normalised as in EP5)
- Music/SFX (procedural, royalty-free): `ep6/audio/build_audio.py`

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:04 | Balang "rezeki" terbalik, sekeping syiling |
| 2 Dua sangkaan | 0:04–0:12 | Syiling penuh / kosong, mushaf terbuka |
| 3 Ayat 15 | 0:12–0:25 | Pokok berbuah |
| 4 Ayat 16 | 0:25–0:35 | Daun gugur, akar masih hidup |
| 5 Dua-dua ujian | 0:35–0:43 | Dua kertas, cop UJIAN |
| 6 Kalla | 0:43–0:56 | Tanda harga "mulia" / "hina" gugur |
| 7 Taat | 0:56–1:03 | Tangga |
| 8 Ayat 17–18 | 1:03–1:13 | Rumah bertutup, langsir ditutup |
| 9 Ayat 19 | 1:13–1:24 | Geran ditarik sekali gus |
| 10 Syukur dan sabar | 1:24–1:32 | Dua lorong, satu sejadah |
| 11 Refleksi | 1:32–1:41 | Tapak tangan terbuka |
| 12 Hari ni | 1:41–1:51 | Roti dibelah dua, tunas pertama |
| 13 CTA | 1:51–2:06 | Tabung RM1, QR + akaun ~8 saat |

Before publishing: an ustaz should check the Arabic text, translations and the Al-Baghawi, Al-Hasan Al-Basri and Al-Maturidi quotations
(volume/page numbers are left off screen because the storyboard marks them as unchecked); the treasurer should confirm the QR and account number.

Rebuild: `python3 ep6/audio/build_captions.py`, `build_vo.py`, `build_audio.py`, `EP=ep6 node render.mjs video 4`, then concat + loudnorm as in the root README.
