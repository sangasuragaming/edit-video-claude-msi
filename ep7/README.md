# MSI — Tadabbur EP7: Surah Al-Ma'arij 19–23 (70:19-23)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:32), same look and pipeline as EP5. One hand carries the whole story; no faces.

- Final video: `ep7/out/MSI_EP7_Tadabbur_Surah_Al-Maarij_19-23.mp4`
- Scenes: `ep7/src/main.js`; the rigged hand and its poses: `ep7/src/hand.js`; voiceover: `ep7/audio/vo.mp3`
- Timing: `ep7/audio/build_captions.py` aligns the script to whisper timings and adds the storyboard's reading holds as
  silence between babak (2:14 → 2:32, no word changed). Scene and sound cues are looked up by spoken word, so a new voiceover
  only needs `transcribe.py`, `build_captions.py`, `build_audio.py` and a render.
- Ayat and hadith text: `ep7/src/ayat.js`
- Music/SFX (procedural, royalty-free): `ep7/audio/build_audio.py`; no music in the hook or on the ayat

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:08 | Genggam syiling, terlepas, menggigil |
| 2 Ayat 19 | 0:08–0:16 | Panel ayat, tangan kabur di latar |
| 3 Ayat 20 | 0:16–0:22 | Jari mengetuk meja di atas bil, warna sejuk |
| 4 Ayat 21 | 0:22–0:28 | Tangan menarik syiling, tangan lain menadah, warna hangat |
| 5 Tha’lab | 0:28–0:42 | Kitab; garis cahaya dari هَلُوعًا ke ayat 20 dan 21 |
| 6 Gelabah, genggam | 0:42–0:48 | Skrin dua bahagian bercantum jadi satu tangan |
| 7 At-Tabari | 0:48–1:00 | Uncang berlubang |
| 8 Abu Dawud 2511 | 1:00–1:10 | Peti duit di bawah selimut, bayang membesar |
| 9 Muslim 2999 | 1:10–1:21 | Benih tumbuh pada hari panas dan hujan |
| 10 Kahneman & Tversky | 1:21–1:31 | Riak rugi 2× riak untung |
| 11 Jalan keluar | 1:31–1:39 | Pintu renggang, cahaya ke buku jari |
| 12 Ayat 22–23 | 1:39–1:45 | Pintu terbuka luas |
| 13 Ibnu Mas’ud | 1:45–1:51 | Telefon diletak, sejadah dibentang |
| 14 Lima waktu | 1:51–2:05 | Satu jari terbuka setiap waktu |
| 15 Cuba minggu ini | 2:05–2:17 | Butang Hantar; dua sampul |
| 16 CTA | 2:17–2:32 | RM1 ke tabung, cahaya ke masjid, QR + akaun |

Rebuild: as in `ep2/README.md`, with `EP=ep7` and `ep7/` paths; run `build_captions.py` before `build_audio.py`.
