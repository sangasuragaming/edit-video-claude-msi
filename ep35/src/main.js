// Tadabbur “Tingkap di rumah sendiri” (Luqman 31:12) — EP35 Masjid Saujana Impian
// One kampung house with three board windows, dark at first, lit window by window. Outside it is the same morning from babak 1 to 16; only the windows change. The camera leaves the house through a window three times:
// to the path with footprints (babak 7), and to MSI (babak 17). The hall with the empty throne (12) and the sea (13) are sets of their own.
// Allah, the prophets, the angels and Luqman are never shown; no human figure, only footprints and one hand. The morning light stands for blessings that are already there, not for Allah.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds). ?qr=1 shows the QR code and account of the series; without it the slot stays empty, as in the storyboard.
import { THREE, W, H, clamp, lerp, p, eio, eo, eback, vis, camera, lights, el, fx, rise, M } from '../../src/lib.js';
import { CAPTIONS, WORDS, SCENES, DURATION } from './captions.js';
import { AYAT, BAHAGIAN, KATA_AR, HADIS } from './ayat.js';
import { layers, chip, title, V, panel, AR } from '../../ep8/src/kit.js';
import { shadows, mesh, cyl } from '../../ep9/src/props.js';
import { gl } from '../../ep20/src/benda.js';
import { jalur, kubah, suasana, awanan } from '../../ep30/src/langit.js';
import { modelMSI } from '../../ep30/src/msi.js';
import { dinding } from '../../ep32/src/benda.js';
import { tabung } from '../../ep28/src/benda.js';
import { rm1 } from '../../ep13/src/benda.js';
import { burung } from '../../ep18/src/benda.js';
import { TEMBUS } from '../../ep33/src/benda.js';
import { makeHand, mix, OPEN, RELAX, HALF, PINCH } from '../../ep7/src/hand.js';
import * as N from './benda.js';

const QR = new URLSearchParams(location.search).has('qr');
const bare = w => w.toLowerCase().replace(/^[“‘"(]+|[”’"),.:;!?]+$/g, '');
const KATA = k => WORDS.filter(w => w[3] === k);
const find = (k, word, n) => { const q = KATA(k).filter(w => bare(w[2]) === bare(word)); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n]; };
const at = (k, w, n = 0) => find(k, w, n)[0], end = (k, w, n = 0) => find(k, w, n)[1], st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
const B = [0, 0, ...[...Array(16)].map((_, i) => (en(i + 1) + st(i + 2)) / 2 + .02), DURATION + 1];
export const CUE = { B,
  siapa1: at(1, 'siapa') - .1, surah2: at(2, 'dalam') - .1, ke2: at(2, 'tentang') - .2,
  ayat3: at(3, 'Dan') - .45, serta3: at(3, 'serta') - .1, syukur3: at(3, 'Bersyukurlah') - .1, ayat4: st(4) - .1, maka4: at(4, 'maka') - .1, diri4: at(4, 'dirinya') - .25, ayat5: st(5) - .1, kerana5: at(5, 'kerana') - .1,
  buka6: at(6, 'membuka') - .1, cahaya6: at(6, 'Cahaya') - .1, yang6: at(6, 'Yang') - .1,
  luar7: en(6) - .05, ibnu7: at(7, 'Ibnu') - .1, nabi7: at(7, 'adakah') - .1, dua7: at(7, 'Kebanyakan') - .1,
  hikmah8: at(8, 'hikmah') - .15, faham8: at(8, 'kefahaman') - .15, ilmu8: at(8, 'ilmu') - .1, boleh8: at(8, 'dan') - .1, sadi8: at(8, 'Boleh') - .15, bukan8: at(8, 'tetapi', 1) - .1,
  lalu9: st(9) - .1, perkara9: at(9, 'Perkara') - .15, iaitu9: at(9, 'iaitu') - .1, syukur9: at(9, 'bersyukur') - .1, nasihat9: at(9, 'Nasihat') - .1,
  nasafi10: at(10, 'An-Nasafi') - .1, hati: at(10, 'hati') - .25, lisan: at(10, 'lisan') - .25, anggota: at(10, 'anggota') - .25, hati2: at(10, 'Hati', 1) - .1, lisan2: at(10, 'Lisan', 1) - .1, anggota2: at(10, 'Anggota', 1) - .1,
  yasykur: at(11, 'yasykur') - .15, kini11: at(11, 'kata') - .1, baharu11: at(11, 'syukur') - .1, buka11: at(11, 'dibuka') - .1,
  raja12: st(12) - .1, takhta12: at(12, 'singgahsana') - .1, ayat12: at(12, 'Ini') - .4, dan12: at(12, 'Dan') - .1, maka12: at(12, 'maka') - .1, diri12: at(12, 'dirinya') - .25,
  hadis13: at(13, 'Wahai') - .4, manfaat13: at(13, 'dan', 1) - .1,
  layak14: at(14, 'layak') - .15, walau14: at(14, 'walaupun') - .1, tutup1: at(14, 'lupa') + .15, tutup2: at(14, 'tingkap') - .1, tutup3: at(14, 'ditutup') - .1, cahaya14: at(14, 'Cahaya') - .1, gelap14: at(14, 'Yang', 1) - .1, rumah14: at(14, 'rumah') - .1,
  esok15: st(15) - .1, selak15: at(15, 'membuka') - .35, ajar15: at(15, 'tingkap') - .05, pilih15: at(15, 'pilih') - .1, hati15: at(15, 'hati') - .1, kenal15: at(15, 'kenali') - .1, lisan15: at(15, 'lisan') - .1, hamdu15: at(15, 'Alhamdulillah') - .15, sunyi: end(15, 'Alhamdulillah') + .1, anggota15: at(15, 'anggota') - .1, taat15: at(15, 'taat') - .1,
  kita16: st(16) - .1, faedah16: at(16, 'Faedahnya') - .1,
  infaq: st(17) - .1, jom: at(17, 'Jom') - .1, rm: at(17, 'satu', 1) - .05, msi: at(17, 'Masjid') - .1, qr: en(17) + .35 };
