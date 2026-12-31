// Tadabbur “Berhenti di tangan kita” (Luqman 31:20–21 and Al-Isra’ 17:36) — EP40 Masjid Saujana Impian
// One thumb over the button “Hantar” is the thread: it comes down (1), the second stops (2), it is lifted (17), and at the end it presses for something good (18).
// While the second stands still we go through the phone's screen: the night sky (3), the favours and the noise (4), three empty places (5, 6), the lamp on the path (7), the two books (8), the old footprints (9), our own chair (10), the verse and three bubbles (11, 12), the calm sea (13), the city of phones (14), the hall of the mosque (15), the list (16).
// No prophet, angel or companion is shown, not even as a shadow, and no figure at all: only one hand. The chat app is invented and what the forwarded message says cannot be read.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds). ?qr=1 shows the QR code and account of the series; without it the slot stays empty, as in the storyboard.
import { THREE, W, H, clamp, lerp, p, eio, eo, eback, camera, lights, el, fx, rise, canvasTex, glow, project, rng } from '../../src/lib.js';
import { CAPTIONS, WORDS, SCENES, DURATION } from './captions.js';
import { AYAT } from './ayat.js';
import { layers, chip, title, V, panel, aim, pin } from '../../ep8/src/kit.js';
import { shadows, mesh, cyl } from '../../ep9/src/props.js';
import { jalur, kubah, suasana, awanan } from '../../ep30/src/langit.js';
import { modelMSI } from '../../ep30/src/msi.js';
import { dinding } from '../../ep32/src/benda.js';
import { telefonTangan } from '../../ep36/src/benda.js';
import { makeHand } from '../../ep7/src/hand.js';
import { lautPagi } from '../../ep35/src/benda.js';
import { rr } from '../../ep10/src/benda.js';
import { mejaMakan, uiNotis, uiMesej, uiBaik, YM } from './meja.js';
import { lampiran, CX as LX, CW, JR } from './lampiran.js';
import { duaKitab } from './kitab.js';
import { nikmat, bising, jalanMalam, jejakLama, langitKampung, gugus, PX } from './alam.js';
import { gelembung, telefonBandar } from './ramai.js';
import { dewan } from './ruang.js';

const QR = new URLSearchParams(location.search).has('qr');
const bare = w => w.toLowerCase().replace(/^[“‘"(]+|[”’"),.:;!?]+$/g, '');
const KATA = k => WORDS.filter(w => w[3] === k);
const find = (k, word, n) => { const q = KATA(k).filter(w => bare(w[2]) === bare(word)); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n]; };
const at = (k, w, n = 0) => find(k, w, n)[0], end = (k, w, n = 0) => find(k, w, n)[1], st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
const lerp_ = (a, b, k) => a + (b - a) * k;
const B = [0, 0, ...[...Array(17)].map((_, i) => (en(i + 1) + st(i + 2)) / 2 + .02), DURATION + 1];
const PADAM = [8, 9, 6, 7, 4, 5, 2, 3, 0, 1]; // the lamps of babak 15 go out from the far end to the near one
export const CUE = { B,
  getar1: [.06, .78], angkat1: [at(1, 'Grup') - .50, at(1, 'Grup') + .62], buka1: at(1, 'Grup') + .10, kata1: KATA(1).slice(4, 15).map(w => w[0] - .03), ibu1: [at(1, 'Ibu') - .10, at(1, 'butang') + .10],
  beku2: at(2, 'Berhenti') - .02, dari2: at(2, 'Dari') - .1, masuk3: [en(2) + .85, st(3) + .15],
  surah3: at(3, 'Surah') + .15, ayat3: at(3, 'Allah') + .25, ilmu3: at(3, 'pengetahuan') - .1, petunjuk3: at(3, 'petunjuk') - .1, kitab3: at(3, 'Kitab') - .1, terang3: at(3, 'menerangi') - .1,
  larut4: [en(3) + .45, st(4) - .06], tutup4: [at(4, 'Namun') - .1, en(4) - .3], teks4: at(4, 'tentang', 1) - .1, kathir4: at(4, 'Ibnu') - .1,
  larut5: [en(4) + .22, st(5) - .06], tiada5: [at(5, 'ilmu') - .12, at(5, 'petunjuk') - .12, at(5, 'kitab') - .12], suara5: at(5, 'Yang') - .1,
  tukar6: en(5) + .35, asyur6: at(6, 'Asyur') - .1, isi6: [at(6, 'bersungguh-sungguh') - .35, at(6, 'menerimanya') - .25, at(6, 'menelaah') - .25],
  larut7: [en(6) + .12, st(7) - .10], munir7: at(7, 'munir') - .12, jelas7: at(7, 'menjelaskan') - .1, asyur7: at(7, 'Asyur') - .1, lampu7: at(7, 'lampu') - .06,
  larut8: [en(7) + .12, st(8) - .06], mushaf8: at(8, 'Allah') - .3, gulung8: at(8, 'dengan') - .3, rustam8: at(8, 'Rustam') - .1,
  larut9: [en(8) + .12, st(9) - .06], jejak9: [st(9) - .4, en(9) + .4], jawab9: at(9, 'menjawab') - .35, surah9: at(9, 'menjawab') - .2, turut9: at(9, 'menurut') - .1, datuk9: at(9, 'datuk') - .1,
  larut10: [en(9) + .15, st(10) - .06], putar10: [at(10, 'bukan') - .3, at(10, 'Apa') - .1], apa10: at(10, 'Apa') - .1,
  larut11: [en(10) + .15, st(11) - .10], surah11: at(11, 'Surah') + .15, ayat11: at(11, 'Allah') + .25, telinga11: at(11, 'pendengaran') - .1, mata11: at(11, 'penglihatan') - .1, hati11: at(11, 'hati') - .1,
  pindah12: [en(11) + .20, st(12) + 1.0], muncul12: [at(12, 'lihat') - .22, at(12, 'dengar') - .22, at(12, 'tahu') - .22], pudar12: [0, 1, 2].map(i => at(12, 'sedangkan', i) - .05), qatadah12: at(12, 'Qatadah') - .1,
  larut13: [en(12) + .14, st(13) - .06], hadis13: at(13, 'Cukuplah') - .1, cerita13: at(13, 'apabila') - .1,
  larut14: [en(13) + .08, st(14) - .22], sepuluh14: [st(14) - .10, at(14, 'hantar') - .12], seratus14: [at(14, 'hantar') + .05, at(14, 'seratus') + .10], getar14: at(14, 'berbunyi') - .05, sunyi14: at(14, 'Dan') - .1,
  larut15: [en(14) + .14, st(15) - .06], padam15: PADAM.map((_, i) => lerp_(at(15, 'mewafatkan') + .05, at(15, 'alim') + .10, PADAM.indexOf(i) / 9)), suara15: at(15, 'manusia') - .1, tanya15: at(15, 'Mereka') - .15, fatwa15: at(15, 'memberi') - .1, sesat15: at(15, 'Maka') - .1,
  larut16: [en(15) + .22, st(16) - .10], semak16: [at(16, 'semak') - .35, at(16, 'semak') + .35], tanda16: [at(16, 'sumbernya'), end(16, 'tahu') - .25, end(16, 'muktabar') - .25], soal16: [at(16, 'Ada') - .1, at(16, 'Sudah') - .1, at(16, 'Ada', 1) - .1], rujuk16: at(16, 'Termasuk') - .1,
  larut17: [en(16) + 1.45, st(17) - .10], jalan17: at(17, 'Tak') - .08, turun17: [at(17, 'Tak') + .25, at(17, 'berhenti') + .05], biar17: at(17, 'Biar') - .1,
  angkat18: [st(18) + .05, at(18, 'hari') + .45], tekan18: at(18, 'sebarkanlah') - .02, masuk18: [at(18, 'sebarkanlah') + .50, at(18, 'Jom') + .30], lampu18: [at(18, 'Jom') + .1, at(18, 'untuk') + .2], naik18: at(18, 'satu') + .3, jom: at(18, 'Jom') - .1, rm: at(18, 'satu') - .05, msi: at(18, 'Masjid') - .1, qr: en(18) + .35 };
