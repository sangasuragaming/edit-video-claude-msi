// Tadabbur “Akar yang tidak kelihatan” (Ibrahim 14:24-27) — EP34 Masjid Saujana Impian
// One diorama cut like a cake: the ground line, the visible world above it, roots below it. One date palm from babak 1 (a shoot) to babak 16; its roots light up gold in babak 5 and stay lit to the end.
// The second tree (babak 10 and 11) stands on a dry cake of its own. The root that stays lit in babak 13 turns out to be a root of the same palm (babak 14). MSI stands on its own diorama (babak 17).
// Allah, the prophets, the angels and the companions are never shown; no human figure, no grave, no stone. The kalimah is written on panels above the ground line, never in the soil.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds). ?qr=1 shows the QR code and account of the series; without it the slot stays empty, as in the storyboard.
import { THREE, W, H, clamp, lerp, p, eio, eo, eback, vis, camera, lights, el, fx, rise, M } from '../../src/lib.js';
import { CAPTIONS, WORDS, SCENES, DURATION } from './captions.js';
import { AYAT } from './ayat.js';
import { layers, chip, title, V, panel } from '../../ep8/src/kit.js';
import { shadows, mesh, cyl } from '../../ep9/src/props.js';
import { gl } from '../../ep20/src/benda.js';
import { jalur, kubah, suasana, awanan } from '../../ep30/src/langit.js';
import { modelMSI } from '../../ep30/src/msi.js';
import { dinding } from '../../ep32/src/benda.js';
import { tabung } from '../../ep28/src/benda.js';
import { rm1 } from '../../ep13/src/benda.js';
import { laman, bulan, pasirTiup, TEMBUS } from '../../ep33/src/benda.js';
import * as N from './benda.js';

const QR = new URLSearchParams(location.search).has('qr');
const bare = w => w.toLowerCase().replace(/^[“‘"(]+|[”’"),.:;!?]+$/g, '');
const KATA = k => WORDS.filter(w => w[3] === k);
const find = (k, word, n) => { const q = KATA(k).filter(w => bare(w[2]) === bare(word)); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n]; };
const at = (k, w, n = 0) => find(k, w, n)[0], end = (k, w, n = 0) => find(k, w, n)[1], st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
const B = [0, 0, ...[...Array(16)].map((_, i) => (en(i + 1) + st(i + 2)) / 2 + .02), DURATION + 1];
export const CUE = { B,
  muslim1: at(1, 'Muslim') - .15, naik2: B[2] + .1, hadis2: at(2, 'Sesungguhnya') - .4, gugur: at(2, 'gugur') - 1.4, umpama2: at(2, 'dan') - .1, beritahu2: at(2, 'Beritahulah') - .1,
  pudar3: at(3, 'berkata'), ia: at(3, 'Ia') - .12, daun: at(4, 'daunnya') - .1, buah4: at(4, 'buahnya') - .1, tapi4: at(4, 'Tapi') - .1, akar4: at(4, 'Akarnya') - .1,
  belah: at(5, 'membuat') - .2, dengar: at(5, 'Dengar') - .1, lihat: at(5, 'perhatikan') - .25,
  surah6: st(6) - .1, ayat24: at(6, 'Tidakkah') - .35, akar6: at(6, 'pangkalnya') - .12, pucuk6: at(6, 'cabang') - .1,
  ayat25: st(7) - .3, masak: at(7, 'mengeluarkan'), masak2: at(7, 'supaya') - .2,
  apa8: st(8) - .1, syahadah: at(8, 'Syahadah') - .1, pangkal8: at(8, 'pangkal') - .1, la8: at(8, 'La') - .25,
  buah9: st(9) - .1, sentiasa9: at(9, 'sentiasa') - .1, panas: at(9, 'panas') - .2, sejuk: at(9, 'sejuk') - .3, malam9: at(9, 'malam') - .15, siang9: at(9, 'siang') - .15, angkat: at(9, 'sentiasa', 1) - .15, malam9b: at(9, 'malam', 1) - .7, hujung9: at(9, 'hujung-hujung') - .1, tiap9: at(9, 'ketika') - 1.45,
  kedua: st(10) - .1, ayat26: at(10, 'Dan') - .4, condong: at(10, 'mudah') - .75, cabut: at(10, 'tercabut') - .1, tiada10: at(10, 'tidak', 1) - .1,
  dua11: st(11) - .1, beza: at(11, 'Bezanya') - .15, bawah11: at(11, 'di') - .1,
  suatu12: st(12) - .1, bawah12: at(12, 'bawah') - .1, situ: at(12, 'situ') - .1, soalan12: at(12, 'ada') - .1,
  rasul13: st(13) - .1, hadis13: at(13, 'Seorang') - .4, itulah: at(13, 'Itulah') - .1, ayat27: at(13, 'Allah', 2) - .35,
  tak14: st(14) - .1, sama14: at(14, 'Kalimahnya') - .1, akar14: at(14, 'Yang') - .1, itu14: at(14, 'itulah') - .1, temu: at(14, 'jawapan') + .15, teguh14: at(14, 'Dan') - .1,
  malam15: st(15) - .1, sebut15: at(15, 'sebutlah') - .1, la15: at(15, 'La') - .15, senyap: end(15, 'illallah') + .1, bukan15: at(15, 'Bukan') - .1, akar15: at(15, 'Untuk', 1) - .1,
  jaga: st(16) - .1, atas16: at(16, 'sementara') - .1,
  infaq: st(17) - .1, jom: at(17, 'Jom') - .1, rm: at(17, 'satu') - .05, msi: at(17, 'Masjid') - .1, qr: en(17) + .35 };
