# MSI — Tadabbur EP14: Gelas Orang yang Bersyukur (Al-Insan 76:5)

Low-poly 3D vertical explainer (1080×1920, 30 fps, 1:45), same look and pipeline as EP5–EP13. One guest glass in mother's cabinet: untouchable in the hook, filled for a thirsty courier in babak 10, beside the tabung in babak 11. Hands and objects only, no faces; paradise and hellfire are not depicted (text, a chain's shadow, light). The glass has no stem and camphor never appears near a drink.

- Final video: `ep14/out/MSI_EP14_Gelas_Orang_yang_Bersyukur.mp4`
- Scenes: `ep14/src/main.js`; glass, cabinet, living room, card, bowl, scrolls, camphor, perfume case, light, courier: `ep14/src/benda.js`
- Series helpers: `ep8/src/kit.js`, `ep9/src/props.js`, `ep12/src/benda.js`, `ep13/src/benda.js`; hand rig: `ep7/src/hand.js`
- Timing: the voiceover (82 s) is unedited; only silences are lengthened (`S` in `audio/build_captions.py`) for the door, the 3 s ayah hold, the At-Tur card and babak 10.
- Arabic text: `ep14/src/ayat.js`

| Babak | Masa | Isi |
|---|---|---|
| 1 Hook | 0:00–0:12 | Tangan budak hampir mencapai gelas, mak menutup pintu almari |
| 2 Selepas rantai | 0:12–0:19 | Bayang rantai hilang, cahaya pagi jatuh pada gelas |
| 3 Al-Insan 5 | 0:19–0:29 | Kad ayat sahaja, tahan 3 saat |
| 4 Siapa al-abrar? | 0:29–0:37 | Kad nama tetamu dibalikkan |
| 5 Birr | 0:37–0:48 | Setitis air, riak; kad At-Tur 52:28 |
| 6 Kenapa disebut kemudian? | 0:48–0:58 | Gulungan satu ayat / lapan belas ayat |
| 7 Kafur | 0:58–1:04 | Hablur putih di atas daun |
| 8 Kana | 1:04–1:15 | Kotak berkunci; dua cahaya menjadi satu |
| 9 Hari ini | 1:15–1:22 | Tiga kebaikan, gelas makin terang |
| 10 Gelas siapa? | 1:22–1:29 | Gelas dikeluarkan, diisi, dihulurkan di pagar |
| 11 CTA | 1:29–1:45 | Beranda MSI, RM1, QR + akaun 8 saat |

Before publishing: the "Perlu tindakan" list in the storyboard (ustaz, page numbers, treasurer) is still open. QR code and account number are the ones used since EP1.

## Rebuild
```
python3 ep14/audio/transcribe.py        # only for a new voiceover
python3 ep14/audio/build_captions.py
node ep14/audio/export_cues.mjs         # audio/cues.json
python3 ep14/audio/build_audio.py
EP=ep14 node render.mjs video 4
```
Then join the parts and the mix as in `ep2/README.md`, with `ep14/` paths.