window.CUE = CUE; const C = CUE;
const A = '../../assets/img/', canvas = document.getElementById('gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
const IMG = {}, loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; });
const cam = camera(40), F = {}, DEG = Math.PI / 180; cam.far = 1600;
// view: [camera x y z, look-at x y z, fov, how many px the picture is moved down the screen]
const view = (x, near = .1) => { cam.near = near; cam.up.set(0, 1, 0); cam.position.set(x[0], x[1], x[2]); cam.fov = x[6] ?? 40; cam.setViewOffset(W, H, 0, -(x[7] ?? 0), W, H); cam.lookAt(x[3], x[4], x[5]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
const napas = (x, t, f = 1) => { x[0] += .035 * f * Math.sin(t * .62); x[1] += .028 * f * Math.sin(t * .83 + 1); x[3] += .02 * f * Math.sin(t * .51 + 2); x[4] += .024 * f * Math.sin(t * .71 + 4); return x; };
const noCast = sc => sc.traverse(q => { if (q.isMesh) { const m = [].concat(q.material)[0]; if (m.transparent || q.userData.noCast || m.isMeshBasicMaterial || m.isShaderMaterial) q.castShadow = false; } });
const orb = (az, e, d, q = [0, 0, 0], fov = 36, sh = 0) => [q[0] + Math.sin(az * DEG) * Math.cos(e * DEG) * d, q[1] + Math.sin(e * DEG) * d, q[2] + Math.cos(az * DEG) * Math.cos(e * DEG) * d, ...q, fov, sh];
const SKY = kubah(), T1 = V(0, 0, 0), COL = h => new THREE.Color(h);
const GELAP = { em: .34, top: 0x0a1040, mid: 0x18226a, hor: 0x3a3f84, st: 1, n: 40, f: 150, fc: 0x20285c };
const S = {
  meja: suasana({ ...GELAP, hs: 0xbcb4f0, hg: 0x8a5a58, hi: 1.10, dc: 0xffdcaa, di: 1.70, dd: [.32, 1, .42] }),
  malam: suasana({ em: .30, top: 0x060a34, mid: 0x15206c, hor: 0x5a4ca4, sun: [0, .0, -1], sc: 0x9a78c8, sp: .35, sw: 2.6, st: 1, hs: 0x98a6ff, hg: 0x4a4488, hi: 1.25, dc: 0xb8c6ff, di: 1.4, dd: [-4, 6, 5], n: 60, f: 320, fc: 0x3a3c8c }),
  siang: suasana({ em: .26, top: 0x2f8cec, mid: 0x86c8fa, hor: 0xe2f2fc, sun: [-.10, .42, -1], sc: 0xfff4d0, sp: .10, sw: 6, st: 0, hs: 0xeaf4ff, hg: 0x9ab46a, hi: 1.35, dc: 0xffeabc, di: 2.9, dd: [-5, 8, 5], n: 40, f: 120, fc: 0xcfe6f8 }),
  redup: suasana({ em: .26, top: 0x38407c, mid: 0x5a5c94, hor: 0x8c84a8, sun: [-.10, .42, -1], sc: 0xc8b8d0, sp: .2, sw: 5, st: 0, hs: 0x9a98c8, hg: 0x4a4a5c, hi: .85, dc: 0xc8b8d8, di: 1.0, dd: [-5, 8, 5], n: 40, f: 120, fc: 0x7c78a0 }),
  ruang: suasana({ top: 0x1a1458, mid: 0x2a2080, hor: 0x3a2e98, st: 0, hs: 0xd8d2ff, hg: 0x6a5aa8, hi: 1.35, dc: 0xfff0d8, di: 1.9, dd: [-2.4, 4.4, 8], n: 60, f: 200, fc: 0x2a2080 }),
  gelap7: suasana({ em: .30, top: 0x02041a, mid: 0x060a30, hor: 0x0c1240, st: .75, hs: 0x5a68c8, hg: 0x1c1c48, hi: .22, dc: 0x8090e0, di: .16, dd: [-4, 6, -3], n: 6, f: 34, fc: 0x060a30 }),
  lampu7: suasana({ em: .30, top: 0x060a30, mid: 0x101a58, hor: 0x2a2c70, st: .9, hs: 0x7484e0, hg: 0x3a3068, hi: .55, dc: 0x94a4f0, di: .5, dd: [-4, 6, -3], n: 9, f: 46, fc: 0x141c56 }),
  kitab: suasana({ top: 0x0a0e38, mid: 0x141a54, hor: 0x242a6c, st: 0, hs: 0x8a94f0, hg: 0x2c2a60, hi: .75, dc: 0xaab8ff, di: .55, dd: [-4, 7, 5], n: 14, f: 60, fc: 0x141a54 }),
  pasir: suasana({ em: .22, top: 0x5a5a9c, mid: 0xa890b4, hor: 0xd8c0c4, sun: [0, .06, -1], sc: 0xffe0c8, sp: .45, sw: 3, st: 0, hs: 0xe0d4f4, hg: 0xa07868, hi: 1.25, dc: 0xffdcb8, di: 1.9, dd: [-6, 4.2, -1.5], n: 5, f: 27, fc: 0xd8c0c4 }),
  gelembung: suasana({ em: .5, top: 0x120e48, mid: 0x2c2288, hor: 0x5a3ea8, sun: [0, -.4, -1], sc: 0x9a70e0, sp: .6, sw: 2, st: .35, hs: 0xe6e2ff, hg: 0x8a78c8, hi: 1.55, dc: 0xfff2dc, di: 1.7, dd: [-3, 5, 8], n: 60, f: 200, fc: 0x2c2288 }),
  laut: suasana({ em: .20, top: 0x3a5cb0, mid: 0x9aa8dc, hor: 0xffd8c0, sun: [0, .055, -1], sc: 0xfff0d4, sp: .8, sw: 5, ray: .15, st: .12, hs: 0xdce0ff, hg: 0x8c84a8, hi: 1.20, dc: 0xffdcb4, di: 2.0, dd: [0, 2.6, -6], n: 60, f: 700, fc: 0xe8c8c8 }),
  kota: suasana({ em: .3, top: 0x070b32, mid: 0x141f62, hor: 0x2f3a8c, st: .5, hs: 0xa2aeff, hg: 0x4a4488, hi: 1.05, dc: 0xd0d6ff, di: 1.7, dd: [-6, 9, 5], n: 190, f: 460, fc: 0x1c2768 }),
  dewan: suasana({ top: 0x14103c, mid: 0x1e184c, hor: 0x2a2258, st: 0, hs: 0xc0a8d8, hg: 0x7a4440, hi: .72, dc: 0xffd8a4, di: .55, dd: [-3, 9, 6], n: 24, f: 60, fc: 0x2a2258 }),
  dewan0: suasana({ top: 0x05061c, mid: 0x0a0c30, hor: 0x101440, st: 0, hs: 0x6a7ad8, hg: 0x1c1c40, hi: .42, dc: 0x8ca4ff, di: .34, dd: [-3, 9, 6], n: 18, f: 52, fc: 0x0c1038 }),
  msi0: suasana({ top: 0x2a3088, mid: 0x5a50b0, hor: 0xa878c0, em: .10, sun: [-60, 4, -120], sc: 0xffb074, sp: .9, sw: 3, ray: .4, st: .35, hs: 0xb8b0f8, hg: 0x7c6490, hi: .52 * Math.PI, dc: 0xffba84, di: .85 * Math.PI, dd: [-80, 46, 62], n: 900, f: 1600, fc: 0xa884c4 }),
  senja: suasana({ top: 0x1a2270, mid: 0x3c389c, hor: 0x6e58b4, em: .14, sun: [-60, 3, -120], sc: 0xff9c64, sp: .9, sw: 3, ray: .5, st: .6, hs: 0xb0acfa, hg: 0x7c6490, hi: .50 * Math.PI, dc: 0xffae78, di: .72 * Math.PI, dd: [-78, 54, 66], n: 900, f: 1600, fc: 0x7c68bc }) };
const langit = (s, m, t, aim_) => SKY.set(s.sc, cam, s.L, S[m[0]], S[m[1]], m[2], t, aim_);
// a level along time: keys [t, value], smooth between them
const aras = K => t => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], eio(p(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };
const mood = K => t => { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return b ? [a[1], b[1], eio(p(t, b[0] - b[2], b[0]))] : [a[1], a[1], 0]; }; // [time it is reached, mood, seconds it takes]
const lembut = k => .5 - .5 * Math.cos(Math.PI * clamp(k)), halus = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, bukit = (t, c, w) => { const u = Math.abs(t - c) / w; return u >= 1 ? 0 : .5 + .5 * Math.cos(Math.PI * u); };
// ---------------------------------------------------------------- two pictures and the way from one to the other: larut (dissolve) and masuk (through the screen of the phone)
const sasaran = (w, h, samples = 4) => { const r = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples }); r.isXRRenderTarget = true; r.texture.colorSpace = THREE.SRGBColorSpace; return r; };
const RT = {}, ke = (rt, f) => { const l = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.clear(); f(); renderer.setRenderTarget(l); };
const QC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), QS = new THREE.Scene(), QV = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', QMESH = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); QMESH.frustumCulled = false; QS.add(QMESH);
const UL = { a: { value: null }, b: { value: null }, k: { value: 0 }, c: { value: new THREE.Vector2(.5, .8) } }, KP = { depthTest: false, depthWrite: false, vertexShader: QV, uniforms: UL }, KEP = 'uniform sampler2D a, b; uniform float k; uniform vec2 c; varying vec2 v; float ha(float x){ return fract(sin(x * 91.7) * 43758.5453); } float nz(float x){ float i = floor(x), f = x - i; f = f * f * (3. - 2. * f); return mix(ha(i), ha(i + 1.), f); } ';
const CARA = {
  larut: new THREE.ShaderMaterial({ ...KP, fragmentShader: KEP + 'void main(){ float q = k * k * (3. - 2. * k); gl_FragColor = vec4(mix(min(texture2D(a, v).rgb, 1.), min(texture2D(b, v).rgb, 1.), q), 1.); }' }), };
