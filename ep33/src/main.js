// Tadabbur “Goncang pokok itu” (At-Taghabun 64:11, Maryam 19:23-25) — EP33 Masjid Saujana Impian
// One round diorama, one tree, from dusk to the next morning. The coconut palm of babak 1 becomes the date palm; every shake is shown with a ring of gold light at the foot of the trunk.
// Only babak 7 leaves that order of time: one day of one bird, played fast. MSI stands on a diorama of its own (babak 16), so that nobody takes it for the place of the story.
// Allah, the prophets, the angels and Maryam are never shown; there is no human figure at all. The story of Maryam is told with a tree, a stream and dates.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds). ?qr=1 shows the QR code and account of the series; without it the slot stays empty, as in the storyboard.
import { THREE, W, H, clamp, lerp, p, eio, eo, eback, vis, camera, lights, el, fx, rise, M } from '../../src/lib.js';
import { CAPTIONS, WORDS, SCENES, DURATION } from './captions.js';
import { AYAT } from './ayat.js';
import { layers, chip, title, V, panel, tag } from '../../ep8/src/kit.js';
import { shadows, mesh, cyl } from '../../ep9/src/props.js';
import { gl } from '../../ep20/src/benda.js';
import { jalur, kubah, suasana, awanan } from '../../ep30/src/langit.js';
import { modelMSI } from '../../ep30/src/msi.js';
import { dinding } from '../../ep32/src/benda.js';
import { tabung } from '../../ep28/src/benda.js';
import { rm1 } from '../../ep13/src/benda.js';
import * as N from './benda.js';

const QR = new URLSearchParams(location.search).has('qr');
const bare = w => w.toLowerCase().replace(/^[“‘"(]+|[”’"),.:;!?]+$/g, '');
const KATA = k => WORDS.filter(w => w[3] === k);
const find = (k, word, n) => { const q = KATA(k).filter(w => bare(w[2]) === bare(word)); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n]; };
const at = (k, w, n = 0) => find(k, w, n)[0], end = (k, w, n = 0) => find(k, w, n)[1], st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
const B = [0, 0, ...[...Array(15)].map((_, i) => (en(i + 1) + st(i + 2)) / 2 + .02), DURATION + 1];
export const CUE = { B,
  goncang1: at(1, 'goncang') - .12, sakit: at(1, 'Tangan') - .1, pokok1: at(1, 'Pokoknya') - .12,
  tapi2: st(2) - .1, ibu2: at(2, 'seorang') - .1, morph: at(2, 'menggoncang') - .12, dia: at(2, 'Kenapa') - .1, ketika: at(2, 'Dan') - .1, simpan: at(2, 'Simpan') - .1,
  tiga: at(3, 'pokok') - .25, hutang: at(3, 'Hutang') - .1, sakit3: at(3, 'Sakit') - .1, urusan: at(3, 'Urusan') - .1, hati3: at(3, 'dengan') - .1,
  surah4: st(4) - .1, ayat64: at(4, 'Tidak') - .35, qalbu: at(4, 'memimpin') - .1,
  lentera: st(5) - .2, abbas: at(5, 'Allah') - .15, tahu5: at(5, 'lalu') - .1,
  ayat6: st(6) - .1, yakin6: at(6, 'Tapi') - .1, semalam: at(6, 'semalam') - .1, cuma: at(6, 'Cuma') - .1, izin6: at(6, 'dengan', 1) - .1, duduk: at(6, 'adakah') - .1,
  rasul7: st(7) - .35, hadis7: at(7, 'Sekiranya') - .35, burung: at(7, 'burung') - .1, keluar: at(7, 'Ia') - .05, lapar: at(7, 'lapar') - .1, pulang: at(7, 'dan') - .12, kenyang: at(7, 'kenyang') - .05,
  kosong: at(8, 'kosong') - .15, tetap: at(8, 'Tapi') - .1,
  kembali: st(9) - .1, maryam: at(9, 'Namanya') - .1, ayat23: at(9, 'Ketika') - .35,
  dua10: st(10) - .1, ayat24: at(10, 'Lalu') - .35, sungai: at(10, 'sesungguhnya') - .1, bawah: at(10, 'bawahmu') - .1, ayat25: at(10, 'Dan', 1) - .15, gegar: at(10, 'gegarlah') - .12, gugur: at(10, 'gugur') - .15,
  susun: st(11) - .1, tenang: at(11, 'Mula-mula') - .1, jangan: at(11, 'jangan') - .1, gegar11: at(11, 'gegarlah') - .1, hati11: at(11, 'Hati') - .1, tangan11: at(11, 'barulah') - .1,
  kuat: st(12) - .1, syanqiti: at(12, 'Syeikh') - .1, allah12: at(12, 'Allah') - .1, tanpa: at(12, 'tanpa') - .1, tetapi: at(12, 'Tetapi') - .15, goncang12: at(12, 'menggoncang') - .1,
  rasul13: st(13) - .1, hadis13: at(13, 'Bersungguh-sungguhlah') - .35, mohon13: at(13, 'mohonlah') - .1,
  malam14: st(14) - .1, sebut: at(14, 'sebut') - .1, berat: at(14, 'paling') - .1, kecil14: at(14, 'goncangan') - .15, panggilan: at(14, 'panggilan') - .1, borang: at(14, 'borang') - .1, janji: at(14, 'janji') - .1, senyap: end(14, 'temu') + .5, mohon: at(14, 'Mohon') - .1, serah: at(14, 'serahkan') - .1,
  esok: st(15) - .1, goncang15: at(15, 'Goncang') - .1, buah: at(15, 'Buahnya') - .1, urus: at(15, 'urusan') - .1,
  usaha: st(16) - .1, satu16: at(16, 'satu') - .1, jom: at(16, 'Jom') - .1, rm: at(16, 'satu', 1) - .05, msi: at(16, 'Masjid') - .1, qr: en(16) + .35 };
