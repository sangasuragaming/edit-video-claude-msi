// Tadabbur “Jejak” (Al-Mulk 67:18) — EP48 Masjid Saujana Impian
// A cave with many prints that go in, and none that come out. The glowing print is the only "character": no person is shown.
// Allah, the prophets, the companions and the peoples of the past are not shown in any form. Destruction is seen only after it is over: empty stones, two pieces of land, an empty valley. In the valley there is no print at all.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds). ?qr=1 shows the QR code and account of the series; without it the slot stays empty, as in the storyboard.
import { THREE, W, H, clamp, lerp, p, eio, eo, eback, camera, lights, el, fx, rise, canvasTex, M } from '../../src/lib.js';
import { CAPTIONS, WORDS, SCENES, DURATION } from './captions.js';
import { AYAT } from './ayat.js';
import { layers, chip, title, V, panel } from '../../ep8/src/kit.js';
import { shadows } from '../../ep9/src/props.js';
import { jalur, kubah, suasana } from '../../ep30/src/langit.js';
import { telefonTangan } from '../../ep36/src/benda.js';
import { laluanGua, gurunKata, ZM } from './gua.js';
import { kitabTerbuka } from './kitab.js';
import { laluanPapan, duaTanah, lembahHijr, diLembah, NAMA, TN, KELUAR } from './tinggalan.js';
import { kolamCermin } from './kolam.js';
import { masjidSubuh, TAMBAH } from './masjid.js';

const Q_ = new URLSearchParams(location.search), QR = Q_.has('qr');
const bare = w => w.toLowerCase().replace(/^[“‘"(]+|[”’"),.:;!?…]+$/g, '');
const KATA = k => WORDS.filter(w => w[3] === k);
const find = (k, word, n) => { const q = KATA(k).filter(w => bare(w[2]) === bare(word)); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n]; };
const at = (k, w, n = 0) => find(k, w, n)[0], end = (k, w, n = 0) => find(k, w, n)[1], st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
// every cue of the picture, the words and the sound
const NB = 11, B = [0, 0, ...[...Array(NB - 1)].map((_, i) => (en(i + 1) + st(i + 2)) / 2 + .02), DURATION + 1];
// L[k]: the time in which the picture of babak k comes in. 8 keeps the picture of 7
const L = { 2: [at(2, 'Dalam', 1) - .12, at(2, 'pun', 1) + .10], 3: [en(2) + .10, st(3) - .10], 4: [en(3) + .18, st(4) - .08], 5: [en(4) + .15, st(5) - .12], 6: [en(5) + .10, st(6) + .10], 7: [en(6) + .35, st(7) - .20], 9: [en(8) + .12, st(9) - .06], 10: [en(9) + .12, st(10) - .12], 11: [en(10) + .10, st(11) - .08] };
export const CUE = { B, L,
  tajuk1: at(1, 'Semuanya') - .08, tajuk1b: at(1, 'Tak') - .06, keluar1: at(1, 'keluar') - .06, henti1: end(1, 'keluar') + .10, soal1: at(1, 'awak', 1),
  undur2: st(2) - .30, tajuk2: at(2, 'Jejak') - .06, cukup2: at(2, 'cukup') - .06, kitab2: at(2, 'ada', 1) - .20, tutup2: [at(2, 'tutup') - .16, end(2, 'tutup') + .42], jalan2: at(2, 'jalan') - .20,
  panel3: at(3, 'Dan') - .55,
  nama4: [at(4, 'Aad'), at(4, 'Thamud'), at(4, 'Nuh') - .30, at(4, 'Lut') - .30, at(4, 'penduduk')].map(x => x - .12), kenal4: [at(4, 'Jejak') - .1, at(4, 'mereka', 1) - .05],
  batu5: at(5, 'dihujani') - .10, benam5: at(5, 'dibenamkan') - .10, dua5: at(5, 'Dua') - .25, rujuk5: at(5, 'ayat') - .10, tajuk5: at(5, 'pernah') - .08,
  panel6: at(6, 'Janganlah') - .45, panel6b: at(6, 'baginda', 1) - .42, pantas6: at(6, 'mempercepatkan') - .05, lepas6: end(6, 'itu'),
  tegas7: [at(7, 'dua') - .03, at(7, 'penegasan') + .16], rujuk7: at(7, 'Ibnu') - .1, sebab7: at(7, 'Sebabnya') - .08, dusta7: at(7, 'Mendustakan') - .08,
  kamu8: at(8, 'Allah') - .25, mereka8: [at(8, 'kepada') - .05, at(8, 'mereka', 1) + .1], tanda8: at(8, 'Tanda') - .05, fajar8: at(8, 'Tetapi') + .15, sedar8: at(8, 'sedar') - .1, tajuk8: at(8, 'Allah', 1) - .08,
  datang9: at(9, 'satu') - .1, pusing9: at(9, 'berpatah') - .16, keluar9: at(9, 'Mereka', 1) - .1, panel9: at(9, 'Surah') - .15, baca9: at(9, 'Hanya') - .05,
  cermin10: at(10, 'cermin') - .1, tajuk10: at(10, 'Hari') - .08, air10: at(10, 'satu') - .1, tanya10: at(10, 'tanya') - .08, serupa10: at(10, 'adakah') - .08, patah10: at(10, 'Selagi') - .15,
  sampai11: at(11, 'berpatah') - .1, jom: at(11, 'Jom') - .1, rm: at(11, 'satu') - .05, naik11: at(11, 'ringgit') + .1, qr: en(11) + .35 };