const penuh = m => { QMESH.material = m; renderer.render(QS, QC); };
// ---------------------------------------------------------------- hands
const LENGAN3 = { sleeve: 0xe8785a, cuff: 0xffe0a0 }, LENGAN = { sleeve: 0x2f8a6a, cuff: 0xf0c860 }, dir = a => V(...a).normalize().toArray();
const tanganBaru = (o = LENGAN) => { const h = makeHand(o); h.root.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return h; };
const letak = (h, sz, f, q, node, off, pt) => { h.root.scale.setScalar(sz); aim(h, dir(f), dir(q)); pin(h, node, off, pt); };
const ta = V(0, 0, 0), tb = V(0, 0, 0), td = V(0, 0, 0); function ibuJari(h, P, pt, d1 = [.86, .35, .36], lengkung = .16) { // the thumb of the holding hand goes to a world point: the first bone stays around the edge of the phone
  h.root.updateMatrixWorld(true); h.wrist.worldToLocal(ta.copy(pt)); tb.set(...d1).normalize().multiplyScalar(.4).add(V(.27, .17, .08)); td.copy(ta).sub(tb); const d = Math.min(td.length(), .562), n = td.clone().normalize(), L2 = .33, L3 = .24, c = clamp((L2 * L2 + d * d - L3 * L3) / (2 * L2 * d), -1, 1), pol = V(0, 0, 1).addScaledVector(n, -n.z).normalize(), s = Math.sqrt(1 - c * c), a = n.clone().multiplyScalar(c).addScaledVector(pol, Math.min(s, lengkung + .5 * s)).normalize(), e = tb.clone().addScaledVector(a, L2), b = tb.clone().addScaledVector(n, d).sub(e).normalize(); h.pose({ ...P, thd: [d1, a.toArray(), b.toArray()], nz: 1 });
}
const HOLD = { c: [[.0, .12, 1.30], [.0, .22, 1.35], [.0, .12, 1.30], [.0, .02, 1.0]], thd: [[.86, .35, .36], [.62, .5, .6], [-.1, .95, .25]], sp: .07 }, tc = (x, y, z = 0) => V((x - 500) / 1000, (1025 - y) / 1000, z); // a point of the phone's screen canvas, in the phone's own space
const pegangTelefon = (h, tf, sz, tuju, naik = .16) => { tf.updateMatrixWorld(true); const q = tf.getWorldQuaternion(new THREE.Quaternion()), f = V(-.86, .5, .02).applyQuaternion(q).toArray(), g = V(.02, .03, 1).applyQuaternion(q).toArray(); h.pose(HOLD); letak(h, sz * 2.25 / 2.95, f, g, h.wrist, V(0, .5, .2), tf.localToWorld(V(.30, -.70, -.12))); if (tuju) ibuJari(h, HOLD, tf.localToWorld(tuju.clone().add(V(0, 0, naik)))); };