window.CUE = CUE; const C = CUE;
const M15 = C.serah + .75, T_MSI = B[16]; C.m15 = M15; C.t8 = B[8] - .02;
const A = '../../assets/img/', canvas = document.getElementById('gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
const IMG = {}, loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; });
const cam = camera(40), F = {}, DEG = Math.PI / 180; cam.far = 1600;
// view: [camera x y z, look-at x y z, fov, how many px the picture is moved down the screen, roll in degrees]
const view = (x, near = .1) => { cam.near = near; cam.up.set(0, 1, 0); cam.position.set(x[0], x[1], x[2]); cam.fov = x[6] ?? 40; cam.setViewOffset(W, H, 0, -(x[7] ?? 0), W, H); cam.lookAt(x[3], x[4], x[5]); if (x[8]) cam.rotateZ(x[8] * DEG); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
const napas = (x, t, f = 1) => { x[0] += .035 * f * Math.sin(t * .62); x[1] += .028 * f * Math.sin(t * .83 + 1); x[3] += .02 * f * Math.sin(t * .51 + 2); x[4] += .024 * f * Math.sin(t * .71 + 4); return x; };
const noCast = sc => sc.traverse(q => { if (q.isMesh) { const m = [].concat(q.material)[0]; if (m.transparent || q.userData.noCast || m.isMeshBasicMaterial || m.isShaderMaterial) q.castShadow = false; } });
const SKY = kubah(), T1 = V(0, 0, 0), T2 = V(0, 0, 0), COL = h => new THREE.Color(h);
const sj = (s, half, far, map = 2048) => { s.sc.traverse(m => { if (m.isMesh && m.material.isMeshPhongMaterial) m.castShadow = m.receiveShadow = true; }); shadows(s.sc, s.L.dir, half, map); s.L.dir.shadow.camera.far = far; s.L.dir.shadow.normalBias = .02; };
const S = {
  senja: suasana({ tb: 0.3, top: 0x1f1c62, mid: 0x8a549c, hor: 0xffa06c, em: .22, sun: [-.42, .06, -1], sc: 0xffd098, sp: .75, sw: 5, st: .35, hs: 0xd8c4f4, hg: 0x7a5668, hi: 1.20, dc: 0xffc48c, di: 1.75, dd: [6, 7, 7], n: 60, f: 200, cl: 0xe49ab4 }),
  malam: suasana({ tb: 0.12, top: 0x050a2a, mid: 0x0e1750, hor: 0x40438c, em: .20, sun: [.5, .1, -1], sc: 0x8a96e0, sp: .22, sw: 5, st: 1, hs: 0xb8c4ff, hg: 0x625c94, hi: 1.55, dc: 0xd6deff, di: 1.75, dd: [-5, 7, 8], n: 60, f: 200, cl: 0x5660a4 }),
  gelap: suasana({ tb: 0.05, top: 0x030618, mid: 0x0a1036, hor: 0x24275a, em: .22, sun: [.5, .1, -1], sc: 0x4a549a, sp: .12, sw: 5, st: .8, hs: 0x7c88d8, hg: 0x282848, hi: .72, dc: 0x9aa8f0, di: .7, dd: [-6, 9, 5], n: 22, f: 60, cl: 0x2c3468 }),
  subuh: suasana({ tb: 0.2, top: 0x101c58, mid: 0x5a6cc0, hor: 0xffb088, em: .20, sun: [-.1, .0, -1], sc: 0xffd0a0, sp: .55, sw: 5, st: .35, hs: 0xb4bcf4, hg: 0x5a4a6c, hi: 1.15, dc: 0xffc49a, di: 1.1, dd: [4, 6, 7], n: 60, f: 200, cl: 0xa890c8 }),
  fajar: suasana({ tb: 0.28, top: 0x2c5cb8, mid: 0x84a4e8, hor: 0xffbc80, em: .19, sun: [.30, .10, -1], sc: 0xffe2a8, sp: .55, sw: 6, ray: .6, st: 0, hs: 0xe0dcff, hg: 0x9a7a60, hi: 1.12, dc: 0xffd29a, di: 1.95, dd: [7, 5, 3], n: 60, f: 200, cl: 0xffd2c4 }),
  pagi: suasana({ tb: 0.32, top: 0x2f86e0, mid: 0x62b0f0, hor: 0xe6f0e8, em: .20, sun: [.42, .35, -1], sc: 0xfff6d8, sp: .7, sw: 6, st: 0, hs: 0xeef2ff, hg: 0xa49468, hi: 1.25, dc: 0xffeec8, di: 2.0, dd: [6, 9, 6], n: 60, f: 220, cl: 0xffffff }),
  tengah: suasana({ tb: 0.32, top: 0x1f74d8, mid: 0x4aa2ee, hor: 0xc0e4f8, em: .22, sun: [.0, .95, -1], sc: 0xffffff, sp: .6, sw: 7, st: 0, hs: 0xeef4ff, hg: 0x9a8c60, hi: 1.3, dc: 0xfff8e4, di: 2.0, dd: [0, 11, 4], n: 60, f: 220, cl: 0xffffff }),
  petang: suasana({ tb: 0.28, top: 0x3c4aa4, mid: 0xc07aa8, hor: 0xffb060, em: .22, sun: [-.45, .12, -1], sc: 0xffe09a, sp: .95, sw: 4, st: 0, hs: 0xf0d4e4, hg: 0x8a5c58, hi: 1.2, dc: 0xffb870, di: 1.9, dd: [-7, 5, 5], n: 60, f: 200, cl: 0xffb8a0 }),
  msi: suasana({ top: 0x2f80dc, mid: 0x66b2f4, hor: 0xd4ebf6, em: .18, sun: [-70, 40, -120], sc: 0xfff0cc, sp: .4, sw: 6, st: 0, hs: 0xdce8ff, hg: 0xb79f86, hi: .64 * Math.PI, dc: 0xffecc8, di: 1.04 * Math.PI, dd: [-70, 80, 70], n: 900, f: 1600, fc: 0xdcebf2 }) };
// moods along time: keys [t, name]
const kunci = K => t => { if (t <= K[0][0]) return [K[0][1], K[0][1], 0]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return [K[i - 1][1], K[i][1], eio(p(t, K[i - 1][0], K[i][0]))]; const z = K[K.length - 1][1]; return [z, z, 0]; };
const langit = (s, m, t, aim) => SKY.set(s.sc, cam, s.L, S[m[0]], S[m[1]], m[2], t, aim);

// ================================================================ set D: the diorama (babak 1 to 15)
const orb = (az, e, d, q = [0, 0, 0], fov = 36, sh = 0, r = 0) => [q[0] + Math.sin(az * DEG) * Math.cos(e * DEG) * d, q[1] + Math.sin(e * DEG) * d, q[2] + Math.cos(az * DEG) * Math.cos(e * DEG) * d, ...q, fov, sh, r];
const TX3 = [[-3.9, .6], [0, 0], [3.9, .6]], SK = .62; // the three grey palms and their size
const NS = [0, N.HT + .74, .55], NZ = 1.0; // the nest in the crown of the date palm
// every shake: [from, to, strength of the ring, trembling of the trunk]
const GEGAR = [[C.goncang1, C.sakit + .5, .8, .55], [C.gegar, C.gugur + 1.9, 1, 1], [C.gegar11, C.hati11 + .1, .75, .18], [C.tangan11 + .1, B[12] - .1, 1, .55], [C.goncang12, B[13] + .6, 1, .6], [C.kecil14, M15 + .2, 1, .10], [C.goncang15, C.buah + .5, 1, .5]];
function buildDiorama() {
  const s = F.d = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 60, 220); s.L = lights(sc, {}); s.L.jauh = 34; const g = s.g = new THREE.Group(); sc.add(g);
  s.t = N.tanah(); s.lm = N.laman(); s.gk = N.gurunKecil(); s.kl = N.pokokKelapa(); s.km = N.pokokKurma(); s.kb = TX3.map(([x, z], i) => { const q = N.pokokKelapa(true, i === 1 ? 5 : 11 + i * 4); q.position.set(x, 0, z); q.rotation.y = i === 1 ? 0 : 1.3 * i + .6; g.add(q); return q; }); s.gl = N.gelang(); s.jb = N.jalanBatu(); s.le = N.lentera(); s.as = N.anakSungai(); s.ta = N.tepiAir(); s.ps = N.pasirTiup(); s.sr = N.sarang(); s.sr.position.set(...NS); s.sr.scale.setScalar(NZ); s.bg = N.burungKecil(); s.bl = N.buluKecil(); g.add(s.t, s.lm, s.gk, s.kl, s.km, s.gl, s.jb, s.le, s.as, s.ta, s.ps, s.sr, s.bg, s.bl);
  // dates: those of 19:25, and the single one of babak 12
  const D = [[0, 0, 1.15, -.35], [1, .18, .62, 1.55], [2, .3, -.95, 1.25], [3, .42, -1.55, .30], [6, .55, 1.95, -.6], [1, .7, 1.75, 2.3], [2, .82, -.35, 2.15], [3, .95, -2.15, .95], [0, 1.05, 2.4, .25], [5, 1.2, .55, -1.35], [2, 1.3, -1.35, 2.35], [4, 1.38, -1.75, -.75], [1, 1.5, 2.55, 1.35], [6, 1.62, 1.35, -1.45], [2, 1.75, -2.6, 1.9], [1, 1.85, .95, 1.05]].map(([j, a, x, z]) => [j, C.gugur + a * .82, x, z]); s.tg = N.tamarGugur(D, s.km.J); g.add(s.tg); s.sb = mesh(new THREE.IcosahedronGeometry(1, 1), M(0xe08a2c, { emissive: 0x6a3004 })); s.sg = gl(0xffb84a, .9, 0, 0, 0, 0); g.add(s.sb, s.sg);
  s.hc = gl(0xffa040, 2.6, 0, .55, .7, 0); s.hc2 = gl(0xfff0c8, .7, 0, .5, .75, 0); s.hl = new THREE.PointLight(0xffa850, 0, 7, 1.3); s.hl.position.set(0, .7, 1.2); g.add(s.hc, s.hc2, s.hl);
  // the ring climbs the trunk and changes the tree: what is above it is the old tree, below it the new one
  renderer.localClippingEnabled = true; const pl = s.pl = { kl: new THREE.Plane(V(0, 1, 0), 99), km: new THREE.Plane(V(0, -1, 0), 99), kb: new THREE.Plane(V(0, 1, 0), 99) }, potong = (o, q) => o.traverse(m => { if (m.isMesh) { m.material.clippingPlanes = [q]; m.material.clipShadows = true; } }); potong(s.kl, pl.kl); potong(s.km, pl.km); potong(s.kb[1], pl.kb);
  const CL = [[-15, 13, -26, 4.6, 1.7, 2.8], [-11.2, 12.2, -26, 3.0, 1.2, 2.2], [16, 20, -30, 5.6, 2, 2.8], [20.5, 19.2, -30, 3.4, 1.4, 2.2], [-19, 28, -34, 5.4, 1.9, 2.8], [-21, 3, -30, 5, 1.6, 2.8], [-16.5, 2.3, -30, 3.0, 1.1, 2.4], [22, -5, -32, 5.4, 1.6, 2.6]]; s.aw = awanan(CL, 0xffffff, 5, 1); sc.add(s.aw); s.mn = N.bulan(12); sc.add(s.mn);
  s.rx = [...Array(26)].map((_, i) => { const q = gl(0xffe2a0, .1, 0, 0, 0, 0); g.add(q); return q; });
  sj(s, 11.5, 80, 2048); s.L.dir.shadow.normalBias = .045; noCast(sc);
  // ---- camera
  const k1 = (a, l, b) => [[a, 1.75, .95, 4.9, -.55, 1.55, -.6, 44, 120], [a + l * .36, 1.62, 1.15, 4.75, -.50, 1.75, -.6, 44, 120], [b, 1.35, 4.6, 6.3, .30, 7.55, -.1, 46, 160]];
  const kA = jalur([...k1(-.4, 7.6, C.pokok1 + .75), [B[2] - .1, 1.55, 5.1, 7.3, .34, 7.5, -.1, 46, 170], [C.ibu2 - .2, ...orb(18, 11, 42, [0, 2.4, 0], 36, 250)], [C.morph, ...orb(12, 9, 40, [0, 2.6, 0], 36, 240)], [C.dia, ...orb(4, 12, 46, [0, 1.6, 0], 36, 250)], [C.simpan, ...orb(-2, 13, 43, [0, 1.6, 0], 36, 250)],
    [C.tiga + .9, ...orb(0, 11, 37, [0, 2.0, 0], 36, 200)], [C.urusan + .5, ...orb(5, 10, 35, [0, 2.0, 0], 36, 200)], [C.hati3 - .7, ...orb(6, 9.6, 34.4, [0, 2.0, 0], 36, 200)], [C.hati3 + .6, ...orb(7, 8, 25.5, [0, 1.6, 0], 36, 170)], [B[4] + .2, ...orb(7, 8, 24.5, [0, 1.8, 0], 36, 190)],
    [C.ayat64 + .3, ...orb(2, 7, 50, [0, 1.0, 0], 36, 590)], [B[5] - 1.0, ...orb(-2, 6, 46, [0, 1.0, 0], 36, 590)],
    [C.lentera + 1.3, 9.0, 2.75, 8.5, 4.45, .45, 4.55, 40, 210], [C.abbas + .4, 8.2, 2.6, 8.9, 3.85, .50, 4.7, 40, 220], [C.tahu5 + 2.6, 6.2, 2.2, 9.4, 3.0, .58, 3.8, 40, 220], [B[6] - .3, 5.9, 2.3, 9.2, 2.9, .75, 2.6, 41, 190],
    [C.yakin6 + .3, 7.4, 6.2, 11.0, 2.4, .6, 2.9, 40, 80], [C.cuma + .2, 6.2, 5.2, 9.8, 1.9, .7, 1.8, 40, 70], [C.duduk, 3.6, 2.4, 6.4, .55, 1.0, .5, 42, 90], [B[7] - .5, 2.9, 1.9, 5.6, .30, 1.15, .3, 42, 90],
    [C.rasul7 + .5, 2.4, 6.2, 7.2, .2, 6.0, .2, 42, 200], [C.hadis7, NS[0] + 1.5, NS[1] + 1.75, NS[2] + 5.4, NS[0], NS[1] + .05, NS[2], 40, 300], [C.keluar - .4, NS[0] + .7, NS[1] + 1.6, NS[2] + 5.0, NS[0], NS[1] + .1, NS[2], 40, 300], [C.lapar, NS[0] + .2, NS[1] + 1.7, NS[2] + 11.6, NS[0], NS[1] + .2, NS[2], 41, 420], [C.pulang + .35, NS[0] - .1, NS[1] + 1.7, NS[2] + 11.6, NS[0], NS[1] + .2, NS[2], 41, 420], [C.kenyang - .05, NS[0] - .5, NS[1] + 1.45, NS[2] + 4.9, NS[0], NS[1] + .1, NS[2], 40, 300], [C.t8 + .1, NS[0] - .5, NS[1] + 1.4, NS[2] + 4.5, NS[0], NS[1] + .1, NS[2], 40, 300]]);
  const kB = jalur([[C.t8 - .3, NS[0] + .9, NS[1] + 1.55, NS[2] + 1.75, NS[0], NS[1] - .10, NS[2], 40, 250], [C.kosong, NS[0] + .75, NS[1] + 1.45, NS[2] + 1.65, NS[0], NS[1] - .10, NS[2], 40, 250], [B[9] - .5, NS[0] + .3, NS[1] + 1.35, NS[2] + 1.75, NS[0], NS[1] - .06, NS[2], 40, 250], [C.kembali + .35, NS[0] - .9, NS[1] + 2.6, NS[2] + 9.0, 0, NS[1] - 1.0, 0, 39, 260], [C.kembali + 1.9, ...orb(-10, 10, 40, [0, 1.4, 0], 36, 330)], [C.maryam + .6, ...orb(-14, 7, 56, [0, 1.0, 0], 36, 420)], [C.ayat23, ...orb(-13, 6, 52, [0, .8, 0], 36, 480)], [B[10] - .2, ...orb(-4, 7, 45, [0, .8, 0], 36, 520)],
    [C.ayat24 + .4, ...orb(0, 17, 33, [0, 0, 1.6], 36, 470)], [C.sungai, ...orb(3, 25, 27, [-.2, -.2, 3.2], 36, 450)], [C.bawah + 1.2, ...orb(-3, 24, 25, [-.3, -.2, 4.2], 36, 420)], [C.ayat25, ...orb(-5, 18, 31, [0, .2, 2.0], 36, 440)], [C.gegar + 1.2, ...orb(-3, 9, 33, [0, 2.6, 0], 36, 440)], [C.gugur + 1.6, ...orb(4, 9, 30, [0, 2.3, .3], 36, 440)], [B[11] - .1, ...orb(6, 10, 27, [0, 1.9, .5], 36, 430)],
    [C.tenang, ...orb(-4, 20, 30, [0, 2.9, .5], 36, 190)], [C.gegar11 - .4, ...orb(-2, 19, 28.5, [0, 2.9, .5], 36, 190)], [C.gegar11 + .9, ...orb(0, 14, 28, [0, 3.6, 0], 36, 245)], [C.hati11 + .5, ...orb(1, 19, 27.5, [0, 2.9, .5], 36, 190)], [C.tangan11 + .2, ...orb(3, 13, 27.5, [0, 3.6, 0], 36, 250)], [B[12] - .3, ...orb(5, 12, 27, [0, 3.6, 0], 36, 250)],
    [C.kuat + 1.6, 1.55, .75, 3.7, .10, 1.25, 0, 46, 60], [C.syanqiti, 1.75, 1.3, 3.9, .08, 2.1, 0, 46, 60], [C.allah12 + 1.5, 1.95, 3.0, 4.5, .06, 4.5, 0, 47, 60], [C.tanpa, 1.7, 5.4, 5.4, .05, 7.0, 0, 48, 180], [C.tetapi, 1.45, 6.0, 5.7, .15, 6.6, .3, 47, 200], [C.goncang12 - .5, 1.25, 1.55, 5.6, .30, .55, .4, 44, 240], [B[13] + .1, 1.35, 1.5, 6.0, .20, .75, .3, 44, 240],
    [C.hadis13 + .2, ...orb(-16, 6, 40, [0, 2.0, 0], 36, 450)], [B[14] - .3, ...orb(-10, 7, 37, [0, 2.0, 0], 36, 440)], [C.sebut + .9, ...orb(-4, 9, 37, [0, 2.0, 0], 36, 230)], [C.kecil14, ...orb(0, 9, 30, [0, 1.7, 0], 36, 230)], [C.janji, ...orb(3, 8, 24, [0, 1.7, 0], 36, 230)], [C.mohon, ...orb(6, 7, 23.5, [0, 1.9, 0], 36, 230)], [M15, ...orb(9, 8, 27, [0, 2.6, 0], 36, 230)], [M15 + .7, ...orb(11, 8, 27, [0, 2.4, 0], 36, 230)],
    ...k1(C.esok + 1.7, 8.0, C.buah + .85), [B[16] - .1, 1.36, 4.65, 6.38, .30, 7.54, -.1, 46, 160], [B[16] + 1, 1.37, 4.68, 6.42, .30, 7.54, -.1, 46, 160]]);
  s.kam = t => t < C.t8 ? kA(t) : kB(t);
  const mood = kunci([[B[2] + .2, 'senja'], [C.morph + 1.2, 'malam'], [B[5] - .4, 'malam'], [C.lentera + 1.0, 'gelap'], [C.ayat6, 'gelap'], [C.duduk + 1, 'malam'], [C.rasul7 + .3, 'malam'], [C.hadis7 - .3, 'subuh'], [C.burung - 2.4, 'subuh'], [C.keluar - .2, 'pagi'], [C.lapar - .1, 'pagi'], [C.lapar + .55, 'tengah'], [C.pulang + .55, 'petang'], [C.t8 - .06, 'petang'], [C.t8 - .04, 'pagi'], [B[9] - .5, 'pagi'], [C.kembali + 1.2, 'malam'], [B[13] + .2, 'malam'], [C.rasul13 + 2.6, 'subuh'], [C.hadis13 + 3.8, 'fajar'], [B[14] - .9, 'fajar'], [B[14] + .3, 'senja'], [C.sebut + .7, 'malam'], [M15 - .1, 'malam'], [M15 + 1.3, 'fajar'], [C.esok + 1.9, 'pagi']]);
  // ---- the way of the bird: [t, x, y, z] from the nest; out in the morning, back before night
  const T0 = C.keluar + .15, T9 = C.kenyang - .15, tb = jalur([[T0, 0, .02, 0], [T0 + .35, .5, .65, .4], [T0 + .75, 1.6, 1.45, 0], [T0 + 1.2, 1.7, 2.1, -3.4], [T0 + 1.6, -.6, 2.8, -8], [C.pulang - .2, -2.8, 3.1, -12], [C.pulang + .3, -3.0, 2.8, -8], [T9 - .75, -1.25, 1.35, -2.8], [T9 - .3, -.55, .75, .2], [T9, 0, .02, 0]]);
  const JLU = u => N.JL.getPointAt(clamp(u, 0, 1)), ut = jalur([[C.lentera - .3, .09], [C.abbas, .19], [C.tahu5, .33], [B[6], .56], [C.semalam, .72], [C.izin6 + .4, .955], [C.duduk + .2, .985]]);
  s.draw = t => { const x = s.kam(t), mo = mood(t), jauh = Math.hypot(x[0] - x[3], x[1] - x[4], x[2] - x[5]); view(napas(x, t, clamp((jauh - 1) / 30, .10, 1)), .1);
    const putar = 2 * Math.PI * eio(p(t, B[2] + .3, C.morph + 2.2)); g.rotation.y = putar; langit(s, mo, t, T1.set(0, 1.5, 0)); t < 80 ? s.mn.position.set(21, 9, -124) : t < 172 ? s.mn.position.set(39, 11, -106) : s.mn.position.set(11, 9, -124); N.TEMBUS.value = lerp(S[mo[0]].tb, S[mo[1]].tb, mo[2]); s.mn.set(Math.max(vis(t, C.morph, C.lentera + .4, 1.5, 1), vis(t, C.kembali + 1.2, C.rasul13 + 1, 1.5, 1.5), vis(t, B[14] + .5, M15 + .5, 1.2, .9)));
    s.aw.material.color.setHex(S[mo[0]].cl).lerp(COL(S[mo[1]].cl), mo[2]); s.aw.material.emissive.copy(s.aw.material.color).multiplyScalar(.30); s.aw.position.x = .07 * t % 8 - 2;
    // ---- the two changes of the tree
    const m2 = p(t, C.morph, C.morph + 1.75), m5 = p(t, M15, M15 + 1.7), yr = q => lerp(.12, 11.2, q * q * (3 - 2 * q)), pasir = t < M15 ? 12 * eio(p(t, C.morph + .15, C.morph + 3.0)) : 12 * (1 - eio(p(t, M15 + .1, M15 + 2.2)));
    s.pl.kl.normal.y = t < M15 ? 1 : -1; s.pl.kl.constant = t < M15 ? -(m2 > 0 ? yr(m2) : -9) : (m5 < 1 ? yr(m5) : 99); s.pl.km.constant = m2 < 1 ? yr(m2) : 99; s.pl.kb.constant = -(m5 > 0 ? yr(m5) : -9);
    // ---- shakes
    let ge = 0, cin = 0; const den = []; for (const [a, b, c, q] of GEGAR) { cin = Math.max(cin, c * vis(t, a, b, .16, .7)); ge = Math.max(ge, q * p(t, a, a + .06) * (1 - eio(p(t, lerp(a, b, .25), Math.min(b, a + 4.2))))); for (const d of [0, .42, .84]) { const u = (t - a - d) / 1.5; if (u > 0 && u < 1) den.push([u, 4.6 - d * 2, c]); } } if (t > C.kecil14 && t < M15) for (const T of [C.panggilan, C.borang, C.janji, C.senyap + .3, C.senyap + 1.6, C.mohon]) { const u = (t - T) / 1.7; if (u > 0 && u < 1) den.push([u, 3.6, .9]); }
    if (m2 > 0 && m2 < 1) { cin = 1; ge = .8 * (1 - m2); } if (m5 > 0 && m5 < 1) cin = 1;
    // ---- wind and stillness
    const diam = Math.max(vis(t, C.pokok1 - .7, B[2], .5, .5), vis(t, C.tenang + .3, C.gegar11 + .05, .9, .35) , vis(t, C.hati11, C.tangan11 + .1, .5, .3), vis(t, C.esok + .6, C.goncang15, .8, .2) * .8, vis(t, C.buah - .5, B[16], .5, .1)), angin = .55 + .55 * vis(t, C.kembali, C.dua10, 1, 1.5) + .8 * Math.max(vis(t, C.gegar11, C.hati11 + .3, .3, .5), vis(t, C.tangan11 + .1, B[12], .4, .5)) + .35 * vis(t, C.senyap, C.mohon, .5, .8), am = { angin, gegar: ge, diam };
    // ---- trees
    const kk = t < C.morph + 1.8 ? 1 : t > M15 - .02 ? lerp(SK, 1, eio(p(t, M15 + .2, M15 + 1.9))) : 0, kr = t < C.morph ? 0 : t < C.tiga + 1 ? 1 - eio(p(t, C.tiga - .45, C.tiga + .1)) : t < C.surah4 + 3 ? eback(p(t, C.surah4 + .15, C.surah4 + 1.1)) : 1 - eio(p(t, B[14] - .35, B[14] + .35));
    s.kl.visible = kk > 0; if (kk > 0) s.kl.set(kk, t, { ...am, satu: t > C.urus - .05 ? .62 * Math.sin((t - C.urus + .05) * 4.0) * Math.exp(-(t - C.urus) * .55) : 0 }); s.km.set(Math.max(0, kr), t, { ...am, sorok: p(t, C.duduk + 1.2, C.duduk + 1.25) * (1 - eio(p(t, B[9] + .12, B[9] + .95))) });
    const pil = eio(p(t, C.berat - .1, C.berat + .7)); s.kb.forEach((q, i) => { let k = 0; if (t > C.tiga - .2 && t < C.surah4 + 1) k = eback(p(t, C.tiga + i * .22, C.tiga + .85 + i * .22)) * (1 - eio(p(t, C.surah4 - .65 + i * .1, C.surah4 + i * .1))); if (t > C.sebut - .3 && t < M15 + 2.4) { k = eback(p(t, C.sebut + i * .16, C.sebut + .8 + i * .16)); if (i !== 1) k *= lerp(1, .80, pil) * (1 - eio(p(t, M15 - .3, M15 + .4))); else k *= lerp(1, 1.10, pil) * lerp(1, 1 / SK / 1.10, eio(p(t, M15 + .2, M15 + 1.9))); if (i === 1 && m5 >= 1) k = 0; } q.set(k * SK, t, { angin: angin * .6, gegar: i === 1 ? ge : 0 }); });
    // ---- light on the ground
    const kl3 = vis(t, C.hati3, C.surah4 + .2, .6, .6), yg = m2 > 0 && m2 < 1 ? yr(m2) : m5 > 0 && m5 < 1 ? yr(m5) : .16, mk = p(yg, N.HT - 1.2, N.HT + .6), puncak = 1 - p(yg, N.HT + .1, N.HT + 1.3), rg = lerp(t > C.sebut && t < M15 ? .52 : .74, 3.3, mk); s.gl.set(cin * puncak, t, yg, yg > .2 ? lerp(lerp(.58, .42, p(yg, .2, 3)), 2.0, mk) : rg, den);
    s.hc.material.opacity = .62 * kl3 * (1 + .08 * Math.sin(t * 3)); s.hc2.material.opacity = .85 * kl3; s.hl.intensity = 7 * kl3;
    // ---- stream
    const al = t < C.sungai - .5 ? 0 : t < B[14] ? eio(p(t, C.sungai, C.bawah + 1.7)) : 1 - eio(p(t, B[14] - .3, B[14] + .8)), riak = lerp(1, .06, vis(t, C.tenang + .1, B[13] + 3, 2.0, 1.5)); s.as.set(al, riak, t, .8 * vis(t, C.tenang + 1, B[12] + 2, 1.6, 1)); s.ta.set(t < B[14] - .4 ? p(t, C.sungai + .4, C.bawah + 2.6) * .98 : 1 - p(t, B[14] - .4, B[14] + .6)); s.t.set({ Pasir: pasir, Sungai: al, Tepi: al * p(t, C.sungai + 1, C.bawah + 3), Cah: .55 * kl3 + .24 * cin * (yg < 1 ? 1 : 0), Gel: (t < M15 ? t > C.morph && t < C.morph + 3 : t < M15 + 2.4) ? Math.max(.01, pasir) : -1 });
    const lampu = t < 60 ? 1 : 1 - .85 * p(t, C.esok, C.esok + 1.5); s.lm.set(pasir, lampu, t); s.gk.set(pasir); s.ps.set(.9 * vis(t, C.kembali + .8, C.ayat24, 1.2, 1.5) + .35 * vis(t, C.ayat24, B[14] - .5, 1, 1), t);
    // ---- the path and the lantern
    const nb = Math.max(0, eio(p(t, B[5] - .3, C.lentera + 1.2)) - eio(p(t, C.rasul7 + .3, C.rasul7 + 1.5))), u = ut(t)[0], dp = eio(p(t, C.cuma, C.duduk - .3)), bl = eio(p(t, C.yakin6 + .6, C.semalam + 1.0)); s.jb.set(nb, i => { const v = (i + .3) / (N.NB - .4), lalu = clamp((u + .035 - v) / .035), dekat = Math.exp(-(((v - u) / .10) ** 2)), depan = v > u ? clamp((lerp(u, 1.25, dp) - v) / .06) * (dp > 0 ? 1 : 0) : 0; return clamp(Math.max(lalu * .62 * (1 - bl * clamp((u - v) / .06)), dekat, depan * .9)); }, t);
    const P = JLU(u), yl = N.bukitP(P.x, P.z), ld = vis(t, B[5] - .1, C.rasul7 + 1.1, .7, .7), lg = eio(p(t, C.duduk - .5, C.duduk + .5)); s.le.position.set(P.x, yl + lerp(1.02 + .10 * Math.sin(t * 1.9), .40, lg), P.z); s.le.set(ld, t); s.le.b.rotation.z *= 1 - .8 * lg; s.le.b.rotation.x *= 1 - .8 * lg;
    // ---- nest, bird, feather
    const sr = t > C.duduk + .5 && t < C.kembali + 1.3; s.sr.visible = sr; s.sr.scale.setScalar(NZ * Math.max(.01, 1 - eio(p(t, C.kembali + .5, C.kembali + 1.3)))); s.bg.visible = sr && t < C.t8; if (s.bg.visible) { const h = t < T0 ? 0 : t < T9 ? 1 : 0, q = tb(t), q2 = tb(t + .05), dx = q2[1 - 1] - q[0], dy = q2[1] - q[1], dz = q2[2] - q[2]; if (h) { s.bg.position.set(NS[0] + q[0], NS[1] + q[1], NS[2] + q[2]); const ya = Math.atan2(-dz, dx), pt = Math.atan2(dy, Math.hypot(dx, dz)); s.bg.rotation.set(0, ya, clamp(pt, -.7, .8), 'YXZ'); } else { const a = t < T0 ? eio(p(t, T0 - .35, T0)) : 0, lm_ = t > T9 ? Math.exp(-(t - T9) * 5) : 0; s.bg.position.set(NS[0], NS[1] + .02 - .03 * a - .05 * lm_ + .012 * Math.sin(t * 3), NS[2]); s.bg.rotation.set(0, t < T0 ? lerp(-.55, -1.1, a) : -2.4 + .9 * eio(p(t, T9, T9 + .6)), 0, 'YXZ'); } s.bg.scale.setScalar(.98); const bk = h ? Math.min(1, p(t, T0 - .02, T0 + .16), 1 - p(t, T9 - .05, T9 + .02)) : t < T0 ? .25 * p(t, T0 - .3, T0) : 1 - eio(p(t, T9 - .02, T9 + .35)); s.bg.set((t - T0) * 27, bk, t); s.bg.kp.rotation.y = h ? 0 : .55 * Math.sin(t * 1.15) * (Math.sin(t * .6) > -.2 ? 1 : .2); s.bg.kp.rotation.z = h ? 0 : .10 * Math.sin(t * 1.9 + 1); }
    { const a = C.t8 + .1, b = B[9] - .35, v = p(t, a, b), w = v < 1 ? Math.sin(v * 15) * (1 - v * .7) : 0; s.bl.visible = t > C.t8 && t < C.kembali + .8; s.bl.position.set(NS[0] + .05 + .26 * w, NS[1] + lerp(1.05, -.245, v < 1 ? v : 1), NS[2] + .12 + .10 * Math.cos(v * 11) * (1 - v)); s.bl.b.rotation.set(-1.15 + .35 * w, .5 + .9 * w, .55 * w + .4); s.bl.scale.setScalar(.40); }
    // ---- dates
    const hb = 1 - eio(p(t, B[14] - .4, B[14] + .3)); s.tg.set(t, t > C.gugur - .2 ? hb : 0); { const a = C.tetapi - .55, b = C.goncang12 - .55, J = s.km.J[1], v = p(t, a, b), y = lerp(J.y - .45, N.bukitP(.75, 1.25) + .10, v ** 1.55), mt = v < 1 ? 0 : .22 * Math.abs(Math.sin(Math.min(1, (t - b) / .6) * Math.PI)) * (1 - p(t, b, b + .6)); s.sb.visible = t > a && t < B[14] + .4; s.sb.position.set(lerp(J.x, .85, eio(v)), y + mt, lerp(J.z, 1.35, eio(v))); s.sb.scale.set(.13 * hb, .185 * hb, .13 * hb); s.sb.rotation.set(v * 5, 1, v * 3 + .3); const sg = vis(t, a, C.goncang12 + .4, .4, .8); s.sg.visible = sg > .01; s.sg.position.copy(s.sb.position); s.sg.material.opacity = .55 * sg; s.sg.scale.setScalar(1.25); }
    // ---- gold motes when the tree changes and while the morning light comes
    const mt = Math.max(m2 > 0 && m2 < 1 ? 1 : 0, m5 > 0 && m5 < 1 ? 1 : 0); s.rx.forEach((q, i) => { q.visible = mt > 0; if (!mt) return; const a = i * 2.4 + t * 1.5, v = (t * .9 + i / 26) % 1, r = lerp(.7, 3.0, mk) * (1 + .5 * v); q.position.set(Math.cos(a) * r, yg - 1.4 * v, Math.sin(a) * r); q.scale.setScalar(.28 * (1 - v * .7)); q.material.opacity = Math.sin(Math.PI * v) * .95 * puncak; });
    renderer.render(sc, cam); };
}
// ================================================================ set M: Masjid Saujana Impian on a diorama of its own, and the donation box in front of it (babak 16)
function buildMasjid() {
  const s = F.m = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xdcebf2, 900, 1600); s.L = lights(sc, {}); s.L.jauh = 190; const CX = -8, CZ = -8.5, g = s.g = new THREE.Group(), q = s.q = modelMSI(); q.position.set(-CX, 0, -CZ); g.add(q); sc.add(g);
  // the soil goes on below the model's own two layers, on the same turntable as the first diorama
  const sm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: THREE.DoubleSide }), wl = dinding([[-71, -54.5], [71, -54.5], [71, 54.5], [-71, 54.5]].reverse(), -26, 44, sm, 7.5, undefined, 8); wl.position.y = -5.3; g.add(wl); const st = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }); g.add(cyl(98, 102, 5, st(0x8a5434), 0, -33.6, 0, 60), cyl(94, 98, 2.4, st(0xb0764a), 0, -30.6, 0, 60), mesh(new THREE.TorusGeometry(100, .8, 6, 72).rotateX(Math.PI / 2), st(0xe3ad3e, { emissive: 0x3a2400 }), 0, -31.6, 0)); g.traverse(m => { if (m.isMesh) m.receiveShadow = true; });
  s.a2 = awanan([[-150, 60, -260, 46, 17, 22], [-110, 54, -260, 30, 12, 18], [170, 120, -300, 56, 18, 22], [215, 114, -300, 34, 13, 18], [-190, 190, -320, 54, 18, 22], [150, -40, -300, 50, 15, 22], [190, -46, -300, 30, 11, 20], [-170, -70, -280, 52, 15, 22], [-120, -76, -280, 30, 10, 20]], 0xffffff, 5, 1); s.a2.material.emissive = COL(0x8a94a8); sc.add(s.a2);
  const d = s.L.dir; d.castShadow = true; Object.assign(d.shadow.camera, { left: -112, right: 112, top: 100, bottom: -100, near: 10, far: 420 }); d.shadow.mapSize.set(4096, 4096); d.shadow.bias = -.0006; d.shadow.normalBias = .12; d.shadow.radius = 2; noCast(sc);
  const J = T_MSI; s.kam = jalur([[J - .6, ...orb(-24, 15, 400, [0, -4, 0], 36, 20)], [C.jom + .3, ...orb(-32, 20, 450, [0, -6, 0], 36, -110)], [C.msi, ...orb(-42, 21, 440, [0, -6, 0], 36, -110)], [C.qr - .3, ...orb(-48, 21, 425, [0, -6, 0], 36, -110)], [C.qr + 1.2, ...orb(-54, 21, 172, [5, 5, 5], 35, 590)], [DURATION, ...orb(-47, 19, 164, [5, 5, 5], 35, 590)], [DURATION + 2, ...orb(-46.8, 19, 164, [5, 5, 5], 35, 590)]]);
  // the box stands in front of the model, in a scene of its own
  const f = s.fs = new THREE.Scene(); f.add(new THREE.HemisphereLight(0xf0f4ff, 0x9a86b0, 2.0)); const fl = new THREE.DirectionalLight(0xffeecc, 2.6); fl.position.set(-4, 7, 6); f.add(fl); f.add(fl.target); fl.castShadow = true; Object.assign(fl.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .1, far: 30 }); fl.shadow.mapSize.set(1024, 1024); fl.shadow.bias = -.001;
  const fm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true, ...o }), pd = s.pd = new THREE.Group(); s.tb = tabung(IMG); s.tb.position.y = .06; s.wg = rm1(); pd.add(cyl(1.28, 1.36, .26, fm(0x8a5434), 0, -.19, 0, 40), cyl(1.22, 1.28, .12, fm(0xf2ead8), 0, 0, 0, 40), mesh(new THREE.TorusGeometry(1.30, .045, 6, 48).rotateX(Math.PI / 2), fm(0xe3ad3e, { emissive: 0x3a2400 }), 0, -.05, 0), s.tb, s.wg); s.gt = gl(0xffd070, 1.6, 0, 1.75, .3, 0); pd.add(s.gt); f.add(pd); f.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); noCast(f);
  s.draw = t => { view(s.kam(t), 2); langit(s, ['msi', 'msi', 0], t, T1.set(0, 0, 0)); g.rotation.y = -1.15 * (1 - eio(p(t, J - .6, C.qr + 1))); s.a2.position.x = 1.2 * (t - J); renderer.render(sc, cam);
    const z = 1 - eio(p(t, C.qr - .15, C.qr + .4)), k = eback(p(t, C.jom - .75, C.jom + .05)) * z; if (k <= .01) return; renderer.clearDepth(); view([0, 2.3, 9.6, 0, .85, 0, 30, 395], .1); pd.scale.setScalar(k); pd.rotation.y = -.30 + .22 * Math.sin((t - C.jom) * .5);
    // one ringgit goes in at “satu ringgit”
    const a = C.rm - .75, b = C.rm + .30, u = p(t, a, b), w = p(t, b, b + .5), y = u < 1 ? lerp(2.78, 2.36, eio(u)) : lerp(2.36, 1.02, w * w); s.wg.visible = t > a && w < 1; s.wg.position.set(0, y, 0); s.wg.rotation.set(0, lerp(2.2, 0, eo(u)), .16 * Math.sin(u * 7) * (1 - u)); s.wg.scale.setScalar(.80 * Math.max(.01, eback(p(u, 0, .45)))); const ds = Math.exp(-Math.max(0, t - b - .42) * 5) * (t > b + .42 ? 1 : 0); s.tb.scale.set(1 + .05 * ds, 1 - .06 * ds, 1 + .05 * ds); s.gt.material.opacity = .9 * vis(t, b + .3, b + 1.3, .15, .8); s.gt.scale.setScalar(1.6 + 2.2 * eo(p(t, b + .3, b + 1.2))); renderer.render(f, cam); };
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
  { const s = addScene(1), b = baris(s, [['Tangan yang sakit.', C.sakit], ['<em>Pokok tak terasa.</em>', C.pokok1]], 252, 88); s.update = t => b(t, tamat(t, 1)); }
  { const s = addScene(2), b = baris(s, [['Kenapa dia?', C.dia], ['<em>Kenapa ketika itu?</em>', C.ketika]], 262, 88); s.update = t => b(t, tamat(t, 2)); }
  { const s = addScene(3), L = [['Hutang', C.hutang], ['Sakit', C.sakit3], ['Urusan', C.urusan]].map(([x, T], i) => { const e = el(s.layer, x, 'label3', { left: 0, top: 0 }); e.T = T; e.q = TX3[i]; return e; });
    s.update = t => { L.forEach((e, i) => { const a = p(t, e.T, e.T + .2) * (1 - p(t, C.hati3 - .45, C.hati3 - .1)); T2.set(e.q[0], N.HK * SK + 1.75, e.q[1]).applyMatrix4(F.d.g.matrixWorld); tag(e, T2, cam, a, (1 - eback(p(t, e.T, e.T + .4))) * 40); }); }; }
  { const s = addScene(4), a = ayat(s, AYAT['64:11'], 11, 'Surah At-Taghabun 64:11', 214, 61, [[10, 11, C.qalbu]], [['Tidak ada kesusahan (atau bala bencana) yang menimpa (seseorang)', C.ayat64 + .3], ['melainkan dengan izin Allah;', at(4, 'melainkan')], ['dan sesiapa yang beriman kepada Allah,', at(4, 'sesiapa') - .12], ['Allah akan memimpin hatinya', at(4, 'akan') - .23], ['(untuk menerima apa yang telah berlaku itu dengan tenang dan sabar);', at(4, 'untuk')], ['dan (ingatlah), Allah Maha Mengetahui akan tiap-tiap sesuatu', at(4, 'ingatlah') - .12]], 2.14, 37.5, 54);
    s.update = t => a.upd(t, C.ayat64, tamat(t, 4)); }
  { const s = addScene(5), a = kata(s, 262, [['“Memimpin hatinya<br><span style="color:#ffc845">kepada yakin</span>”', 0]], 'Tafsir At-Tabari, 64:11', 72); s.update = t => a.upd(t, C.abbas, tamat(t, 5)); }
  { const s = addScene(6), b = baris(s, [['Duduk dan', C.duduk], ['<em>tunggu sahaja?</em>', C.duduk + .35]], 262, 92); s.update = t => b(t, tamat(t, 6)); }
  { const s = addScene(7), T = i => [C.hadis7, at(7, 'nescaya') - .1, C.keluar, C.pulang][i], a = kata(s, 200, [['“Sekiranya kamu bertawakal kepada Allah dengan sebenar-benar tawakal,', T(0)], ['nescaya kamu diberi rezeki sebagaimana burung diberi rezeki.', T(1)], ['Ia keluar pada waktu pagi dalam keadaan lapar,', T(2)], ['dan pulang pada waktu petang dalam keadaan kenyang.”', T(3)]], 'Sunan At-Tirmizi 2344', 43, .34); s.update = t => a.upd(t, C.hadis7, tamat(t, 7)); }
  { const s = addScene(8), b = baris(s, [['Lapar.', C.kosong], ['<em>Tapi tetap keluar.</em>', C.tetap]], 262, 92); s.update = t => b(t, tamat(t, 8)); }
  { const s = addScene(9), a = ayat(s, AYAT['19:23'], null, 'Surah Maryam 19:23', 232, 82, [], [['(Ketika ia hendak bersalin)', C.ayat23 + .3], ['maka sakit beranak itu memaksanya', at(9, 'maka')], ['(pergi bersandar)', at(9, 'pergi')], ['ke pangkal sebatang pohon tamar (kurma)', at(9, 'pangkal') - .1]], 1.95, 43); s.update = t => a.upd(t, C.ayat23, tamat(t, 9)); }
  { const s = addScene(10), a = ayat(s, AYAT['19:24'], 24, 'Surah Maryam 19:24', 214, 70, [], [['Lalu ia diseru dari sebelah bawahnya:', C.ayat24 + .3], ['Janganlah engkau berdukacita (wahai Maryam),', at(10, 'Janganlah')], ['sesungguhnya Tuhanmu telah menjadikan di bawahmu', at(10, 'sesungguhnya')], ['sebatang anak sungai', at(10, 'sebatang')]], 1.95, 42), b = ayat(s, AYAT['19:25'], 25, 'Surah Maryam 19:25', 214, 70, [], [['Dan gegarlah ke arahmu batang pohon tamar itu,', C.ayat25 + .1], ['supaya gugur kepadamu buah tamar yang masak', at(10, 'supaya')]], 1.95, 42); s.update = t => { a.upd(t, C.ayat24, 1, false, C.ayat25 - .12); b.upd(t, C.ayat25 - .1, tamat(t, 10)); }; }
  { const s = addScene(11), K = [['1', 'Jangan berdukacita', C.jangan, C.hati11], ['2', 'Gegarlah', C.gegar11, C.tangan11]].map(([n, x, T, T2_], i) => { const e = el(s.layer, `<b>${n}</b><span>${x}</span>`, 'dua', { top: 236 + i * 160 + 'px' }); e.T = T; e.T2 = T2_; return e; }); s.update = t => K.forEach(e => { const k = eo(p(t, e.T, e.T + .45)); fx(e, p(t, e.T, e.T + .2) * tamat(t, 11), (1 - k) * 50); e.style.transform += ` scale(${1 + .045 * (vis(t, e.T, e.T + .7, .15, .4) + vis(t, e.T2, e.T2 + .7, .15, .4))})`; e.style.boxShadow = `0 14px 40px rgba(6,8,40,.5), 0 0 0 ${7 * vis(t, e.T2, e.T2 + 1.1, .15, .4)}px #ffc845`; }); }
  { const s = addScene(12), a = kata(s, 262, [['“Tetapi Dia memerintahkannya berusaha menggugurkannya…”', 0]], 'Adhwa’ Al-Bayan, 19:25', 62); s.update = t => a.upd(t, C.tetapi, tamat(t, 12)); }
  { const s = addScene(13), a = kata(s, 262, [['“Bersungguh-sungguhlah terhadap apa yang memberi manfaat kepadamu,', C.hadis13], ['mohonlah pertolongan Allah,', C.mohon13], ['dan janganlah kamu lemah.”', at(13, 'janganlah') - .25]], 'Sahih Muslim 2664 (petikan)', 56, .34); s.update = t => a.upd(t, C.hadis13, tamat(t, 13)); }
  { const s = addScene(14), r = rantai(s, [['Panggilan', C.panggilan], ['Borang', C.borang], ['Janji temu', C.janji]], 300, 57, '&nbsp;·&nbsp;'); s.update = t => r(t, C.panggilan - .1, 1 - p(t, M15 - .3, M15)); }
  { const s = addScene(15), b = baris(s, [['Goncang sahaja.', C.goncang15], ['<em>Buahnya, urusan Allah.</em>', C.buah]], 252, 80); s.update = t => b(t, tamat(t, 15)); }
  { const s = addScene(16), HT = 'Infaq serendah <em>RM1</em><br>Masjid Saujana Impian'; s.t = T_(s, HT, 236, 78); s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.94) 0%, rgba(34,18,94,.9) 58%, rgba(30,16,84,.62) 68%, rgba(24,14,70,.0) 78%)' });
    s.ctaT = el(s.layer, HT, 'title', { top: '262px', left: '30px', right: '30px', fontSize: '66px' });
    s.qr = el(s.layer, QR ? `<img src="${A}qr_phone.png" style="height:100%;display:block">` : `<div class="slot"><div class="ruangqr"></div><img src="${A}logo.png"></div>`, '', { position: 'absolute', left: '50%', top: '470px', height: '680px', filter: 'drop-shadow(0 20px 34px rgba(0,0,0,.45))' }); s.qr.dataset.base = 'translateX(-50%)';
    s.acct = el(s.layer, QR ? `<div style="font-size:25px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:52px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.12">1209 201 000 4744</div><div style="font-size:25px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>` : '<div class="ruangakaun"></div>', 'card', { left: '160px', right: '160px', top: '1180px', padding: '12px 10px', textAlign: 'center', borderRadius: '34px' });
    s.update = t => { const C0 = C.qr; fx(s.t, ...rise(t, C.jom, C0 + .1)); s.dim.style.opacity = vis(t, C0, 999, .5); fx(s.ctaT, ...rise(t, C0 + .15)); fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60); fx(s.acct, ...rise(t, C0 + .55)); }; }
}
// ======================================================================
// captions, transitions
const capEl = document.getElementById('cap'), fadeEl = document.getElementById('fade'), whiteEl = document.getElementById('white'), darkEl = document.getElementById('dark'); fadeEl.style.background = '#04060f';
// while a panel carries the spoken words in full, the captions stay off
const CAP_OFF = [[C.ayat64, B[5]], [C.hadis7, B[8]], [C.ayat23, B[10]], [C.ayat24, B[11]], [C.hadis13, B[14]], [C.jom - .1, 999]]; let capIdx = -1;
function updateCaptions(t) {
  let g = -1; for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1], show = cur && !CAP_OFF.some(([a, b]) => t >= a && t < b) && t < cur.e + .7 && t < B[cur.k + 1] - .1 && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0; if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  cur.w.forEach((w, i) => capEl.children[i].classList.toggle('on', t >= w[0] - .03)); capEl.style.transform = `translateY(${(1 - clamp((t - cur.s + .05) / .15)) * 12}px)`;
}
const jam_ = (t, c, a, b = a) => t < c ? p(t, c - a, c) : 1 - p(t, c, c + b); // a soft bump around a hidden cut
function renderAt(t) {
  const s = scenes.find(q => t >= q.start && t < q.end) || scenes[scenes.length - 1]; for (const q of scenes) q.layer.style.display = q === s ? 'block' : 'none';
  renderer.setRenderTarget(null); renderer.clear(); pilih(t); s.update(t); updateCaptions(t);
  whiteEl.style.opacity = Math.max(eio(jam_(t, T_MSI, .4, .7)), eio(jam_(t, C.t8, .22, .4)) * .9); darkEl.style.opacity = 0; fadeEl.style.opacity = p(t, DURATION - .5, DURATION);
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسرﷺ'))]); await document.fonts.ready;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; for (const f of [buildDiorama, buildMasjid]) f(); buildText(); renderAt(DURATION - 3); renderAt(0);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) window.ready.then(() => {
  const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
});