window.CUE = CUE; const C = CUE;
const A_ = '../../assets/img/', canvas = document.getElementById('gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.localClippingEnabled = true;
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
const IMG = {}, loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A_ + file; });
const cam = camera(40), F = {}, DEG = Math.PI / 180, PI = Math.PI; cam.far = 1600;
// view: [camera x y z, look-at x y z, fov, how many px the picture is moved down the screen]
const view = (x, near = .1) => { cam.near = near; cam.up.set(0, 1, 0); cam.position.set(x[0], x[1], x[2]); cam.fov = x[6] ?? 40; cam.setViewOffset(W, H, 0, -(x[7] ?? 0), W, H); cam.lookAt(x[3], x[4], x[5]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
const napas = (x, t, f = 1) => { x[0] += .035 * f * Math.sin(t * .62); x[1] += .028 * f * Math.sin(t * .83 + 1); x[3] += .02 * f * Math.sin(t * .51 + 2); x[4] += .024 * f * Math.sin(t * .71 + 4); return x; };
const noCast = sc => sc.traverse(q => { if (q.isMesh) { const m = [].concat(q.material)[0]; if (m.transparent || q.userData.noCast || m.isMeshBasicMaterial || m.isShaderMaterial) q.castShadow = false; } });
const orb = (az, e, d, q = [0, 0, 0], fov = 36, sh = 0) => [q[0] + Math.sin(az * DEG) * Math.cos(e * DEG) * d, q[1] + Math.sin(e * DEG) * d, q[2] + Math.cos(az * DEG) * Math.cos(e * DEG) * d, ...q, fov, sh];
const SKY = kubah();
const S = {
  // 1: the night of the cave. The moon stands behind the rock, so its shadow lies in front of the door
  gua: suasana({ em: .30, top: 0x050a34, mid: 0x1a2a84, hor: 0x4a50b4, st: 1.1, hs: 0x8c9cff, hg: 0x3a3c86, hi: .88, dc: 0xb4c4ff, di: 2.3, dd: [4, 9.5, -8], n: 34, f: 280, fc: 0x2c3488 }),
  kitab: suasana({ em: .30, top: 0x080c38, mid: 0x1c2068, hor: 0x3c3a8c, st: .9, hs: 0xa8a4f8, hg: 0x504884, hi: .92, dc: 0xffdcb0, di: 1.5, dd: [-4, 9, 4], n: 5.2, f: 17, fc: 0x10143e }),
  ayat: suasana({ em: .34, top: 0x040828, mid: 0x152270, hor: 0x3e46a4, st: 1.3, hs: 0x8492ff, hg: 0x343678, hi: .80, dc: 0xaabaff, di: 1.15, dd: [-5, 9, 5], n: 30, f: 240, fc: 0x283080 }),
  papan: suasana({ em: .30, top: 0x080e44, mid: 0x28328c, hor: 0x7460b4, st: 1.0, hs: 0x98a2ff, hg: 0x46427c, hi: 1.0, dc: 0xbcc6ff, di: 1.7, dd: [-7, 9, 6], n: 34, f: 230, fc: 0x40429a }),
  tanah: suasana({ em: .5, top: 0x0c0f3c, mid: 0x1e1e58, hor: 0x3a2f6c, st: .45, hs: 0xa8a4ec, hg: 0x5c4670, hi: .80, dc: 0xd0c8ff, di: .85, dd: [-5, 9, 6], n: 60, f: 160, fc: 0x241f58 }),
  hijr: suasana({ em: .20, top: 0x2a3488, mid: 0x6c5cb0, hor: 0xd090a0, st: .35, hs: 0xc4bcf8, hg: 0x745c80, hi: 1.12, dc: 0xffd4b8, di: 1.9, dd: [6, 9, 3], n: 24, f: 200, fc: 0xa07ca8 }),
  hijr2: suasana({ em: .18, top: 0x3c4a9c, mid: 0x9474b8, hor: 0xf2ac90, st: .15, hs: 0xd4c8f8, hg: 0x8c7080, hi: 1.30, dc: 0xffdcc0, di: 1.9, dd: [6, 9, 3], n: 30, f: 280, fc: 0xcc98a4 }),
  kata: suasana({ em: .30, top: 0x050a34, mid: 0x18267c, hor: 0x4048a8, st: 1.0, hs: 0x8896ff, hg: 0x36387c, hi: .78, dc: 0xc8ccff, di: 1.5, dd: [-5, 8, 7], n: 26, f: 220, fc: 0x283084 }),
  // the first line of dawn
  fajar: suasana({ em: .20, top: 0x14206c, mid: 0x5a50ac, hor: 0xf09c80, sun: [0, .015, -1], sc: 0xffcc88, sp: .45, sw: 3.4, ray: .2, st: .6, hs: 0xb0b0fa, hg: 0x605488, hi: 1.02, dc: 0xf0d4d8, di: 1.5, dd: [-5, 8, 7], n: 30, f: 260, fc: 0x7c5c9c }),
  subuh: suasana({ em: .17, top: 0x3c62c4, mid: 0xb090d4, hor: 0xffb890, sun: [.05, .05, -1], sc: 0xffe0a0, sp: .5, sw: 3.4, ray: .3, st: .2, hs: 0xd8d8ff, hg: 0xa88c94, hi: 1.55, dc: 0xffdcb4, di: 2.7, dd: [1.6, 7.0, -9], n: 60, f: 360, fc: 0xe4a49c }),
  terang: suasana({ em: .20, top: 0x3c80e0, mid: 0xc0c0f0, hor: 0xffd4b0, sun: [.05, .07, -1], sc: 0xffecc0, sp: .5, sw: 3.4, ray: .35, st: 0, hs: 0xe4e6ff, hg: 0xb09c94, hi: 1.7, dc: 0xffe6c0, di: 2.8, dd: [1.6, 7.0, -9], n: 70, f: 420, fc: 0xf4c8b0 }),
  kolam: suasana({ em: .24, top: 0x3f74d8, mid: 0xc0a0dc, hor: 0xffc49c, sun: [-.16, .10, -1], sc: 0xffe6b4, sp: .5, sw: 3.4, ray: .35, st: .1, hs: 0xdcd8fc, hg: 0xa48c8c, hi: 1.35, dc: 0xffdcb0, di: 2.0, dd: [-6, 6.5, -5], n: 50, f: 300, fc: 0xf0b8a4 }),
  msi: suasana({ top: 0x4a84e0, mid: 0xc8a4d8, hor: 0xffc49c, em: .20, sun: [60, 6, -90], sc: 0xffe6b4, sp: .5, sw: 3.4, ray: .35, st: 0, hs: 0xdcd8fc, hg: 0x9a8a88, hi: .56 * Math.PI, dc: 0xffd8a4, di: .95 * Math.PI, dd: [84, 46, -30], n: 700, f: 1500, fc: 0xf4bca8 }) };
const langit = (s, m, t, aim_) => SKY.set(s.sc, cam, s.L, S[m[0]], S[m[1]], m[2], t, aim_);
// a level along time: keys [t, value], smooth between them
const aras = K => t => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], eio(p(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };
const halus = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
// ---------------------------------------------------------------- two pictures dissolve
const sasaran = (w, h, samples = 4) => { const r = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples }); r.isXRRenderTarget = true; r.texture.colorSpace = THREE.SRGBColorSpace; return r; };
const RT = {}, ke = (rt, f) => { const l = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.clear(); f(); renderer.setRenderTarget(l); };
const QC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), QS = new THREE.Scene(), UL = { a: { value: null }, b: { value: null }, k: { value: 0 }, psr: { value: 0 } }, QMESH = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: UL, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D a, b; uniform float k, psr; varying vec2 v; float hs(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), f.x), f.y); }
    void main(){ vec3 x = min(texture2D(a, v).rgb, 1.), y = min(texture2D(b, v).rgb, 1.); float q = k; if (psr > .5) { float d = 1. / (1.02 - min(v.y, .62)); vec2 g = vec2((v.x - .5) * d * 7., d * 9.); float n = .55 * ns(g * 1.4) + .3 * ns(g * 3.7) + .15 * ns(g * 9.); float s = k * 1.9 - v.y * .95; q = smoothstep(n * .55 - .03, n * .55 + .12, s); } gl_FragColor = vec4(mix(x, y, q), 1.); }` })); QMESH.frustumCulled = false; QS.add(QMESH);
const setBaru = (bina, m, half = 9, map = 2048) => { const s = { sc: new THREE.Scene() }; s.sc.fog = new THREE.Fog(0xffffff, 10, 60); s.L = lights(s.sc, {}); s.g = bina(); s.sc.add(s.g); shadows(s.sc, s.L.dir, half, map); s.L.dir.shadow.normalBias = .04; noCast(s.sc); s.m = [m, m, 0]; s.aim = V(0, 0, 0); s.near = .1; return s; };
const halus2 = (a, b, x) => eio(p(x, a, b));
// windows of the model are one mesh per material: triangles that belong to the same window are found by their nearness, and every window gets its own turn
const UM = { value: 0 }; function tingkapMenyala(q) {
  const bd = V(0, 0, 0), k = V(0, 0, 0); let n = 0; q.children.filter(m => m.name === 'glass').forEach(m => { const P = m.geometry.attributes.position, G = [], id = new Int32Array(P.count / 3); for (let i = 0; i < P.count; i += 3) { bd.set(0, 0, 0); for (let j = 0; j < 3; j++) bd.add(k.fromBufferAttribute(P, i + j)); bd.divideScalar(3); let g = -1; for (let a = G.length - 1; a >= Math.max(0, G.length - 3); a--) if (G[a].c.distanceTo(bd) < 2.6) { g = a; break; } if (g < 0) { g = G.length; G.push({ c: bd.clone(), n: 1 }); } else { G[g].n++; G[g].c.lerp(bd, 1 / G[g].n); } id[i / 3] = g; }
    const U = G.map((g, i) => ({ i, d: Math.hypot(g.c.x + 10, g.c.z - 16) + 2.2 * g.c.y })).sort((a, b) => a.d - b.d), T = new Float32Array(G.length); U.forEach((u, i) => { T[u.i] = i / G.length; }); const at_ = new Float32Array(P.count); for (let i = 0; i < P.count; i++) at_[i] = T[id[Math.floor(i / 3)]]; m.geometry.setAttribute('gilir', new THREE.BufferAttribute(at_, 1)); n += G.length;
    m.material.onBeforeCompile = s => { s.uniforms.uM = UM; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float gilir; varying float vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = gilir;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG; uniform float uM;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat nyl = smoothstep(vG, vG + .05, uM * 1.05); totalEmissiveRadiance += vec3(1., .60, .16) * 1.9 * nyl; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .72, .30), nyl * .8);'); }; m.material.customProgramCacheKey = () => 'tk39'; }); return n;
}

function uiSlot(c, w, h) { // the empty place for the QR code; with ?qr=1 the picture used in the series
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); if (QR) { const i = IMG.qr, k = Math.max(w / i.width, h / i.height); c.imageSmoothingQuality = 'high'; c.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); return; } c.strokeStyle = '#b9b2dc'; c.lineWidth = 16; c.setLineDash([52, 36]); c.beginPath(); c.roundRect(150, 480, 700, 700, 60); c.stroke(); c.setLineDash([]); const q = IMG.logo, z = 640 / q.width; c.drawImage(q, 180, 1330, 640, q.height * z);
}
// Every set has: kam(t, k) camera, kemas(t, k) everything that moves. k is the babak.
// the clock of babak 3: the sky stands still while the verse is on the screen
const bayangLuas = (s, hf, jauh, far) => { s.L.jauh = jauh; Object.assign(s.L.dir.shadow.camera, { near: 1, far }); s.L.dir.shadow.bias = -.0005; void hf; };
// ================================================================ G: the cave (1, the first half of 2, and 9)
function buildG() {
  const s = F.G = setBaru(laluanGua, 'gua', 34, 3072), g = s.g; bayangLuas(s, 34, 70, 170); s.L.dir.shadow.normalBias = .10; s.near = .15; s.aim.set(0, 2, ZM + 12);
  const K1 = jalur([[0, 1.5, 1.05, 27, .2, 1.9, 8, 42, 60], [at(1, 'Depan'), .9, .95, 15, 0, 2.6, -6, 42, 60], [C.tajuk1, .5, .92, 3.5, 0, 3.2, -20, 42, 40], [C.tajuk1b, .25, .90, -5.5, -.1, 3.7, -30, 42, 30], [C.henti1, .15, .90, -9.6, -.3, 4.3, -36, 42, 20], [C.undur2, .15, .90, -9.9, -.3, 4.3, -36, 42, 20], [at(2, 'Kita'), .1, 1.9, -6.0, -.2, 2.7, -34, 42, 20], [C.tajuk2, 0, 3.5, 2.0, 0, .2, -20, 42, 20], [L[2][1] + .2, 0, 4.4, 5.0, 0, -.2, -14, 42, 20]]);
  const K9 = jalur([[L[9][0], .5, 11, 30, 0, 9.2, -30, 42, 20], [at(9, 'tadi'), .3, 11.5, 24, 0, 8.0, -30, 42, 20], [at(9, 'depan'), -.1, 11.5, 11, 0, 4.6, -30, 42, 20], [C.pusing9, -.2, 11.8, 7.5, 0, 3.8, -30, 42, 20], [C.keluar9, -.1, 13, 12, 0, 4.0, -28, 42, 20], [C.panel9 - .2, 0, 18, 18, 0, 10, -28, 42, 40], [C.panel9 + 1.5, 0, 27, 21, 0, 31.5, -40, 42, 150], [L[10][1] + .2, 0, 29, 19, 0, 35.5, -40, 42, 150]]);
  s.kam = (t, k) => napas((k === 1 ? K1 : K9)(t), t, k === 1 ? .5 * (1 - p(t, C.henti1 - .5, C.henti1)) + .5 * p(t, C.undur2, C.undur2 + 1) : .5);
  s.kunci = (t, k) => k;
  // metres along the golden trails at which they reach the door
  const sP = g.je.T.map(q => { let a = 0, z = 1e9; for (let i = 0; i <= 400; i++) { const v = q.c.getPointAt(i / 400); if (v.z < z) { z = v.z; a = i / 400; } } return a * q.L; }), S0 = Math.min(...sP), LJ = Math.max(...g.je.T.map(q => q.L)), DJ = jalur([[C.datang9 - .6, 25], [C.datang9 + .3, 36], [at(9, 'betul-betul'), S0 - 4.0], [C.pusing9 - .25, S0 - 1.2], [C.pusing9 + .9, S0 + 5], [C.keluar9 + .1, S0 + 17], [C.keluar9 + 1.3, S0 + 34], [C.panel9 + 2, S0 + 50], [C.panel9 + 5, LJ + 3]]);
  s.kemas = (t, k) => { g.jm.U.tm.value = g.je.U.tm.value = t; g.jm.atur({ zr: [ZM - 11, ZM + 1.5, 0] }); g.je.atur({ zr: [-1e4, -9999, 1] }); const q = (k === 1 ? K1 : K9)(t);
    g.aw.visible = k !== 1; if (k === 1) { s.m = ['gua', 'gua', 0]; const dg = p(t, C.henti1 - .2, C.henti1 + .6) * (1 - p(t, C.undur2, C.tajuk2)), jl = p(t, C.tajuk2 - .1, C.cukup2 + .3); const buka = at(1, 'pintunya') + .35, u = t < buka ? -1e4 : ((t - buka) * 15) % 66 + 22; g.jm.atur({ depan: t < buka ? lerp(24, 92, (t / buka) ** 1.15) : 1e4, k0: lerp(.66, .36, dg) + .42 * jl, k1: lerp(.70, 0, p(t, C.tajuk1b, C.henti1)) + .5 * jl, gel: u, lebar: 6, jauh: [46, 96] }); g.je.visible = false; g.bl.set(1); g.pc.intensity = 0; g.db.set(t, [0, .2, -14], [34, 2.2, 42], { a: .035 * (1 - dg), s: 3.4, warna: 0x8890d8, laju: .02 }); }
    else { const a = p(t, C.keluar9 - .5, C.panel9 + .9); s.m = ['subuh', 'terang', eio(a)]; g.je.visible = true; g.jm.atur({ depan: 1e4, k0: .30, k1: 0, jauh: [80, 140] }); const d = DJ(t)[0]; g.je.atur({ depan: d, k0: .92, k1: .5, gel: -1e4, jauh: [90, 160], bekas: .92 }); g.aw.position.x = .5 * (t - L[9][0]); g.bl.set(0); const v = g.je.T[2].c.getPointAt(clamp(d / g.je.T[2].L)); g.pc.position.set(v.x, 1.4, v.z); g.pc.intensity = 7 * p(t, C.datang9 - .6, C.datang9) * (1 - p(t, C.panel9, C.panel9 + 1)); g.db.set(t, [0, .3, -10], [34, 3, 42], { a: .05, s: 3.4, warna: 0xffd0a0, laju: .02 }); }
    void q; };
}
// ================================================================ B: the open book (2)
function buildB() {
  const s = F.B = setBaru(kitabTerbuka, 'kitab', 3.4, 2048), g = s.g; s.L.jauh = 12; s.L.dir.shadow.normalBias = .02; s.near = .05;
  const KM = jalur([[L[2][0], .15, 5.6, 5.1, 0, .05, -.05, 36, 30], [C.kitab2, .1, 5.3, 4.7, 0, .05, 0, 36, 30], [at(2, 'sebelum'), -.05, 5.0, 4.2, 0, .05, .02, 36, 20], [C.tutup2[0], -.05, 5.0, 4.2, -.06, .05, 0, 36, 20], [C.tutup2[1], -.15, 4.5, 4.1, -.35, .05, 0, 36, 20], [C.jalan2 + .2, -.3, 3.9, 4.7, -.4, .35, -.3, 36, 0], [L[3][1] + .2, -.6, 3.1, 6.1, -.4, 3.4, -3, 36, 0]]); s.kam = t => napas(KM(t), t, .25);
  s.kunci = t => p(t, ...C.tutup2); s.kemas = t => { s.m = ['kitab', 'kitab', 0]; const u = p(t, ...C.tutup2); g.set(t - C.kitab2, u * u * (3 - 2 * u), t); };
}
// ================================================================ L: the open desert at night: the sky for the verse (3), and the words that stand (7, 8)
function buildL() {
  const s = F.L = setBaru(gurunKata, 'ayat', 13, 2048), g = s.g; bayangLuas(s, 13, 30, 80); s.near = .1; s.aim.set(0, 1, 0);
  const K3 = jalur([[L[3][0], 0, 2.0, 12, 0, 7.5, -16, 40, 0], [C.panel3, 0, 2.0, 11.4, 0, 8.0, -16, 40, 0], [L[4][1] + .2, 0, 2.1, 10.4, 0, 8.3, -16, 40, 0]]);
  const K7 = jalur([[L[7][0], .9, 2.2, 12.4, 0, 2.2, 0, 40, 60], [C.tegas7[0], .5, 2.1, 10.9, 0, 2.15, 0, 40, 25], [C.rujuk7, -.3, 2.0, 10.5, 0, 2.15, 0, 40, 25], [C.sebab7 - .4, -.6, 2.0, 10.3, 0, 2.15, 0, 40, 40], [C.sebab7 + .5, -.7, 2.0, 10.2, 0, 2.15, 0, 40, 165], [en(7) + .2, -.5, 2.0, 9.9, 0, 2.15, 0, 40, 170], [C.kamu8 - .2, 0, 2.0, 10.8, 0, 2.3, 0, 40, 60], [C.mereka8[0], .1, 2.1, 10.5, 0, 2.3, 0, 40, 60], [C.tanda8, 0, 2.3, 9.4, 0, 2.5, -8, 40, 40], [C.fajar8 + .6, 0, 2.3, 8.4, 0, 2.7, -14, 40, 60], [C.tajuk8, 0, 2.3, 6.2, 0, 2.6, -14, 40, 60], [L[9][1] + .2, 0, 2.4, 5.0, 0, 2.6, -14, 40, 60]]);
  s.kam = (t, k) => k === 3 ? K3(t) : napas(K7(t), t, .4);
  const KP = g.w.keping, lam = KP.filter(q => q.h === 'ل'), qad = KP.filter(q => q.h === 'ق' || q.h === 'د'), SW = 2.25, YW = 1.55; g.w.scale.setScalar(SW); g.w.position.set(0, YW, 0);
  const tengah = L_ => { const bb = new THREE.Box3(); L_.forEach(q => bb.union(q.geometry.boundingBox.clone().translate(V(q.rumah.x, q.rumah.y, 0)))); return bb; }, bl = tengah(lam), bw = tengah(KP), xl = SW * (bl.min.x + bl.max.x) / 2, xq = SW * bw.min.x; g.ks.forEach((o, i) => { const [a, b] = i ? [xq + .06, xl - .46] : [xl - .24, xl + .40]; o.x = (a + b) / 2; o.lb = b - a; }); /* right: under the lam. Left: under qad */ const YK = YW + SW * bw.min.y - .30;
  const em0 = new THREE.Color(0x8a4c04), em1 = new THREE.Color(0xd07808), pth = new THREE.Color(0xffffff), ems = new THREE.Color(0xffc24a), ung = new THREE.Color(0xaab4f0), c = new THREE.Color();
  s.kunci = (t, k) => k === 3 ? 3 : t; s.kemas = (t, k) => { const a8 = p(t, C.kamu8 - .8, C.kamu8 - .2), fj = eio(p(t, C.fajar8, C.fajar8 + 3.2)); s.m = k === 3 ? ['ayat', 'ayat', 0] : ['kata', 'fajar', .92 * fj]; s.mt = k === 3 ? L[3][1] : undefined; g.db.visible = k !== 3; g.db.set(t, [0, .1, -6], [30, 1.6, 30], { a: .035, s: 2.6, warna: 0xa098d8, laju: .03 });
    // the word of emphasis
    const ada = k !== 3, hl = eio(p(t, en(7) + .15, st(8) + .45)); g.w.visible = ada && hl < .999; g.w.position.set(0, YW + .05 * Math.sin(t * .7), -9 * hl); g.w.scale.setScalar(SW * (1 - hl * .85)); const du = C.tegas7.map(T => t < T ? 0 : Math.exp(-(t - T) * 2.6)), nl = C.tegas7.map(T => p(t, T, T + .12)); const pd = 1 - .45 * p(t, C.sebab7, C.sebab7 + .5) + .45 * p(t, C.dusta7, C.dusta7 + .3);
    KP.forEach(q => { const i = lam.includes(q) ? 0 : qad.includes(q) ? 1 : -1, u = i < 0 ? 0 : nl[i] * .30 + du[i] * .9; q.material.emissive.copy(em0).lerp(em1, clamp(u)).multiplyScalar(pd); q.position.y = q.rumah.y + (i < 0 ? 0 : .035 * du[i] * Math.sin((t - C.tegas7[i]) * 16)); });
    g.ks.forEach((o, i) => { const T = C.tegas7[i], u = p(t, T - .16, T), lp = (1 - u) * .9, on = ada && t > T - .16 && hl < .98; o.visible = on; if (!on) return; const kk = (1 - hl); o.position.set(o.x, YK + lp - .07 * du[i] * Math.cos((t - T) * 20), .1); o.b.scale.set(o.lb * (.4 + .6 * u), 1 + .5 * du[i], 1); o.b.material.transparent = true; o.b.material.opacity = kk * (t > T ? 1 : .4); o.h.forEach((h, j) => { h.position.x = (j - 1) * o.lb * .30; h.scale.set(o.lb * (1.1 + 1.0 * du[i]), .9 + 1.8 * du[i], 1); h.material.opacity = kk * (.34 + .55 * du[i]) * u; }); }); g.pl.position.set(0, 1.0, 1.8); g.pl.intensity = ada ? (2.2 * (nl[0] + nl[1]) * .5 + 5 * (du[0] + du[1])) * (1 - hl) : 0;
    // "kamu" stands near; it goes away from us, and there, far, it is "mereka"
    const [m0, m1] = C.mereka8, jr = p(t, m0, m1 + .5), e = eio(jr), gt = eo(p(t, m1 - .2, m1 + .5)), nk = eo(p(t, C.kamu8, C.kamu8 + .6)), SK = .80, zk = lerp(0, -14, e), yk = lerp(2.7, 4.1, e); g.kamu.visible = ada && t > C.kamu8 && gt < .999; g.mereka.visible = ada && gt > .001; g.kamu.position.set(0, yk - (1 - nk) * 1.2, zk); g.kamu.scale.set(SK, SK * Math.max(.001, nk) * (1 - gt) + .0001, SK); g.mereka.position.set(0, 4.1, -14); g.mereka.scale.set(1.12, 1.12 * gt + .0001, 1.12);
    const sd = eio(p(t, C.sedar8, C.sedar8 + 1.2)); g.kamu.keping.forEach(q => { q.material.color.copy(pth).lerp(ung, e); q.material.emissive.setHex(0x6a6ea8).multiplyScalar(1 - .5 * e); }); g.mereka.keping.forEach((q, i) => { const u = eio(p(t, C.sedar8 + i * .08, C.sedar8 + i * .08 + .9)); q.material.color.copy(ung).multiplyScalar(.9).lerp(ems, u); q.material.emissive.setHex(0x4450b0).lerp(c.setHex(0x8a4c04), u); }); void sd; void a8;
    // the light on the horizon
    const gy = 1 + .04 * Math.sin(t * 1.3); g.fj[0].position.set(0, 1.5, -150); g.fj[0].scale.set(170 * (.3 + .7 * fj), 26 * gy * fj + .01, 1); g.fj[0].material.opacity = ada ? .55 * fj : 0; g.fj[1].position.set(0, .8, -150); g.fj[1].scale.set(120 * (.2 + .8 * fj), 5.5 * fj + .01, 1); g.fj[1].material.opacity = ada ? .9 * fj : 0; };
}
// ================================================================ P: five stones, and the prints that they knew (4)
function buildP() {
  const s = F.P = setBaru(laluanPapan, 'papan', 20, 3072), g = s.g; bayangLuas(s, 20, 50, 120); s.L.dir.shadow.normalBias = .07; s.near = .3; s.aim.set(0, 3, -7); const [a, b, c, d, e] = C.nama4, N = C.nama4;
  const KM = jalur([[L[4][0], .9, 4.2, 29, 0, 4.0, 0, 44, 0], [a, .6, 4.9, 26.2, 0, 4.2, 0, 44, 0], [c, .1, 5.6, 24.9, 0, 4.4, 0, 44, 0], [e, -.1, 6.0, 24.2, 0, 4.6, 0, 44, 0], [C.kenal4[1], 0, 6.1, 23.6, 0, 4.5, 0, 44, 0], [L[5][1] + .2, 0, 6.2, 23.0, 0, 4.5, 0, 44, 0]]); s.kam = t => napas(KM(t), t, .5);
  s.kunci = t => N.map(T => p(t, T - .55, T + .25)).join(); s.kemas = t => { s.m = ['papan', 'papan', 0]; const kn = eio(p(t, ...C.kenal4)); g.set(N.map(T => eo(p(t, T - .55, T + .25))), N.map((T, i) => p(t, T, T + .2) * lerp(1, .55, p(t, (N[i + 1] ?? 1e9), (N[i + 1] ?? 1e9) + .5))), t, N.map((T, i) => p(t, T, T + .25) * (1 - eio(p(t, N[i + 1] ?? 1e9, (N[i + 1] ?? 1e9) + .45))))); g.jk.atur({ depan: 1e4, k0: .34 + .55 * kn, k1: 1.1 * p(t, ...C.kenal4), gel: lerp(2, 50, p(t, C.kenal4[0], C.kenal4[1] + .9)), lebar: 5, jauh: [60, 110], tm: t }); g.db.set(t, [0, .2, -6], [34, 2.2, 40], { a: .05, s: 3.2, warna: 0xa898d0, laju: .03 }); };
}
// ================================================================ T: two pieces of land (5)
function buildT() {
  const s = F.T = setBaru(duaTanah, 'tanah', 12, 3072), g = s.g; bayangLuas(s, 12, 30, 70); s.L.dir.shadow.normalBias = .04; s.near = .3; const J = TN.jarak;
  const KM = jalur([[L[5][0], -J - .5, 9.5, 15.5, -J, -.3, -.3, 40, 30], [C.batu5, -J - .2, 8.8, 14.4, -J, -.3, -.2, 40, 30], [C.benam5 - .9, -J + .3, 8.2, 13.2, -J, -.3, 0, 40, 30], [C.benam5 + .1, J - .2, 10.2, 13.4, J, -.5, 0, 40, 30], [C.dua5, J, 9.8, 12.4, J, -.5, .1, 40, 30], [C.dua5 + 1.2, .3, 27.4, 36.7, 0, -.9, 0, 40, 30], [L[6][1] + .2, 0, 26.6, 35.6, 0, -.9, 0, 40, 30]]); s.kam = t => napas(KM(t), t, .4);
  s.kunci = () => 1; s.kemas = t => { s.m = ['tanah', 'tanah', 0]; const d = .25 * p(t, C.dua5, C.dua5 + .6); g.set(t, eio(p(t, C.batu5, C.batu5 + .8)) * (1 - .55 * p(t, C.benam5 - .6, C.benam5)) + d + .3 * p(t, C.dua5, C.dua5 + .6), eio(p(t, C.benam5, C.benam5 + .8)) * (1 + d)); };
}
// ================================================================ H: the valley of Al-Hijr (6). No print and no person: only the eye that passes, slowly, then in a hurry
function buildH() {
  const s = F.H = setBaru(lembahHijr, 'hijr', 24, 3072), g = s.g; bayangLuas(s, 24, 60, 140); s.L.dir.shadow.normalBias = .09; s.near = .2;
  const Z = jalur([[L[6][0], 33], [st(6), 31], [C.panel6, 20], [C.panel6b, -2], [C.pantas6, -6], [C.pantas6 + .9, -24], [C.pantas6 + 2.3, -98], [C.lepas6, KELUAR - 14], [L[7][1] + .3, KELUAR - 34]]);
  s.kam = t => { const z = Z(t)[0], v = p(t, C.pantas6 - .2, C.pantas6 + .5) * (1 - p(t, C.lepas6 - .3, C.lepas6 + .5)), y = lerp(2.4, 3.0, v), a = Math.min(18, 14 + 6 * v), lx = diLembah(z - a) * .9, pn = p(t, C.panel6 - .6, C.panel6 + .4), lp = eio(p(t, C.lepas6 - .6, C.lepas6 + 1.1)); return napas([diLembah(z) + .5, y + 2.2 * lp, z, lx, lerp(lerp(3.6, 2.4, pn), 3.0, v) + 2.6 * lp, z - a, 44 + 15 * v, lerp(30, 300, eio(pn))], t, .6 + .8 * v); };
  s.kemas = t => { const z = Z(t)[0], lp = eio(p(t, C.pantas6 + 1.2, C.lepas6)); s.m = ['hijr', 'hijr2', lp]; s.aim.set(diLembah(z - 14), 0, z - 16); const v = p(t, C.pantas6 - .05, C.pantas6 + .6) * (1 - p(t, C.lepas6 - .5, C.lepas6)); g.laju(v, z, t); g.db.set(t, [diLembah(z - 12), .1, z - 14], [14, 2, 22], { a: .07 * (1 - .4 * v), s: 2.6, warna: 0xe0b8a0, laju: .04 }); };
}
// ================================================================ K: the water that mirrors (10)
function buildK() {
  const s = F.K = setBaru(kolamCermin, 'kolam', 13, 2048), g = s.g; bayangLuas(s, 13, 30, 80); s.L.dir.shadow.normalBias = .05; s.near = .15; s.aim.set(0, 0, -1); g.ku.forEach((q, i) => q.set(1, i));
  const KM = jalur([[L[10][0], 2.0, 3.0, 15.5, .4, 1.5, -4, 40, 0], [C.cermin10, .9, 3.3, 11.6, 0, -.2, -2, 40, 0], [C.tajuk10, .6, 3.25, 11.0, 0, -.25, -2, 40, 0], [C.tanya10, .2, 3.3, 9.8, 0, -.45, -1.6, 40, 0], [at(10, 'serupa', 1), 0, 3.7, 8.9, 0, -.7, -.9, 40, 0], [C.patah10 - .6, -.1, 4.1, 8.8, -.15, -.9, -.2, 40, 0], [C.patah10 + 1.4, -.5, 4.7, 11.2, -.4, -.7, .4, 40, 0], [L[11][1] + .2, -.7, 5.2, 14.0, -.5, -.3, .4, 40, 0]]); s.kam = t => napas(KM(t), t, .4);
  const Ld = g.jd.T[0].L, D = jalur([[L[10][0] - .2, Ld * .30], [C.cermin10 - .1, Ld + .3], [C.cermin10 + 1, Ld + 1]]), Lp = g.jp.T[0].L, P = jalur([[C.patah10, 0], [C.patah10 + .9, 2.2], [L[11][1], Lp * .98]]); g.ps.atur({ k1: 0 });
  s.kemas = t => { s.m = ['kolam', 'kolam', 0]; [g.jb, g.jd, g.ps, g.jp].forEach(q => { q.U.tm.value = t; }); g.ku.forEach((q, i) => q.set(1, t + i)); const br = p(t, C.patah10 - .1, C.patah10 + .8), ds = D(t)[0]; g.jd.atur({ depan: ds, k0: lerp(.95, .30, p(t, C.cermin10 + .5, C.cermin10 + 2.5)), k1: .4, jauh: [60, 120] }); const ps = p(t, C.cermin10 - .05, C.cermin10 + .15), dy = p(t, C.serupa10, C.serupa10 + .6); g.ps.atur({ depan: ps > 0 ? 1e4 : -1, k0: (1.0 + .35 * dy * (.5 + .5 * Math.sin(t * 2.6))) * ps * (1 - .75 * br) }); g.jp.atur({ depan: t < C.patah10 ? -1 : P(t)[0], k0: 1.0, k1: .5, bekas: .92 });
    // the pale prints in the water: they come with "satu kisah umat terdahulu", and go out when the one at the edge turns back
    const ab = jalur([[C.air10 - .1, 0], [C.air10 + 2.2, 13], [C.air10 + 30, 14]])(t)[0]; g.jb.atur({ depan: t < C.air10 ? -1 : ab, k0: .62 * (1 - br), k1: .5 * (1 - br), bekas: .18 * (1 - br), jauh: [40, 90] }); g.jb.visible = t > C.air10 - .2 && br < .99; g.U.tm.value = t; g.U.riak.value = lerp(1.9, .34, eio(p(t, L[10][1], C.cermin10 + .5))); const T = t < C.patah10 ? C.cermin10 : C.patah10; g.U.cin.value.set(0, 2.1, (t - T) * 2.2, t < T ? 0 : .55 * Math.exp(-(t - T) * .8)); const v = t < C.patah10 ? [0, 3.0] : (() => { const q = g.jp.T[0].c.getPointAt(clamp(P(t)[0] / Lp)); return [q.x, q.z]; })(); g.pc.position.set(v[0], .9, v[1]); g.pc.intensity = 2.4 * br; g.db.set(t, [0, .2, 0], [18, 2, 16], { a: .04, s: 2.4, warna: 0xffd8b0, laju: .02 }); };
  s.sebelum = t => { g.cermin(renderer, s.sc, cam, SKY); };
}
// ================================================================ M: Masjid Saujana Impian at dawn (11)
function buildM() {
  const s = F.M = setBaru(masjidSubuh, 'msi', 150, 4096), g = s.g, d = s.L.dir; s.L.jauh = 220; Object.assign(d.shadow.camera, { near: 10, far: 520 }); d.shadow.bias = -.0006; d.shadow.normalBias = .12; s.near = 2; tingkapMenyala(g.q); s.sc.fog.color.set(0xffffff);
  const KM = jalur([[L[11][0], -54, 15, 150, -18, 3, 30, 38, 40], [C.sampai11, -49, 18, 138, -10, 4, 14, 38, 40], [C.jom, -52, 25, 146, -8, 5, 10, 38, 40], [C.rm, -66, 42, 184, -8, 2, 10, 37, 0], [C.naik11 + .9, -84, 60, 232, -8, 0, 8, 37, -150], [C.qr, -88, 64, 242, -7, -1, 8, 37, -170], [C.qr + 1.1, -90, 66, 246, -6, -6, 8, 37, 690], [DURATION + 1, -98, 66, 240, -6, -6, 8, 37, 690]]); s.kam = t => napas(KM(t), t, .6);
  const LJ = Math.max(...g.je.T.map(q => q.L)) + 3, D = jalur([[L[11][0], 52 + TAMBAH], [C.sampai11, 92 + TAMBAH], [end(11, 'balik') + .5, LJ], [end(11, 'balik') + 2, LJ + 2]]), T0 = end(11, 'balik') - .25, T1 = C.qr - .1;
  // the phone stands in front of the picture, in a scene of its own. No hand: in this episode nobody is shown
  const f = s.fs = new THREE.Scene(); f.add(new THREE.HemisphereLight(0xe0e4ff, 0x8a78a8, 1.7)); const fl = new THREE.DirectionalLight(0xffe4c4, 2.0); fl.position.set(-4, 7, 8); f.add(fl, fl.target); s.tf = telefonTangan(); s.tf.lukis('slot', uiSlot); s.tf.children[1].visible = false; f.add(s.tf);
  s.dm = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, map: canvasTex(8, 512, (c, w, h) => { const q_ = c.createLinearGradient(0, 0, 0, h); q_.addColorStop(0, 'rgba(18,26,92,.95)'); q_.addColorStop(.56, 'rgba(18,24,86,.88)'); q_.addColorStop(.66, 'rgba(18,24,84,.52)'); q_.addColorStop(.76, 'rgba(18,22,80,0)'); c.fillStyle = q_; c.fillRect(0, 0, w, h); }) })); s.dm.position.z = -4; f.add(s.dm);
  const TP = jalur([[C.naik11 - .1, .30, -4.6, .92, -.45, .10], [C.naik11 + 1.1, .16, -1.34, .92, -.20, .05], [C.qr - .1, .10, -1.12, .96, -.12, .03], [C.qr + 1.0, 0, .315, 1.0, 0, 0], [DURATION + 1, 0, .315, 1.005, 0, 0]]); // [t, x, y, scale, turn y, turn z] of the phone
  s.kunci = () => 1; s.kemas = t => { s.m = ['msi', 'msi', 0]; g.aw.position.x = 1.2 * (t - L[11][0]); g.je.atur({ depan: D(t)[0], k0: .95, k1: .45, bekas: .9, tm: t }); const ny = p(t, T0, T1); UM.value = ny; g.lp.forEach((q_, i) => { const u = p(ny, (i + .1) / (g.lp.length + 1), (i + 1.4) / (g.lp.length + 1)); q_.material.opacity = .80 * eback(u); q_.scale.setScalar(12 * (1 + .4 * Math.exp(-(((u - .7) / .2) ** 2)))); }); const a = p(t, end(11, 'balik') - .2, end(11, 'balik') + .8); g.ph.material.opacity = .5 * a; g.ph.scale.setScalar(18 + 10 * a); };
  s.depan = t => { if (t < C.naik11 - .05) return; renderer.clearDepth(); view([0, 0, 10, 0, 0, 0, 30, 0], .1); const a = TP(t), tn = 1 - eio(p(t, C.qr + .3, C.qr + 1.1)); s.tf.position.set(a[0], a[1] + .025 * Math.sin(t * 1.1) * tn, 0); s.tf.scale.setScalar(a[2]); s.tf.rotation.set(-.10 * tn, a[3], a[4]); s.dm.material.opacity = eio(p(t, C.qr, C.qr + .7)); renderer.render(f, cam); };
}
// ================================================================ the order of the pictures: [set, babak, from, to]
const URUT = [['G', 1], ['B', 2, ...L[2]], ['L', 3, ...L[3]], ['P', 4, ...L[4]], ['T', 5, ...L[5]], ['H', 6, ...L[6], 'pasir'], ['L', 7, ...L[7]], ['G', 9, ...L[9]], ['K', 10, ...L[10]], ['M', 11, ...L[11]]];
// kunci(t, k): what the shadows of a set depend on. While it stays the same the shadow map is kept
const lukis = (q, t) => { const s = F[q[0]], k = s.kam(t, q[1]); view(k, s.near); s.mt = undefined; s.kemas(t, q[1]); SKY.visible = true; langit(s, s.m, s.mt ?? t, s.aim); const kb = s.kunci?.(t, q[1]); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = kb === undefined || kb !== s.kb; s.kb = kb; if (s.sebelum) s.sebelum(t); renderer.render(s.sc, cam); if (s.depan) s.depan(t); };
function gambar(t) {
  let i = 0; while (i < URUT.length - 1 && t >= URUT[i + 1][2]) i++; const q = URUT[i]; if (i === 0 || t >= q[3]) return lukis(q, t);
  RT.a ??= sasaran(W, H); RT.b ??= sasaran(W, H); const k = p(t, q[2], q[3]); ke(RT.a, () => lukis(URUT[i - 1], t)); ke(RT.b, () => lukis(q, t)); renderer.clear(); UL.a.value = RT.a.texture; UL.b.value = RT.b.texture; UL.psr.value = q[4] ? 1 : 0; UL.k.value = q[4] ? k : k * k * (3 - 2 * k); renderer.render(QS, QC);
}
const BINA = { G: buildG, B: buildB, L: buildL, P: buildP, T: buildT, H: buildH, K: buildK, M: buildM };
const scenes = [], NAVY = '10,12,40', PAUSA = /[\u06D6-\u06DB]/g;
function addScene(k, a = B[k], b = B[k + 1]) { const s = { k, start: a, end: b }; s.layer = el(layers, '', 'layer'); scenes.push(s); s.update = () => {}; return s; }
const shade = (e, c = NAVY) => { e.style.textShadow = `0 4px 0 rgba(${c},.75), 0 0 18px rgba(${c},.55), 0 6px 30px rgba(${c},.9)`; e.style.webkitTextStroke = `8px rgba(${c},.85)`; e.style.paintOrder = 'stroke fill'; return e; };
const cp = (s, txt, top, size = 42) => { const e = chip(s.layer, txt, top); e.style.fontSize = size + 'px'; return e; };
const nyala = (q, u, t, sisa = 0) => { const n = .78 + .22 * Math.sin(t * 2.4), w = Math.max(u, sisa); q.style.color = `rgb(255,${Math.round(lerp(255, 200, w))},${Math.round(lerp(255, 69, w))})`; q.style.textShadow = u > .01 ? `0 0 ${34 * u * n}px rgba(255,190,60,.95), 0 0 ${70 * u * n}px rgba(255,170,40,.65)` : 'none'; };
// the pause marks of the mushaf stand on a narrow space after the word: above the vowels of the last letter they would climb into the line before
const waqaf = L => L.forEach(q => { const m = q.textContent.match(PAUSA); if (m) q.innerHTML = q.textContent.replace(PAUSA, '') + `<i class="wq">\u00a0${m.join('')}</i>`; });
// verses on the series panel, their reference on a chip above. rows: [words, number][]; hl: [row, word from, word to, time]; mk: [html, time]
function ayat(s, rows, ref, top, size, hl, mk, { lh = 1.95, mkSize = 41, pt = 50, refSize = 42 } = {}) { const ch = cp(s, ref, top, refSize), q = panel(s, rows, top + 98, [], mk.map(([h, T]) => [h.replace(/[^\s<>]+-[^\s<>]+/g, '<i class="nb">$&</i>'), T]), size), e = q.e; Object.assign(e.style, { boxSizing: 'border-box', padding: `${pt}px 34px 24px` }); const ay = [...e.querySelectorAll('.ay')]; ay.forEach(a => { a.style.lineHeight = lh; a.lang = 'ar'; }); e.querySelector('hr').style.cssText = 'width:80%;margin:12px auto 18px'; e.querySelector('.mk').style.fontSize = mkSize + 'px'; el(e, 'Terjemahan Basmeih', 'tj'); waqaf(ay.flatMap(a => [...a.querySelectorAll('span:not(.no)')])); const w = ay.map(a => [...a.querySelectorAll('span:not(.no)')]);
  return { e, ch, w, upd: (t, a, z, aCh = a + .15) => { const k = eo(p(t, a, a + .6)); fx(e, p(t, a, a + .3) * z, (1 - k) * 60); fx(ch, p(t, aCh, aCh + .3) * z); q.upd(t); hl.forEach(([r, i0, i1, T0, T1 = 1e9, T2 = 1e9]) => { const u = Math.max(eio(p(t, T0, T0 + .4)) * (1 - eio(p(t, T1, T1 + .4))), eio(p(t, T2, T2 + .4))), sisa = p(t, T0, T0 + .4); for (let i = i0; i <= i1; i++) nyala(w[r][i], u, t, .28 * sisa); }); } }; }
// a hadith on the same panel, without "Terjemahan Basmeih". HT: [word from, word to, time]
function hadis(s, HD, MK, HT, ref, top, size, mkSize = 46, pt = 26) { const ch = cp(s, ref, top, 42), e = el(s.layer, `<div class="hd" lang="ar">${HD.map(w => `<span>${w}</span>`).join(' ')}</div><hr><div class="mk">${MK.map(x => `<span>${x[0]}</span>`).join(' ')}</div>`, 'ayp', { top: top + 98 + 'px', boxSizing: 'border-box', padding: `${pt}px 34px 34px` }), hd = [...e.querySelectorAll('.hd span')], mk = [...e.querySelectorAll('.mk span')]; e.querySelector('.hd').style.cssText += `font-size:${size}px;line-height:1.72`; e.querySelector('.mk').style.fontSize = mkSize + 'px'; e.querySelector('hr').style.cssText = 'width:80%;margin:10px auto 20px';
  return (t, T, z) => { fx(e, p(t, T, T + .3) * z, (1 - eo(p(t, T, T + .6))) * 60); muncul(ch, t, T + .15, z); HT.forEach(([i0, i1, a]) => { for (let i = i0; i <= i1; i++) nyala(hd[i], eio(p(t, a, a + .4)), t, .28 * p(t, a, a + .4)); }); mk.forEach((x, i) => { const on = t >= MK[i][1], cur = on && (i === MK.length - 1 || t < MK[i + 1][1]); x.style.color = cur ? '#ffd977' : on ? '#ffffff' : ''; }); }; }
const pergi = (t, T, d = .24) => 1 - p(t, T - d, T);
const T_ = (s, html, top, size, m = 24) => { const e = shade(title(s.layer, html, top, size)); e.style.left = e.style.right = m + 'px'; return e; };
// lines that come one after another: parts [html, time]; earlier lines stay
const baris = (s, parts, top, size, m) => { const e = T_(s, parts.map(x => `<span style="display:block">${x[0]}</span>`).join(''), top, size, m), c = [...e.children]; return (t, z) => { fx(e, z); c.forEach((q, i) => { const T = parts[i][1], o = p(t, T, T + .22); q.style.opacity = o; q.style.transform = `translateY(${(1 - eo(p(t, T, T + .4))) * 34}px)`; }); }; };
const muncul = (e, t, T, z = 1, dy = 34) => fx(e, p(t, T, T + .22) * z, (1 - eo(p(t, T, T + .42))) * dy);
const letus = (e, t, T, z = 1) => fx(e, p(t, T, T + .18) * z, 0, .8 + .2 * eback(p(t, T, T + .4)));

const nw = s => s.replace(/[^\s<>“”]+-[^\s<>“”,.]+[,.]?/g, '<i class="nb">$&</i>');
const T = (k, w, n = 0) => at(k, w, n) - .05;
function buildText() {
  const TP = 236;
  { const s = addScene(1), a = T_(s, 'Semua masuk.', 240, 112, 6), b = T_(s, 'Tak ada yang<br><em>keluar.</em>', 384, 104, 6), q = b.querySelector('em'); q.style.cssText += 'display:inline-block;font-size:150px;line-height:1.08'; s.update = t => { const z = pergi(t, C.soal1 - .10, .35); muncul(a, t, C.tajuk1, z); muncul(b, t, C.tajuk1b, z); fx(q, p(t, C.keluar1, C.keluar1 + .14), 0, .80 + .20 * eback(p(t, C.keluar1, C.keluar1 + .42))); }; }
  { const s = addScene(2), e = T_(s, 'Jejak dah<br><em>cukup.</em>', 250, 128, 6), q = e.querySelector('em'); q.style.cssText += 'display:inline-block;font-size:170px;line-height:1.06'; s.update = t => { const z = pergi(t, L[2][0] + .45, .35); muncul(e, t, C.tajuk2, z); fx(q, p(t, C.cukup2, C.cukup2 + .14), 0, .80 + .20 * eback(p(t, C.cukup2, C.cukup2 + .42))); }; }
  // 67:18, line by line
  { const s = addScene(3), A = AYAT['67:18'], w = (...a) => T(3, ...a), ay_ = ayat(s, [[A.slice(0, 3), null], [A.slice(3, 5), null], [A.slice(5), 18]], 'Al-Mulk 67:18', TP, 104, [[0, 0, 0, w('Dan')], [0, 1, 1, w('mendustakan')], [0, 2, 2, w('orang-orang')], [1, 0, 1, w('terdahulu')], [2, 0, 1, w('perhatikanlah')], [2, 2, 2, w('kemurkaan-Ku')]], [['“Dan demi sesungguhnya!', w('Dan')], [nw('orang-orang (kafir) yang terdahulu daripada mereka'), w('orang-orang')], [nw('telah mendustakan (rasul-rasulnya lalu mereka dibinasakan);'), w('telah')], ['dengan yang demikian, (perhatikanlah)', w('dengan')], ['bagaimana buruknya kesan kemurkaanKu.”', w('bagaimana')]], { lh: 1.72, mkSize: 47, pt: 30 }); s.update = t => ay_.upd(t, C.panel3, pergi(t, L[4][0] + .30, .35)); s.end = B[4] + .4; }
  { const s = addScene(4), c = cp(s, 'Sumber: Ibnu Asyur, 29/36', TP, 40); s.update = t => muncul(c, t, at(4, 'Ibnu') - .1, pergi(t, L[5][0] + .2, .3)); }
  { const s = addScene(5), e = T_(s, 'Pernah <em>berlaku.</em>', 250, 118, 4), q = e.querySelector('em'), c = cp(s, 'Ayat 16–17', 420, 42); q.style.display = 'inline-block'; s.start = L[5][0]; s.update = t => { const z = pergi(t, L[6][0] + .35, .3), T0 = at(5, 'berlaku') - .06; muncul(c, t, C.rujuk5, z); muncul(e, t, C.tajuk5, z); fx(q, p(t, T0, T0 + .14), 0, .82 + .18 * eback(p(t, T0, T0 + .42))); }; s.end = B[6] + .3; }
  { const s = addScene(6), w = (...a) => T(6, ...a), g1 = el(s.layer, '', 'abs', { inset: '0' }), h = hadis({ layer: g1 }, 'لاَ تَدْخُلُوا عَلَى هَؤُلاَءِ الْمُعَذَّبِينَ إِلاَّ أَنْ تَكُونُوا بَاكِينَ، فَإِنْ لَمْ تَكُونُوا بَاكِينَ فَلاَ تَدْخُلُوا عَلَيْهِمْ، لاَ يُصِيبُكُمْ مَا أَصَابَهُمْ'.split(' '), [['“Janganlah kamu memasuki tempat yang penghuninya diseksa', w('Janganlah')], ['kecuali dalam keadaan kamu menangis.', w('kecuali')], ['Jika tidak mampu menangis', w('Jika')], ['maka janganlah kamu memasukinya', w('maka')], ['supaya kamu tidak ditimpa musibah yang pernah menimpa mereka.”', w('supaya')]], [[0, 1, w('Janganlah')], [2, 4, w('tempat')], [5, 8, w('kecuali')], [9, 12, w('Jika')], [13, 15, w('maka')], [16, 17, w('supaya')], [18, 19, w('musibah')]], 'Al-Bukhari 433', TP, 74, 44, 20), g2 = el(s.layer, '', 'abs', { inset: '0' }), h2 = hadis({ layer: g2 }, 'ثُمَّ قَنَّعَ رَأْسَهُ وَأَسْرَعَ السَّيْرَ حَتَّى أَجَازَ الْوَادِيَ'.split(' '), [['“Baginda menutup kepala,', w('baginda', 1)], ['dan mempercepatkan perjalanan,', w('dan')], ['sehingga melepasi lembah itu.”', w('sehingga')]], [[0, 2, w('baginda', 1)], [3, 4, w('mempercepatkan')], [5, 7, w('sehingga')]], 'Al-Bukhari 4419', TP, 100, 52, 28); s.update = t => { h(t, C.panel6, pergi(t, at(6, 'Dalam', 1) + .1, .35)); h2(t, C.panel6b, pergi(t, L[7][0] + .2, .35)); }; s.end = B[7] + .2; }
  { const s = addScene(7), a = T_(s, 'dua <em>penegasan</em>', 262, 104, 4), c = cp(s, 'Ibnu Asyur, 29/37', TP, 42), b = baris(s, [['Sebabnya satu:', C.sebab7], ['<em>mendustakan.</em>', C.dusta7]], 262, 116, 4); s.start = L[7][0]; s.update = t => { const z1 = pergi(t, C.rujuk7 + .1, .3), z2 = pergi(t, B[8] + .36, .35); muncul(a, t, C.tegas7[0] + .1, z1); muncul(c, t, C.rujuk7 + .15, z2); b(t, z2); }; s.layer.children[2].style.top = '350px'; s.end = B[8] + .4; }
  { const s = addScene(8), e = T_(s, 'Allah tidak pernah<br>menahan <em>nasihat.</em>', 350, 96, 4), c = cp(s, 'Ibnu Asyur, 29/36', TP, 42), q = e.querySelector('em'); q.style.display = 'inline-block'; s.start = B[8]; s.update = t => { const z = pergi(t, L[9][0] + .35, .35), T0 = at(8, 'nasihat') - .06; muncul(c, t, at(8, 'Ibnu') - .1, z); muncul(e, t, C.tajuk8, z); fx(q, p(t, T0, T0 + .14), 0, .82 + .18 * eback(p(t, T0, T0 + .42))); }; s.end = B[9] + .4; }
  // 10:98 in full, also the first part, which the voice does not read
  { const s = addScene(9), w = (...a) => T(9, ...a), a = ayat(s, [[AYAT['10:98'], 98]], 'Yunus 10:98', TP, 70, [[0, 6, 8, w('Hanya')], [0, 9, 10, w('ketika')], [0, 11, 12, w('Kami')], [0, 13, 14, w('azab')], [0, 15, 17, w('dalam')], [0, 18, 18, w('Kami', 1)], [0, 19, 20, w('sehingga')]], [[nw('“(Dengan kisah Firaun itu) maka ada baiknya kalau (penduduk) sesebuah negeri beriman (sebelum mereka ditimpa azab), supaya imannya itu mendatangkan manfaat menyelamatkannya.'), 1e9], ['Hanya kaum Nabi Yunus sahaja yang telah berbuat demikian -', w('Hanya')], ['ketika mereka beriman,', w('ketika')], ['Kami elakkan azab sengsara yang membawa kehinaan', w('Kami')], ['dalam kehidupan dunia dari menimpa mereka,', w('dalam')], ['dan Kami berikan mereka menikmati kesenangan', w('dan')], ['sehingga ke suatu masa (yang Kami tentukan).”', w('sehingga')]], { lh: 1.80, mkSize: 40, pt: 24 }); s.update = t => a.upd(t, C.panel9, pergi(t, L[10][0] + .30, .35)); s.end = B[10] + .4; }
  { const s = addScene(10), a = T_(s, 'Hari ini: baca<br><em>satu kisah.</em>', 250, 112, 4), b = T_(s, 'Tanya diri: adakah<br>saya <em>serupa?</em>', 250, 97, 4), q = b.querySelector('em'); q.style.display = 'inline-block'; s.update = t => { muncul(a, t, C.tajuk10, pergi(t, C.tanya10 - .05, .3)); muncul(b, t, C.tanya10, pergi(t, C.patah10 - .1, .4)); const T0 = at(10, 'serupa') - .06; fx(q, p(t, T0, T0 + .14), 0, .82 + .18 * eback(p(t, T0, T0 + .42))); }; }
  { const s = addScene(11), HT = 'Jom sama-sama infaq<br>serendah <em>RM1</em> untuk<br>Masjid Saujana Impian.'; s.t = T_(s, HT, 230, 72, 10); s.ctaT = T_(s, HT, 226, 62, 10);
    s.acct = el(s.layer, QR ? `<div style="font-size:25px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:52px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.12">1209 201 000 4744</div><div style="font-size:25px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>` : '<div class="ruangakaun"></div>', 'card', { left: '160px', right: '160px', top: '1262px', padding: '12px 10px', textAlign: 'center', borderRadius: '34px' });
    s.start = C.jom - .1; s.update = t => { const C0 = C.qr; fx(s.t, ...rise(t, C.jom, C0 + .1)); fx(s.ctaT, ...rise(t, C0 + .15)); fx(s.acct, ...rise(t, C0 + .75)); }; }
}

