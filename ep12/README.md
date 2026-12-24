# MSI — Tadabbur EP12: Surah Al-‘Asr 1–3 (103:1–3)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 2:06), same look and pipeline as EP5–EP11. One block of ice at a small stall, from morning to dusk. It always melts; what matters is where the water goes: the drain, or four cups. No faces, no depiction of the Companions (footprints only). The ice is a parable, not tafsir.

- Final video: `ep12/out/MSI_EP12_Tadabbur_Surah_Al-Asr_1-3.mp4`
- Scenes: `ep12/src/main.js`; ice, dial scale, stall, drain, seedling, cups, water: `ep12/src/benda.js`
- Series helpers: `ep8/src/kit.js`, `ep9/src/props.js`, `ep10/src/benda.js`, `ep11/src/benda.js`; hand rig: `ep7/src/hand.js`
- Timing: the voiceover (99 s) is unedited; only the silences between babak are lengthened (`S` in `audio/build_captions.py`). It runs 8 s longer than the storyboard estimate so that every hold it asks for (5 s, 3 s, 2 s, 3 s, QR 5 s+) is kept in full.
- Ayat text: `ep12/src/ayat.js`

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:06 | Dekat pada bongkah ais, titisan dari bucu |
| 2 Untung atau rugi? | 0:06–0:12 | Kamera berundur, jarum timbang turun, titisan = detik jam |
| 3 Al-‘Asr 1–3 | 0:12–0:30 | Panel ayat sebaris demi sebaris, senyap, tahan 5 saat |
| 4 Masa | 0:30–0:39 | Bayang gerai pagi ke petang; sedekah / ambil dompet |
| 5 Allah bersumpah dengan masa | 0:39–0:46 | Ais tinggal separuh, air jatuh ke longkang |
| 6 Modal paling mahal | 0:46–0:59 | Air bercabang dua; angka tahun di dalam ais |
| 7 Empat perkara | 0:59–1:02 | Empat cawan, empat ketukan |
| 8 Iman dan amal soleh | 1:02–1:07 | Cawan 1 bercahaya, cawan 2 menyiram pokok |
| 9 Kebenaran | 1:07–1:13 | Cawan 3 dari tangan ke tangan |
| 10 Kesabaran | 1:13–1:19 | Angin; dua tangan melindungi cawan 4 |
| 11 Imam Asy-Syafi’i | 1:19–1:29 | Cahaya empat cawan membentuk panel, tahan 3 saat |
| 12 Sebelum berpisah | 1:29–1:38 | Dua pasang tapak kaki bertemu, berhenti, berpisah |
| 13 Satu pesanan | 1:38–1:49 | Mesej “Jom solat berjemaah.”; dulang kosong, pokok segar |
| 14 CTA | 1:49–2:06 | Air cawan → air wuduk → masjid, RM1, QR + akaun |

Before publishing: the "Perlu disahkan" list in the storyboard still needs an ustaz.

## Rebuild
```
python3 ep12/audio/transcribe.py        # only for a new voiceover
python3 ep12/audio/build_captions.py
node ep12/audio/export_cues.mjs         # audio/cues.json
python3 ep12/audio/build_audio.py
EP=ep12 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep12/` paths.