window.CUE = CUE; const C = CUE;
const T_DUA = B[10] - .12, T_MSI = B[17];
const A = '../../assets/img/', canvas = document.getElementById('gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
const IMG = {}, loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; });
const cam = camera(40), F = {}, DEG = Math.PI / 180; cam.far = 1600;
// view: [camera x y z, look-at x y z, fov, how many px the picture is moved down the screen]. vp: [left, width] of the part of the screen that is drawn; the aim stays in the middle of that part
const view = (x, near = .1, vp = [0, W]) => { cam.near = near; cam.up.set(0, 1, 0); cam.position.set(x[0], x[1], x[2]); cam.fov = x[6] ?? 40; cam.setViewOffset(W, H, (W - vp[1]) / 2, -(x[7] ?? 0), vp[1], H); cam.lookAt(x[3], x[4], x[5]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); renderer.setViewport(vp[0], 0, vp[1], H); renderer.setScissor(vp[0], 0, vp[1], H); renderer.setScissorTest(vp[1] < W); };
const napas = (x, t, f = 1) => { x[0] += .035 * f * Math.sin(t * .62); x[1] += .028 * f * Math.sin(t * .83 + 1); x[3] += .02 * f * Math.sin(t * .51 + 2); x[4] += .024 * f * Math.sin(t * .71 + 4); return x; };
const noCast = sc => sc.traverse(q => { if (q.isMesh) { const m = [].concat(q.material)[0]; if (m.transparent || q.userData.noCast || m.isMeshBasicMaterial || m.isShaderMaterial) q.castShadow = false; } });
const SKY = kubah(), T1 = V(0, 0, 0), COL = h => new THREE.Color(h), ZF = N.ZF, KP = N.KP;
const sj = (s, half, far, map = 2048) => { s.sc.traverse(m => { if (m.isMesh && m.material.isMeshPhongMaterial) m.castShadow = m.receiveShadow = true; }); shadows(s.sc, s.L.dir, half, map); s.L.dir.shadow.camera.far = far; };
const S = {
  senja: suasana({ tb: .28, top: 0x1f1c62, mid: 0x8a549c, hor: 0xffa06c, em: .22, sun: [-.42, .06, -1], sc: 0xffd098, sp: .75, sw: 5, st: .35, hs: 0xd8c4f4, hg: 0x7a5668, hi: 1.20, dc: 0xffc48c, di: 1.75, dd: [6, 7, 7], n: 60, f: 200, cl: 0xe49ab4 }),
  malam: suasana({ tb: .12, top: 0x050a2a, mid: 0x0e1750, hor: 0x40438c, em: .20, sun: [.5, .1, -1], sc: 0x8a96e0, sp: .22, sw: 5, st: 1, hs: 0xb8c4ff, hg: 0x625c94, hi: 1.45, dc: 0xd6deff, di: 1.5, dd: [-5, 7, 8], n: 60, f: 200, cl: 0x5660a4 }),
  subuh: suasana({ tb: .2, top: 0x101c58, mid: 0x5a6cc0, hor: 0xffb088, em: .20, sun: [-.1, .0, -1], sc: 0xffd0a0, sp: .55, sw: 5, st: .35, hs: 0xb4bcf4, hg: 0x5a4a6c, hi: 1.25, dc: 0xffc49a, di: 1.3, dd: [4, 6, 7], n: 60, f: 200, cl: 0xa890c8 }),
  fajar: suasana({ tb: .28, top: 0x2c5cb8, mid: 0x84a4e8, hor: 0xffbc80, em: .19, sun: [.30, .10, -1], sc: 0xffe2a8, sp: .55, sw: 6, ray: .6, st: 0, hs: 0xe0dcff, hg: 0x9a7a60, hi: 1.12, dc: 0xffd29a, di: 1.95, dd: [7, 6, 6], n: 60, f: 200, cl: 0xffd2c4 }),
  pagi: suasana({ tb: .30, top: 0x2f86e0, mid: 0x62b0f0, hor: 0xf2ecd8, em: .20, sun: [.36, .22, -1], sc: 0xfff2cc, sp: .75, sw: 6, ray: .5, st: 0, hs: 0xeef2ff, hg: 0xa49468, hi: 1.20, dc: 0xffeac0, di: 2.05, dd: [6, 8, 7], n: 60, f: 220, cl: 0xffffff }),
  tengah: suasana({ tb: .32, top: 0x1f74d8, mid: 0x4aa2ee, hor: 0xc0e4f8, em: .22, sun: [.0, .95, -1], sc: 0xffffff, sp: .6, sw: 7, st: 0, hs: 0xeef4ff, hg: 0x9a8c60, hi: 1.3, dc: 0xfff8e4, di: 2.0, dd: [1, 11, 5], n: 60, f: 220, cl: 0xffffff }),
  panas: suasana({ tb: .36, top: 0x2f8ae0, mid: 0x8cc8ec, hor: 0xffe6a4, em: .24, sun: [.05, .5, -1], sc: 0xfff2b8, sp: .95, sw: 4, ray: .8, st: 0, hs: 0xfff2d8, hg: 0xb89458, hi: 1.35, dc: 0xffe8a8, di: 2.5, dd: [2, 11, 6], n: 60, f: 220, cl: 0xfffaf0 }),
  sejuk: suasana({ tb: .18, top: 0x5f7fae, mid: 0x9db6d2, hor: 0xdde7f0, em: .24, sun: [.3, .3, -1], sc: 0xffffff, sp: .25, sw: 5, st: 0, hs: 0xe4eeff, hg: 0x8a94a8, hi: 1.45, dc: 0xdfeaff, di: 1.0, dd: [-4, 9, 6], n: 60, f: 220, cl: 0xc8d4e2 }),
  petang: suasana({ tb: .28, top: 0x3c4aa4, mid: 0xc07aa8, hor: 0xffb060, em: .22, sun: [-.45, .12, -1], sc: 0xffe09a, sp: .95, sw: 4, st: 0, hs: 0xf0d4e4, hg: 0x8a5c58, hi: 1.2, dc: 0xffb870, di: 1.9, dd: [-7, 6, 7], n: 60, f: 200, cl: 0xffb8a0 }),
  kering: suasana({ tb: .26, top: 0x6a88b8, mid: 0xbab4a8, hor: 0xf0d09c, em: .22, sun: [-.3, .2, -1], sc: 0xfff0c8, sp: .5, sw: 5, st: 0, hs: 0xf4e8d8, hg: 0xa8885c, hi: 1.22, dc: 0xffe2b0, di: 1.8, dd: [-5, 9, 7], n: 60, f: 200, cl: 0xf2dcbc }),
  msi: suasana({ top: 0x2f80dc, mid: 0x74b4f0, hor: 0xffe6c0, em: .18, sun: [-60, 26, -120], sc: 0xfff0cc, sp: .6, sw: 6, ray: .5, st: 0, hs: 0xe4e8ff, hg: 0xb79f86, hi: .64 * Math.PI, dc: 0xffe4b8, di: 1.06 * Math.PI, dd: [-70, 80, 70], n: 900, f: 1600, fc: 0xf0e8dc }) };