// ================================================================ set A: the dining table, the phone and one hand (1, 2, 10, 16, 17, 18). Its time can stand still
const T0 = C.beku2, jamA = t => t < T0 ? t : t < C.jalan17 ? T0 : T0 + (t - C.jalan17), SZ = .32, PH = V(.05, 3.35, 1.25), TILT = -.694, NOR = V(0, Math.sin(-TILT), Math.cos(-TILT)), UPV = V(0, Math.cos(-TILT), -Math.sin(-TILT));
const K = (d, x = 0, y = 0, lx = x, ly = y, fov = 40) => { const a = PH.clone().addScaledVector(NOR, d).addScaledVector(UPV, y), b = PH.clone().addScaledVector(UPV, ly); return [a.x + x, a.y, a.z, b.x + lx, b.y, b.z, fov, 0]; }; // the camera straight in front of the phone at distance d
const TAN = Math.tan(20 * DEG), DF = SZ * .994 / (2 * TAN * W / H); // at DF the screen is as wide as the picture
const PX_ = V(1, 0, 0), PZ_ = V(0, 0, 1), LGN = V(-.86, .5, 0).normalize(), QA = new THREE.Quaternion(); // the axis of the forearm: the wrist turns, and the phone turns with it
const GRED = { a: { value: null }, k: { value: 0 }, w: { value: .3 } }, GM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: QV, uniforms: GRED, fragmentShader: 'uniform sampler2D a; uniform float k, w; varying vec2 v; void main(){ vec4 A = texture2D(a, v); vec3 c = min(A.rgb, 1.); float l = dot(c, vec3(.30, .58, .12)), h = smoothstep(.12, .30, c.g - max(c.r, c.b)); vec3 b = mix(vec3(l), c, mix(w, 1., h)); b = mix(b * vec3(.80, .92, 1.16) + vec3(.0, .008, .03), b, h); vec2 q = (v - .5) * vec2(1., .9); b *= 1. - .55 * dot(q, q) * 1.6; gl_FragColor = vec4(mix(c, b, k * A.a), 1.); }' });
function buildMeja() {
  const s = F.a = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0x20285c, 40, 150); s.L = lights(sc, {}); s.L.jauh = 30; s.g = mejaMakan(); sc.add(s.g); s.tf = telefonTangan(); { const bk = s.tf.children[1].children[0]; bk.geometry = new THREE.ExtrudeGeometry(rr(1.05, 2.10, .13), { depth: .02, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -.01); } s.tg = tanganBaru(LENGAN); sc.add(s.tf, s.tg.root); s.cy = glow(0xc8c0ff, 1.5); s.cy.renderOrder = 6; sc.add(s.cy);
  s.U = { ui: s.tf.U.ui, map: { value: null }, k: { value: 0 }, z: { value: new THREE.Vector2(1, 1) }, kilat: { value: 0 }, tp: { value: 0 } }; s.tf.children[0].userData.screen.material = new THREE.ShaderMaterial({ uniforms: s.U, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map, ui; uniform float k, kilat, tp; uniform vec2 z; varying vec2 v; void main(){ vec3 c = texture2D(ui, v).rgb; vec2 q = (v - .5) / z + .5; if (k > 0.) c = mix(c, min(texture2D(map, q).rgb, 1.), k); c = mix(c, vec3(1., .95, .80), kilat); gl_FragColor = vec4(c, 1. - tp * k); }' });
  s.sl = new THREE.PointLight(0xe4dcff, 0, 2.2, 1.2); s.tf.add(s.sl); s.sl.position.set(0, .1, 1.0); shadows(sc, s.L.dir, 7, 2048); s.L.dir.shadow.normalBias = .03; noCast(sc); s.tf.traverse(m => { if (m.isMesh) m.receiveShadow = false; }); s.g.kk.children[1].castShadow = false;
  // the phone: [time, x, y, z, turn x, turn y]
  const HP = Math.PI / 2, LAY = [.05, YM + .045, .72, -HP, 0], HELD = [PH.x, PH.y, PH.z, TILT, 0], DOWN = [.10, YM + .034, .80, -HP, 1], [a0, a1] = C.angkat1, [d0, d1] = C.turun17, [e0, e1] = C.angkat18; s.tp = jalur([[-1, ...LAY], [a0, ...LAY], [a1, ...HELD], [d0, ...HELD], [lerp(d0, d1, .50), .10, 3.36, 1.16, -1.05, .50], [d1, ...DOWN], [e0, ...DOWN], [lerp(e0, e1, .5), .10, 3.32, 1.16, -1.05, .50], [e1, ...HELD]]);
  // the thumb on the screen: [time, x, y, how far above it]
  s.ij = jalur([[0, 940, 1230, .24], [C.ibu1[0], 940, 1230, .24], [C.ibu1[1], 770, 1482, .11], [C.jalan17, 770, 1482, .11], [C.jalan17 + .5, 930, 1240, .34], [C.angkat18[1], 930, 1260, .26], [C.tekan18 - .22, 780, 1470, .20], [C.tekan18, 770, 1490, .015], [C.tekan18 + .20, 770, 1490, .015], [C.tekan18 + .75, 1010, 1330, .32]]);
  const side = [.56, 3.92, 2.62, .23, 3.27, 1.02, 47, 0];
  s.k1 = jalur([[-1, .62, 4.55, 2.75, .13, 2.58, .46, 40, 40], [a0, .42, 4.35, 2.50, .10, 2.60, .56, 40, 40], [a1 + .1, ...K(1.42, .02, .03)], [C.ibu1[0], ...K(1.34, .01, .02)], [C.ibu1[1] + .5, ...K(1.27, .02, .025)], [T0, ...K(1.26, .02, .025)], [T0 + 1.5, ...side], [C.masuk3[0] - .1, .64, 3.86, 2.58, .24, 3.27, 1.0, 47, 0], [C.masuk3[0] + .62, ...K(1.14)], [C.masuk3[1], ...K(DF)]]);
  { const o = (T, az, e, d, lz = .70, ly = 2.54, sh = 0, fov = 40) => { const q = orb(az, e, d, [.05, ly, lz], fov, sh); return [T, ...q]; }, [u, v] = C.putar10, m = k => lerp(u, v, k); s.k10 = jalur([o(C.larut10[0], 0, 62, 1.62), o(u, -4, 60, 1.50), o(m(.22), -42, 54, 1.95, .70), o(m(.42), -90, 46, 2.55, .72, 2.56), o(m(.62), -134, 37, 3.20, 1.10, 2.62, 40, 41), o(m(.82), -160, 28, 4.30, 1.75, 2.70, 120, 42), o(v, -171, 22, 5.35, 2.30, 2.78, 190, 42), o(C.larut11[1] + .1, -173, 21.5, 5.10, 2.36, 2.80, 190, 42)]); }
  s.k16 = jalur([[C.larut16[0], ...K(1.40, .03, .03)], [C.semak16[1], ...K(1.27, .02, .025)]]);
  s.k17 = jalur([[C.larut17[0], .64, 3.92, 2.66, .24, 3.27, 1.02, 47, 0], [C.jalan17, .56, 3.92, 2.62, .23, 3.26, 1.02, 47, 0], [C.turun17[1], .24, 4.50, 2.92, .17, 2.66, .42, 40, 120], [e0, .28, 4.38, 2.78, .18, 2.66, .42, 40, 120], [e1, ...K(1.36, .01, .03)], [C.tekan18, ...K(1.25, .01, .02)], [C.masuk18[0] + .25, ...K(1.12)], [C.masuk18[1], ...K(DF)]]);
  s.bk = aras([[T0 - .02, 0], [T0 + .32, 1], [C.jalan17, 1], [C.jalan17 + .7, 0]]);
  // k: which babak is shown here; into: when the camera goes through the screen, [from, to] with the next picture in RT.b
  s.draw = (t, k, into) => { const j = jamA(t), ph = k === 10 ? [LAY[0], LAY[1], .70, LAY[3], 0] : s.tp(t), x = (k === 1 ? s.k1 : k === 10 ? s.k10 : k === 16 ? s.k16 : s.k17)(t), kp = into ? p(t, into[0], into[1]) : 0; if (!into) napas(x, t, k === 10 ? .5 : .28); view(x, .04); langit(s, ['meja', 'meja', 0], j, T1.set(0, 2.2, 0)); s.g.set({ jam: j, kerusi: k === 10 ? 1 : 0, sorot: k === 10 ? eio(p(t, lerp(...C.putar10, .5), C.putar10[1] + .3)) : 0 });
    const gt = t < a0 ? Math.max(vibr(t, .06, .44), vibr(t, .80, 1.16)) : 0; s.tf.position.set(ph[0] + .008 * gt * Math.sin(t * 95), ph[1], ph[2] + .005 * gt * Math.sin(t * 83 + 1)); s.tf.quaternion.setFromAxisAngle(PX_, ph[3]).multiply(QA.setFromAxisAngle(LGN, -Math.PI * ph[4])).multiply(QA.setFromAxisAngle(PZ_, .30 * ph[4] + .014 * gt * Math.sin(t * 71))); s.tf.scale.setScalar(SZ);
    // what the screen shows
    const tk = bukit(t, C.tekan18 + .10, .26); if (t < C.buka1) { const n = Math.round(p(t, .02, .34) * 24); s.tf.lukis('n' + n, uiNotis(n / 24)); } else if (t < C.turun17[1] + .5) { const w = k === 1 && t < C.ibu1[0] ? C.kata1.filter(a => t >= a).length : 99, m = Math.round(p(t, C.buka1, C.buka1 + .4) * 12); s.tf.lukis(`m${w}|${m}`, uiMesej({ kata: w, masuk: m / 12 })); } else { const n = Math.round(tk * 10); s.tf.lukis('b' + n, uiBaik({ tekan: n / 10, logo: IMG.logo })); }
    s.U.k.value = into ? eio(clamp(kp / (k === 1 ? .62 : .60))) : 0; s.U.map.value = into ? RT.b.texture : null; const hf = 2 * cam.position.distanceTo(PH) * TAN / (SZ * 2.05), zy = Math.min(1, hf); s.U.z.value.set(zy * 2.05 * W / H, zy); s.U.kilat.value = k === 17 ? .92 * p(t, C.tekan18 + .04, C.tekan18 + .5) * (1 - eio(p(t, C.masuk18[0] + .05, lerp(...C.masuk18, .62)))) : 0;
    s.cy.position.copy(s.tf.position).addScaledVector(NOR, k === 10 ? .02 : -.10); s.cy.material.opacity = k === 10 ? 0 : .16 * p(ph[1], YM + .4, YM + .75) + (k === 17 ? .7 * p(t, C.tekan18, C.tekan18 + .5) : 0); s.cy.visible = !(k === 17 && t < C.angkat18[1] - .3 && t > C.turun17[0]); s.cy.scale.setScalar(1.5 + (k === 17 ? 1.2 * p(t, C.tekan18, C.tekan18 + .7) : 0)); s.sl.intensity = (t < C.turun17[0] || t > C.angkat18[0]) ? .5 : 0;
    // the hand: comes from below, holds the phone; the thumb follows its own path
    s.tg.root.visible = k !== 10 && t > a0; if (s.tg.root.visible) { const q = s.ij(t), msk = 1 - eo(p(t, a0 + .04, lerp(a0, a1, .72))); pegangTelefon(s.tg, s.tf, SZ, tc(q[0], q[1]), q[2]); if (msk > 0) s.tg.root.position.add(V(.22 * msk, -.10 * msk, 1.15 * msk)); }
    const b = s.bk(t); s.U.tp.value = b < .002 ? 0 : 1; if (b < .002) return renderer.render(sc, cam); RT.c ??= sasaran(W, H); ke(RT.c, () => renderer.render(sc, cam)); GRED.a.value = RT.c.texture; GRED.k.value = b; GRED.w.value = k === 10 ? lerp(.30, .72, eio(p(t, lerp(...C.putar10, .55), C.putar10[1]))) : .30; penuh(GM); };
}
const vibr = (t, a, b) => (t > a && t < b ? Math.min(1, (t - a) / .05, (b - t) / .05) : 0);
// ================================================================ set N: the night sky (3)
function buildMalam() {
  const s = F.n = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 60, 320); s.L = lights(sc, {}); s.g = langitKampung(); sc.add(s.g); noCast(sc);
  s.kam = jalur([[C.masuk3[0], 0, 6.5, 8, 0, 24, -60, 46, 0], [C.masuk3[1], 0, 6.2, 5, 0, 26, -60, 46, 0], [C.ayat3, 0, 6.0, 2, 0, 28, -60, 47, 0], [C.larut4[1], 0, 5.6, -5, 0, 30, -60, 47, 0]]);
  s.draw = t => { view(napas(s.kam(t), t, .8)); langit(s, ['malam', 'malam', 0], t, T1.set(0, 0, -30)); s.g.set(t); renderer.render(sc, cam); };
}
// ================================================================ set H: the favours pass by, then the noise covers them (4)
function buildNikmat() {
  const s = F.h = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 40, 120); s.L = lights(sc, {}); s.L.jauh = 40; s.g = nikmat(); sc.add(s.g); shadows(sc, s.L.dir, 16, 2048); s.L.dir.shadow.camera.far = 90; noCast(sc); s.g.aw.castShadow = s.g.ah.castShadow = false;
  const a = C.larut4[0], b = C.tutup4[0]; s.kam = jalur([[a, -2.6, 5.4, 15.5, -2.6, 7.6, -8, 44, 0], [lerp(a, b, .22), -.4, 5.4, 15.4, -.2, 7.3, -8, 44, 0], [lerp(a, b, .52), PX.hujan - .6, 5.2, 14.4, PX.hujan - .3, 5.6, -7, 44, 0], [lerp(a, b, .78), PX.sungai + .4, 5.2, 13.6, PX.sungai + .7, 3.6, -5, 44, 0], [b + .5, PX.pokok - .4, 4.6, 11.0, PX.pokok, 3.3, -3, 44, 0], [C.larut5[1], PX.pokok, 4.5, 10.4, PX.pokok, 3.3, -3, 44, 0]]);
  const f = s.fs = new THREE.Scene(); f.add(new THREE.HemisphereLight(0xf4f0ff, 0x9a86b0, 2.2)); const fl = new THREE.DirectionalLight(0xffffff, 1.6); fl.position.set(-3, 5, 8); f.add(fl); s.bs = bising(); f.add(s.bs);
  s.draw = t => { const x = napas(s.kam(t), t, .7); view(x); const m = eio(p(t, C.tutup4[0] + .3, C.tutup4[1])); langit(s, ['siang', 'redup', m], t, T1.set(x[3], 0, -3)); s.g.set(t, x[0]); renderer.render(sc, cam); const k = p(t, C.tutup4[0], C.tutup4[1] - .5); if (k <= 0) return; renderer.clearDepth(); view([0, 0, 10, 0, 0, 0, 30, 0], .1); s.bs.set(k, t); renderer.render(f, cam); };
}
// ================================================================ set L: the message and its three places (5, 6 and 16)
function buildLampiran() {
  const s = F.l = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 60, 200); s.L = lights(sc, {}); s.g = lampiran(); sc.add(s.g); shadows(sc, s.L.dir, 7, 2048); s.L.dir.shadow.normalBias = .02; noCast(sc);
  s.k5 = jalur([[C.larut5[0], .5, 1.6, 20.6, 0, .98, -.4, 36, -140], [C.suara5, .2, 1.2, 19.4, 0, .98, -.4, 36, -140], [C.tukar6 + 1, 0, 1.1, 19.0, 0, .98, -.4, 36, -140], [C.larut7[1], -.2, 1.1, 18.6, 0, .98, -.4, 36, -140]]); s.k16 = jalur([[C.semak16[0], .3, 1.4, 20.0, 0, .98, -.4, 36, -140], [C.soal16[2], 0, 1.1, 18.9, 0, .98, -.4, 36, -140], [C.larut17[1], -.1, 1.1, 18.6, 0, .98, -.4, 36, -140]]);
  s.draw = (t, k) => { const L6 = k === 16; view(napas((L6 ? s.k16 : s.k5)(t), t, .5), 1); langit(s, ['ruang', 'ruang', 0], t, T1.set(0, 0, 0)); s.g.set({ isi: L6 ? [1, 1, 1].map((_, i) => .999 * eio(p(t, C.semak16[0] - 1, C.semak16[0]))) : C.isi6.map(T => p(t, T, T + .95)), semak: L6 ? C.tanda16.map(T => p(t, T, T + .5)) : [0, 0, 0], mesej: L6 ? 1 : 1 - eio(p(t, C.tukar6, C.tukar6 + .7)), t }); const su = L6 ? 0 : eback(p(t, C.suara5, C.suara5 + .6)) * (1 - eio(p(t, C.tukar6, C.tukar6 + .55))); s.g.suara(su, t); renderer.render(sc, cam); };
  s.titik = i => V(LX, (1 - i) * JR, 0);
}
// ================================================================ set J: the dark path and its lamp (7)
function buildJalan() {
  const s = F.j = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 6, 34); s.L = lights(sc, {}); s.g = jalanMalam(); sc.add(s.g); noCast(sc); s.kam = jalur([[C.larut7[0], -.2, 3.0, 9.6, .5, 2.7, -4, 44, 130], [C.lampu7, 0, 2.9, 8.9, .5, 2.6, -4, 44, 130], [C.larut8[1], .1, 3.1, 7.7, .45, 2.3, -4, 44, 130]]);
  s.draw = t => { view(napas(s.kam(t), t, .7)); const u = t - C.lampu7, k = u < 0 ? 0 : u < .28 ? (Math.sin(u * 60) > -.2 ? .45 : .12) : eo(p(u, .28, 1.4)) * .55 + .45; langit(s, ['gelap7', 'lampu7', k * k], t, T1.set(0, 0, -3)); s.g.set(k, t); renderer.render(sc, cam); };
}
// ================================================================ set K: the two books (8)
function buildKitab() {
  const s = F.k = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 14, 60); s.L = lights(sc, {}); s.g = duaKitab(); sc.add(s.g); shadows(sc, s.L.dir, 7, 2048); noCast(sc);
  s.kam = jalur([[C.larut8[0], .6, 3.7, 8.4, .85, 3.0, -1.2, 40, 60], [C.gulung8, .5, 3.6, 7.6, .75, 2.75, -1.2, 40, 60], [C.rustam8 + .4, .05, 4.0, 9.0, .05, 1.95, -.3, 42, -90], [C.larut9[1], .0, 3.9, 8.6, .04, 1.92, -.2, 42, -90]]);
  s.draw = t => { view(napas(s.kam(t), t, .7)); langit(s, ['kitab', 'kitab', 0], t, T1.set(0, 1, 0)); s.g.set(lerp(.35, 1, eio(p(t, C.mushaf8, C.mushaf8 + 1.2))), eio(p(t, C.gulung8, C.gulung8 + 1.0)), t); renderer.render(sc, cam); };
}
// ================================================================ set P: the old footprints (9)
function buildPasir() {
  const s = F.p = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 5, 27); s.L = lights(sc, {}); s.g = jejakLama(); sc.add(s.g); noCast(sc); const [a, b] = C.jejak9; s.n = t => 1.5 + 13.5 * p(t, a, b); s.kam = jalur([[a - .4, .9, 3.0, 9.4, .55, .8, 0, 44, 170], [C.jawab9, .7, 3.0, 7.0, .5, .8, -3, 44, 170], [b + .5, .6, 3.0, 5.2, .5, .8, -5, 44, 170]]);
  s.draw = t => { view(napas(s.kam(t), t, .7)); langit(s, ['pasir', 'pasir', 0], t, T1.set(0, 0, 0)); s.g.set(t, s.n(t)); renderer.render(sc, cam); };
}
// ================================================================ set G: ear, eye, heart under the verse (11), then the three bubbles (12)
function buildGelembung() {
  const s = F.g = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 60, 200); s.L = lights(sc, {}); s.g = gelembung(); sc.add(s.g); noCast(sc);
  s.draw = t => { view([.05 * Math.sin(t * .4), .04 * Math.sin(t * .5), 10, 0, 0, 0, 30, 0]); langit(s, ['gelembung', 'gelembung', 0], t, T1.set(0, 0, 0)); s.g.set(t, { ada: eback(p(t, C.surah11, C.surah11 + .7)), ikon: [C.telinga11, C.mata11, C.hati11].map(T => eio(p(t, T, T + .4))), baris: p(t, C.pindah12[0], C.muncul12[0] - .1), muncul: C.muncul12.map(T => p(t, T, T + .45)), pudar: C.pudar12.map(T => p(t, T + .1, T + 1.3)) }); renderer.render(sc, cam); };
}
// ================================================================ set S: the calm sea (13)
function buildLaut() {
  const s = F.s = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 60, 700); s.L = lights(sc, {}); s.g = lautPagi(); s.aw = awanan(gugus([[-66, 74, -430, 15], [74, 92, -440, 18], [-20, 132, -450, 13], [58, 158, -450, 14], [-96, 176, -450, 16]], .5), 0xffffff, 5, 2); s.aw.material.emissive = COL(0xa87a8c); s.aw.material.color = COL(0xffd8d0); s.m = mesh(new THREE.CircleGeometry(15, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 0, 44, -760); s.h = glow(0xffe0b0, 120); s.h.material.fog = false; s.h.position.set(0, 44, -758); sc.add(s.g, s.aw, s.h, s.m); noCast(sc); s.g.children[0].material.emissive.setHex(0x1c3a6c);
  s.kam = jalur([[C.larut13[0], 0, 5.2, 14, 0, 13, -60, 42, 120], [C.larut14[1], 0, 4.8, 10.5, 0, 12.4, -60, 42, 120]]); s.draw = t => { view(napas(s.kam(t), t, .8)); langit(s, ['laut', 'laut', 0], t, T1.set(0, 0, -30)); s.g.set(t * .7); s.aw.position.x = .8 * (t - C.larut13[0]); renderer.render(sc, cam); };
}
// ================================================================ set P: one phone, ten, a hundred, over the city (14)
function buildKota() {
  const s = F.c = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 190, 460); s.L = lights(sc, {}); s.L.jauh = 120; s.g = telefonBandar(); sc.add(s.g); shadows(sc, s.L.dir, 60, 2048); s.L.dir.shadow.camera.far = 260; s.L.dir.shadow.normalBias = .12; noCast(sc);
  const [a, b] = C.sepuluh14, [c, d] = C.seratus14; s.kam = jalur([[C.larut14[0], .5, 16, 11.5, 0, 3.6, 0, 42, 60], [a, .2, 17, 12.5, 0, 3.6, 0, 42, 60], [b + .1, 0, 44, 32, 0, 2, 0, 42, 60], [c + .2, 0, 48, 35, 0, 2, 0, 42, 60], [d + .1, 0, 108, 74, 0, 0, -1, 44, 60], [C.larut15[1], 0, 116, 80, 0, 0, -1, 44, 60]]);
  s.draw = t => { view(napas(s.kam(t), t, .8), .5); langit(s, ['kota', 'kota', 0], t, T1.set(0, 0, 0)); s.g.set(t, { satu: eio(p(t, C.larut14[0], C.larut14[1])), k10: p(t, a, b + .3), k100: p(t, c, d + .5), getar: Math.max(.0, eio(p(t, C.getar14, C.getar14 + .10)) * (1 - eio(p(t, C.sunyi14, C.sunyi14 + .4)))), sunyi: eio(p(t, C.sunyi14 + .1, C.sunyi14 + 1.1)), miring: .92 }); renderer.render(sc, cam); };
}
// ================================================================ set D: the hall and its lamps (15)
function buildDewan() {
  const s = F.d = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xffffff, 24, 60); s.L = lights(sc, {}); s.g = dewan(); sc.add(s.g); shadows(sc, s.L.dir, 9, 2048); noCast(sc); s.pd = aras([[C.padam15[8], 0], [C.padam15[1] + .2, 1]]);
  s.kam = jalur([[C.larut15[0], .6, 4.4, 12.0, 0, 3.0, -5, 44, 60], [at(15, 'Tetapi'), .2, 4.0, 10.6, 0, 2.8, -5, 44, 60], [C.suara15, 0, 3.6, 8.8, 0, 2.7, -5, 44, 60], [C.suara15 + 1.8, 0, 3.3, 5.6, 0, 2.7, -5, 42, 60], [C.tanya15 + .5, 0, 3.2, 5.0, 0, 2.5, -4.4, 42, 230], [C.larut16[1], 0, 3.1, 4.4, 0, 2.5, -4.4, 42, 230]]);
  s.draw = t => { view(napas(s.kam(t), t, .7)); langit(s, ['dewan', 'dewan0', s.pd(t)], t, T1.set(0, 0, -5)); s.g.set(t, C.padam15, eio(p(t, C.suara15, C.suara15 + .9)), Math.max(eio(p(t, C.suara15 + .3, C.suara15 + .8)) * .45, eio(p(t, C.fatwa15, C.fatwa15 + .4))) * (1 - eio(p(t, C.larut16[0] - .1, C.larut16[1])))); renderer.render(sc, cam); };
}
function uiSlot(c, w, h) { // the empty place for the QR code; with ?qr=1 the picture used in the series
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); if (QR) { const i = IMG.qr, k = Math.max(w / i.width, h / i.height); c.imageSmoothingQuality = 'high'; c.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); return; } c.strokeStyle = '#b9b2dc'; c.lineWidth = 16; c.setLineDash([52, 36]); c.beginPath(); c.roundRect(150, 480, 700, 700, 60); c.stroke(); c.setLineDash([]); const q = IMG.logo, z = 640 / q.width; c.drawImage(q, 180, 1330, 640, q.height * z);
}
// windows of the model are one mesh per material: triangles that belong to the same window are found by their nearness, and every window gets its own turn
const UM = { value: 0 }; function tingkapMenyala(q) {
  const bd = V(0, 0, 0), k = V(0, 0, 0); let n = 0; q.children.filter(m => m.name === 'glass').forEach(m => { const P = m.geometry.attributes.position, G = [], id = new Int32Array(P.count / 3); for (let i = 0; i < P.count; i += 3) { bd.set(0, 0, 0); for (let j = 0; j < 3; j++) bd.add(k.fromBufferAttribute(P, i + j)); bd.divideScalar(3); let g = -1; for (let a = G.length - 1; a >= Math.max(0, G.length - 3); a--) if (G[a].c.distanceTo(bd) < 2.6) { g = a; break; } if (g < 0) { g = G.length; G.push({ c: bd.clone(), n: 1 }); } else { G[g].n++; G[g].c.lerp(bd, 1 / G[g].n); } id[i / 3] = g; }
    const U = G.map((g, i) => ({ i, d: Math.hypot(g.c.x + 10, g.c.z - 16) + 2.2 * g.c.y })).sort((a, b) => a.d - b.d), T = new Float32Array(G.length); U.forEach((u, i) => { T[u.i] = i / G.length; }); const at_ = new Float32Array(P.count); for (let i = 0; i < P.count; i++) at_[i] = T[id[Math.floor(i / 3)]]; m.geometry.setAttribute('gilir', new THREE.BufferAttribute(at_, 1)); n += G.length;
    m.material.onBeforeCompile = s => { s.uniforms.uM = UM; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float gilir; varying float vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = gilir;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG; uniform float uM;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat nyl = smoothstep(vG, vG + .05, uM * 1.05); totalEmissiveRadiance += vec3(1., .60, .16) * 1.9 * nyl; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .72, .30), nyl * .8);'); }; m.material.customProgramCacheKey = () => 'tk39'; }); return n;
}
function buildMasjid() {
  const s = F.m = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xdcebf2, 900, 1600); s.L = lights(sc, {}); s.L.jauh = 190; const CX = -8, CZ = -8.5, g = s.g = new THREE.Group(), q = s.q = modelMSI(); s.nt = tingkapMenyala(q); q.position.set(-CX, 0, -CZ); g.add(q); sc.add(g);
  const sm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: THREE.DoubleSide }), wl = dinding([[-71, -54.5], [71, -54.5], [71, 54.5], [-71, 54.5]].reverse(), -30, 44, sm, 7.5, undefined, 8); wl.position.y = -5.3; g.add(wl); const sd = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }); g.add(cyl(98, 102, 5, sd(0x8a5434), 0, -37.6, 0, 60), cyl(94, 98, 2.4, sd(0xb0764a), 0, -34.6, 0, 60), mesh(new THREE.TorusGeometry(100, .8, 6, 72).rotateX(Math.PI / 2), sd(0xe3ad3e, { emissive: 0x3a2400 }), 0, -35.6, 0)); g.traverse(m => { if (m.isMesh) m.receiveShadow = true; });
  s.aw = awanan(gugus([[-140, 58, -260, 17], [185, 118, -300, 20], [-190, 190, -320, 20], [165, -44, -300, 18], [-150, -74, -280, 18]], .72), 0xffffff, 5, 2); sc.add(s.aw);
  // lamps along the gate, the porch and the minaret, also one after another
  s.lp = [[-22, 6, 24], [-8, 6, 24], [6, 6, 24], [20, 6, 24], [-40, 5, 6], [-40, 5, -14], [36, 5, 14], [36, 5, -8], [0, 14, 17], [-14, 11, 17], [14, 11, 17]].map(([x, y, z]) => { const a = glow(0xffc860, 9); a.material.fog = false; a.position.set(x - CX * 0, y, z); a.material.opacity = 0; g.add(a); return a; });
  const d = s.L.dir; d.castShadow = true; Object.assign(d.shadow.camera, { left: -112, right: 112, top: 100, bottom: -100, near: 10, far: 420 }); d.shadow.mapSize.set(4096, 4096); d.shadow.bias = -.0006; d.shadow.normalBias = .12; d.shadow.radius = 2; noCast(sc);
  const J = C.masuk18[0]; s.kam = jalur([[J - .1, ...orb(-6, 15, 470, [0, -2, 0], 36, -20)], [C.masuk18[1] + .1, ...orb(-14, 12, 380, [-4, 0, 0], 36, -20)], [C.rm, ...orb(-24, 11.5, 385, [-4, 0, 0], 36, -60)], [C.naik18 + .9, ...orb(-32, 13, 440, [0, -8, 0], 36, -190)], [C.qr, ...orb(-41, 12, 435, [0, -10, 0], 36, -190)], [C.qr + 1.1, ...orb(-42, 12, 420, [0, -12, 0], 36, 690)], [DURATION + 1, ...orb(-48, 12, 405, [0, -12, 0], 36, 690)]]);
  // the phone and the hand stand in front of the model, in a scene of their own
  const f = s.fs = new THREE.Scene(); f.add(new THREE.HemisphereLight(0xf0f4ff, 0x9a86b0, 1.9)); const fl = new THREE.DirectionalLight(0xffeecc, 2.3); fl.position.set(-4, 7, 8); f.add(fl, fl.target); s.tf = telefonTangan(); s.tf.lukis('slot', uiSlot); s.tf.children[1].visible = false; s.tg = tanganBaru(LENGAN3); f.add(s.tf, s.tg.root); shadows(f, fl, 4, 1024); fl.shadow.normalBias = .02; noCast(f); s.tf.traverse(m => { if (m.isMesh) m.receiveShadow = false; });
  s.dm = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, map: canvasTex(8, 512, (c, w, h) => { const q_ = c.createLinearGradient(0, 0, 0, h); q_.addColorStop(0, 'rgba(40,22,110,.95)'); q_.addColorStop(.56, 'rgba(34,18,94,.90)'); q_.addColorStop(.66, 'rgba(30,16,84,.60)'); q_.addColorStop(.76, 'rgba(24,14,70,0)'); c.fillStyle = q_; c.fillRect(0, 0, w, h); }) })); s.dm.position.z = -4; f.add(s.dm);
  const TP = jalur([[J, .55, -5.2, .92, -.5, .10], [C.naik18, .50, -4.6, .92, -.45, .10], [C.naik18 + 1.1, .28, -1.34, .92, -.20, .05], [C.qr - .1, .20, -1.12, .96, -.12, .03], [C.qr + 1.0, 0, .315, 1.0, 0, 0], [DURATION + 1, 0, .315, 1.005, 0, 0]]); // [t, x, y, scale, turn y, turn z] of the phone
  s.draw = t => { const x = s.kam(t), pg = eio(p(t, C.masuk18[1], C.msi)); view(x, 2); langit(s, ['msi0', 'senja', pg], t, T1.set(0, 0, 0)); s.aw.material.color.setHex(0xffc8b8).lerp(COL(0xf0b0c0), pg); s.aw.material.emissive = COL(0x8a5c90).lerp(COL(0x64488c), pg); const ny = p(t, ...C.lampu18); UM.value = ny; s.lp.forEach((q_, i) => { const u = p(ny, (i + .3) / (s.lp.length + 1), (i + 1.3) / (s.lp.length + 1)); q_.material.opacity = .85 * eback(u); q_.scale.setScalar(12 * (1 + .5 * bukit(u, .7, .3))); }); g.rotation.y = -.42 * (1 - eio(p(t, J - .6, C.msi))); s.aw.position.x = 1.2 * (t - J); renderer.render(sc, cam); if (t < C.naik18 - .05) return; renderer.clearDepth(); view([0, 0, 10, 0, 0, 0, 30, 0], .1); const a = TP(t), tn = 1 - eio(p(t, C.qr + .3, C.qr + 1.1)); s.tf.position.set(a[0], a[1] + .025 * Math.sin(t * 1.1) * tn, 0); s.tf.scale.setScalar(a[2]); s.tf.rotation.set(-.10 * tn, a[3], a[4]); s.dm.material.opacity = eio(p(t, C.qr, C.qr + .7)); pegangTelefon(s.tg, s.tf, a[2], tc(985, 1560), .05); renderer.render(f, cam); };
}
// ================================================================ the order of the pictures: [set, babak, how it comes in, from, to]
const URUT = [['a', 1], ['n', 3, 'masuk', ...C.masuk3], ['h', 4, 'larut', ...C.larut4], ['l', 5, 'larut', ...C.larut5], ['j', 7, 'larut', ...C.larut7], ['k', 8, 'larut', ...C.larut8], ['p', 9, 'larut', ...C.larut9], ['a', 10, 'larut', ...C.larut10], ['g', 11, 'larut', ...C.larut11], ['s', 13, 'larut', ...C.larut13], ['c', 14, 'larut', ...C.larut14], ['d', 15, 'larut', ...C.larut15], ['a', 16, 'larut', ...C.larut16], ['l', 16, 'larut', ...C.semak16], ['a', 17, 'larut', ...C.larut17], ['m', 18, 'masuk', ...C.masuk18]];
function gambar(t) {
  let i = 0; while (i < URUT.length - 1 && t >= URUT[i + 1][3]) i++; const q = URUT[i], d = u => F[u[0]].draw(t, u[1]); if (i === 0 || t >= q[4]) return d(q);
  RT.a ??= sasaran(W, H); RT.b ??= sasaran(W, H); if (q[2] === 'masuk') { ke(RT.b, () => d(q)); return F.a.draw(t, URUT[i - 1][1], [q[3], q[4]]); } ke(RT.a, () => d(URUT[i - 1])); ke(RT.b, () => d(q)); renderer.clear(); UL.a.value = RT.a.texture; UL.b.value = RT.b.texture; UL.k.value = p(t, q[3], q[4]); penuh(CARA.larut);
}
// ======================================================================
// On-screen text (wording of the storyboard)
const scenes = [], NAVY = '10,12,40', PAUSA = /[\u06D6-\u06DB]/g;
function addScene(k, a = B[k], b = B[k + 1]) { const s = { k, start: a, end: b }; s.layer = el(layers, '', 'layer'); scenes.push(s); s.update = () => {}; return s; }
const shade = (e, c = NAVY) => { e.style.textShadow = `0 4px 0 rgba(${c},.75), 0 0 18px rgba(${c},.55), 0 6px 30px rgba(${c},.9)`; e.style.webkitTextStroke = `8px rgba(${c},.85)`; e.style.paintOrder = 'stroke fill'; return e; };
const cp = (s, txt, top, size = 40) => { const e = chip(s.layer, txt, top); e.style.fontSize = size + 'px'; return e; };
const nyala = (q, u, t) => { const n = .78 + .22 * Math.sin(t * 2.4); q.style.color = `rgb(255,${Math.round(lerp(255, 200, u))},${Math.round(lerp(255, 69, u))})`; q.style.textShadow = u > .01 ? `0 0 ${34 * u * n}px rgba(255,190,60,.95), 0 0 ${70 * u * n}px rgba(255,170,40,.65)` : 'none'; };
// verses on the series panel, their reference on a chip above. rows: [words, number][]; hl: [row, word from, word to, time]; mk: [html, time]
function ayat(s, rows, ref, top, size, hl, mk, { lh = 1.95, mkSize = 41, pt = 50, refSize = 42 } = {}) { const ch = cp(s, ref, top, refSize), q = panel(s, rows, top + 98, [], mk, size), e = q.e; Object.assign(e.style, { boxSizing: 'border-box', padding: `${pt}px 34px 24px` }); const ay = [...e.querySelectorAll('.ay')]; ay.forEach(a => { a.style.lineHeight = lh; a.lang = 'ar'; }); e.querySelector('hr').style.cssText = 'width:80%;margin:12px auto 18px'; e.querySelector('.mk').style.fontSize = mkSize + 'px'; el(e, 'Terjemahan Basmeih', 'tj'); const w = ay.map(a => [...a.querySelectorAll('span:not(.no)')]);
  return { e, ch, w, upd: (t, a, z, aCh = a + .15) => { const k = eo(p(t, a, a + .6)); fx(e, p(t, a, a + .3) * z, (1 - k) * 60); fx(ch, p(t, aCh, aCh + .3) * z); q.upd(t); hl.forEach(([r, i0, i1, T0]) => { const u = eio(p(t, T0, T0 + .5)); for (let i = i0; i <= i1; i++) nyala(w[r][i], u, t); }); } }; }