// ======================================================================
// captions
const capEl = document.getElementById('cap'), fadeEl = document.getElementById('fade'); fadeEl.style.background = '#04060f';
// while the screen carries the spoken words in full the captions stay off
const CAP_OFF = [[C.tajuk1 - .05, C.soal1 - .1], [C.tajuk2 - .05, L[2][0] + .05], [C.panel3 - .05, L[4][0] + .2], [C.tajuk5 - .05, L[6][1]], [C.panel6 - .05, at(6, 'Dalam', 1) - .05], [C.panel6b - .05, L[7][0]], [C.sebab7 - .05, L[7][0] + 13], [C.tajuk8 - .05, L[9][0]], [C.panel9 - .05, L[10][0]], [C.tanya10 - .05, at(10, 'Kalau') - .1], [C.jom - .1, 999]]; let capIdx = -1;

function updateCaptions(t) {
  let g = -1; for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1], had_ = cur ? B[cur.k + 1] - .1 : 0, show = cur && !CAP_OFF.some(([a, b]) => t >= a && t < b) && t < cur.e + .7 && t < had_ && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0; if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  cur.w.forEach((w, i) => capEl.children[i].classList.toggle('on', t >= w[0] - .03)); capEl.style.transform = `translateY(${(1 - clamp((t - cur.s + .05) / .15)) * 12}px)`;
}