// moods along time: keys [t, name]
const kunci = K => t => { if (t <= K[0][0]) return [K[0][1], K[0][1], 0]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return [K[i - 1][1], K[i][1], eio(p(t, K[i - 1][0], K[i][0]))]; const z = K[K.length - 1][1]; return [z, z, 0]; };
const langit = (s, m, t, aim) => SKY.set(s.sc, cam, s.L, S[m[0]], S[m[1]], m[2], t, aim);
// a level along time: keys [t, value], smooth between them
const aras = K => t => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], eio(p(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };

// ================================================================ set D: the two cakes (babak 1 to 16)
const orb = (az, e, d, q = [0, 0, 0], fov = 36, sh = 0) => [q[0] + Math.sin(az * DEG) * Math.cos(e * DEG) * d, q[1] + Math.sin(e * DEG) * d, q[2] + Math.cos(az * DEG) * Math.cos(e * DEG) * d, ...q, fov, sh];
const BY = [[-6.3, -.75, 1, 1], [-3.15, -.55, 2, 0], [3.35, -.6, 3, 2]]; // the three dark trees: x, z, seed, shape; the palm is the fourth, at the place of the shoot
const G0 = [0, 0, ZF], TEMU = 1.95; // the cut edge under the trunk; where on the long root the two lights meet (metres from the trunk)
const AWAL = orb(-7, 7, 19, [0, .5, 0], 36, 130), AKHIR = orb(-7, 7, 46, [0, .5, 0], 36, 110); // the opening view; babak 16 has the same angle, further away so that the whole palm fits
function buildDiorama() {
  const s = F.d = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 60, 220); s.L = lights(sc, {}); s.L.jauh = 34; const g1 = s.g1 = new THREE.Group(), g2 = s.g2 = new THREE.Group(); sc.add(g1, g2);
  s.k1 = N.kek(); s.k1.bk.add(N.rumput(430, 5, N.belakang), N.bunga(16, 3, N.belakang)); s.k1.fl.add(N.rumput(230, 6, N.kiri), N.bunga(8, 9, N.kiri)); s.k1.fr.add(N.rumput(230, 7, N.kanan), N.bunga(8, 12, N.kanan)); s.tn = N.tunas(); s.km = N.kurma(7); s.by = BY.map(([x, z, n, b]) => { const q = N.pokokBayang(n, b); q.position.set(x, 0, z); g1.add(q); return q; });
  s.ak = N.binaAkar([...N.garisAkar(), ...N.pangkal(), ...N.akarPanjang()]); s.lm = laman(); s.lm.rp.visible = false; s.tk = N.titikNaik(); s.sj = N.salji(); g1.add(s.k1, s.tn, s.km, s.ak, s.lm, s.tk, s.sj);
  s.k2 = N.kek(true); s.k2.bk.add(N.rumput(70, 15, N.belakang, [0xb09a58, 0xa08848, 0xc4b070])); s.k2.fl.add(N.rumput(40, 16, N.kiri, [0xb09a58, 0xa08848, 0xc4b070])); s.k2.fr.add(N.rumput(40, 17, N.kanan, [0xb09a58, 0xa08848, 0xc4b070])); s.p2 = N.pokokKedua(); s.ps = pasirTiup(); s.dt = N.daunTerbang(); g2.add(s.k2, s.p2, s.ps, s.dt);
  // lights that travel along the long root and meet
  s.c1 = [gl(0xffb040, 1, 0, 0, 0, 0), gl(0xfff2c8, 1, 0, 0, 0, 0)]; s.c2 = [gl(0xffb040, 1, 0, 0, 0, 0), gl(0xfff2c8, 1, 0, 0, 0, 0)]; s.cm = gl(0xffc860, 1, 0, 0, 0, 0); s.bl = gl(0xffb850, 1, 0, -2.6, ZF - .3, 0); g1.add(...s.c1, ...s.c2, s.cm, s.bl); s.lp = new THREE.PointLight(0xffb450, 0, 9, 1.2); s.lp.position.set(0, .9, 1.6); g1.add(s.lp); const T = V(0, 0, 0);
  const CL = [[-15, 13, -26, 4.6, 1.7, 2.8], [-11.2, 12.2, -26, 3.0, 1.2, 2.2], [16, 20, -30, 5.6, 2, 2.8], [20.5, 19.2, -30, 3.4, 1.4, 2.2], [-19, 28, -34, 5.4, 1.9, 2.8], [-21, 4, -30, 5, 1.6, 2.8], [-16.5, 3.3, -30, 3.0, 1.1, 2.4], [20, 7, -32, 5.4, 1.6, 2.6], [15.8, 6.2, -32, 3.2, 1.1, 2.4]]; s.aw = awanan(CL, 0xffffff, 5, 1); sc.add(s.aw); s.mn = bulan(11); s.mt = N.matahari(9); sc.add(s.mn, s.mt);
  sj(s, 11.5, 80, 2048); s.L.dir.shadow.normalBias = .045; noCast(sc); sc.traverse(m => { if (m.isMesh && !m.material.transparent) m.receiveShadow = true; });
  // ---- camera
  const kA = jalur([[-.6, ...AWAL], [B[2] - .1, ...orb(1, 7, 6.8, [0, .62, 0], 36, 130)],
    [C.naik2 + 1.5, ...orb(-7, 6, 41, [-1.5, 1.2, 0], 36, 390)], [C.gugur, ...orb(-3, 6, 40.5, [-1.5, 1.2, 0], 36, 400)], [B[3] - .2, ...orb(4, 6, 39.5, [-1.4, 1.2, 0], 36, 410)],
    [C.ia - .2, ...orb(4, 6, 33, [-.1, 2.8, 0], 36, 220)], [B[4] - .1, ...orb(0, 6, 30, [0, 3.1, 0], 36, 200)],
    [C.daun + .35, 2.5, 8.9, 6.6, .35, 6.95, 0, 42, 130], [C.buah4 - .3, 2.2, 8.4, 6.4, .35, 6.75, 0, 42, 130], [C.buah4 + .5, ...orb(26, -9, 5.3, [0, 5.9, .2], 40, 40)], [C.tapi4, ...orb(21, -11, 5.1, [0, 5.85, .2], 40, 40)], [C.tapi4 + 1.5, .8, 2.4, 9.4, .05, 1.8, .3, 38, 40], [C.akar4 - .1, ...orb(0, 3.2, 13.4, G0, 36, 0)], [B[5] + .2, ...orb(0, 3.2, 13.0, G0, 36, 0)],
    [C.belah + .2, ...orb(0, 3.6, 30, G0, 36, 0)], [C.belah + 1.7, ...orb(0, 4.6, 37.5, G0, 36, 0)], [C.lihat, ...orb(-2, 4.4, 39, G0, 36, 40)], [B[6] + .1, ...orb(-5, 3.6, 36.5, [0, 0, ZF], 36, 60)],
    [C.ayat24 + .5, ...orb(-6, 4, 60, G0, 36, 600)], [C.akar6, ...orb(1, 4, 58.5, G0, 36, 605)], [B[7] - .3, ...orb(5, 4.4, 57, G0, 36, 612)],
    [C.ayat25 + 1.0, ...orb(9, -1, 18, [0, 5.75, 0], 38, 330)], [B[8] - .5, ...orb(-5, -4, 14.6, [0, 5.65, 0], 38, 330)],
    [C.apa8 + 1.5, ...orb(-4, 2.6, 20.5, G0, 36, -260)], [C.la8, ...orb(0, 2.0, 17.6, G0, 36, -290)], [B[9] - .3, ...orb(3, 1.6, 16.2, G0, 36, -290)],
    [C.buah9 + 1.6, ...orb(-8, 3, 27, [0, 5.0, 0], 36, 300)], [C.angkat, ...orb(4, 0, 24, [0, 5.7, 0], 36, 330)], [C.tiap9 + .9, ...orb(12, -2, 24.5, [0, 6.0, 0], 36, 330)], [T_DUA, 4.6, 4.4, 21, .3, 27, -2, 36, 360], [T_DUA + .5, 4.6, 4.4, 21, .3, 31, -2, 36, 360]]);
  const kB = jalur([[T_DUA - .3, -5, 9, 40, 0, 46, -2, 36, 360], [T_DUA, -5, 9.4, 41, 0, 42, -2, 36, 370], [C.kedua + 1.5, ...orb(-9, 14, 52, [.5, .2, 0], 36, 560)], [C.condong, ...orb(-3, 12, 51, [.8, .2, 0], 36, 560)], [C.cabut + 1.3, ...orb(2, 11, 41, [1.9, .3, 0], 36, 500)], [C.tiada10 + 1.6, ...orb(4, 12, 28, [2.5, .5, 0], 36, 430)], [B[11] + .2, ...orb(6, 12, 26, [2.4, .5, 0], 36, 430)]]);
  const kC = jalur([[B[11] - .3, ...orb(0, 6.5, 58, G0, 36, 70)], [C.beza, ...orb(0, 5, 53, G0, 36, 60)], [B[12] - .35, ...orb(0, 4.6, 50, G0, 36, 50)], [C.suatu12 + 1.4, ...orb(5, 6, 36, [1.6, 1.6, ZF], 36, 40)], [C.bawah12 + .1, ...orb(0, 2.4, 21, [4.8, 0, ZF], 36, 0)], [B[13] - .1, ...orb(0, 2.4, 20.6, [4.8, 0, ZF], 36, 0)],
    [C.hadis13 + .6, ...orb(-1, 1.8, 18.4, [4.95, 0, ZF], 36, 100)], [B[14] - .2, ...orb(1, 1.8, 17.2, [5.0, 0, ZF], 36, 120)], [C.sama14 + .6, ...orb(1, 2.0, 18.5, [4.7, 0, ZF], 36, 120)], [C.akar14 + 1.5, ...orb(-1, 3.2, 41, [1.2, 0, ZF], 36, 190)], [C.temu, ...orb(0, 3.2, 39, [1.2, 0, ZF], 36, 200)], [C.teguh14 + .3, ...orb(2, 3.4, 40, [.9, 0, ZF], 36, 262)], [B[15] - .4, ...orb(3, 3.6, 39, [.8, 0, ZF], 36, 270)],
    [C.malam15 + 1.7, ...orb(17, 5, 33.5, [-1.2, 1.0, -.6], 36, 440)], [C.senyap + .4, ...orb(14, 4.8, 32, [-1.2, 1.0, -.6], 36, 440)], [C.bukan15 + .8, ...orb(12, 4.8, 31.4, [-1.2, 1.0, -.6], 36, 440)], [C.akar15 + 1.2, ...orb(5, 3.4, 33, [-.3, 0, ZF], 36, 270)], [B[16] - .5, ...orb(3, 3.4, 31, [-.3, 0, ZF], 36, 250)],
    [C.jaga + 1.1, ...AKHIR], [B[17] + 1, ...orb(-6.2, 7, 43, [0, .5, 0], 36, 110)]]);
  s.kam = t => t < T_DUA ? kA(t) : t < B[11] ? kB(t) : kC(t);
  const c9 = C.tiap9, mood = kunci([[C.belah - .4, 'pagi'], [C.lihat + .6, 'petang'], [C.ayat24 - .6, 'petang'], [C.ayat24 + 1, 'senja'], [B[7] - .4, 'senja'], [C.ayat25 + 1.2, 'fajar'], [C.masak + 3, 'fajar'], [C.masak2, 'pagi'], [B[8] - .3, 'pagi'], [C.apa8 + 1.6, 'senja'], [B[9] - .2, 'senja'], [C.buah9 + 1.1, 'pagi'], [C.sentiasa9, 'pagi'], [C.sentiasa9 + .7, 'tengah'], [C.sentiasa9 + 1.4, 'petang'], [C.sentiasa9 + 2.0, 'malam'], [C.sentiasa9 + 2.3, 'malam'], [C.panas + .15, 'panas'], [C.sejuk - .15, 'panas'], [C.sejuk + .3, 'sejuk'], [C.malam9 - .1, 'sejuk'], [C.malam9 + .35, 'malam'], [C.siang9 - .05, 'malam'], [C.siang9 + .45, 'tengah'], [C.siang9 + 1.0, 'tengah'], [C.angkat, 'petang'], [C.malam9b - .9, 'petang'], [C.malam9b + .1, 'malam'], [C.hujung9 - .3, 'malam'], [C.hujung9 + .35, 'fajar'], [c9 - .1, 'petang'], [c9 + .6, 'malam'], [c9 + 1.3, 'pagi'], [c9 + 1.9, 'petang'], [T_DUA - .1, 'kering'],
    [B[12] - .5, 'kering'], [C.suatu12 + .9, 'senja'], [C.situ, 'senja'], [C.rasul13 + 1.6, 'malam'], [C.akar15 + .8, 'malam'], [C.jaga + .4, 'subuh'], [C.atas16 + .4, 'subuh'], [B[17] + .3, 'fajar']]);
  // ---- roots: strength and front of the network (K0, F0) and of the long root (K1; lit where s < A or s > B_)
  const F0 = t => 13 * eo(p(t, C.lihat, C.lihat + 3.2)) * p(t, C.lihat, C.lihat + .3), K0 = aras([[C.lihat - .1, 1], [C.lihat + 3, 1.05], [C.ayat24, .72], [C.akar6 - .2, .72], [C.akar6 + .5, 1.5], [C.pucuk6, 1.35], [C.pucuk6 + 1.2, .85], [C.apa8 + 1, .85], [C.la8, .9], [C.la8 + .8, 1.4], [B[9], 1.1], [C.dua11, .8], [C.beza + .2, .9], [C.beza + 1.0, 1.35], [B[12], 1.1], [C.bawah12, .55], [C.hadis13, .14], [C.sama14, .14], [C.akar14 + .7, .95], [C.temu - .1, .95], [C.temu + .5, 1.5], [B[15], 1.2], [C.malam15 + 1.5, .85], [C.akar15, .85], [C.akar15 + 1.1, 1.4], [C.jaga, 1.2], [C.atas16 + 1, 1.45]]);
  const K1 = aras([[C.bawah12 - 1, 0], [C.bawah12, .95], [C.hadis13, 1.2], [C.temu, 1.25], [C.temu + .5, 1.6], [C.temu + 2.5, 1.2]]), UA = aras([[C.suatu12 + .6, 12], [C.bawah12 + .4, .1], [C.akar14 + .9, .1], [C.temu, TEMU], [C.temu + .1, 12]]), UB = aras([[C.suatu12 + .5, 99], [C.suatu12 + .51, 3.1], [C.akar14 + 1.0, 3.1], [C.temu, TEMU]]);
  const gelap = aras([[C.belah, 0], [C.lihat + 1.5, .30], [C.ayat24 + 1, .38], [B[7], .3], [C.ayat25 + 1, .1], [B[8], .1], [C.apa8 + 1.5, .55], [B[9], .55], [C.dua11, .12], [B[12] - .2, .12], [C.bawah12, .62], [C.hadis13, 1], [C.sama14, 1], [C.akar14 + 1.5, .85], [B[15], .85], [C.malam15 + 1.5, .8], [C.akar15 + 1, .85], [C.jaga + .5, .55]]);
  const cakera = (K, t) => { for (const [a, b] of K) if (t > a && t < b) return p(t, a, b); return -1; }, SUN = [[C.buah9 + .2, C.sentiasa9 + 1.6], [C.panas - .5, C.malam9 + .1], [C.siang9 - .1, C.malam9b - .1], [C.hujung9 - .1, c9 + .35], [c9 + .8, T_DUA + .6]], MOON = [[C.sentiasa9 + 1.4, C.panas], [C.malam9 - .2, C.siang9 + .3], [C.malam9b - .4, C.hujung9 + .3], [c9 + .1, c9 + 1.2]];
  // part 1: the palm's cake, part 2: the second tree's cake
  s.lukis = (t, siri, x, vp) => {
    const mo = mood(t), jauh = Math.hypot(x[0] - x[3], x[1] - x[4], x[2] - x[5]); view(napas(x, t, clamp((jauh - 1) / 30, .10, 1)), .1, vp); langit(s, mo, t, T1.set(0, 1.5, 0)); TEMBUS.value = lerp(S[mo[0]].tb, S[mo[1]].tb, mo[2]); g1.visible = siri === 1; g2.visible = siri === 2;
    s.aw.material.color.setHex(S[mo[0]].cl).lerp(COL(S[mo[1]].cl), mo[2]); s.aw.material.emissive.copy(s.aw.material.color).multiplyScalar(.30); s.aw.position.x = .09 * t % 8 - 2 + (t > C.buah9 && t < T_DUA ? 3 * Math.sin((t - C.buah9) * .8) : 0);
    // sun and moon cross the sky while time runs fast; a still moon in babak 12 to 15
    const lk = (o, u, r = 150) => { const f = V(x[3] - x[0], 0, x[5] - x[2]).normalize(), k = V(-f.z, 0, f.x), h = (u * 2 - 1) * 34; o.position.set(x[0] + f.x * r + k.x * h, x[1] + 4 + 30 * Math.sin(Math.PI * u), x[2] + f.z * r + k.z * h); }, us = cakera(SUN, t), um = cakera(MOON, t); s.mt.set(us < 0 ? 0 : clamp(Math.sin(Math.PI * us) * 3)); if (us >= 0) lk(s.mt, us); s.mn.set(um >= 0 ? clamp(Math.sin(Math.PI * um) * 3) : vis(t, C.hadis13 - 1, C.jaga + .6, 1.5, 1)); if (um >= 0) lk(s.mn, um); else if (t < C.malam15 - .3) s.mn.position.set(x[0] + lerp(15, 17, eio(p(t, C.akar14, C.akar14 + 1.6))), lerp(30, 20, eio(p(t, C.akar14, C.akar14 + 1.6))), -124); else s.mn.position.set(-44, 21, -124);
    if (siri === 1) {
      s.k1.buka(t < C.belah ? 0 : p(t, C.belah, C.belah + 1.9)); const gp = gelap(t), k0 = K0(t); s.k1.U.uGelap.value = gp; s.ak.visible = t > C.belah - .1;
      const f0 = F0(t), l12 = t > C.suatu12 + .5; s.ak.set({ T: t, K0: k0, F0: f0, K1: l12 ? K1(t) : k0, A: l12 ? UA(t) : f0, B: l12 ? UB(t) : 99, Gelap: gp });
      // light leaking through the seam while the cake opens, and the glow behind the roots
      const bk = vis(t, C.belah, C.belah + 1.6, .35, .9); s.bl.material.opacity = Math.max(.75 * bk, .20 * clamp(k0) * p(f0, 0, 6)); s.bl.scale.set(lerp(12, 3 + 13 * p(t, C.belah, C.belah + 1.4), bk > 0 ? 1 : 0), 12, 1); s.bl.position.z = ZF + .05; s.lp.intensity = 2.4 * clamp(k0) * p(f0, 0, 5) * (t < B[9] || t > B[11] ? 1 : .3);
      // the two lights on the long root
      const tit = (o, u, k) => { T.copy(N.PANJANG.getPointAt(clamp(u / N.PANJANG.getLength(), 0, 1))); o.forEach((q, i) => { q.visible = k > .01; q.position.set(T.x, T.y, T.z + ZF + .15); q.scale.setScalar((i ? .55 : 1.9) * (1 + .08 * Math.sin(t * 9 + i))); q.material.opacity = (i ? 1 : .75) * k; }); }, jl = vis(t, C.akar14 + .9, C.temu + .15, .5, .15); tit(s.c1, UA(t), jl); tit(s.c2, UB(t), jl); T.copy(N.PANJANG.getPointAt(TEMU / N.PANJANG.getLength())); const mt = vis(t, C.temu - .05, C.temu + 2.2, .15, 1.9); s.cm.visible = mt > .01; s.cm.position.set(T.x, T.y, T.z + ZF + .2); s.cm.scale.setScalar(2 + 7 * eo(p(t, C.temu, C.temu + 1.2))); s.cm.material.opacity = .95 * mt;
      // shoot, dark trees, palm
      const angin = .5 + .9 * vis(t, C.gugur - .4, B[3] + .5, .8, 1.2) + .25 * vis(t, C.senyap, C.bukan15, .8, .8), kp = eback(p(t, C.naik2 + .55, C.naik2 + 1.5)); s.tn.set(1.3 * (t < C.naik2 + .4 ? 1 : 1 - eio(p(t, C.naik2 + .4, C.naik2 + .9))), t, 1); s.by.forEach((q, i) => q.set(t > C.pudar3 + 4 ? 0 : eback(p(t, C.naik2 + .15 + i * .2, C.naik2 + 1.1 + i * .2)), eio(p(t, C.pudar3 + i * .35, C.pudar3 + 1.5 + i * .35)), t, C.gugur));
      s.km.set(KP * Math.max(0, kp), t, { angin }); s.km.singkap(vis(t, C.daun + .3, C.tapi4 + 1.6, C.buah4 + .5 - C.daun, 1), 25); s.km.singkap(.75 * vis(t, C.ayat25 - .3, C.buah9 + .4, 1.4, .8), 3); const pel = vis(t, C.pucuk6, B[7] + .1, .4, .8), pl9 = .34 * vis(t, C.angkat, T_DUA, 1, 1); s.km.pakai({ By: t < C.ia ? -1 : t < C.ia + 2.1 ? lerp(-.2, 8.9, eio(p(t, C.ia, C.ia + 2))) : 99, Pel: Math.max(pel, pl9), PelR: pel > 0 ? 4.6 * eo(p(t, C.pucuk6, C.pucuk6 + 1.7)) : 9, Masak: t < C.masak ? 0 : eio(p(t, C.masak, C.masak2 + .6)) * .999 + .001 });
      s.tk.set(vis(t, C.angkat - .1, T_DUA + .3, .9, .5), t); s.sj.set(vis(t, C.sejuk - .1, C.malam9 + .4, .35, .4), t);
      // the kampung house of babak 15: one window lit
      const kg = t < C.malam15 - .5 ? 12 : t < C.jaga ? 12 * (1 - eio(p(t, C.malam15 - .5, C.malam15 + 1.2))) : 12; const kh = t > C.akar15 ? 12 * eio(p(t, C.jaga - .75, C.jaga + .35)) : kg; s.lm.set(kh, 1, t); s.lm.children.forEach(o => { if (o !== s.lm.rp && o.position.z > ZF - .5) o.visible = false; }); const nf = 1 + .10 * vis(t, C.senyap, C.bukan15, .8, .8) * Math.sin((t - C.senyap) * 2.1); s.lm.W.forEach(([m, h], i) => { const on = i === 1 ? 1 : 0; m.emissive.setHex(0xffa838).multiplyScalar(on * nf); h.material.opacity = .62 * on * nf; }); s.lm.lp.position.x = 1.45; s.lm.lp.intensity = 5.5;
    } else {
      const sp = t >= B[11]; s.k2.buka(sp ? p(t, C.beza, C.beza + 1.25) : 0); s.k2.U.uGelap.value = 0; const lean = sp ? 0 : .10 * eio(p(t, C.condong - .9, C.condong + .7)) + .10 * eio(p(t, C.condong + .5, C.cabut + .1)) + .035 * Math.sin(t * 6.5) * vis(t, C.condong - .6, C.cabut + .3, .6, .3), jt = p(t, C.cabut + .05, C.cabut + 1.25), fall = jt < 1 ? jt * jt * (1.4 * jt - .4 * jt * jt) : 1, tol = jt >= 1 ? .045 * Math.exp(-(t - C.cabut - 1.25) * 3.4) * Math.cos((t - C.cabut - 1.25) * 11) - .045 * Math.exp(-(t - C.cabut - 1.25) * 3.4) : 0, a = sp ? 0 : clamp(lerp(lean, .93, clamp(fall)) + tol, 0, 1), kuat = sp ? 0 : vis(t, C.condong - 1.4, B[11], 1.2, .6); s.p2.set(1, t, a, .5 + 1.6 * kuat, C.cabut + .1); s.ps.set(sp ? .25 : .35 + .65 * kuat, t); s.dt.set(kuat, t);
    }
    renderer.render(sc, cam); };
  s.draw = t => { const L = lerp(0, W / 2, 1) + (W / 2) * eio(p(t, B[12] - .3, B[12] + .65)); if (t < T_DUA) return s.lukis(t, 1, s.kam(t), [0, W]); if (t < B[11]) return s.lukis(t, 2, s.kam(t), [0, W]); if (L >= W - .5) return s.lukis(t, 1, s.kam(t), [0, W]); const w = Math.round(L), x = s.kam(t); s.lukis(t, 1, x.slice(), [0, w]); const y = kC(Math.min(t, B[12] - .35)); s.lukis(t, 2, y, [w, W - w]); renderer.setViewport(0, 0, W, H); renderer.setScissorTest(false); };
  s.garis = t => t < B[11] || t > B[12] + .65 ? -1 : Math.round(W / 2 + (W / 2) * eio(p(t, B[12] - .3, B[12] + .65)));
}
// ================================================================ set M: Masjid Saujana Impian on a diorama of its own, the donation box in front of it, and the roots of light below its site (babak 17)
function buildMasjid() {
  const s = F.m = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xdcebf2, 900, 1600); s.L = lights(sc, {}); s.L.jauh = 190; const CX = -8, CZ = -8.5, g = s.g = new THREE.Group(), q = s.q = modelMSI(); q.position.set(-CX, 0, -CZ); g.add(q); sc.add(g);
  const sm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: THREE.DoubleSide }), wl = dinding([[-71, -54.5], [71, -54.5], [71, 54.5], [-71, 54.5]].reverse(), -30, 44, sm, 7.5, undefined, 8); wl.position.y = -5.3; g.add(wl); const st = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }); g.add(cyl(98, 102, 5, st(0x8a5434), 0, -37.6, 0, 60), cyl(94, 98, 2.4, st(0xb0764a), 0, -34.6, 0, 60), mesh(new THREE.TorusGeometry(100, .8, 6, 72).rotateX(Math.PI / 2), st(0xe3ad3e, { emissive: 0x3a2400 }), 0, -35.6, 0)); g.traverse(m => { if (m.isMesh) m.receiveShadow = true; });
  // roots of light on the two faces that the camera sees
  const u = 6.2; s.a1 = N.binaAkar(N.garisAkar({ seed: 61, n: 23, xm: 11.1, ym: -4.7 }), (x, y, z) => [x * u, -5.6 + y * u, 57.7 + z * u], u * 1.5); s.a2 = N.binaAkar(N.garisAkar({ seed: 62, n: 19, xm: 8.5, ym: -4.7 }), (x, y, z) => [-74.2 - z * u, -5.6 + y * u, x * u], u * 1.5); g.add(s.a1, s.a2);
  s.aw = awanan([[-150, 60, -260, 46, 17, 22], [-110, 54, -260, 30, 12, 18], [170, 120, -300, 56, 18, 22], [215, 114, -300, 34, 13, 18], [-190, 190, -320, 54, 18, 22], [150, -40, -300, 50, 15, 22], [190, -46, -300, 30, 11, 20], [-170, -70, -280, 52, 15, 22], [-120, -76, -280, 30, 10, 20]], 0xffffff, 5, 1); s.aw.material.emissive = COL(0x9a8c84); sc.add(s.aw);
  const d = s.L.dir; d.castShadow = true; Object.assign(d.shadow.camera, { left: -112, right: 112, top: 100, bottom: -100, near: 10, far: 420 }); d.shadow.mapSize.set(4096, 4096); d.shadow.bias = -.0006; d.shadow.normalBias = .12; d.shadow.radius = 2; noCast(sc);
  const J = T_MSI; s.kam = jalur([[J - .6, ...orb(-24, 13, 410, [0, -8, 0], 36, 60)], [C.jom - .3, ...orb(-30, 14, 440, [0, -8, 0], 36, 0)], [C.jom + .5, ...orb(-33, 15, 470, [0, -8, 0], 36, -250)], [C.rm + .8, ...orb(-36, 14, 460, [0, -8, 0], 36, -250)], [C.msi + .6, ...orb(-38, 11, 430, [0, -12, 0], 36, -110)], [C.qr, ...orb(-40, 11, 420, [0, -12, 0], 36, -100)], [C.qr + 1.1, ...orb(-41, 11, 400, [0, -12, 0], 36, 620)], [DURATION + 1, ...orb(-47, 11, 385, [0, -12, 0], 36, 620)]]);
  // the box stands in front of the model, in a scene of its own
  const f = s.fs = new THREE.Scene(); f.add(new THREE.HemisphereLight(0xf0f4ff, 0x9a86b0, 2.0)); const fl = new THREE.DirectionalLight(0xffeecc, 2.6); fl.position.set(-4, 7, 6); f.add(fl); f.add(fl.target); fl.castShadow = true; Object.assign(fl.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .1, far: 30 }); fl.shadow.mapSize.set(1024, 1024); fl.shadow.bias = -.001;
  const fm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true, ...o }), pd = s.pd = new THREE.Group(); s.tb = tabung(IMG); s.tb.position.y = .06; s.wg = rm1(); pd.add(cyl(1.28, 1.36, .26, fm(0x8a5434), 0, -.19, 0, 40), cyl(1.22, 1.28, .12, fm(0xf2ead8), 0, 0, 0, 40), mesh(new THREE.TorusGeometry(1.30, .045, 6, 48).rotateX(Math.PI / 2), fm(0xe3ad3e, { emissive: 0x3a2400 }), 0, -.05, 0), s.tb, s.wg); s.gt = gl(0xffd070, 1.6, 0, 1.75, .3, 0); pd.add(s.gt); f.add(pd); f.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); noCast(f);
  s.draw = t => { const x = s.kam(t); view(x, 2); langit(s, ['msi', 'msi', 0], t, T1.set(0, 0, 0)); g.rotation.y = -.42 * (1 - eio(p(t, J - .6, C.rm))); s.aw.position.x = 1.2 * (t - J);
    const tj = C.rm + .78, fr = 13 * (1 - (1 - p(t, tj, tj + 2.6)) ** 2), k = 1.25 * p(t, tj, tj + .25) + .18 * Math.sin((t - tj) * 1.6) * p(t, tj + 2, tj + 3); for (const a of [s.a1, s.a2]) { a.visible = t > tj; a.set({ T: t, K0: Math.max(0, k), F0: fr }); } renderer.render(sc, cam);
    const z = 1 - eio(p(t, tj + .35, tj + .95)), kk = eback(p(t, C.jom - .10, C.jom + .60)) * z; if (kk <= .01) return; renderer.clearDepth(); view([0, 2.3, 9.6, 0, .85, 0, 30, 470 + 260 * (1 - z)], .1); pd.scale.setScalar(.92 * kk); pd.rotation.y = -.30 + .22 * Math.sin((t - C.jom) * .5);
    // one ringgit goes in at “satu ringgit”
    const a = C.rm - .75, b = C.rm + .30, u_ = p(t, a, b), w = p(t, b, b + .5), y = u_ < 1 ? lerp(2.78, 2.36, eio(u_)) : lerp(2.36, 1.02, w * w); s.wg.visible = t > a && w < 1; s.wg.position.set(0, y, 0); s.wg.rotation.set(0, lerp(2.2, 0, eo(u_)), .16 * Math.sin(u_ * 7) * (1 - u_)); s.wg.scale.setScalar(.80 * Math.max(.01, eback(p(u_, 0, .45)))); const ds = Math.exp(-Math.max(0, t - b - .42) * 5) * (t > b + .42 ? 1 : 0); s.tb.scale.set(1 + .05 * ds, 1 - .06 * ds, 1 + .05 * ds); s.gt.material.opacity = .9 * vis(t, b + .3, b + 1.3, .15, .8); s.gt.scale.setScalar(1.6 + 2.2 * eo(p(t, b + .3, b + 1.2))); renderer.render(f, cam); };
}
const pilih = t => (t < T_MSI ? F.d : F.m).draw(t);
// ======================================================================
// On-screen text (wording of the storyboard)
const scenes = [], NAVY = '10,12,40', EMAS = '#ffc845';
function addScene(k) { const s = { k, start: B[k], end: B[k + 1] }; s.layer = el(layers, '', 'layer'); scenes.push(s); s.update = () => {}; return s; }
const shade = (e, c = NAVY) => { e.style.textShadow = `0 4px 0 rgba(${c},.75), 0 0 18px rgba(${c},.55), 0 6px 30px rgba(${c},.9)`; e.style.webkitTextStroke = `8px rgba(${c},.85)`; return e; };
const cp = (s, txt, top, size = 40) => { const e = chip(s.layer, txt, top); e.style.fontSize = size + 'px'; return e; };
// a verse on the series panel, its reference on a chip above it. hl: [word from, word to, time]; mk: [html, time]
function ayat(s, words, no, ref, top, size, hl, mk, lh = 1.95, mkSize = 41, pt = 58) { const ch = cp(s, ref, top, 42), q = panel(s, [[words, no]], top + 98, hl.map(([a, b, t]) => [0, a, b, t]), mk, size), e = q.e; Object.assign(e.style, { boxSizing: 'border-box', padding: `${pt}px 34px 24px` }); const ay = e.querySelector('.ay'); ay.style.lineHeight = lh; ay.lang = 'ar'; e.querySelector('hr').style.cssText = 'width:80%;margin:12px auto 18px'; e.querySelector('.mk').style.fontSize = mkSize + 'px'; el(e, 'Terjemahan Basmeih', 'tj');
  const isi = [...e.children];
  // tetap: the card of the verse before is already there, only the words come in. next: when the following verse takes over; the words leave first, so two verses never lie on top of each other
  return { e, ch, upd: (t, a, z, tetap = false, next = 0) => { const k = eo(p(t, a, a + .6)), on = tetap ? +(t >= a) : p(t, a, a + .3), kad = next ? +(t < next) : z, x = (tetap ? p(t, a, a + .2) : 1) * (next ? 1 - p(t, next - .14, next - .01) : 1); fx(e, on * kad, tetap ? 0 : (1 - k) * 60); isi.forEach(c => { c.style.opacity = x; }); fx(ch, (tetap ? on : p(t, a + .15, a + .45)) * kad); q.upd(t); } }; }