const pergi = (t, T, d = .24) => 1 - p(t, T - d, T);
const T_ = (s, html, top, size, m = 24) => { const e = shade(title(s.layer, html, top, size)); e.style.left = e.style.right = m + 'px'; return e; };
// lines that come one after another: parts [html, time]; earlier lines stay
const baris = (s, parts, top, size, m) => { const e = T_(s, parts.map(x => `<span style="display:block">${x[0]}</span>`).join(''), top, size, m), c = [...e.children]; return (t, z) => { fx(e, z); c.forEach((q, i) => { const T = parts[i][1], o = p(t, T, T + .22); q.style.opacity = o; q.style.transform = `translateY(${(1 - eo(p(t, T, T + .4))) * 34}px)`; }); }; };
function kataAyat(s, w, makna, T, Tm) { const e = el(s.layer, w, 'kata38', { top: '262px', fontSize: '168px' }), m = T_(s, makna, 540, 64); e.lang = 'ar'; return (t, z) => { fx(e, p(t, T, T + .25) * z, (1 - eo(p(t, T, T + .5))) * 40, .92 + .08 * eback(p(t, T, T + .5))); fx(m, p(t, Tm, Tm + .25) * z, (1 - eo(p(t, Tm, Tm + .4))) * 30); }; }
const muncul = (e, t, T, z = 1, dy = 34) => fx(e, p(t, T, T + .22) * z, (1 - eo(p(t, T, T + .42))) * dy);
// a label that stands where a point of the 3D picture is
const sebelah = (s, html, kelas, W_) => { const e = el(s.layer, html, kelas, W_ ? { width: W_ + 'px' } : {}); return e; };
function buildText() {
  { const s = addScene(2), b = baris(s, [['Dari mana?', C.dari2]], 236, 132); s.update = t => b(t, pergi(t, C.masuk3[0] + .45, .35)); s.end = B[3] + .3; }
  { const s = addScene(3), a = ayat(s, [[AYAT['31:20'].slice(17, 30), null]], 'petikan Luqman 31:20', 300, 92, [[0, 7, 7, C.ilmu3], [0, 9, 9, C.petunjuk3], [0, 11, 12, C.kitab3]], [['“ada di antara manusia orang yang membantah mengenai (sifat-sifat) Allah', at(3, 'ada') - .1], ['dengan tidak berdasarkan sebarang pengetahuan', at(3, 'dengan') - .05], ['atau sebarang petunjuk;', at(3, 'atau') - .05], ['dan tidak juga berdasarkan mana-mana Kitab Allah yang menerangi kebenaran.”', at(3, 'dan') - .05]], { lh: 1.9, mkSize: 41, pt: 36 }); s.start = C.masuk3[1]; s.update = t => a.upd(t, C.ayat3, pergi(t, C.larut4[0] + .35, .35), C.surah3); s.end = B[4] + .5; }
  { const s = addScene(4), e = el(s.layer, '<div>Membantah tentang <em>keesaan Allah</em> dan <em>pengutusan para rasul</em></div>', 'papan40', { top: '236px' }), c = cp(s, 'Ibnu Kathir', 236, 40); s.update = t => { const z = pergi(t, C.larut5[0] + .28, .35), k = eio(p(t, C.teks4 - .25, C.teks4 + .15)); fx(e, p(t, C.teks4, C.teks4 + .25) * z, (1 - eo(p(t, C.teks4, C.teks4 + .5))) * 50); c.style.top = lerp(240, 236 + e.offsetHeight + 24, k) + 'px'; fx(c, p(t, C.kathir4, C.kathir4 + .3) * z); }; s.end = B[5] + .5; }
  { const s = addScene(5), L = [['Ilmu:', 0], ['Petunjuk:', 1], ['Kitab:', 2]].map(([a, i]) => sebelah(s, `${a}<br><b>tiada</b>`, 'tiada40')); s.update = t => L.forEach((e, i) => { const [x, y] = letakPx('l', i, 0); e.style.left = x + 'px'; e.style.top = y + 'px'; const T = C.tiada5[i]; fx(e, p(t, T, T + .2) * pergi(t, B[6] + 2.4, .35), 0, .8 + .2 * eback(p(t, T, T + .4))); }); L.forEach(e => { e.dataset.base = 'translate(-50%,-50%)'; }); s.end = B[6] + 2.5; }
  { const s = addScene(6), L = [['1.', 'Usaha bersungguh-sungguh'], ['2.', 'Terima daripada orang alim'], ['3.', 'Telaah kitab yang benar']].map(([n, w]) => { const e = sebelah(s, `<b>${n}</b>${w}`, 'label40'); e.dataset.base = 'translateY(-50%)'; return e; }), c = cp(s, 'Ibnu Asyur, 21/175', 300, 42); s.update = t => { const z = pergi(t, C.larut7[0] + .4, .35); L.forEach((e, i) => { const [x, y] = letakPx('l', i, 1), T = C.isi6[i] + .25; e.style.left = x + 26 + 'px'; e.style.top = y + 'px'; fx(e, p(t, T, T + .22) * z, 0, .9 + .1 * eback(p(t, T, T + .4))); }); muncul(c, t, C.asyur6, z); }; s.end = B[7] + .4; }
  { const s = addScene(7), f = kataAyat(s, AYAT['31:20'][29], '<em>menjelaskan kebenaran</em>', C.munir7, C.jelas7), c = cp(s, 'Ibnu Asyur, 17/208', 640, 40); s.update = t => { const z = pergi(t, C.larut8[0] + .4, .35); f(t, z); c.style.top = lerp(552, 642, eio(p(t, C.jelas7 - .25, C.jelas7 + .1))) + 'px'; muncul(c, t, C.asyur7, z); }; s.end = B[8] + .4; }
  { const s = addScene(8), e = T_(s, 'Kisah Rustam dan Isfandiar', 1316, 68, 10), c = cp(s, 'Ibnu Asyur, 17/208', 236, 40); s.update = t => { const z = pergi(t, C.larut9[0] + .4, .35); muncul(e, t, C.rustam8, z); muncul(c, t, C.rustam8 + .35, z); }; s.end = B[9] + .4; }
  { const s = addScene(9), a = ayat(s, [[AYAT['31:21'].slice(8, 14), null]], 'petikan Luqman 31:21', 236, 100, [[0, 1, 1, C.turut9], [0, 5, 5, C.datuk9]], [['“(Tidak), bahkan Kami hanya menurut', C.turut9 - 1.2], ['apa yang Kami dapati datuk nenek kami melakukannya”', at(9, 'apa', 1) - .05]], { lh: 2.2, mkSize: 44, pt: 22 }); s.update = t => a.upd(t, C.jawab9, pergi(t, C.larut10[0] + .4, .35), C.surah9); s.end = B[10] + .4; }
  { const s = addScene(10), b = baris(s, [['Apa <em>sandaran</em> kita?', C.apa10]], 250, 92, 10); s.update = t => b(t, pergi(t, C.larut11[0] + .4, .35)); s.end = B[11] + .4; }
  { const s = addScene(11), a = ayat(s, [[AYAT['17:36'], 36]], 'Surah Al-Isra’ 17:36', 224, 82, [[0, 8, 8, C.telinga11], [0, 9, 9, C.mata11], [0, 10, 10, C.hati11]], [['“Dan janganlah engkau mengikut apa yang engkau tidak mempunyai pengetahuan mengenainya;', at(11, 'Dan') - .1], ['sesungguhnya pendengaran dan penglihatan serta hati,', at(11, 'sesungguhnya') - .05], ['semua anggota-anggota itu tetap akan ditanya tentang apa yang dilakukannya.”', at(11, 'semua') - .05]], { lh: 1.85, mkSize: 39, pt: 80 }); s.update = t => a.upd(t, C.ayat11, pergi(t, C.pindah12[0] + .45, .35), C.surah11); s.end = B[12] + .5; }
  { const s = addScene(12), c = cp(s, 'Qatadah, dalam Tafsir Ibnu Kathir', 262, 42); s.start = C.pindah12[0]; s.update = t => muncul(c, t, C.qatadah12, pergi(t, C.larut13[0] + .4, .35)); s.end = B[13] + .4; }
  { const s = addScene(13), b = baris(s, [['“Cukuplah seseorang itu', C.hadis13], ['<em>dikira berdusta,</em>', at(13, 'dikira') - .1], ['apabila dia menceritakan', C.cerita13], ['<em>semua yang dia dengar.”</em>', at(13, 'semua') - .1]], 330, 72, 20), c = cp(s, 'Muqaddimah Sahih Muslim, no. 5', 684, 40); s.update = t => { const z = pergi(t, C.larut14[0] + .35, .3); b(t, z); muncul(c, t, at(13, 'semua') + .5, z); }; s.end = B[14] + .4; }
  { const s = addScene(14), e = el(s.layer, '<span>1</span><i>→</i><span>10</span><i>→</i><span>100</span>', 'ganda40', { top: '224px' }), q = [...e.children], T = [C.larut14[0] + .4, C.sepuluh14[0] + .1, C.sepuluh14[0] + .55, C.seratus14[0] + .2, C.seratus14[1] - .25]; s.start = C.larut14[0]; s.update = t => { const z = pergi(t, C.larut15[0] + .4, .35), gg = eio(p(t, C.getar14, C.getar14 + .1)) * (1 - p(t, C.sunyi14, C.sunyi14 + .3)); fx(e, z); q.forEach((x, i) => { const a = p(t, T[i], T[i] + .2); x.style.opacity = a; x.style.transform = `translateX(${(i === 4 ? 5 * gg * Math.sin(t * 70) : 0)}px) scale(${.6 + .4 * eback(p(t, T[i], T[i] + .42))})`; }); }; s.end = B[15] + .4; }
  { const s = addScene(15), top = 236, ch = cp(s, 'HR Al-Bukhari 100, Muslim 2673', top, 40), e = el(s.layer, '<div class="hd" lang="ar"><span>فَسُئِلُوا،</span> <span>فَأَفْتَوْا</span> <span>بِغَيْرِ</span> <span>عِلْمٍ،</span><br><span>فَضَلُّوا</span> <span>وَأَضَلُّوا</span></div><hr><div class="mk"><span>“Mereka ditanya,</span> <span>lalu memberi fatwa tanpa ilmu.</span> <span>Maka mereka sesat,</span> <span>dan menyesatkan.”</span></div>', 'ayp', { top: top + 96 + 'px', boxSizing: 'border-box', padding: '30px 34px 34px' }), hd = [...e.querySelectorAll('.hd span')], mk = [...e.querySelectorAll('.mk span')]; e.querySelector('.hd').style.cssText += 'font-size:104px;line-height:1.75'; e.querySelector('.mk').style.fontSize = '50px'; e.querySelector('hr').style.cssText = 'width:80%;margin:10px auto 20px';
    const HT = [C.tanya15, C.fatwa15 - .4, at(15, 'tanpa') - .1, at(15, 'tanpa') - .1, C.sesat15, at(15, 'menyesatkan') - .1], MT = [C.tanya15, at(15, 'lalu') - .05, C.sesat15, at(15, 'menyesatkan') - .3]; s.update = t => { const z = pergi(t, C.larut16[0] + .4, .35); fx(e, p(t, C.tanya15 - .1, C.tanya15 + .2) * z, (1 - eo(p(t, C.tanya15 - .1, C.tanya15 + .5))) * 60); muncul(ch, t, C.tanya15 + .1, z); hd.forEach((x, i) => nyala(x, eio(p(t, HT[i], HT[i] + .4)) * (1 - eio(p(t, (HT[i + 1] === HT[i] ? HT[i + 2] : HT[i + 1]) ?? 999, ((HT[i + 1] === HT[i] ? HT[i + 2] : HT[i + 1]) ?? 999) + .4))), t)); mk.forEach((x, i) => { const on = t >= MT[i], cur = on && (i === 3 || t < MT[i + 1]); x.style.color = cur ? '#ffd977' : on ? '#ffffff' : ''; }); }; s.end = B[16] + .4; }
  { const s = addScene(16), L = ['Ada sumbernya?', 'Sudah tanya orang yang tahu?', 'Ada dalam kitab yang muktabar?'].map(w => { const e = sebelah(s, w, 'label40'); e.dataset.base = 'translateY(-50%)'; return e; }), rj = el(s.layer, '<b>Rujukan video ini</b><div><span>Luqman 31:20–21</span><span>Al-Isra’ 17:36</span><span>Al-Bukhari 100</span><span>Muslim 2673</span><span>Muqaddimah Muslim 5</span></div>', 'rujuk40', { top: '560px' }); s.update = t => { const z = pergi(t, C.larut17[0] + .4, .35), R = C.rujuk16, m = 1 - .85 * eio(p(t, R - .05, R + .35)); L.forEach((e, i) => { const [x, y] = letakPx('l', i, 1), T = C.soal16[i]; e.style.left = x + 34 + 'px'; e.style.top = y + 'px'; fx(e, p(t, T, T + .22) * z * m, 0, .9 + .1 * eback(p(t, T, T + .4))); }); fx(rj, p(t, R, R + .22) * z, (1 - eo(p(t, R, R + .5))) * 70, .94 + .06 * eback(p(t, R, R + .5))); [...rj.querySelectorAll('span')].forEach((x, i) => { const T = R + .25 + i * .12; x.style.opacity = p(t, T, T + .2); x.style.transform = `translateX(${(1 - eo(p(t, T, T + .35))) * -30}px)`; }); }; s.start = C.semak16[0]; s.end = C.larut17[0] + .5; }
  { const s = addScene(17), b = baris(s, [['Biar ia berhenti', C.biar17], ['<em>di tangan kita.</em>', at(17, 'di') - .1]], 236, 98, 10); s.update = t => b(t, pergi(t, C.angkat18[0] + .35, .4)); s.end = C.angkat18[0] + .5; }
  { const s = addScene(18), HT = 'Jom sama-sama infaq<br>serendah <em>RM1</em> untuk<br>Masjid Saujana Impian.'; s.t = T_(s, HT, 230, 72, 10); s.ctaT = T_(s, HT, 226, 62, 10);
    s.acct = el(s.layer, QR ? `<div style="font-size:25px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:52px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.12">1209 201 000 4744</div><div style="font-size:25px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>` : '<div class="ruangakaun"></div>', 'card', { left: '160px', right: '160px', top: '1262px', padding: '12px 10px', textAlign: 'center', borderRadius: '34px' });
    s.start = C.masuk18[1] - .3; s.update = t => { const C0 = C.qr; fx(s.t, ...rise(t, C.masuk18[1] - .2, C0 + .1)); fx(s.ctaT, ...rise(t, C0 + .15)); fx(s.acct, ...rise(t, C0 + .75)); }; }
}
// where a place of set L is on the screen: k 0 its middle, 1 its right edge
const letakPx = (n, i, k) => { const x = (URUT.findLast(q => q[0] === 'l' && t_ >= q[3])?.[1] === 16 ? F.l.k16 : F.l.k5)(t_); view(x, 1); const v = F.l.titik(i); v.x += k * CW / 2; return project(v, cam); }; let t_ = 0;
// ======================================================================
// captions
const capEl = document.getElementById('cap'), fadeEl = document.getElementById('fade'); fadeEl.style.background = '#04060f';
// while a panel or the screen carries the spoken words in full, the captions stay off
const CAP_OFF = [[C.kata1[0] - .1, C.ibu1[0]], [at(3, 'ada') - .1, B[4]], [C.jawab9 - .02, B[10]], [C.apa10, B[11]], [at(11, 'Dan') - .1, B[12]], [C.hadis13, B[14]], [C.tanya15, B[16]], [C.soal16[0], C.rujuk16], [C.biar17, B[18]], [C.jom - .1, 999]]; let capIdx = -1;
function updateCaptions(t) {
  let g = -1; for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1], had = cur ? B[cur.k + 1] - .1 : 0, show = cur && !CAP_OFF.some(([a, b]) => t >= a && t < b) && t < cur.e + .7 && t < had && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0; if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  cur.w.forEach((w, i) => capEl.children[i].classList.toggle('on', t >= w[0] - .03)); capEl.style.transform = `translateY(${(1 - clamp((t - cur.s + .05) / .15)) * 12}px)`;
}
function renderAt(t) {
  renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.clear(); t_ = t; gambar(t);
  for (const q of scenes) { const on = t >= q.start && t < q.end; q.layer.style.display = on ? 'block' : 'none'; if (on) q.update(t); }
  updateCaptions(t); fadeEl.style.opacity = p(t, DURATION - .5, DURATION);
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), QR && loadImg('qr', 'qr_phone.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسرﷺ'))]); await document.fonts.ready;
  const cepat = new URLSearchParams(location.search), hanya = cepat.get('set'); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; for (const [n, f] of Object.entries({ a: buildMeja, n: buildMalam, h: buildNikmat, l: buildLampiran, j: buildJalan, k: buildKitab, p: buildPasir, g: buildGelembung, s: buildLaut, c: buildKota, d: buildDewan, m: buildMasjid })) if (!hanya || hanya.includes(n)) f(); buildText(); if (!cepat.has('cepat')) for (const t of [DURATION - 3, C.masuk18[1] + .5, C.masuk18[1] - .4, 198, B[16] + 5, B[16] + .5, B[15] + 8, B[14] + 4, B[13] + 3, B[12] + 5, B[10] + 5, B[9] + 3, B[8] + 3, B[7] + 3, B[5] + 3, B[4] + 7, B[3] + 3, C.masuk3[1] - .4, 8, .5, 0]) renderAt(t);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);
void [end, eback];

if (!new URLSearchParams(location.search).has('render')) window.ready.then(() => {
  const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
});