window.CUE = CUE; const C = CUE;
const T_GELAP = C.gelap14 + .62, T_MSI = C.infaq + .75; // the dark cut from the yard into the closed house (babak 14); the white cut to MSI
// nights and mornings of babak 11: each night closes the windows, each morning opens them. The last morning is “dibuka semula”
const MALAM = [C.yasykur + .75, C.yasykur + 2.95, C.yasykur + 5.15, C.yasykur + 7.25], SIANG = [C.yasykur + 1.85, C.yasykur + 4.05, C.yasykur + 6.15, C.buka11];
const A = '../../assets/img/', canvas = document.getElementById('gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
const IMG = {}, loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; });
const cam = camera(40), F = {}, DEG = Math.PI / 180; cam.far = 1600;
// view: [camera x y z, look-at x y z, fov, how many px the picture is moved down the screen]
const view = (x, near = .1) => { cam.near = near; cam.up.set(0, 1, 0); cam.position.set(x[0], x[1], x[2]); cam.fov = x[6] ?? 40; cam.setViewOffset(W, H, 0, -(x[7] ?? 0), W, H); cam.lookAt(x[3], x[4], x[5]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
const napas = (x, t, f = 1) => { x[0] += .035 * f * Math.sin(t * .62); x[1] += .028 * f * Math.sin(t * .83 + 1); x[3] += .02 * f * Math.sin(t * .51 + 2); x[4] += .024 * f * Math.sin(t * .71 + 4); return x; };
const noCast = sc => sc.traverse(q => { if (q.isMesh) { const m = [].concat(q.material)[0]; if (m.transparent || q.userData.noCast || m.isMeshBasicMaterial || m.isShaderMaterial) q.castShadow = false; } });
const orb = (az, e, d, q = [0, 0, 0], fov = 36, sh = 0) => [q[0] + Math.sin(az * DEG) * Math.cos(e * DEG) * d, q[1] + Math.sin(e * DEG) * d, q[2] + Math.cos(az * DEG) * Math.cos(e * DEG) * d, ...q, fov, sh];
const SKY = kubah(), T1 = V(0, 0, 0), COL = h => new THREE.Color(h), SR = N.SURIA.toArray();
const S = {
  pagi: suasana({ tb: .30, top: 0x2f86e0, mid: 0x6cb6f0, hor: 0xffe6c4, em: .24, sun: SR, sc: 0xfff2cc, sp: .75, sw: 6, ray: .5, st: 0, hs: 0xeef2ff, hg: 0xa49468, hi: 1.25, dc: 0xffe2ac, di: 2.5, dd: SR, n: 60, f: 230, cl: 0xffffff }),
  malam: suasana({ tb: .12, top: 0x050a2a, mid: 0x0e1750, hor: 0x40438c, em: .24, sun: SR, sc: 0x8a96e0, sp: .22, sw: 5, st: 1, hs: 0xa8b4f4, hg: 0x545088, hi: .85, dc: 0xc4d0ff, di: .9, dd: SR, n: 60, f: 230, cl: 0x5660a4 }),
  laut: suasana({ tb: .30, top: 0x2f86e0, mid: 0x6cb6f0, hor: 0xffe6c4, em: .24, sun: SR, sc: 0xfff2cc, sp: .75, sw: 6, ray: .5, st: 0, hs: 0xeef2ff, hg: 0xa49468, hi: 1.25, dc: 0xffe2ac, di: 2.5, dd: SR, n: 90, f: 1250, fc: 0xd8e8ea }),
  langitBiru: suasana({ tb: .30, top: 0x2f86e0, mid: 0x6cb6f0, hor: 0xffe6c4, em: .24, sun: SR, sc: 0xfff2cc, sp: 0, sw: 6, ray: 0, st: 0, hs: 0xeef2ff, hg: 0xa49468, hi: 1.25, dc: 0xffe2ac, di: 2.5, dd: SR, n: 90, f: 1250, fc: 0xd8e8ea }),
  dewan: suasana({ top: 0x2f86e0, mid: 0x6cb6f0, hor: 0xffe6c4, em: .24, sun: [-.3, .5, -1], sc: 0xfff2cc, sp: .75, sw: 4, st: 0, hs: 0xfff0dc, hg: 0xa08a90, hi: 1.25, dc: 0xffe0a8, di: 2.0, dd: [-4, 7, 7], n: 24, f: 70, fc: 0xe8d4b0 }),
  msi: suasana({ top: 0x2f80dc, mid: 0x74b4f0, hor: 0xffe6c0, em: .18, sun: [-60, 26, -120], sc: 0xfff0cc, sp: .6, sw: 6, ray: .5, st: 0, hs: 0xe4e8ff, hg: 0xb79f86, hi: .64 * Math.PI, dc: 0xffe4b8, di: 1.06 * Math.PI, dd: [-70, 80, 70], n: 900, f: 1600, fc: 0xf0e8dc }) };
const langit = (s, m, t, aim) => SKY.set(s.sc, cam, s.L, S[m[0]], S[m[1]], m[2], t, aim);
// a level along time: keys [t, value], smooth between them
const aras = K => t => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], eio(p(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };

// ================================================================ set R: the house, its yard and its path (babak 1 to 11, 14 to 16)
const J = (u, h, du, hl, fov, sh = 0) => { const a = N.jalanP(u), b = N.jalanP(u + du); return [a.x, N.TNH + h, a.z, b.x, N.TNH + hl, b.z, fov, sh]; }; // a view that walks along the path
const AWAL = [0, 1.55, 4.7, 0, 1.35, -3, 58, -60], AWAL2 = [0, 1.52, 3.75, 0, 1.33, -3, 58, -90]; // babak 1 and babak 16: the same view
// ---- windows. angles of the leaves (radians) along time
const LEBAR = .42, SEPARUH = 1.45, HABIS = 2.02; // a hand's width (babak 4), open (babak 6), wide open (from babak 10)
const pusing = (T0) => MALAM.flatMap((n, i) => [[n, HABIS], [n + .42, 0], [SIANG[i], 0], [SIANG[i] + (i === 3 ? 1.0 : .55), HABIS]]);
const DAUN = [
  aras([[C.diri4, 0], [C.diri4 + .75, LEBAR], [C.buka6, LEBAR], [C.buka6 + 1.0, SEPARUH], [C.hati, SEPARUH], [C.hati + .8, HABIS], ...pusing(), [C.tutup1, HABIS], [C.tutup1 + .62, 0], [C.ajar15, 0], [C.ajar15 + .55, .36], [C.sunyi, .36], [C.sunyi + 2.3, HABIS]]),
  aras([[C.lisan, 0], [C.lisan + .85, HABIS], ...pusing(), [C.tutup2, HABIS], [C.tutup2 + .5, 0], [C.anggota15, 0], [C.anggota15 + .95, HABIS]]),
  aras([[C.anggota, 0], [C.anggota + .85, HABIS], ...pusing(), [C.tutup3, HABIS], [C.tutup3 + .5, 0], [C.anggota15 + .55, 0], [C.anggota15 + 1.5, HABIS]])];
const MLM = aras([[MALAM[0] - .15, 0], ...MALAM.flatMap((n, i) => [[n + .001 * i + .45, 1], [SIANG[i] - .1, 1], [SIANG[i] + (i === 3 ? .9 : .5), 0], ...(i < 3 ? [[MALAM[i + 1] - .15, 0]] : [])])]);
const SELAK = [t => p(t, C.selak15, C.selak15 + .42) * (t < C.sunyi + 1 ? 1 : 1), () => 0, () => 0];
const UKIR = [
  aras([[C.hati, 0], [C.hati + .9, 1], [B[12] + .5, 1], [B[12] + .51, 0], [C.hati15, 0], [C.hati15 + .9, 1]]),
  aras([[C.lisan, 0], [C.lisan + .9, 1], [B[12] + .5, 1], [B[12] + .51, 0], [C.lisan15, 0], [C.lisan15 + .9, 1]]),
  aras([[C.anggota, 0], [C.anggota + .9, 1], [B[12] + .5, 1], [B[12] + .51, 0], [C.anggota15, 0], [C.anggota15 + .9, 1]])];
const AZ = aras([[C.surah2 - .4, .33], [C.ke2 + 1.2, 0]]); // babak 2: the line of light walks over the floor to the mushaf
const AMB0 = V(.155, .175, .29), AMB1 = V(.50, .45, .42), AMBM = V(.46, .58, 1.10), RK = V(0, 0, 0);
const PEGANG = { c: [[.55, .75, .5], [.6, .8, .5], [.66, .85, .55], [.72, .9, .6]], thd: [[.35, .72, .55], [.02, .85, .5], [-.12, .95, .3]], sp: .03 }; // fingers under the latch
function buildRumah() {
  const s = F.r = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 60, 230); s.L = lights(sc, {}); s.L.jauh = 45; s.rm = N.rumah(); s.hl = N.halaman(); sc.add(s.rm, s.hl);
  s.tk = N.tikar(); s.tk.position.set(.30, 0, .10); s.mt = N.meletak(); s.mt.position.set(.06, .014, -.25); s.rk = N.rakKitab(); s.pb = N.perabot(); const DL = s.DL = new THREE.Group(); DL.add(s.tk, s.mt, s.rk, s.pb); sc.add(DL);
  s.sn = [0, 1, 2].map(() => { const q = N.sinar(7); sc.add(q); return q; }); s.hb = N.habuk(); sc.add(s.hb); s.gm = gl(0xffe0a0, 1.5, .06, .40, -.22, 0); s.gm.material.depthTest = false; sc.add(s.gm); s.gt = N.WX.map(x => { const q = gl(0xfff0cc, 2.2, x, 1.5, N.ZW - .3, 0); sc.add(q); return q; }); s.kr = gl(0xffc060, 1.2, 0, 0, 0, 0); sc.add(s.kr);
  s.aw = awanan([...N.gugus(-24, 29, -110, 7, 1), ...N.gugus(25, 36, -120, 8, 2), ...N.gugus(2, 50, -115, 7, 3), ...N.gugus(-20, 31, 95, 7, 4), ...N.gugus(22, 27, 100, 7, 5), ...N.gugus(6, 52, 95, 8, 6), ...N.gugus(44, 40, 90, 8, 7), ...N.gugus(-48, 42, 85, 8, 8)], 0xffffff, 5, 1); sc.add(s.aw); s.br = burung(6, 8); sc.add(s.br);
  // the hand that lifts the latch (babak 15): baju Melayu sleeve, no person
  s.tg = makeHand({ sleeve: 0x2f8a6a, cuff: 0xf0c860 }); s.tg.root.scale.setScalar(.112); s.tgG = new THREE.Group(); s.tgG.add(s.tg.root); sc.add(s.tgG); s.tl = new THREE.PointLight(0xffe0b0, 0, 2.6, 1.4); s.tl.position.set(-1.0, 1.75, -2.1); sc.add(s.tl);
  shadows(sc, s.L.dir, 18, 4096); Object.assign(s.L.dir.shadow.camera, { left: -13, right: 13, top: 14, bottom: -14, near: 5, far: 110 }); s.L.dir.shadow.normalBias = .02; s.L.dir.shadow.bias = -.0006; s.rm.D.traverse(m => { m.userData.noCast = true; }); noCast(sc); s.DL.traverse(m => { if (m.isMesh) m.castShadow = true; }); s.luar = null;
  // ---- camera
  const y = N.TNH, RH = [.06, .32, -.27], L5 = [.10, 1.80, 3.35, .10, .20, -.25, 44, 560];
  const kA = jalur([[-.6, ...AWAL], [B[2] - .1, ...AWAL2], [C.surah2 - .2, .02, 1.35, 2.4, -.06, .85, -1.5, 52, -230], [C.ke2 + 1.4, .02, 1.05, 1.65, ...RH, 44, 60], [B[3] - .2, .04, 1.02, 1.5, ...RH, 44, 60], [C.ayat3 - .15, .05, 1.10, 1.72, ...RH, 44, 60],
    [C.ayat3 + 1.15, ...L5], [B[4], .10, 1.76, 3.15, .09, .20, -.28, 44, 560], [B[5], .10, 1.73, 3.02, .08, .20, -.30, 44, 560], [B[5] + .3, .10, 1.73, 3.02, .08, .20, -.30, 44, 560], [B[6] - .1, .10, 1.73, 3.02, .08, .20, -.30, 44, 560],
    [B[6] + .75, .10, 1.70, 3.05, .03, .32, -.6, 49, 250], [C.buka6 - .15, .05, 1.52, 3.3, -.42, 1.18, -3, 56, -150], [C.buka6 + 1.0, -.05, 1.52, 2.9, -.55, 1.18, -3, 56, -120], [C.cahaya6 + .5, -.75, 1.50, .55, -1.36, 1.44, -3, 50, 0], [C.yang6 - .5, -.95, 1.50, .05, -1.42, 1.46, -3, 50, 0], [C.yang6 + .9, .75, 1.62, 3.3, -.10, .72, -1.4, 56, 0], [C.luar7 - .1, .62, 1.60, 3.0, -.2, .8, -1.6, 56, 0],
    [C.luar7 + .55, -1.12, 1.54, .35, -1.36, 1.10, -4.2, 55, 0], [C.luar7 + 1.1, -1.42, 1.50, -2.95, -1.25, .55, -8, 54, 0], [C.ibnu7 + .5, ...J(.10, 2.0, .17, .0, 48, 60)], [C.nabi7, ...J(.17, 1.75, .17, .0, 46, 90)], [B[8] + .3, ...J(.40, 1.55, .17, .0, 46, 90)]]);
  const RK_ = [2.3, 1.06, -1.33]; const kB = jalur([[B[8] - .3, -1.35, 1.52, 1.95, ...RK_, 50, 150], [B[9] - .1, -.85, 1.42, 1.25, ...RK_, 48, 170], [C.nasihat9, -.55, 1.36, .95, ...RK_, 47, 170], [B[10] - .5, -.6, 1.38, 1.0, 2.2, 1.06, -1.4, 48, 150], [B[10] + .85, -.25, 1.37, 2.5, 1.15, 1.10, -2.5, 53, -90],
    [C.nasafi10 + .2, 0, 1.36, 4.35, 0, 1.22, -3, 58, -45], [C.hati2 - .55, 0, 1.33, 3.95, 0, 1.2, -3, 58, -60], [C.hati2 + .35, -1.42, .98, -.75, -1.42, .66, -3, 50, 40], [C.lisan2 - .3, -1.40, .98, -.80, -1.40, .66, -3, 50, 40], [C.lisan2 + .4, 0, .98, -.78, 0, .66, -3, 50, 40], [C.anggota2 - .3, .02, .98, -.80, .02, .66, -3, 50, 40], [C.anggota2 + .4, 1.40, .98, -.78, 1.40, .66, -3, 50, 40], [B[11] - .35, 1.40, .98, -.74, 1.40, .66, -3, 50, 40],
    [C.yasykur, 0, 1.48, 4.4, 0, 1.30, -3, 58, -30], [B[12] + .4, 0, 1.46, 3.7, 0, 1.34, -3, 58, -70]]);
  const kC = jalur([[B[14] - .3, .8, 1.6, -21.5, .8, 31.8, -3, 46, 0], [B[14], .8, 1.6, -21.5, .8, 31.2, -3, 46, 0], [B[14] + 1.1, .8, 1.5, -21.6, .8, 13.0, -3, 46, 40], [C.layak14 + .35, .8, 1.35, -21.8, .8, 1.35, -3, 45, 150], [C.tutup1 - .3, .75, 1.25, -20.2, .75, 1.25, -3, 45, 150], [C.tutup3 + .6, .7, 1.2, -19.6, .7, 1.2, -3, 45, 120], [C.cahaya14 + .9, 1.0, 3.0, -23.5, .7, 1.9, -3, 48, 40], [C.gelap14 - .35, 1.0, 3.0, -23.2, .7, 1.8, -3, 48, 40], [T_GELAP + .05, .0, 1.5, -4.6, 0, 1.49, -3, 46, 0]]);
  const LT = [-1.38, 1.47, -3]; const kE = jalur([[T_GELAP - .1, 0, 1.52, 4.3, 0, 1.33, -3, 58, 0], [B[15] - .4, 0, 1.52, 3.9, 0, 1.33, -3, 58, 0], [C.selak15 - .7, -1.10, 1.52, -1.10, ...LT, 46, 60], [C.pilih15 - .1, -1.08, 1.52, -.95, ...LT, 46, 60], [C.hati15 + .6, -1.0, 1.25, .05, -1.40, .98, -3, 50, 0], [C.sunyi, -.92, 1.28, .45, -1.36, 1.02, -3, 50, 0], [C.sunyi + 2.6, -.35, 1.42, 2.0, -.95, 1.02, -3, 54, 0], [C.anggota15 + 1.5, 0, 1.50, 4.2, 0, 1.25, -3, 58, -20], [B[16] - .2, 0, 1.52, 4.4, 0, 1.30, -3, 58, -40],
    [C.kita16 + .8, ...AWAL], [C.infaq - .95, ...AWAL2], [T_MSI + .15, 0, 1.52, -3.4, 0, 1.9, -14, 56, 0], [T_MSI + 1, 0, 1.6, -5, 0, 2, -16, 56, 0]]);
  s.kam = t => t < B[8] ? kA(t) : t < B[12] + 1 ? kB(t) : t < T_GELAP ? kC(t) : kE(t); const H0 = V(0, 0, 0), sd = V(0, 0, 0), am = V(0, 0, 0);
  s.draw = t => {
    const x = s.kam(t), luar = x[2] < N.ZW - .02; view(napas(x, t, t > B[5] && t < B[6] ? 0 : luar && t > B[14] ? .6 : .35), .05); const ml = t > MALAM[0] - 1 && t < SIANG[3] + 1.2 ? MLM(t) : 0; T1.set(0, -1, luar ? -9 : -4); langit(s, ['pagi', 'malam', ml], t, T1); TEMBUS.value = lerp(S.pagi.tb, S.malam.tb, ml); s.aw.material.color.setHex(S.pagi.cl).lerp(COL(S.malam.cl), ml); s.aw.material.emissive.copy(s.aw.material.color).multiplyScalar(lerp(.52, .28, ml)); s.aw.position.x = .10 * (t % 60) - 3;
    if (s.luar !== luar) { s.luar = luar; s.rm.bayang(luar); s.rm.W.flat().forEach(h => h.traverse(m => { if (m.isMesh) m.castShadow = luar; })); noCast(s.rm); }
    // windows and what they let in
    const a = DAUN.map(f => f(t)), lb = a.map(q => N.bukaan(q)), bk = lb.map(q => clamp(q / (N.WW / 2))), sum = clamp((bk[0] + bk[1] + bk[2]) / 2.4), nafas = 1 + .05 * Math.sin(t * .9) + .03 * Math.sin(t * 2.3 + 1);
    const az = AZ(t), ca = Math.cos(az), sa = Math.sin(az); sd.copy(N.SURIA); H0.copy(sd); sd.x = H0.x * ca - H0.z * sa; sd.z = H0.x * sa + H0.z * ca; const U = N.DL; U.uSd.value.copy(sd); if (az) { s.L.dir.position.copy(T1).addScaledVector(sd, 45); }
    const u11 = t > B[8] && t < B[10] + 1.5, tumpu = t < B[6] ? 1 : 0; U.uLebar.value.set(...lb.map(q => Math.max(.009, q))); U.uKuat.value.set(1, tumpu ? .62 : 1, tumpu ? .62 : 1).multiplyScalar(nafas); U.uBuka.value.set(...bk.map(q => q * (1 - .93 * ml))); U.uSun.value = lerp(5.2, .9, ml); U.uAmb.value.copy(am.copy(AMB0).lerp(AMB1, eo(sum) * .85).lerp(AMBM, ml)); if (u11) U.uAmb.value.multiplyScalar(.82); if (luar) U.uAmb.value.set(.5, .45, .42).lerp(am.set(5.6, 4.3, 2.7), eo(sum)); U.uTepi.value = .34;
    const kf = 1 + 1.0 * vis(t, C.hati + .2, C.lisan, .5, .8); s.sn.forEach((q, i) => { const cl = 1 - clamp(bk[i] * 8), k = (cl * .30 * (tumpu && i ? .6 : 1) + (1 - cl) * lerp(.40, .30, bk[i])) * (1 - .97 * ml) * nafas * (i === 0 ? kf : 1); q.set(N.WX[i], Math.max(.004, lb[i]), sd, luar ? 0 : k * clamp((x[2] - N.ZW - .3) / 3.2), t); s.gt[i].material.opacity = (luar ? .42 : .20 * clamp((x[2] - N.ZW) / 1.5)) * bk[i] * (1 - ml); s.gt[i].position.z = luar ? N.ZW + .5 : N.ZW - .3; });
    // babak 9: the beam of the first window goes to the shelf and lights book after book
    const f9 = aras9(t), on9 = vis(t, C.lalu9 + .2, B[10] + .9, 1.4, 1.0); U.uRak.value = t > B[9] - .5 && t < B[12] ? f9 : t > C.anggota15 && t < T_MSI + 1 ? eio(p(t, C.anggota15 + .5, C.anggota15 + 2.2)) * 1.1 : -1; U.uRakK.value = t > B[12] ? .75 : lerp(.8, 1, on9) * (1 - .9 * ml); if (on9 > .01 && !luar) { const c = s.rk.titik(clamp(f9)); s.sn[0].ke(N.WX[0], lb[0], c, V(0, 0, .26), .24, .62 * on9, t); s.kr.visible = true; s.kr.position.copy(c).x -= .1; s.kr.material.opacity = .55 * on9 * vis(t, C.lalu9 + .6, C.nasihat9 + 1.5, .6, 1); s.kr.scale.setScalar(1.25); } else s.kr.visible = false;
    s.hb.set(lb.map(q => Math.max(.010, q)), sd, [1, 1, 1], t, luar ? 0 : (1 - ml) * lerp(1.0, .55, sum) * (1 + .6 * vis(t, C.surah2 - .6, B[3] + 1, 1, 1)));
    s.gm.material.opacity = luar ? 0 : .30 * vis(t, C.ke2 + .7, C.buka6, .9, 1) + .16 * sum * (1 - ml); s.DL.visible = !luar || t > B[14]; s.rm.set({ buka: a, selak: [t > C.esok15 - 2 ? SELAK[0](t) : 0, 0, 0], ikon: UKIR.map(f => f(t)), kuat: [0, 1, 2].map(i => { const T = [C.hati2, C.lisan2, C.anggota2][i]; return (t < C.esok15 ? 1 - p(t, B[11] + .5, B[11] + 1.5) : 1) * (.55 + .45 * Math.max(vis(t, [C.hati, C.lisan, C.anggota][i], [C.lisan, C.anggota, C.hati2 - .4][i] + .4, .3, .6), vis(t, T - .2, T + 1.7, .3, .4), +(t > C.esok15))); }), luar, lampu: ml, gelap: t > C.esok15 - 1 && t < C.sunyi ? .34 : .22, t });
    s.hl.set(t); s.hl.tapak(t < B[8] ? 21 * p(t, C.ibnu7 - .2, B[8] - .2) + 1.5 * p(t, C.luar7, C.ibnu7) : 40); s.br.visible = (t > C.cahaya6 - .6 && t < B[8]) || t > B[14]; s.br.set(t * .8, t < B[8] ? V(5, 10.5, -62) : luar ? V(5.5, 15.5, 26) : V(-6 + (t - C.sunyi) * .9, 5.0, -26), 5, 1.5);
    // the hand: comes from below, lifts the latch, pushes the leaf ajar, leaves
    const h = vis(t, C.esok15 + .15, C.ajar15 + 1.0, .75, .55), lf = eio(p(t, C.selak15, C.selak15 + .42)), tk = eio(p(t, C.ajar15 - .05, C.ajar15 + .5)); s.tgG.visible = h > .001; s.tl.intensity = 1.1 * h; if (s.tgG.visible) { const g = s.tgG, e = 1 - eio(clamp(h)); s.tg.pose(mix(mix(RELAX, PEGANG, clamp(h * 1.3 - .3)), RELAX, tk)); const an = -1.30 * lf, px = N.WX[0] + .124 - .20 * Math.cos(an), py = 1.50 + .20 * Math.sin(-an); g.position.set(px + .02 + .25 * e - .02 * tk, py - .165 - .75 * e - .06 * tk, N.ZW + .115 + .20 * e - .07 * tk); g.rotation.set(-.22 + .35 * e, Math.PI - .25, -.16 - .2 * e); }
    renderer.render(sc, cam); };
  const aras9 = aras([[C.lalu9 + .5, -.03], [C.perkara9, .10], [C.syukur9 + 1.4, .97], [C.nasihat9 + .8, 1.08]]);
}
// ================================================================ set D: the hall with the empty throne (babak 12)
function buildDewan() {
  const s = F.d = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xe8d4b0, 24, 70); s.L = lights(sc, {}); s.L.jauh = 26; s.dw = N.dewanBesar(); sc.add(s.dw); shadows(sc, s.L.dir, 12, 2048); s.L.dir.shadow.normalBias = .04; noCast(sc);
  s.kam = jalur([[B[12] - .4, 0, 2.1, 10.5, 0, 3.5, -10, 50, 0], [C.takhta12, 0, 1.9, 5.2, 0, 2.5, -9.2, 38, 0], [C.ayat12 - .6, 0, 1.9, 4.5, 0, 2.4, -9.2, 38, 0], [C.ayat12 + .8, 0, 2.7, 5.2, 0, 1.30, -9.2, 46, 490], [C.diri12 + 1.0, 0, 2.6, 3.9, 0, 1.30, -9.2, 46, 490], [B[13] + .4, 0, 2.8, 2.6, 0, 2.0, -9.6, 46, 430]]);
  s.draw = t => { view(napas(s.kam(t), t, .4)); T1.set(0, 1, -6); langit(s, ['dewan', 'dewan', 0], t, T1); s.dw.set(lerp(.055, .30, eio(p(t, C.diri12 - .1, C.diri12 + 1.0))), t, lerp(.8, 1.25, eio(p(t, C.diri12 - .1, C.diri12 + .8)))); renderer.render(sc, cam); };
}
// ================================================================ set L: the wide sea, which stays as it is (babak 13)
function buildLaut() {
  const s = F.l = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 60, 330); s.L = lights(sc, {}); s.L.jauh = 40; s.lt = N.lautPagi(); sc.add(s.lt);
  s.aw = awanan([...N.gugus(-66, 17, -250, 15, 1), ...N.gugus(70, 20, -260, 17, 2), ...N.gugus(24, 11, -290, 8, 3), ...N.gugus(-20, 10, -300, 7, 4), ...N.gugus(-34, 100, -240, 15, 5), ...N.gugus(40, 128, -240, 17, 6)], 0xffffff, 5, 1); s.aw.material.emissive = COL(0xb4aeaa); sc.add(s.aw); s.br = burung(5, 12); sc.add(s.br);
  const y = 5.0; s.kam = t => { const u = eio(p(t, B[14] - .85, B[14] + .03)); return [0, y, 16, 0, y + 96 * Math.tan(lerp(.004, 58 * DEG, u)), -80, 46, lerp(300, 0, u)]; };
  s.draw = t => { view(napas(s.kam(t), t, .5)); T1.set(0, 0, -20); langit(s, ['laut', 'langitBiru', eio(p(t, B[14] - .8, B[14] - .05))], t, T1); s.L.dir.position.set(-30, 18, -60); s.L.dir.target.position.set(0, 0, 0); s.lt.set(t); s.aw.position.x = .25 * (t - B[13]); s.br.set(t, V(-9 + .5 * (t - B[13]), 12.5, -46), 5, 1.5); renderer.render(sc, cam); };
}
// ================================================================ set M: Masjid Saujana Impian on a diorama of its own, the donation box in front of it (babak 17)
function buildMasjid() {
  const s = F.m = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xdcebf2, 900, 1600); s.L = lights(sc, {}); s.L.jauh = 190; const CX = -8, CZ = -8.5, g = s.g = new THREE.Group(), q = s.q = modelMSI(); q.position.set(-CX, 0, -CZ); g.add(q); sc.add(g);
  const sm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: THREE.DoubleSide }), wl = dinding([[-71, -54.5], [71, -54.5], [71, 54.5], [-71, 54.5]].reverse(), -30, 44, sm, 7.5, undefined, 8); wl.position.y = -5.3; g.add(wl); const st = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }); g.add(cyl(98, 102, 5, st(0x8a5434), 0, -37.6, 0, 60), cyl(94, 98, 2.4, st(0xb0764a), 0, -34.6, 0, 60), mesh(new THREE.TorusGeometry(100, .8, 6, 72).rotateX(Math.PI / 2), st(0xe3ad3e, { emissive: 0x3a2400 }), 0, -35.6, 0)); g.traverse(m => { if (m.isMesh) m.receiveShadow = true; });
  s.aw = awanan([[-150, 60, -260, 46, 17, 22], [-110, 54, -260, 30, 12, 18], [170, 120, -300, 56, 18, 22], [215, 114, -300, 34, 13, 18], [-190, 190, -320, 54, 18, 22], [150, -40, -300, 50, 15, 22], [190, -46, -300, 30, 11, 20], [-170, -70, -280, 52, 15, 22], [-120, -76, -280, 30, 10, 20]], 0xffffff, 5, 1); s.aw.material.emissive = COL(0x9a8c84); sc.add(s.aw);
  const d = s.L.dir; d.castShadow = true; Object.assign(d.shadow.camera, { left: -112, right: 112, top: 100, bottom: -100, near: 10, far: 420 }); d.shadow.mapSize.set(4096, 4096); d.shadow.bias = -.0006; d.shadow.normalBias = .12; d.shadow.radius = 2; noCast(sc);
  const J = T_MSI; s.kam = jalur([[J - .6, ...orb(-24, 13, 410, [0, -8, 0], 36, 60)], [C.jom - .3, ...orb(-30, 14, 440, [0, -8, 0], 36, 0)], [C.jom + .5, ...orb(-33, 15, 470, [0, -8, 0], 36, -250)], [C.rm + .8, ...orb(-36, 14, 460, [0, -8, 0], 36, -250)], [C.msi + .6, ...orb(-38, 11, 430, [0, -12, 0], 36, -110)], [C.qr, ...orb(-40, 11, 420, [0, -12, 0], 36, -100)], [C.qr + 1.1, ...orb(-41, 11, 400, [0, -12, 0], 36, 620)], [DURATION + 1, ...orb(-47, 11, 385, [0, -12, 0], 36, 620)]]);
  // the box stands in front of the model, in a scene of its own
  const f = s.fs = new THREE.Scene(); f.add(new THREE.HemisphereLight(0xf0f4ff, 0x9a86b0, 2.0)); const fl = new THREE.DirectionalLight(0xffeecc, 2.6); fl.position.set(-4, 7, 6); f.add(fl); f.add(fl.target); fl.castShadow = true; Object.assign(fl.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .1, far: 30 }); fl.shadow.mapSize.set(1024, 1024); fl.shadow.bias = -.001;
  const fm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true, ...o }), pd = s.pd = new THREE.Group(); s.tb = tabung(IMG); s.tb.position.y = .06; s.wg = rm1(); pd.add(cyl(1.28, 1.36, .26, fm(0x8a5434), 0, -.19, 0, 40), cyl(1.22, 1.28, .12, fm(0xf2ead8), 0, 0, 0, 40), mesh(new THREE.TorusGeometry(1.30, .045, 6, 48).rotateX(Math.PI / 2), fm(0xe3ad3e, { emissive: 0x3a2400 }), 0, -.05, 0), s.tb, s.wg); s.gt = gl(0xffd070, 1.6, 0, 1.75, .3, 0); pd.add(s.gt); f.add(pd); f.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); noCast(f);
  s.draw = t => { const x = s.kam(t); view(x, 2); langit(s, ['msi', 'msi', 0], t, T1.set(0, 0, 0)); g.rotation.y = -.42 * (1 - eio(p(t, J - .6, C.rm))); s.aw.position.x = 1.2 * (t - J);
    const tj = C.rm + .78; renderer.render(sc, cam);
    const z = 1 - eio(p(t, tj + .35, tj + .95)), kk = eback(p(t, C.jom - .10, C.jom + .60)) * z; if (kk <= .01) return; renderer.clearDepth(); view([0, 2.3, 9.6, 0, .85, 0, 30, 470 + 260 * (1 - z)], .1); pd.scale.setScalar(.92 * kk); pd.rotation.y = -.30 + .22 * Math.sin((t - C.jom) * .5);
    // one ringgit goes in at “satu ringgit”
    const a = C.rm - .75, b = C.rm + .30, u_ = p(t, a, b), w = p(t, b, b + .5), y = u_ < 1 ? lerp(2.78, 2.36, eio(u_)) : lerp(2.36, 1.02, w * w); s.wg.visible = t > a && w < 1; s.wg.position.set(0, y, 0); s.wg.rotation.set(0, lerp(2.2, 0, eo(u_)), .16 * Math.sin(u_ * 7) * (1 - u_)); s.wg.scale.setScalar(.80 * Math.max(.01, eback(p(u_, 0, .45)))); const ds = Math.exp(-Math.max(0, t - b - .42) * 5) * (t > b + .42 ? 1 : 0); s.tb.scale.set(1 + .05 * ds, 1 - .06 * ds, 1 + .05 * ds); s.gt.material.opacity = .9 * vis(t, b + .3, b + 1.3, .15, .8); s.gt.scale.setScalar(1.6 + 2.2 * eo(p(t, b + .3, b + 1.2))); renderer.render(f, cam); };
}
const pilih = t => (t < B[12] ? F.r : t < B[13] ? F.d : t < B[14] ? F.l : t < T_MSI ? F.r : F.m).draw(t);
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
// a list of short lines on white pills, one after another. L: [html, time, time when its last word is spoken or null]
function senarai(s, top, L, size = 56, gap = 20) { const e = el(s.layer, '', 'tiga', { top: top + 'px', gap: gap + 'px' }), q = L.map(([h]) => el(e, h, 'pil', { fontSize: size + 'px' })); return (t, z, kini = -1) => { q.forEach((x, i) => { const T = L[i][1], k = eback(p(t, T, T + .45)); fx(x, p(t, T, T + .18) * z, 0, (.6 + .4 * k) * (i === kini ? 1.07 : 1)); x.style.boxShadow = i === kini ? '0 0 0 7px #ffc845, 0 12px 40px rgba(255,190,60,.7)' : '0 12px 34px rgba(6,8,40,.5)'; [...x.querySelectorAll('[data-t]')].forEach(y => { y.style.opacity = lerp(.14, 1, p(t, +y.dataset.t, +y.dataset.t + .25)); }); }); }; }
const AR_ = (w, sz, ex = '') => `<span class="ar" lang="ar" style="font-weight:700;font-size:${sz};line-height:1.25;${ex}">${w}</span>`;
let KAD3; // the one card of babak 3, 4 and 5: the whole verse from the first frame, the part that is being read is gold
function buildKad3() {
  const s = { layer: el(layers, '', 'layer') }, w = AYAT['31:12'], ch = cp(s, 'Surah Luqman 31:12', 204, 42), e = el(s.layer, '', 'ayp', { top: '300px', boxSizing: 'border-box', padding: '40px 34px 24px' }), ay = el(e, '', 'ay', { fontSize: '66px', lineHeight: '2.1' }); ay.lang = 'ar'; const sp = w.map((x, i) => { const q = document.createElement('span'); q.textContent = x; ay.append(q, i < w.length - 1 ? ' ' : '\u00a0'); return q; }), no = document.createElement('span'); no.className = 'no'; no.textContent = `﴿${AR(12)}﴾`; ay.append(no);
  const hr = document.createElement('hr'); hr.style.cssText = 'width:80%;margin:12px auto 18px'; e.append(hr); const kt = el(e, '', '', { position: 'relative', height: '268px' }), MK = [
    [['Dan sesungguhnya Kami telah memberi kepada Luqman, hikmat kebijaksanaan,', C.ayat3], ['(serta Kami perintahkan kepadanya):', C.serta3], ['Bersyukurlah kepada Allah (akan segala nikmatNya kepadamu).', C.syukur3]],
    [['Dan sesiapa yang bersyukur', C.ayat4], ['maka faedahnya itu hanyalah terpulang kepada dirinya sendiri,', C.maka4]],
    [['dan sesiapa yang tidak bersyukur (maka tidaklah menjadi hal kepada Allah),', C.ayat5], ['kerana sesungguhnya Allah Maha Kaya, lagi Maha Terpuji', C.kerana5]]];
  const mk = MK.map(L => { const m = el(kt, L.map(x => `<span>${x[0]}</span>`).join(' '), 'mk', { position: 'absolute', left: 0, right: 0, top: '50%', fontSize: '39px', dataset: '' }); m.dataset.base = 'translateY(-50%)'; return m; }); el(e, 'Terjemahan Basmeih', 'tj'); const T = [C.ayat3, C.ayat4, C.ayat5, B[6]];
  KAD3 = t => { const on = t > C.ayat3 - .1 && t < B[6]; s.layer.style.display = on ? 'block' : 'none'; if (!on) return; const z = 1 - p(t, B[6] - .33, B[6] - .03), k = eo(p(t, C.ayat3, C.ayat3 + .6)); fx(e, p(t, C.ayat3, C.ayat3 + .3) * z, (1 - k) * 60); fx(ch, p(t, C.ayat3 + .15, C.ayat3 + .45) * z); const j = t < T[1] ? 0 : t < T[2] ? 1 : 2;
    sp.forEach((q, i) => { const g = p(t, T[j] + (j ? 0 : .35), T[j] + (j ? .3 : .7)), di = i >= BAHAGIAN[j][0] && i <= BAHAGIAN[j][1], dl = j && i >= BAHAGIAN[j - 1][0] && i <= BAHAGIAN[j - 1][1], u = di ? g : dl ? 1 - g : 0; q.style.color = `rgb(255,${Math.round(lerp(255, 200, u))},${Math.round(lerp(255, 69, u))})`; const lm = j === 1 && i === 11 ? vis(t, C.diri4, C.ayat5 + .3, .4, .5) : 0; q.style.textShadow = lm > .01 ? `0 0 ${30 * lm}px rgba(255,190,60,.95), 0 0 ${60 * lm}px rgba(255,170,40,.6)` : 'none'; });
    mk.forEach((m, i) => { fx(m, i === j ? p(t, T[i] + (i ? .08 : .3), T[i] + (i ? .3 : .6)) : i === j - 1 ? 1 - p(t, T[j] - .05, T[j] + .1) : 0); [...m.children].forEach((q, n) => { const a = MK[i][n][1], ya = t >= a - .05, kini = ya && (n === MK[i].length - 1 || t < MK[i][n + 1][1] - .05); q.style.color = kini ? '#ffd977' : ya ? '#ffffff' : ''; }); }); };
}
function buildText() {
  { const s = addScene(1), b = baris(s, [['Siapa yang dapat', -1], ['<em>faedahnya?</em>', -1]], 252, 84); s.update = t => b(t, tamat(t, 1)); }
  { const s = addScene(2), c = cp(s, 'Surah Luqman · 31:12', 262, 54); s.update = t => fx(c, p(t, C.surah2, C.surah2 + .3) * tamat(t, 2), (1 - eo(p(t, C.surah2, C.surah2 + .5))) * 30); }
  for (const k of [3, 4, 5]) addScene(k); buildKad3();
  { const s = addScene(6), b = baris(s, [['Yang menjadi terang,', C.yang6], ['<em>rumah kita.</em>', at(6, 'rumah', 1) - .1]], 252, 84); s.update = t => b(t, tamat(t, 6)); }
  { const s = addScene(7), b = baris(s, [['Nabi, atau', C.nabi7], ['hamba yang soleh?', at(7, 'atau') - .1]], 214, 72), d = T_(s, 'Kebanyakan salaf: <em>hamba<br>yang soleh, bukan nabi.</em>', 402, 58), c = cp(s, 'Tafsir Ibnu Kathir, 31:12', 584, 36); s.update = t => { const z = tamat(t, 7); b(t, z); fx(d, p(t, C.dua7, C.dua7 + .25) * z, (1 - eo(p(t, C.dua7, C.dua7 + .45))) * 34); fx(c, p(t, C.dua7 + .4, C.dua7 + .7) * z); }; }
  { const s = addScene(8), w = el(s.layer, KATA_AR.hikmah, 'word', { top: '210px', left: '120px', fontSize: '138px' }); w.lang = 'ar'; const a = kata(s, 436, [['Kefahaman,', C.faham8], ['ilmu,', C.ilmu8], ['kebolehan mengungkapkannya', C.boleh8]], '(Ibnu Kathir)', 50, .34), b = kata(s, 436, [['Berilmu,', at(8, 'berilmu') - .1], ['tetapi <span style="color:#ffc845">bukan berhikmah</span>', C.bukan8]], '(As-Sa’di)', 50, .34); const g = C.sadi8 - .15; s.update = t => { const z = tamat(t, 8); fx(w, p(t, C.hikmah8, C.hikmah8 + .3) * z, 0, .8 + .2 * eback(p(t, C.hikmah8, C.hikmah8 + .5))); a.upd(t, C.faham8 - .25, 1 - p(t, g - .3, g - .02)); b.upd(t, g, z); }; }
  { const s = addScene(9), w = el(s.layer, '', 'ayp', { top: '204px', boxSizing: 'border-box', padding: '26px 36px 30px' }), a = el(w, KATA_AR.syukur, 'hd', { fontSize: '104px', lineHeight: 1.7, color: '#fff' }); a.lang = 'ar'; const m = el(w, `<span>Perkara pertama:</span> <span>bersyukur kepada Allah</span>`, 'mk', { fontSize: '50px', fontWeight: 600, color: '#fff', marginTop: '4px' }), r = el(w, 'Ibnu Asyur, At-Tahrir wa At-Tanwir, 31:12', 'rj', { fontSize: '34px', marginTop: '14px' }); const A0 = C.perkara9; s.update = t => { fx(w, p(t, A0, A0 + .3) * tamat(t, 9), (1 - eo(p(t, A0, A0 + .6))) * 60); const u = p(t, C.syukur9, C.syukur9 + .4); a.style.color = `rgb(255,${Math.round(lerp(255, 200, u))},${Math.round(lerp(255, 69, u))})`; m.children[1].style.color = u > .5 ? EMAS : ''; r.style.opacity = p(t, A0 + .3, A0 + .6); m.children[1].style.opacity = lerp(.55, 1, u); }; }
  { const s = addScene(10), q = senarai(s, 208, [['Hati: <span style="color:#1f8a4a">makrifah (mengenal)</span>', C.hati], ['Lisan: <span style="color:#1f8a4a">pujian</span>', C.lisan], ['Anggota: <span style="color:#1f8a4a">ketaatan</span>', C.anggota]], 54, 18), c = cp(s, 'Tafsir An-Nasafi, 31:12', 568, 36); s.update = t => { const z = tamat(t, 10); q(t, z, t < C.hati2 ? -1 : t < C.lisan2 ? 0 : t < C.anggota2 ? 1 : 2); fx(c, p(t, C.hati + .3, C.hati + .6) * z); }; }
  { const s = addScene(11), w = el(s.layer, KATA_AR.yasykur, 'word', { top: '200px', left: '90px', fontSize: '150px' }); w.lang = 'ar'; const c = el(s.layer, 'kata kerja kini', 'pil', { position: 'absolute', left: '50%', top: '436px', fontSize: '52px', whiteSpace: 'nowrap' }), b = T_(s, 'syukur layak <em>diperbaharui</em><br><span style="font-size:40px;font-weight:600">(Ibnu Asyur)</span>', 556, 60); c.dataset.base = 'translateX(-50%)'; s.update = t => { const z = tamat(t, 11); fx(w, p(t, C.yasykur, C.yasykur + .3) * z, 0, .8 + .2 * eback(p(t, C.yasykur, C.yasykur + .5))); fx(c, p(t, C.kini11, C.kini11 + .2) * z, 0, .6 + .4 * eback(p(t, C.kini11, C.kini11 + .45))); fx(b, p(t, C.baharu11, C.baharu11 + .25) * z, (1 - eo(p(t, C.baharu11, C.baharu11 + .45))) * 34); }; }
  { const s = addScene(12), a = ayat(s, AYAT['27:40'], null, 'An-Naml 27:40 (petikan)', 204, 70, [[10, 12, C.maka12]], [['Ini ialah dari limpah kurnia Tuhanku,', C.ayat12 + .3], ['untuk mengujiku adakah aku bersyukur', at(12, 'untuk') - .1], ['atau aku tidak mengenangkan nikmat pemberianNya.', at(12, 'atau') - .1], ['Dan (sebenarnya) sesiapa yang bersyukur', C.dan12], ['maka faedah syukurnya itu hanyalah terpulang kepada dirinya sendiri', C.maka12]], 2.1, 38, 40); s.update = t => a.upd(t, C.ayat12, tamat(t, 12)); }
  { const s = addScene(13), e = el(s.layer, '', 'ayp', { top: '204px', boxSizing: 'border-box', padding: '38px 36px 28px' }), a = el(e, HADIS.join(' '), 'hd', { fontSize: '68px', lineHeight: 1.85, color: '#fff' }); a.lang = 'ar'; const hr = document.createElement('hr'); hr.style.cssText = 'width:80%;margin:12px auto 20px'; e.append(hr); const P = [['“Wahai hamba-hamba-Ku,', C.hadis13 + .3], ['sesungguhnya kamu tidak akan mampu mendatangkan mudarat sehingga memudaratkan-Ku,', at(13, 'sesungguhnya') - .1], ['dan kamu tidak akan mampu mendatangkan manfaat sehingga memberi manfaat kepada-Ku.”', at(13, 'dan', 1) - .1]], m = el(e, P.map(x => `<span>${x[0]}</span>`).join(' '), 'mk', { fontSize: '42px', fontWeight: 600 }), ms = [...m.children]; el(e, 'Sahih Muslim 2577', 'rj', { fontSize: '36px', marginTop: '18px' });
    s.update = t => { const T = C.hadis13; fx(e, p(t, T, T + .3) * tamat(t, 13, .5), (1 - eo(p(t, T, T + .6))) * 60); ms.forEach((q, i) => { const ya = t >= P[i][1] - .05, kini = ya && (i === P.length - 1 || t < P[i + 1][1] - .05); q.style.color = kini ? '#ffd977' : ya ? '#ffffff' : ''; }); }; }
  { const s = addScene(14), a = kata(s, 214, [['<span style="color:#ffc845">Layak dipuji,</span>', C.layak14], ['walaupun tiada seorang pun memuji-Nya.', C.walau14]], 'An-Nasafi', 60, .34), b = baris(s, [['Yang gelap,', C.gelap14], ['<em>rumah kita sendiri.</em>', C.rumah14]], 252, 84); s.update = t => { a.upd(t, C.layak14, 1 - p(t, at(14, 'Jadi') - .5, at(14, 'Jadi') - .2)); b(t, tamat(t, 14)); }; }
  { const s = addScene(15), n = el(s.layer, '1 nikmat', 'pil', { position: 'absolute', left: '50%', top: '208px', fontSize: '64px', background: '#ffc845', color: '#2b1a5c', whiteSpace: 'nowrap' }); n.dataset.base = 'translateX(-50%)'; const q = senarai(s, 340, [[`Hati: <span data-t="${C.kenal15}" style="color:#1f8a4a">kenali</span>`, C.hati15], [`Lisan: <span data-t="${C.hamdu15}" style="color:#1f8a4a;display:inline-block">${AR_(KATA_AR.hamdu, '1.12em')}</span>`, C.lisan15], [`Anggota: <span data-t="${C.taat15}" style="color:#1f8a4a">taat</span>`, C.anggota15]], 54, 18); s.update = t => { const z = tamat(t, 15); fx(n, p(t, C.pilih15 + .15, C.pilih15 + .4) * z, 0, .6 + .4 * eback(p(t, C.pilih15 + .15, C.pilih15 + .6))); q(t, z, t < C.lisan15 ? (t > C.hati15 ? 0 : -1) : t < C.anggota15 ? 1 : 2); }; }
  { const s = addScene(16), b = baris(s, [['Faedahnya,', C.faedah16], ['<em>pulang kepada kita.</em>', at(16, 'pulang') - .1]], 252, 84); s.update = t => b(t, tamat(t, 16)); }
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
const CAP_OFF = [[C.ayat3, B[6]], [C.ayat12, B[13]], [C.hadis13, B[14]], [C.jom - .1, 999]]; let capIdx = -1;
const capAtas = c => 1430;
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
  renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.clear(); pilih(t); s.update(t); KAD3(t); updateCaptions(t);
  whiteEl.style.opacity = Math.max(eio(jam_(t, T_MSI, .55, .7)), eio(jam_(t, B[8], .22, .4)) * .95, eio(jam_(t, B[12], .25, .5)) * .95, eio(jam_(t, B[13], .3, .5)) * .95); darkEl.style.opacity = eio(jam_(t, T_GELAP, .30, .45)); fadeEl.style.opacity = p(t, DURATION - .5, DURATION);
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسرﷺ'))]); await document.fonts.ready;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; for (const f of [buildRumah, buildDewan, buildLaut, buildMasjid]) f(); buildText(); for (const t of [DURATION - 3, B[12] + 2, B[13] + 2, C.tutup1, 0]) renderAt(t);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) window.ready.then(() => {
  const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
});