function renderAt(t) {
  renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.clear(); gambar(t);
  for (const q of scenes) { const on = t >= q.start && t < q.end; q.layer.style.display = on ? 'block' : 'none'; if (on) q.update(t); }
  updateCaptions(t); fadeEl.style.opacity = p(t, DURATION - .5, DURATION);
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), QR && loadImg('qr', 'qr_phone.png'), ...['800 50px Poppins', '700 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri', '700 50px Mono27'].map(f => document.fonts.load(f, 'Aaعسرﷺ'))]); await document.fonts.ready;
  const hanya = Q_.get('set'); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; for (const [n, f] of Object.entries(BINA)) if (!hanya || hanya.includes(n)) { try { f(); } catch (e) { throw new Error(`set ${n}: ${e.stack}`); } }
  if (hanya) for (const q of URUT) F[q[0]] ??= F[hanya[0]]; buildText(); renderAt(0); if (!Q_.has('cepat')) for (const q of URUT) renderAt((q[3] ?? 0) + .2); window.renderAt = renderAt; window.DURATION = DURATION;
}
window.ready = init().catch(e => { console.error('INIT', e.message); throw e; });
if (!Q_.has('render')) window.ready.then(() => { const audio = new Audio('../out/audio_mix.m4a'); let t0 = null; document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); }); const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop(); });