// a saying in Malay with the source it comes from. parts: [html, time]
function kata(s, top, parts, ref, size = 50, samar = 0) { const e = el(s.layer, '', 'ayp', { top: top + 'px', boxSizing: 'border-box', padding: '34px 40px 30px' }), m = el(e, parts.map(x => `<span>${x[0]}</span>`).join(' '), 'mk', { fontSize: size + 'px', fontWeight: 600, color: '#fff', lineHeight: 1.32 }), ms = [...m.children]; const r = ref ? el(e, ref, 'rj', { fontSize: '36px', marginTop: '16px' }) : null; return { e, upd: (t, a, z) => { const k = eo(p(t, a, a + .6)); fx(e, p(t, a, a + .3) * z, (1 - k) * 60); ms.forEach((q, i) => { q.style.opacity = lerp(samar, 1, p(t, parts[i][1] - .05, parts[i][1] + .25)); }); if (r) r.style.opacity = p(t, a + .3, a + .6); } }; }
const tamat = (t, k, d = .3) => 1 - p(t, B[k + 1] - d - .03, B[k + 1] - .03);
const T_ = (s, html, top, size, m = 24) => { const e = shade(title(s.layer, html, top, size)); e.style.left = e.style.right = m + 'px'; return e; };
// lines that come one after another: parts [html, time]; earlier lines stay
const baris = (s, parts, top, size) => { const e = T_(s, parts.map(x => `<span style="display:block">${x[0]}</span>`).join(''), top, size), c = [...e.children]; return (t, z) => { fx(e, z); c.forEach((q, i) => { const T = parts[i][1], o = p(t, T, T + .22); q.style.opacity = o; q.style.transform = `translateY(${(1 - eo(p(t, T, T + .4))) * 34}px)`; }); }; };
// a chain of words, each one lighting up when it is spoken. L: [word, time]; sep: html between them
function rantai(s, L, top, size, sep, awal = '') { const e = el(s.layer, awal + L.map((x, i) => (i ? `<span class="sp">${sep}</span>` : '') + `<span class="w">${x[0]}</span>`).join(''), 'rantai', { top: top + 'px', fontSize: size + 'px' }), w = [...e.querySelectorAll('.w')], q = [...e.querySelectorAll('.sp')]; return (t, a, z) => { fx(e, p(t, a, a + .3) * z, (1 - eo(p(t, a, a + .5))) * 30); w.forEach((x, i) => { const T = L[i][1], on = p(t, T, T + .18), kini = on > 0 && (i === L.length - 1 || t < L[i + 1][1]); x.style.color = on > .5 ? EMAS : '#fff'; x.style.opacity = lerp(.62, 1, on); x.style.transform = `scale(${1 + .10 * on * (kini ? 1 - .6 * p(t, T + .2, T + .6) : 0)})`; if (i) q[i - 1].style.opacity = lerp(.45, 1, on); }); }; }
const besar = (t, T) => 1 + .07 * vis(t, T, T + .5, .12, .3);
function buildText() {
  { const s = addScene(1), b = baris(s, [['Pokok apa yang', -1], ['seperti <em>seorang Muslim?</em>', C.muslim1 - .35]], 252, 78); s.update = t => b(t, tamat(t, 1)); }
  { const s = addScene(2), a = kata(s, 214, [['“Sesungguhnya antara pokok-pokok, ada sebatang pokok yang tidak gugur daunnya,', C.hadis2], ['dan ia perumpamaan orang Muslim.', C.umpama2], ['Beritahulah kepadaku, pokok apakah itu?”', C.beritahu2]], 'Sahih Al-Bukhari 131', 47, .34); s.update = t => a.upd(t, C.hadis2, tamat(t, 2)); }
  { const s = addScene(3), a = kata(s, 236, [['“Ia <span style="color:#ffc845">pokok kurma</span>.”', 0]], 'Sahih Al-Bukhari 131', 80); s.update = t => a.upd(t, C.ia, tamat(t, 3)); }
  { const s = addScene(4), r = rantai(s, [['Daun', C.daun], ['Buah', C.buah4], ['Akar?', C.akar4]], 286, 82, '&nbsp;·&nbsp;'); s.update = t => r(t, C.daun - .3, tamat(t, 4)); }
  { const s = addScene(5), b = baris(s, [['Perhatikan <em>akarnya.</em>', C.lihat]], 252, 84); s.update = t => b(t, tamat(t, 5)); }
  { const s = addScene(6), a = ayat(s, AYAT['14:24'], 24, 'Surah Ibrahim 14:24', 208, 62, [[10, 11, C.akar6], [12, 14, C.pucuk6]], [['Tidakkah engkau melihat (wahai Muhammad) bagaimana Allah mengemukakan satu perbandingan, iaitu:', C.ayat24 + .3], ['kalimah yang baik adalah sebagai sebatang pohon yang baik,', at(6, 'kalimah') - .1], ['yang pangkalnya (akar tunjangnya) tetap teguh,', C.akar6], ['dan cabang pucuknya menjulang ke langit', C.pucuk6]], 2.02, 38, 46); s.update = t => a.upd(t, C.ayat24, tamat(t, 6)); }
  { const s = addScene(7), a = ayat(s, AYAT['14:25'], 25, 'Surah Ibrahim 14:25', 208, 66, [[0, 1, C.masak]], [['Dia mengeluarkan buahnya pada tiap-tiap masa dengan izin Tuhannya.', C.ayat25 + .2], ['Dan Allah mengemukakan perbandingan-perbandingan itu untuk manusia,', at(7, 'Dan') - .1], ['supaya mereka beringat (mendapat pelajaran)', at(7, 'supaya') - .1]], 2.0, 39, 62); s.update = t => a.upd(t, C.ayat25, tamat(t, 7)); }
  { const s = addScene(8), a = kata(s, 214, [['“<span style="color:#ffc845">La ilaha illallah,</span><br>di dalam hati orang mukmin.”', 0]], 'Ibnu Abbas, dalam Tafsir Ibnu Kathir, 14:24', 60); s.update = t => a.upd(t, C.la8, tamat(t, 8)); }
  { const s = addScene(9), a = kata(s, 214, [['“Sentiasa diangkat<br><span style="color:#ffc845">amal soleh baginya…</span>”', 0]], 'Tafsir Ibnu Kathir, 14:25', 66); s.update = t => a.upd(t, C.angkat, 1 - p(t, C.tiap9 + 1.6, C.tiap9 + 1.9)); }
  { const s = addScene(10), a = ayat(s, AYAT['14:26'], 26, 'Surah Ibrahim 14:26', 208, 66, [[5, 8, C.cabut - .4]], [['Dan bandingan Kalimah yang jahat dan buruk', C.ayat26 + .3], ['samalah seperti sebatang pohon yang tidak berguna', at(10, 'samalah') - .1], ['yang mudah tercabut akar-akarnya dari muka bumi;', at(10, 'yang', 3) - .1], ['tidak ada tapak baginya untuk tetap hidup', C.tiada10]], 2.0, 39, 48); s.update = t => a.upd(t, C.ayat26, tamat(t, 10)); }
  { const s = addScene(11), b = baris(s, [['Bezanya,', C.beza], ['<em>di bawah tanah.</em>', C.bawah11]], 252, 88), g = el(s.layer, '', '', { position: 'absolute', top: 0, bottom: 0, width: '10px', marginLeft: '-5px', background: 'linear-gradient(180deg, rgba(255,240,200,.2), #ffe7a6 30%, #ffc845 70%, rgba(255,200,69,.3))', boxShadow: '0 0 30px rgba(255,190,70,.8)' }); s.layer.prepend(g); s.update = t => { b(t, tamat(t, 11, .25)); g.style.left = F.d.garis(t) + 'px'; }; s.g = g; }
  { const s = addScene(12), b = baris(s, [['Ada <em>satu lagi soalan.</em>', C.soalan12]], 262, 84), g = scenes[10].g.cloneNode(); s.layer.append(g); s.update = t => { b(t, tamat(t, 12)); const x = F.d.garis(t); g.style.display = x < 0 ? 'none' : 'block'; g.style.left = x + 'px'; }; }
  { const s = addScene(13), a = kata(s, 214, [['“Seorang Muslim, apabila disoal di dalam kubur,', C.hadis13], ['dia bersaksi bahawa tiada Tuhan melainkan Allah,', at(13, 'dia') - .1], ['dan bahawa Muhammad itu Rasul Allah.', at(13, 'dan') - .1], ['Itulah firman-Nya:”', C.itulah]], 'Sahih Al-Bukhari 4699', 49, .34), b = ayat(s, AYAT['14:27'], null, 'Surah Ibrahim 14:27 (bahagian awal)', 208, 66, [[4, 5, at(13, 'kalimah') - .1]], [['Allah menetapkan (pendirian) orang-orang yang beriman', C.ayat27 + .3], ['dengan kalimah yang tetap teguh', at(13, 'dengan') - .1], ['dalam kehidupan dunia dan akhirat', at(13, 'dalam', 1) - .1]], 2.0, 40, 48); s.update = t => { a.upd(t, C.hadis13, 1 - p(t, C.ayat27 - .3, C.ayat27 - .05)); b.upd(t, C.ayat27, tamat(t, 13)); }; }
  { const s = addScene(14), b = baris(s, [['Akar di dalam hati', C.akar14 + .35], ['<em>= jawapan di dalam kubur</em>', C.itu14 + .5]], 240, 72); s.update = t => b(t, tamat(t, 14)); }
  { const s = addScene(15), e = el(s.layer, '<div class="hd" lang="ar">لَا إِلَٰهَ إِلَّا ٱللَّهُ</div><div class="lt">La ilaha illallah</div>', 'ayp kalimah', { top: '214px' }); s.update = t => { const k = eo(p(t, C.la15 - .2, C.la15 + .5)); fx(e, p(t, C.la15 - .2, C.la15 + .15) * tamat(t, 15, .4), (1 - k) * 50); e.style.boxShadow = `0 18px 50px rgba(0,0,0,.4), 0 0 ${40 + 26 * Math.sin((t - C.la15) * 2.1)}px rgba(255,190,70,.35)`; }; }
  { const s = addScene(16), b = baris(s, [['Jaga akarnya,', C.jaga + .1], ['<em>sementara masih<br>di atas tanah.</em>', C.atas16]], 236, 78); s.update = t => b(t, tamat(t, 16)); }
  { const s = addScene(17), HT = 'Infaq serendah <em>RM1</em><br>Masjid Saujana Impian'; s.t = T_(s, HT, 236, 78); s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.94) 0%, rgba(34,18,94,.9) 58%, rgba(30,16,84,.62) 68%, rgba(24,14,70,.0) 78%)' });
    s.ctaT = el(s.layer, HT, 'title', { top: '262px', left: '30px', right: '30px', fontSize: '66px' });
    s.qr = el(s.layer, QR ? `<img src="${A}qr_phone.png" style="height:100%;display:block">` : `<div class="slot"><div class="ruangqr"></div><img src="${A}logo.png"></div>`, '', { position: 'absolute', left: '50%', top: '470px', height: '680px', filter: 'drop-shadow(0 20px 34px rgba(0,0,0,.45))' }); s.qr.dataset.base = 'translateX(-50%)';
    s.acct = el(s.layer, QR ? `<div style="font-size:25px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:52px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.12">1209 201 000 4744</div><div style="font-size:25px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>` : '<div class="ruangakaun"></div>', 'card', { left: '160px', right: '160px', top: '1180px', padding: '12px 10px', textAlign: 'center', borderRadius: '34px' });
    s.update = t => { const C0 = C.qr; fx(s.t, ...rise(t, C.jom, C0 + .1)); s.dim.style.opacity = vis(t, C0, 999, .5); fx(s.ctaT, ...rise(t, C0 + .15)); fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60); fx(s.acct, ...rise(t, C0 + .55)); }; }
}
// ======================================================================
// captions, transitions
const capEl = document.getElementById('cap'), fadeEl = document.getElementById('fade'), whiteEl = document.getElementById('white'), darkEl = document.getElementById('dark'); fadeEl.style.background = '#04060f';
// while a panel carries the spoken words in full, the captions stay off
const CAP_OFF = [[C.hadis2, B[3]], [C.ia, B[4]], [C.ayat24, B[7]], [C.ayat25, B[8]], [C.la8, B[9]], [C.ayat26, B[11]], [C.hadis13, B[14]], [C.la15 - .1, C.bukan15], [C.jom - .1, 999]]; let capIdx = -1;
// in babak 8 the words sit above the ground line, so that the meaning of the kalimah is not written over the soil
// the same for a line that carries the name of Allah or a saying of the Prophet while the picture is below the ground (babak 5, 13, 14)
const capAtas = c => c.k === 8 || c.k === 13 ? 400 : c.k === 5 && c.s < C.dengar - .1 ? 400 : c.k === 14 && c.s >= C.teguh14 - .1 ? 446 : 1430;
function updateCaptions(t) {
  let g = -1; for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1], show = cur && !CAP_OFF.some(([a, b]) => t >= a && t < b) && t < cur.e + .7 && t < B[cur.k + 1] - .1 && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0; if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capEl.style.top = capAtas(cur) + 'px'; capIdx = g; }
  cur.w.forEach((w, i) => capEl.children[i].classList.toggle('on', t >= w[0] - .03)); capEl.style.transform = `translateY(${(1 - clamp((t - cur.s + .05) / .15)) * 12}px)`;
}
const jam_ = (t, c, a, b = a) => t < c ? p(t, c - a, c) : 1 - p(t, c, c + b); // a soft bump around a hidden cut
function renderAt(t) {
  const s = scenes.find(q => t >= q.start && t < q.end) || scenes[scenes.length - 1]; for (const q of scenes) q.layer.style.display = q === s ? 'block' : 'none';
  renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear(); pilih(t); s.update(t); updateCaptions(t);
  whiteEl.style.opacity = Math.max(eio(jam_(t, T_MSI, .4, .7)), eio(jam_(t, B[11], .22, .4)) * .95); darkEl.style.opacity = 0; fadeEl.style.opacity = p(t, DURATION - .5, DURATION);
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسرﷺ'))]); await document.fonts.ready;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; for (const f of [buildDiorama, buildMasjid]) f(); buildText(); renderAt(DURATION - 3); renderAt(B[11] + 2); renderAt(0);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) window.ready.then(() => {
  const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
});
