// Tadabbur “Skrin besar” (Al-Haqqah 69:18–19) — EP36 Masjid Saujana Impian
// One phone and one hand from the hook to the invitation. The hall with the big screen, the empty plain and the white cloth are one set (babak 1 to 11); then the evening street (12, 13), the room behind the curtain (14, 17, 18), the phone in the hand (15, 16) and MSI (19).
// Allah, the Prophet, the angels and the record of deeds are never shown; no human figure on the plain. The white cloth is only a sign for “covered”, not a picture of Allah's protection. What is written in the messages can never be read.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds). ?qr=1 shows the QR code and account of the series; without it the slot stays empty, as in the storyboard.
import { THREE, W, H, clamp, lerp, p, eio, eo, eback, vis, camera, lights, el, fx, rise, canvasTex } from '../../src/lib.js';
import { CAPTIONS, WORDS, SCENES, DURATION } from './captions.js';
import { AYAT, HADIS } from './ayat.js';
import { layers, chip, title, V, panel, aim, pin } from '../../ep8/src/kit.js';
import { shadows, mesh, cyl } from '../../ep9/src/props.js';
import { gl } from '../../ep20/src/benda.js';
import { jalur, kubah, suasana, awanan } from '../../ep30/src/langit.js';
import { modelMSI } from '../../ep30/src/msi.js';
import { dinding } from '../../ep32/src/benda.js';
import { makeHand, mix, OPEN, RELAX, HALF, PINCH, FLAT } from '../../ep7/src/hand.js';
import * as N from './benda.js';

const QR = new URLSearchParams(location.search).has('qr');
const bare = w => w.toLowerCase().replace(/^[“‘"(]+|[”’"),.:;!?]+$/g, '');
const KATA = k => WORDS.filter(w => w[3] === k);
const find = (k, word, n) => { const q = KATA(k).filter(w => bare(w[2]) === bare(word)); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n]; };
const at = (k, w, n = 0) => find(k, w, n)[0], end = (k, w, n = 0) => find(k, w, n)[1], st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
const B = [0, 0, ...[...Array(18)].map((_, i) => (en(i + 1) + st(i + 2)) / 2 + .02), DURATION + 1];
export const CUE = { B,
  semua1: at(1, 'Semua') - .1, ting1: end(1, 'Tiba-tiba') + .04,
  laju2: st(2) - .1, cabut2: at(2, 'mencabut') + .20, sebab2: at(2, 'ada') - .1,
  hilang3: st(3) + .1, tiada3: at(3, 'tiada') - .1,
  surah4: st(4) - .1, ayat4: at(4, 'Pada') - .40, tidak4: at(4, 'tidak') - .1,
  kepada5: at(5, 'kepada') - .15, rahsia5: at(5, 'rahsia') - .1, tidak5: at(5, 'tidak') - .1, sembunyi5: end(5, 'tersembunyi'),
  mukmin6: at(6, 'bagaimana') - .1, hadis6: at(6, 'Sesungguhnya') - .40, lalu6: at(6, 'lalu', 1) - .1, dan6: at(6, 'dan') - .1, tutup6: end(6, 'menutupinya'),
  hadis7: st(7) - .3, tahu7: at(7, 'Adakah') - .1, jawab7: at(7, 'Maka') - .1,
  hadis8: st(8) - .3, dan8: at(8, 'dan') - .1,
  hadis9: st(9) - .3, tutup9: at(9, 'Aku') - .1, ampun9: at(9, 'dan') - .1, ampun9b: at(9, 'mengampunkannya') - .1, beri9: at(9, 'Lalu') - .1,
  ibnu10: st(10) - .1, ayat10: at(10, 'Maka') - .40, maka10: at(10, 'maka', 1) - .1, dengan10: at(10, 'dengan', 1) - .1, nah10: at(10, 'Nah') - .1, baca10: at(10, 'Bacalah') - .1,
  dahulu11: st(11) - .1, hari11: at(11, 'Hari') - .1, baca11: at(11, 'bacalah') - .1, kerana11: at(11, 'Kerana') - .1, syurga11: at(11, 'syurga') - .1, ampun11: at(11, 'keampunan') - .1, tutup11: at(11, 'penutupan') - .1,
  jiran12: at(12, 'orang') - .1, bukan12: at(12, 'bukan') - .1, allah12: at(12, 'Allah') - .1,
  malam13: st(13) - .1, hadis13: at(13, 'Setiap') - .40, dan13: at(13, 'Dan') - .1, pagi13: at(13, 'kemudian') - .1,
  lalu14: st(14) - .3, wahai14: at(14, 'Wahai') - .1, sedang14: at(14, 'Sedangkan') - .1, dan14: at(14, 'dan', 1) - .1, singkap14: at(14, 'menyingkap') - .1,
  hari15: st(15) - .1, cukup15: at(15, 'cukup') - .1, kongsi15: at(15, 'Kongsi') - .1,
  dan16: st(16) - .1, masuk16: at(16, 'masuk') - .05, aib16: at(16, 'aib') - .1, sabda16: at(16, 'Sabda') - .1, hadis16: at(16, 'Sesiapa') - .40, allah16: at(16, 'Allah') - .1,
  malam17: st(17) - .1, letak17: at(17, 'letak') + .10, dosa17: at(17, 'Dosa') - .1, taubat17: at(17, 'taubat') - .1, sunyi17: end(17, 'taubat') + .1, aib17: at(17, 'Aib') - .1, henti17: at(17, 'berhenti') - .1,
  allah18: st(18) - .1, jangan18: at(18, 'Jangan') - .1, lepas18: at(18, 'tangan') - .05,
  infaq: st(19) - .1, jom: at(19, 'jom') - .1, rm: at(19, 'satu') - .05, msi: at(19, 'Masjid') - .1, qr: en(19) + .35 };
window.CUE = CUE; const C = CUE;
const T_MSI = B[19] + .02; // the white cut to MSI
const A = '../../assets/img/', canvas = document.getElementById('gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
const IMG = {}, loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; });
const cam = camera(40), F = {}, DEG = Math.PI / 180; cam.far = 1600;
// view: [camera x y z, look-at x y z, fov, how many px the picture is moved down the screen]. lebih: px of picture beyond the frame above and below (for the picture inside the phone)
const view = (x, near = .1, lebih = 0) => { cam.near = near; cam.up.set(0, 1, 0); cam.position.set(x[0], x[1], x[2]); cam.fov = x[6] ?? 40; cam.setViewOffset(W, H, 0, -(x[7] ?? 0) - lebih, W, H + 2 * lebih); cam.lookAt(x[3], x[4], x[5]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
const napas = (x, t, f = 1) => { x[0] += .035 * f * Math.sin(t * .62); x[1] += .028 * f * Math.sin(t * .83 + 1); x[3] += .02 * f * Math.sin(t * .51 + 2); x[4] += .024 * f * Math.sin(t * .71 + 4); return x; };
const noCast = sc => sc.traverse(q => { if (q.isMesh) { const m = [].concat(q.material)[0]; if (m.transparent || q.userData.noCast || m.isMeshBasicMaterial || m.isShaderMaterial) q.castShadow = false; } });
const orb = (az, e, d, q = [0, 0, 0], fov = 36, sh = 0) => [q[0] + Math.sin(az * DEG) * Math.cos(e * DEG) * d, q[1] + Math.sin(e * DEG) * d, q[2] + Math.cos(az * DEG) * Math.cos(e * DEG) * d, ...q, fov, sh];
const SKY = kubah(), T1 = V(0, 0, 0), COL = h => new THREE.Color(h);
const DP = [-6, 5, 7];
const S = {
  dewan: suasana({ top: 0x0a1238, mid: 0x18235e, hor: 0x30386e, st: .6, hs: 0x9aa4ee, hg: 0x5a3c50, hi: 1.30, dc: 0xc2c8ff, di: 1.9, dd: [.15, .8, -1], n: 40, f: 150, fc: 0x20285c }),
  mati: suasana({ top: 0x0a1238, mid: 0x18235e, hor: 0x30386e, st: .6, hs: 0x7c88dc, hg: 0x3c3052, hi: .78, dc: 0x98a4f0, di: .55, dd: [-.5, .8, .6], n: 40, f: 150, fc: 0x20285c }),
  lapang: suasana({ em: .30, top: 0x4a7ee0, mid: 0xa4c0fa, hor: 0xffdcb0, sun: [-.30, .10, -1], sc: 0xfff2da, sp: .62, sw: 9, ray: .3, st: 0, hs: 0xd4defc, hg: 0xa8886c, hi: 1.10, dc: 0xffdca4, di: 2.7, dd: [-7, 4.2, -6.5], n: 40, f: 210, fc: 0xffdfb4 }),
  lapang5: suasana({ em: .30, top: 0x4a7ee0, mid: 0xa4c0fa, hor: 0xffdcb0, sun: [-.30, .10, -1], sc: 0xfff2da, sp: .62, sw: 9, ray: .3, st: 0, hs: 0xdce4fc, hg: 0xb8987c, hi: 1.35, dc: 0xffe4b8, di: 2.6, dd: [-4.6, 5.6, 5.2], n: 40, f: 210, fc: 0xffdfb4 }),
  hangat: suasana({ top: 0x0a1238, mid: 0x18235e, hor: 0x30386e, st: .6, hs: 0xd4cef6, hg: 0x9c7a78, hi: 1.45, dc: 0xffeed6, di: 1.8, dd: [-4.4, 5.2, 7], n: 40, f: 150, fc: 0x20285c }),
  redup: suasana({ top: 0x0a1238, mid: 0x18235e, hor: 0x30386e, st: .6, hs: 0x8a90d8, hg: 0x4a3a56, hi: .62, dc: 0xb4b8f0, di: .85, dd: [-5.4, 4.6, 5], n: 40, f: 150, fc: 0x20285c }),
  terang: suasana({ top: 0x0a1238, mid: 0x18235e, hor: 0x30386e, st: .6, hs: 0xffeed0, hg: 0x9a6c50, hi: 1.55, dc: 0xffe8bc, di: 2.3, dd: [.1, .9, -1], n: 40, f: 150, fc: 0x20285c }),
  petang: suasana({ em: .30, top: 0x3f6cc4, mid: 0xe8a69a, hor: 0xffd48a, sun: [-1, .15, -.40], sc: 0xffe6a8, sp: .85, sw: 5, ray: .4, st: 0, hs: 0xf4e0e4, hg: 0x8a7a64, hi: 1.25, dc: 0xffcf8e, di: 2.6, dd: DP, n: 40, f: 170, fc: 0xf4c896, cl: 0xffd8b8, ml: 0 }),
  malam: suasana({ em: .34, top: 0x060c30, mid: 0x131c5a, hor: 0x3a3f84, sun: [.4, .6, -1], sc: 0x9aa8f0, sp: .25, sw: 6, st: 1, hs: 0x98a6ee, hg: 0x4a4a80, hi: 1.02, dc: 0xb8c6ff, di: 1.0, dd: DP, n: 40, f: 150, fc: 0x2a3074, cl: 0x4a5498, ml: 1 }),
  pagi: suasana({ em: .30, top: 0x4a90e4, mid: 0xa8c8f0, hor: 0xffe2b4, sun: [.7, .14, -1], sc: 0xfff0c8, sp: .8, sw: 5, ray: .4, st: 0, hs: 0xecf0ff, hg: 0x94906c, hi: 1.30, dc: 0xffe6b4, di: 2.5, dd: DP, n: 40, f: 170, fc: 0xf6dcb8, cl: 0xfff4e8, ml: 0 }),
  bilikPagi: suasana({ top: 0x7ab0ec, mid: 0xc4dcf4, hor: 0xffeccc, st: 0, hs: 0xe4e2fc, hg: 0xa88c84, hi: .92, dc: 0xffe2b4, di: 1.25, dd: [-6.4, 4.4, 4], n: 30, f: 90, fc: 0xf0e0cc }),
  bilikMalam: suasana({ top: 0x060c30, mid: 0x131c5a, hor: 0x3a3f84, st: 0, hs: 0x8c98e4, hg: 0x4a3c5c, hi: .74, dc: 0xa8b6ff, di: .8, dd: [1.6, 5.4, -3.6], n: 30, f: 90, fc: 0x20285c }),
  msi: suasana({ top: 0x2f80dc, mid: 0x74b4f0, hor: 0xbfe0f8, em: .18, sun: [-60, 26, -120], sc: 0xfff0cc, sp: .6, sw: 6, ray: .5, st: 0, hs: 0xe4e8ff, hg: 0xb79f86, hi: .64 * Math.PI, dc: 0xffe4b8, di: 1.06 * Math.PI, dd: [-70, 80, 70], n: 900, f: 1600, fc: 0xd8ebf8 }) };
const langit = (s, m, t, aim) => SKY.set(s.sc, cam, s.L, S[m[0]], S[m[1]], m[2], t, aim);
// a level along time: keys [t, value], smooth between them
const aras = K => t => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], eio(p(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };
const mood = K => t => { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return b ? [a[1], b[1], eio(p(t, b[0] - b[2], b[0]))] : [a[1], a[1], 0]; }; // [time it is reached, mood, seconds it takes]
const Vl = (a, b, k) => a.clone().lerp(b, k);
// ---------------------------------------------------------------- pictures kept on the side: raw display colours, as on the canvas; a blurred copy for what is far from the hand
const sasaran = (w, h, samples = 4) => { const r = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples }); r.isXRRenderTarget = true; r.texture.colorSpace = THREE.SRGBColorSpace; return r; };
const RT = {}, QC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), QS = new THREE.Scene(), QU = { map: { value: null }, r: { value: 0 }, k: { value: 1 } };
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: QU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D map; uniform float r, k; varying vec2 v; void main(){ vec3 c = texture2D(map, v).rgb; float w = 1.; vec2 s = r / vec2(${W}., ${H}.); for (int i = 1; i < 50; i++) { float f = float(i), a = f * 2.39996, d = sqrt(f / 49.); vec3 q = texture2D(map, v + vec2(cos(a), sin(a)) * d * s).rgb; float l = 1. + 1.6 * smoothstep(.72, 1., dot(q, vec3(.33))); c += q * l; w += l; } gl_FragColor = vec4(c / w * k, 1.); }` })); m.frustumCulled = false; QS.add(m); }
const QM = QS.children[0].material, QT = { map: { value: null } }, QK = new THREE.ShaderMaterial({ uniforms: QT, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D map; varying vec2 v; void main(){ gl_FragColor = vec4(texture2D(map, v).rgb, 1.); }' });
const ke = (rt, f) => { renderer.setRenderTarget(rt); renderer.clear(); f(); renderer.setRenderTarget(null); };
// a wide blur is worked out on a quarter of the pixels and enlarged: same look, much quicker
const kaburkan = (rt, r, k = 1) => { let m = rt; if (r > 5) { RT.s ??= sasaran(W / 2, H / 2, 0); QS.children[0].material = QM; QU.map.value = rt.texture; QU.r.value = r; QU.k.value = k; ke(RT.s, () => renderer.render(QS, QC)); m = RT.s; QT.map.value = m.texture; QS.children[0].material = QK; } else { QS.children[0].material = QM; QU.map.value = rt.texture; QU.r.value = r; QU.k.value = k; } renderer.render(QS, QC); };
// draw sc with everything outside `dekat` blurred by r px
function lukis(sc, dekat, r) {
  if (!(r > .6)) { renderer.render(sc, cam); return; }
  const rk = r > 5 ? (RT.j ??= sasaran(W, H, 0)) : (RT.k ??= sasaran(W, H)); const on = dekat.map(q => q.visible); dekat.forEach(q => { q.visible = false; }); ke(rk, () => renderer.render(sc, cam)); dekat.forEach((q, i) => { q.visible = on[i]; }); kaburkan(rk, r);
  const others = sc.children.filter(q => !dekat.includes(q) && !q.isLight), vz = others.map(q => q.visible); others.forEach(q => { q.visible = false; }); renderer.clearDepth(); renderer.render(sc, cam); others.forEach((q, i) => { q.visible = vz[i]; });
}
const gugus = (x, y, z, s, k) => [[0, 0, 1, .42], [-.85, -.10, .66, .34], [.90, -.08, .72, .34], [-1.6, -.18, .42, .24], [1.65, -.16, .44, .24], [.3, .26, .6, .36]].map(([a, b, w, h], i) => [x + a * s, y + b * s + .2 * Math.sin(i * 3 + k), z + i % 3, w * s * .8, h * s * .8, w * s * .5, k * 10 + i]); // a flat cloud of a few soft lumps
// ---------------------------------------------------------------- the one hand of the episode
const LENGAN = { sleeve: 0x2f8a6a, cuff: 0xf0c860 }, dir = a => V(...a).normalize().toArray(), PEGANG = { ...PINCH, c: [[.80, .78, .42], [.92, .82, .46], [1.12, 1.0, .6], [1.25, 1.1, .6]] };
const tanganBaru = () => { const h = makeHand(LENGAN); h.root.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return h; };
const letak = (h, sz, f, q, node, off, pt) => { h.root.scale.setScalar(sz); aim(h, dir(f), dir(q)); pin(h, node, off, pt); };
const jepit = (h, sz, f, q, pt) => letak(h, sz, f, q, h.wrist, h.thumbTip.clone().add(V(-.02, .07, .10)), pt); // what the thumb and index hold goes to pt
// the thumb of the holding hand goes to a world point: the first bone stays around the edge of the phone
const ta = V(0, 0, 0), tb = V(0, 0, 0), td = V(0, 0, 0); function ibuJari(h, P, pt, d1 = [.86, .35, .36], lengkung = .16) {
  h.root.updateMatrixWorld(true); h.wrist.worldToLocal(ta.copy(pt)); tb.set(...d1).normalize().multiplyScalar(.4).add(V(.27, .17, .08)); td.copy(ta).sub(tb); const d = Math.min(td.length(), .562), n = td.clone().normalize(), L2 = .33, L3 = .24, c = clamp((L2 * L2 + d * d - L3 * L3) / (2 * L2 * d), -1, 1), pol = V(0, 0, 1).addScaledVector(n, -n.z).normalize(), s = Math.sqrt(1 - c * c), a = n.clone().multiplyScalar(c).addScaledVector(pol, Math.min(s, lengkung + .5 * s)).normalize(), e = tb.clone().addScaledVector(a, L2), b = tb.clone().addScaledVector(n, d).sub(e).normalize(); h.pose({ ...P, thd: [d1, a.toArray(), b.toArray()], nz: 1 });
}

// ================================================================ set H: the hall, the empty plain and the cloth (babak 1 to 11)
const TB = V(0, 0, -9); // where the three locked things stand on the plain
function buildDewan() {
  const s = F.h = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0x20285c, 40, 150); s.L = lights(sc, {}); s.L.jauh = 30;
  s.dw = N.tampal(N.dewan()); s.sk = N.skrinBesar(); s.pc = N.pancaran(); s.kn = N.kain(); s.dt = N.dataran(); s.tg3 = N.tigaBenda(); s.tg3.position.copy(TB); sc.add(s.dw, s.sk, s.pc, s.kn, s.dt, s.tg3); N.tampal(s.sk.m); N.tampal(s.kn);
  s.tf = N.telefonMeja(); s.tf.scale.setScalar(.30); s.tf.rotation.x = -.24; s.tf.position.copy(N.PORT).add(V(0, 1.075 * .30, .02).applyAxisAngle(V(1, 0, 0), -.24)); N.tampal(s.tf); s.wy = N.wayar(); s.tg = tanganBaru(); s.gt = new THREE.Group(); s.gt.add(s.tg.root); sc.add(s.tf, s.wy, s.gt);
  s.cs = new THREE.PointLight(0xffffff, 0, 0, 1.25); s.cs.position.set(0, 6.3, -9.4); sc.add(s.cs); s.cf = new THREE.PointLight(0xffe6c4, 0, 9, 1.4); s.cf.position.set(1.2, 3.0, 8.2); sc.add(s.cf);
  shadows(sc, s.L.dir, 11, 2048); s.L.dir.shadow.normalBias = .045; s.dw.st.castShadow = false; s.kn.k.receiveShadow = false; noCast(sc);
  const z6 = [0, 3.4, 4.3, 0, 5.6, -12, 52, 340], kn7 = [0, 6.2, -5.6, 0, 6.2, -12, 44, 0];
  s.kam = jalur([[-1, .16, 2.50, 10.6, .05, 3.85, -8, 44, -10], [C.semua1, .05, 2.62, 10.1, .0, 4.0, -8, 44, -10], [C.ting1 - .1, .0, 2.66, 9.8, .0, 4.1, -8, 43, -10], [C.ting1 + 1.1, .0, 2.62, 9.0, .0, 4.45, -8, 41, 0], [B[2] - .02, .1, 2.6, 9.0, .05, 4.3, -8, 41, 0],
    [C.laju2 + .35, .62, 2.06, 8.55, .28, 2.24, 0, 42, 60], [C.cabut2, .66, 2.04, 8.35, .30, 2.27, 0, 42, 60], [C.sebab2 + .8, .56, 1.96, 8.55, .24, 2.62, 0, 44, 120], [B[3], .50, 1.94, 8.6, .22, 2.64, 0, 44, 130],
    [C.hilang3 + 2.2, .35, 2.15, 9.3, .1, 2.0, 0, 46, 60], [C.tiada3 + .4, .1, 2.40, 9.9, .1, 1.35, 0, 46, 0], [B[4], .0, 2.35, 10.2, .1, 1.25, 0, 46, 0],
    [C.surah4 + 1.6, -.5, 1.15, 9.0, .1, 1.35, 0, 46, 260], [B[5] - .5, .7, 1.45, 8.2, .3, 1.55, 0, 46, 260], [C.kepada5 - .2, .85, 2.15, -.6, -.06, .98, -9, 44, 150], [C.rahsia5, .65, 2.1, -.7, -.06, .98, -9, 44, 150], [B[6] - .1, -.9, 2.0, -1.2, -.06, .98, -9, 44, 150]]);
  s.kam6 = jalur([[B[6], .3, 2.3, 4.3, 0, 4.4, -12, 56, 0], [C.mukmin6 + 1.6, .1, 2.6, 4.0, 0, 4.9, -12, 54, 40], [C.hadis6 - 1.4, 0, 3.0, 3.8, 0, 5.2, -12, 53, 60], [C.hadis6 + .3, ...z6], [C.tutup6 + .1, 0, 3.7, 3.8, 0, 5.7, -12, 51, 330], [C.hadis7 + .7, ...kn7], [B[8], .25, 6.1, -5.9, .1, 6.1, -12, 44, 0], [B[9], -.2, 5.9, -5.7, -.05, 5.9, -12, 44, 0], [C.beri9, 0, 6.1, -5.8, 0, 6.1, -12, 44, 0], [B[10], 0, 6.0, -4.6, 0, 6.1, -12, 44, 0], [C.ibnu10 + 2.0, 0, 3.5, 6.4, 0, 5.4, -12, 44, 0], [C.ayat10 + .4, 0, 3.8, 5.6, 0, 5.8, -12, 44, -60], [B[11] - .1, 0, 4.2, 4.0, 0, 6.0, -12, 44, -60],
    [C.dahulu11 + 1.0, 0, 2.75, 4.4, 0, 4.7, -12, 57, 40], [C.kerana11, 0, 2.8, 4.2, 0, 4.7, -12, 57, 40], [B[12] - 1.0, 0, 2.9, 3.8, 0, 4.8, -12, 56, 40], [B[12] + .3, .5, 5.8, -3.6, .5, 6.2, -12, 46, 0]]);
  const MD = mood([[-1, 'dewan'], [C.cabut2 + .16, 'mati', .16], [C.hilang3 + 3.0, 'lapang', 2.6], [B[5] + .9, 'lapang5', 1.6]]), MD6 = mood([[B[6], 'mati'], [C.mukmin6 + 3.4, 'hangat', 2.6], [C.dan8 + 1.6, 'redup', 3.4], [C.tutup9 + 1.2, 'hangat', 1.8], [C.ibnu10 + 2.2, 'terang', 2.6]]);
  const RUNTUH = aras([[C.hilang3, 30], [C.hilang3 + 1.5, 13], [C.tiada3 - .2, 4.5], [C.tiada3 + .7, -4.5]]), BINA = aras([[B[6] - .1, 7], [C.mukmin6 + .7, 33], [C.mukmin6 + .71, 99]]), P0 = N.PORT, P1 = V(.60, 1.80, 6.72), UJ0 = V(-.72, N.MJ.y + .12, 5.36), UJ1 = V(-.62, .035, 4.1);
  // what is on the screen at time t. gelap: the left half of babak 11
  const atur = (t, gelap) => {
    const lama = t < B[6] || gelap, nyala = lama ? (t < C.cabut2 ? 1 : 0) * (1 - (gelap ? 1 : 0)) : 0, turun = lama ? 0 : eio(p(t, C.lalu6 - .1, C.tutup6 + .15)), rata = lama ? 0 : eio(p(t, B[10] - .3, C.ibnu10 + 2.0)), trg = lama ? 0 : eio(p(t, B[10] + .1, C.ibnu10 + 2.4)), nf = 1 + .02 * Math.sin(t * 1.3);
    s.sk.lukis({ mesej: +clamp(p(t, C.ting1, C.ting1 + .42)).toFixed(3) }); s.sk.m.material.color.setScalar(nyala ? 1 : 0); s.sk.h.material.opacity = .10 * nyala + .34 * trg; s.sk.h.material.color.setHex(trg > 0 ? 0xffe2a0 : 0x9aa0ff); s.sk.b.material.opacity = trg; s.sk.b.visible = trg > .002; s.kn.set(turun, t, rata, 1); s.kn.visible = !lama; s.pc.set(nyala * .95, t); s.dw.lm.material.opacity = .95 * nyala;
    s.cs.intensity = (30 * nyala + 58 * trg) * nf; s.cs.color.setHex(trg > 0 ? 0xffe2ac : 0xb8b6ff); s.kn.mt.emissive.setHex(0xffffff).multiplyScalar(lerp(.10, .0, eio(p(t, C.dan8 - .4, C.dan8 + 1.2))) + .16 * eio(p(t, C.tutup9 - .3, C.ampun9b + 1.0)));
    const ada = t < C.tiada3 + 1 || gelap; s.dw.or.visible = ada; s.dw.ks.visible = !ada; if (ada) s.dw.or.set(t, gelap ? 0 : eio(p(t, C.cabut2 + .25, C.cabut2 + 1.1)) * (1 - .5 * eio(p(t, B[3] - 1, B[3]))) * .9, vis(t, C.ting1 + .1, C.ting1 + 2.2, .2, .8)); s.dw.set(t);
  };
  s.draw = t => {
    const plain = t > C.tiada3 + .9 && t < B[6]; N.HILANG.uR.value = t < B[6] ? (t < C.hilang3 ? 99 : RUNTUH(t)) : BINA(t); s.dw.visible = s.sk.visible = s.pc.visible = !plain; s.dt.visible = t > C.hilang3 && t < C.mukmin6 + .71;
    // hand and cable: in, out with the plug, and then it holds an end that leads nowhere
    const tn = t < B[4] + 1.5, m = eio(p(t, C.laju2 - .05, C.cabut2 - .14)), tr = eio(p(t, C.cabut2 - .04, C.cabut2 + .42)), gg = eo(p(t, C.cabut2, C.cabut2 + .5)), pergi = eio(p(t, B[4] - .5, B[4] + .55)); s.tf.visible = t < C.tiada3 + 1; s.tf.lukis({ mesej: +clamp(p(t, C.ting1, C.ting1 + .42)).toFixed(3) }); s.wy.visible = t < C.kepada5 - 1.0; s.gt.visible = t > C.laju2 - .1 && t < B[4] + .6;
    if (s.wy.visible) { const pl = Vl(P0, P1, tr); pl.x -= .24 * eio(p(t, C.hilang3, C.tiada3)); pl.y += .10 * Math.sin(tr * Math.PI) - .06 * Math.sin(p(t, C.cabut2 - .04, C.cabut2 + .1) * Math.PI); pl.y += .012 * Math.sin(t * 1.3) * tr; const lp = eio(p(t, B[4] - .1, B[4] + .35)); pl.lerp(V(.62, .035, 7.0), lp * lp); if (lp > 0 && lp < 1) pl.y = lerp(P1.y, .035, lp * lp);
      const jt = p(t, C.tiada3 - .15, C.tiada3 + .45), bw = jt < 1 ? jt * jt : 1 - .10 * Math.exp(-(t - C.tiada3 - .45) * 5) * Math.abs(Math.sin((t - C.tiada3 - .45) * 11)), uj = Vl(UJ0, UJ1, clamp(bw)); if (jt > 0) uj.y = lerp(UJ0.y, UJ1.y, clamp(bw));
      const lantai = lerp(N.MJ.y + .014, .016, clamp(bw)), rx = -.24 * (1 - tr) + (-.75 * tr) * (1 - lp) - 1.5 * lp; s.wy.pl.position.copy(pl); s.wy.pl.rotation.set(rx, 0, -.5 * tr * (1 - lp) + 1.2 * lp); const ek = V(0, -.13, 0).applyEuler(s.wy.pl.rotation).add(pl), ek2 = V(0, -.24, 0).applyEuler(s.wy.pl.rotation).add(pl); ek2.y = Math.max(ek2.y, lantai);
      const gant = tr * (1 - lp), a1 = V(lerp(P0.x + .02, pl.x + .02, tr), Math.max(lantai, lerp(lantai, pl.y - .62, gant)), lerp(P0.z + .26, pl.z + .10, tr)), a2 = V(lerp(.05, .30, tr) + .15 * clamp(bw), lantai, lerp(lerp(6.05, 6.25, tr), 5.7, clamp(bw))), a3 = V(lerp(-.34, .10, clamp(bw)), lantai, lerp(5.82, 4.6, clamp(bw))), a4 = V(lerp(-.62, -.30, clamp(bw)), lantai, lerp(5.62, 4.75, clamp(bw)));
      s.wy.set([ek, ek2, a1, a2, a3, a4, uj.clone().add(V(.02, 0, .06))]); s.wy.uj.visible = bw > .01; s.wy.uj.position.copy(uj); s.wy.uj.rotation.set(-1.5, 0, .9);
      if (s.gt.visible) { s.tg.pose(mix(HALF, PEGANG, eio(p(t, C.cabut2 - .42, C.cabut2 - .12)))); const far = Vl(V(1.9, .75, 7.6), pl.clone().add(V(.02, -.07, .01)), m).lerp(V(2.3, 1.2, 8.6), pergi); if (pergi > 0) s.tg.pose(mix(PEGANG, RELAX, clamp(pergi * 2.5))); jepit(s.tg, lerp(.30, .35, eio(p(t, C.hilang3, C.tiada3))), [lerp(-.70, -.62, tr), lerp(-.10, .30, tr), lerp(-.74, -.55, tr)], [lerp(-.35, -.62, tr), lerp(-.90, -.30, tr), lerp(.10, -.60, tr)], far); } }
    s.cf.intensity = (t < B[5] ? 7 * vis(t, C.laju2 - .3, C.hilang3 + 2.4, .6, 1.6) : 0);
    s.tg3.visible = t > B[5] - .4 && t < B[6]; if (s.tg3.visible) { [s.tg3.pt, s.tg3.lc, s.tg3.tl].forEach((q, i) => q.scale.setScalar(Math.max(.001, eback(p(t, B[5] - .1 + i * .22, B[5] + .55 + i * .22))))); N.BENDA5.uS.value = lerp(-2.6, 2.6, eio(p(t, C.rahsia5, C.sembunyi5 + .5)) * .62 + .38 * p(t, C.rahsia5, C.sembunyi5 + .5)); }
    const x = napas((t < B[6] ? s.kam : s.kam6)(t), t, t > C.hadis7 && t < B[10] ? .6 : .5); if (t < C.ting1 + 2 && t > C.ting1) x[7] += 5 * Math.exp(-(t - C.ting1) * 7) * Math.sin((t - C.ting1) * 60); view(x, .08); T1.set(0, 1, t < C.hilang3 + 1 ? -2 : t < B[6] ? (t < B[5] - .8 ? 5 : -8) : -7); langit(s, (t < B[6] ? MD : MD6)(t), t, T1);
    if (t < B[11] || t > B[12] + .5) { atur(t, false); const kab = t > C.laju2 - .2 && t < C.hilang3 + 2.6 ? 9 * vis(t, C.laju2 + .05, C.hilang3 + 2.4, .5, 1.8) : 0; lukis(sc, [s.gt, s.wy, s.tf], kab); return; }
    // babak 11: one hall, two states. Left: dark, as in babak 2. Right: bright
    const g = Math.round(W / 2 * (1 - eio(p(t, B[12] - .95, B[12] - .25)))), k = eio(p(t, B[11] - .25, B[11] + .5)) * g; renderer.setScissorTest(true); if (k > 0) { renderer.setScissor(0, 0, k, H); langit(s, ['mati', 'mati', 0], t, T1); atur(t, true); renderer.render(sc, cam); } renderer.setScissor(k, 0, W - k, H); langit(s, ['terang', 'terang', 0], t, T1); atur(t, false); renderer.render(sc, cam); renderer.setScissorTest(false); renderer.setScissor(0, 0, W, H);
    s.belah = k; };
}
// ================================================================ set T: the street of the estate, one evening, one night, one morning (babak 12 and 13)
function buildJalan() {
  const s = F.t = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xf4c896, 40, 170); s.L = lights(sc, {}); s.L.jauh = 34; s.tm = N.jalanTaman(); s.jr = N.jiran(); s.jr.root.position.set(.35, .06, 6.0); s.jr.root.rotation.y = 1.02; sc.add(s.tm, s.jr.root);
  s.aw = awanan([...gugus(-26, 30, -96, 9, 1), ...gugus(30, 38, -100, 10, 2), ...gugus(4, 52, -104, 8, 3), ...gugus(-96, 26, -40, 10, 4), ...gugus(-90, 44, -62, 9, 5)], 0xffffff, 5, 1); s.aw.material.emissive = COL(0x8a8088); sc.add(s.aw);
  shadows(sc, s.L.dir, 13, 2048); s.L.dir.shadow.normalBias = .05; noCast(sc); s.kf = new THREE.Scene(); s.kf.add(new THREE.HemisphereLight(0xf4f0ff, 0xb0a0a8, 1.5)); const d = new THREE.DirectionalLight(0xffe8c4, 1.7); d.position.set(-3, 4, 5); s.kf.add(d); s.tk = N.tepiKain(); s.kf.add(s.tk);
  s.kam = jalur([[B[12] - .2, 9.4, 1.90, 11.0, .3, 2.1, 5.6, 44, 40], [C.jiran12 + 1.2, 8.4, 1.85, 10.5, .2, 2.0, 5.6, 44, 40], [B[13] - .4, 7.4, 1.80, 10.0, .1, 1.95, 5.6, 44, 50], [C.malam13 + 1.6, 2.6, 2.7, 15.0, .4, 3.3, 0, 44, 180], [C.hadis13 + .5, .4, 3.0, 17.4, .4, 3.0, 0, 44, 430], [C.pagi13, .4, 3.0, 16.4, .4, 3.0, 0, 44, 430], [B[14] - .85, .4, 3.0, 15.6, .4, 3.0, 0, 44, 430], [B[14] + .15, 1.7, 1.75, 3.4, 1.7, 1.45, 0, 44, 60]]);
  const MD = mood([[B[12] - 1, 'petang'], [C.malam13 + 2.2, 'malam', 2.6], [C.pagi13 + 3.0, 'pagi', 3.2]]), TK = aras([[B[12] - .2, 2.6], [B[12] + 1.4, .80], [B[13] - .5, .68], [B[13] + .15, 1.05], [C.malam13 + 1.6, .30], [C.hadis13, .20], [B[14] - .8, .24], [B[14], 1.2]]);
  s.draw = t => { view(napas(s.kam(t), t, .7)); T1.set(0, 1, 4); const m = MD(t), a = S[m[0]], b = S[m[1]]; langit(s, m, t, T1); const ml = lerp(a.ml, b.ml, m[2]); s.aw.material.color.setHex(a.cl).lerp(COL(b.cl), m[2]); s.aw.material.emissive.copy(s.aw.material.color).multiplyScalar(lerp(.45, .25, ml)); s.aw.position.x = .12 * (t - B[12]); s.tm.set(ml, t); s.jr.root.visible = t < B[13] + .35; if (s.jr.root.visible) s.jr.lambai(t, vis(t, C.jiran12 - .1, B[13] - .1, .55, .6)); renderer.render(sc, cam);
    const e = TK(t); if (e > .05) { renderer.clearDepth(); view([0, 0, 8.2, 0, 0, 0, 40, 0]); s.tk.set(e, e * .94, t); s.tk.mt.color.setHex(0xffffff).lerp(COL(0x8e98d8), ml); s.tk.mt.emissive.setHex(0x6a6058).lerp(COL(0x20264e), ml); renderer.render(s.kf, cam); } };
}
// ================================================================ set K: the room behind the white curtain (babak 14, 17, 18, and the picture in the phone of babak 15)
const LK = V(.66, .055, 1.22); // where the phone is put down, beside the prayer mat
function buildBilik() {
  const s = F.k = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xf0e0cc, 30, 90); s.L = lights(sc, {}); s.L.jauh = 12; s.bl = N.bilik(); sc.add(s.bl); s.tg = tanganBaru(); sc.add(s.tg.root); s.tf = N.telefonMeja(); s.tf.scale.setScalar(.27); sc.add(s.tf); s.tg2 = tanganBaru(); sc.add(s.tg2.root); shadows(sc, s.L.dir, 5, 2048); s.L.dir.shadow.normalBias = .02; s.L.dir.shadow.bias = -.0006; s.bl.st.castShadow = false; s.bl.tr.p.forEach(q => { q.receiveShadow = true; }); noCast(sc);
  const dk = [.10, 2.30, .55, .16, 2.30, -2.7, 44, 385]; s.k14 = jalur([[B[14] - .3, .0, 2.34, 1.35, .05, 2.36, -2.7, 44, 330], [C.lalu14 + 1.4, .06, 2.32, .85, .12, 2.32, -2.7, 44, 385], [B[15], ...dk]]);
  s.k17 = jalur([[B[17] - .3, .80, 2.0, 3.9, .44, .20, 1.0, 42, 40], [C.letak17 + .6, .72, 1.95, 3.9, .38, .30, .9, 42, 40], [C.taubat17, .40, 1.80, 4.2, .18, .70, 0, 46, 20], [C.sunyi17 + 2.4, .18, 1.74, 4.4, .10, .86, -.6, 48, 40], [B[18], .34, 1.62, 4.1, .20, .80, -.6, 48, 40]]);
  s.k18 = jalur([[B[18] - .2, .30, 2.24, 1.15, .22, 2.28, -2.7, 44, 60], [C.jangan18, .22, 2.26, .85, .16, 2.30, -2.7, 44, 60], [B[19] + .3, .05, 2.30, 1.7, .04, 2.32, -2.7, 44, 60]]);
  const TR = aras([[B[14] - .2, .10], [C.lalu14 + 1.0, .20], [C.dan14 + .4, .24], [C.singkap14 + 1.0, .46], [B[15] - .55, .42], [B[15] + .1, .10], [B[17], .0], [B[17] + .1, 0]]), TR18 = aras([[B[18] - .1, .60], [C.jangan18, .58], [C.lepas18, .50], [C.lepas18 + .9, -.02], [C.lepas18 + 1.5, .03], [C.lepas18 + 2.1, 0]]);
  s.tarik = t => t > B[18] ? TR18(t) : t > B[17] ? 0 : TR(t);
  // the state of the room; the camera is set before
  s.atur = (t, tangan = true) => { const mlm = t > B[17] && t < B[18]; T1.set(0, 1, mlm ? .5 : -1.6); langit(s, mlm ? ['bilikMalam', 'bilikMalam', 0] : ['bilikPagi', 'bilikPagi', 0], t, T1); const tk = s.tarik(t); s.bl.set(mlm ? .0 : 1, mlm ? 1 : 0, tk, t, mlm ? .9 : .45); s.tf.visible = mlm; s.tg2.root.visible = false; s.tg.root.visible = tangan && !mlm;
    if (s.tg.root.visible) { const g = s.bl.tr.pinggir.clone(), siang = t < B[17], ms = siang ? eio(p(t, B[14] - .1, C.lalu14 + .9)) * (1 - eio(p(t, B[15] - .62, B[15] - .02))) : 1 - eio(p(t, C.lepas18 + .12, C.lepas18 + 1.1)), lp = siang ? 1 : 1 - eio(p(t, C.lepas18 - .1, C.lepas18 + .22)); const tahan = siang ? g : (t > C.lepas18 ? s.g18 ??= V(0, 0, 0) : g); if (!siang && t > C.lepas18) { const tk0 = TR18(C.lepas18); s.bl.tr.set(1, tk0, C.lepas18, .45); tahan.copy(s.bl.tr.pinggir); s.bl.tr.set(1, tk, t, .45); }
      s.tg.pose(mix(RELAX, PEGANG, clamp(siang ? ms * 1.6 - .6 : lp))); const q = tahan.clone().add(V(.015, 0, .012)).lerp(tahan.clone().add(V(.95, -.95, .8)), 1 - ms); jepit(s.tg, .215, [-.52, .80, -.30], [-.82, -.30, -.35], q); }
    if (mlm) { const a = C.letak17, d = eio(p(t, B[17] - .1, a)), l = eio(p(t, a + .25, a + 1.05)), y = lerp(.85, 0, d); s.tf.position.set(LK.x + .10 * (1 - d), LK.y + .02 + y, LK.z + .35 * (1 - d)); s.tf.rotation.set(Math.PI / 2 - .45 * (1 - d), 0, -.22 + .2 * (1 - d)); s.tf.lukis({ mesej: 0 }, .12); s.tg2.root.visible = l < 1; if (l < 1) { s.tg2.pose(mix({ ...HALF, c: [[.35, .55, .4], [.32, .55, .4], [.35, .55, .4], [.4, .6, .4]], thd: [[.72, .5, .5], [.4, .7, .6], [.1, .85, .5]], sp: .12 }, RELAX, l)); s.tf.updateMatrixWorld(true); const pt = s.tf.localToWorld(V(-.02, -.18, -.12)).add(V(.55 * l, .55 * l, .9 * l)); letak(s.tg2, .27, [-.42, -.10 - .3 * l, -.9], [.05, -1, .12], s.tg2.wrist, V(0, .75, .24), pt); } } };
  s.draw = t => { view(napas((t < B[17] ? s.k14 : t < B[18] ? s.k17 : s.k18)(t), t, .25), .05); s.atur(t); renderer.render(sc, cam); };
}
// ================================================================ set P: the phone in the hand (babak 15 and 16)
const PSK = 2.95, D0 = PSK / (2 * Math.tan(21 * DEG) * W / H), LEBIH = (W * 2.05 - H) / 2;
const HOLD = { c: [[.0, .12, 1.30], [.0, .22, 1.35], [.0, .12, 1.30], [.0, .02, 1.0]], thd: [[.86, .35, .36], [.62, .5, .6], [-.1, .95, .25]], sp: .07 };
const tc = (x, y, z = 0) => V((x - 500) / 1000, (1025 - y) / 1000, z); // a point of the phone's screen canvas, in the phone's own space
const pegangTelefon = (h, tf, sz, tuju, naik = .16) => { tf.updateMatrixWorld(true); const q = tf.getWorldQuaternion(new THREE.Quaternion()), f = V(-.86, .5, .02).applyQuaternion(q).toArray(), g = V(.02, .03, 1).applyQuaternion(q).toArray(); h.pose(HOLD); letak(h, sz * 2.25 / 2.95, f, g, h.wrist, V(0, .5, .2), tf.localToWorld(V(.30, -.70, -.12))); if (tuju) ibuJari(h, HOLD, tf.localToWorld(tuju.clone().add(V(0, 0, naik)))); };
function uiKongsi(c, w, h, { naik, tekan }) { // the sheet with one button slides up over the picture of the curtain
  c.fillStyle = 'rgba(10,8,34,.40)'; c.fillRect(0, 0, w, 150); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.font = '800 46px Poppins'; c.textAlign = 'left'; c.fillText('8:47', 70, 72); const y = lerp(2100, 1050, naik); c.shadowColor = 'rgba(10,8,40,.45)'; c.shadowBlur = 50; c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(0, y, w, 1100, [80, 80, 0, 0]); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.fillStyle = '#d5d2ea'; c.beginPath(); c.roundRect(w / 2 - 70, y + 34, 140, 14, 7); c.fill();
  const b = 1 + .02 * tekan; c.save(); c.translate(w / 2, y + 285); c.scale(b, b); c.shadowColor = `rgba(255,176,32,${.35 + .5 * tekan})`; c.shadowBlur = 40 + 40 * tekan; c.fillStyle = '#ffc845'; c.beginPath(); c.roundRect(-430, -125, 860, 250, 125); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.fillStyle = '#2b1a5c'; c.font = '800 132px Poppins'; c.fillText('Kongsi', -350, 12); c.restore();
}
function uiMesej(c, w, h, { masuk, padam, pilih, tekan }) { // a message that has been passed on many times: what it says stays blurred
  c.fillStyle = '#e9e4f7'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(122,88,204,.09)'; for (let i = 0; i < 60; i++) { c.save(); c.translate((i % 6) * 190 + 40 * (Math.floor(i / 6) % 2), Math.floor(i / 6) * 205 + 260); c.rotate(.78); c.fillRect(-20, -20, 40, 40); c.restore(); } c.fillStyle = '#3b2391'; c.fillRect(0, 0, w, 250); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '800 44px Poppins'; c.fillText('8:47', 70, 66); c.fillStyle = '#cfc6f4'; c.beginPath(); c.arc(140, 172, 54, 0, 7); c.fill(); c.fillStyle = '#8f7ad8'; c.beginPath(); c.arc(140, 158, 19, 0, 7); c.fill(); c.beginPath(); c.ellipse(140, 204, 34, 20, 0, Math.PI, 0); c.fill(); N.kabur(c, 226, 140, 380, 60, 1, 9, '#cfc6f4');
  const k = clamp(masuk) * (1 - padam), e = eback(clamp(masuk)); if (k > .002) { c.save(); c.globalAlpha = Math.min(1, k * 1.6); c.translate(60, 330); c.scale(.7 + .3 * e - .25 * padam, .7 + .3 * e - .25 * padam); c.shadowColor = 'rgba(30,20,80,.28)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, 880, 640, [16, 60, 60, 60]); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0;
    c.strokeStyle = c.fillStyle = '#7a6fb0'; c.lineWidth = 9; c.lineJoin = c.lineCap = 'round'; for (const q of [0, 26]) { c.beginPath(); c.moveTo(46 + q, 48); c.lineTo(72 + q, 72); c.lineTo(46 + q, 96); c.stroke(); } c.font = '600 54px Poppins'; c.fillText('Diteruskan berkali-kali', 128, 76); c.fillStyle = '#d9d3ee'; c.beginPath(); c.roundRect(40, 136, 800, 300, 34); c.fill(); c.save(); c.beginPath(); c.roundRect(40, 136, 800, 300, 34); c.clip(); c.filter = 'blur(46px)'; for (const [x, y, r, f] of [[210, 300, 120, '#a88ac4'], [430, 240, 110, '#e4b48c'], [610, 370, 130, '#7d8cc8'], [320, 470, 130, '#c890a4'], [760, 220, 110, '#b4c0dc']]) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.restore(); N.kabur(c, 48, 474, 784, 130, 2, 15, '#5a5480'); c.restore(); }
  c.fillStyle = '#fff'; c.shadowColor = 'rgba(30,20,80,.25)'; c.shadowBlur = 40; c.beginPath(); c.roundRect(0, 1040, w, 1100, [70, 70, 0, 0]); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0;
  [['Hantar', 1210, '#2f9a45', 1 - pilih], ['Padam', 1460, '#e2402e', pilih]].forEach(([s, y, f, on], i) => { const q = clamp(on), z = 1 + .025 * q - (i ? .03 * tekan : 0); c.save(); c.translate(w / 2, y); c.scale(z, z); c.fillStyle = f; c.globalAlpha = lerp(.45, 1, q); c.shadowColor = f; c.shadowBlur = 46 * q; c.beginPath(); c.roundRect(-430, -108, 860, 216, 108); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.fillStyle = '#fff'; c.font = '800 112px Poppins'; c.fillText(s, -352, 10); c.restore(); });
}
function buildTelefon() {
  const s = F.p = { sc: new THREE.Scene() }, sc = s.sc; s.h = new THREE.HemisphereLight(0xf2eeff, 0x8a7288, 1.75); s.d = new THREE.DirectionalLight(0xffedd0, 2.1); s.d.position.set(-3.5, 6, 8); sc.add(s.h, s.d, s.d.target); s.tf = N.telefonTangan(); s.tf.scale.setScalar(PSK); sc.add(s.tf); s.tg = tanganBaru(); sc.add(s.tg.root); shadows(sc, s.d, 6, 1024); s.d.shadow.camera.far = 30; s.d.shadow.normalBias = .02; noCast(sc); s.tf.traverse(m => { if (m.isMesh) m.receiveShadow = false; });
  RT.p = sasaran(1000, 2050); RT.b = sasaran(W / 2, H / 2, 0); const JR = aras([[B[15], D0 * 1.0], [C.hari15 + .15, D0 * 1.0], [C.cukup15 + .1, 9.7], [C.kongsi15, 8.9], [B[16], 9.0], [C.sabda16, 9.4], [C.hadis16 + .3, 10.0], [B[17], 9.6]]), YY = aras([[C.hari15 + .15, 0], [C.cukup15 + .1, -.20], [C.sabda16 + 1.0, -.20], [C.hadis16 + .3, -.92], [B[17], -.88]]);
  s.draw = t => {
    const b16 = t > B[16] - .1; // the picture of the curtain
    if (!b16) { const x = s.k ??= F.k.k14(B[15] - .001).slice(); view(napas(x.slice(), t, .25), .05, LEBIH); F.k.atur(t, false); ke(RT.p, () => renderer.render(F.k.sc, cam)); s.tf.U.map.value = RT.p.texture; }
    view([-.9, 1.9, 4.2, -2.2, 1.3, -3, 46, 0], .05); F.k.atur(t, false); if (F.k.tf) F.k.tf.visible = false; ke(RT.b, () => renderer.render(F.k.sc, cam)); renderer.clear(); kaburkan(RT.b, 30, .80);
    const nk = eo(p(t, C.hari15 + .7, C.cukup15 + .3)), g16 = eio(p(t, B[16] - .28, B[16] + .30)), pl = eio(p(t, C.hadis16 + 1.0, C.allah16 - .5)), tk = vis(t, C.allah16 + 1.2, C.allah16 + 1.75, .18, .3), tkn = vis(t, C.kongsi15, B[16], .3, .3);
    if (!b16) { s.tf.U.k.value = 1; s.tf.lukis('k' + nk.toFixed(3) + tkn.toFixed(2), (c, w, h) => uiKongsi(c, w, h, { naik: nk, tekan: tkn })); } else { const o = { masuk: p(t, C.masuk16, C.masuk16 + .4), padam: eio(p(t, C.allah16 + 1.45, C.allah16 + 2.0)), pilih: pl, tekan: tk }; s.tf.U.k.value = 1; s.tf.lukis('m' + JSON.stringify(o), (c, w, h) => uiMesej(c, w, h, o)); }
    const g = p(t, C.masuk16, C.masuk16 + .5), gt = g > 0 && g < 1 ? .012 * Math.sin(g * 60) * (1 - g) : 0, on = eio(p(t, C.hari15 + .1, C.cukup15)); s.tf.position.set(gt, YY(t) + .03 * Math.sin(t * .9) * on, 0); s.tf.rotation.set((-.05 + .012 * Math.sin(t * .8)) * on, (-.07 + .015 * Math.sin(t * .6)) * on, gt + .018 * on); 
    // the thumb: in from the edge, stops above “Kongsi”; then from “Hantar” to “Padam”
    const mk = eio(p(t, C.cukup15 - .1, C.kongsi15 - .2)), a = tc(960, 1420), k15 = tc(780, 1352), h16 = tc(790, 1226), p16 = tc(800, 1476), tuju = b16 ? Vl(Vl(k15, h16, g16), p16, pl) : Vl(a, k15, mk), naik = b16 ? lerp(.14, .085, tk) + .06 * Math.sin(pl * Math.PI) : lerp(.20, .13, mk); s.tg.root.visible = on > .02; pegangTelefon(s.tg, s.tf, PSK, tuju, naik + .012 * Math.sin(t * 2.1));
    view([0, 0, JR(t) + .004 * PSK, 0, 0, 0, 42, 0], .1); renderer.clearDepth(); renderer.render(sc, cam); };
}
// ================================================================ set M: Masjid Saujana Impian on a diorama of its own, and the same phone raised towards it (babak 19)
function uiSlot(c, w, h) { // the empty place for the QR code; with ?qr=1 the picture used in the series
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); if (QR) { const i = IMG.qr, k = Math.max(w / i.width, h / i.height); c.imageSmoothingQuality = 'high'; c.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); return; } c.strokeStyle = '#b9b2dc'; c.lineWidth = 16; c.setLineDash([52, 36]); c.beginPath(); c.roundRect(150, 480, 700, 700, 60); c.stroke(); c.setLineDash([]); const q = IMG.logo, z = 640 / q.width; c.drawImage(q, 180, 1330, 640, q.height * z);
}
function buildMasjid() {
  const s = F.m = { sc: new THREE.Scene() }, sc = s.sc; sc.fog = new THREE.Fog(0xdcebf2, 900, 1600); s.L = lights(sc, {}); s.L.jauh = 190; const CX = -8, CZ = -8.5, g = s.g = new THREE.Group(), q = s.q = modelMSI(); q.position.set(-CX, 0, -CZ); g.add(q); sc.add(g);
  const sm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: THREE.DoubleSide }), wl = dinding([[-71, -54.5], [71, -54.5], [71, 54.5], [-71, 54.5]].reverse(), -30, 44, sm, 7.5, undefined, 8); wl.position.y = -5.3; g.add(wl); const st = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }); g.add(cyl(98, 102, 5, st(0x8a5434), 0, -37.6, 0, 60), cyl(94, 98, 2.4, st(0xb0764a), 0, -34.6, 0, 60), mesh(new THREE.TorusGeometry(100, .8, 6, 72).rotateX(Math.PI / 2), st(0xe3ad3e, { emissive: 0x3a2400 }), 0, -35.6, 0)); g.traverse(m => { if (m.isMesh) m.receiveShadow = true; });
  s.aw = awanan([[-150, 60, -260, 46, 17, 22], [-110, 54, -260, 30, 12, 18], [170, 120, -300, 56, 18, 22], [215, 114, -300, 34, 13, 18], [-190, 190, -320, 54, 18, 22], [150, -40, -300, 50, 15, 22], [190, -46, -300, 30, 11, 20], [-170, -70, -280, 52, 15, 22], [-120, -76, -280, 30, 10, 20]], 0xffffff, 5, 1); s.aw.material.emissive = COL(0x9a8c84); sc.add(s.aw);
  const d = s.L.dir; d.castShadow = true; Object.assign(d.shadow.camera, { left: -112, right: 112, top: 100, bottom: -100, near: 10, far: 420 }); d.shadow.mapSize.set(4096, 4096); d.shadow.bias = -.0006; d.shadow.normalBias = .12; d.shadow.radius = 2; noCast(sc);
  const J = T_MSI; s.kam = jalur([[J - .6, ...orb(-24, 13, 410, [0, -8, 0], 36, -60)], [C.jom, ...orb(-31, 14, 450, [0, -8, 0], 36, -200)], [C.rm + .8, ...orb(-36, 14, 460, [0, -8, 0], 36, -220)], [C.msi + .6, ...orb(-39, 12, 440, [0, -10, 0], 36, -200)], [C.qr, ...orb(-41, 12, 435, [0, -10, 0], 36, -190)], [C.qr + 1.1, ...orb(-42, 12, 420, [0, -12, 0], 36, 690)], [DURATION + 1, ...orb(-48, 12, 405, [0, -12, 0], 36, 690)]]);
  // the phone and the hand stand in front of the model, in a scene of their own
  const f = s.fs = new THREE.Scene(); f.add(new THREE.HemisphereLight(0xf0f4ff, 0x9a86b0, 1.9)); const fl = new THREE.DirectionalLight(0xffeecc, 2.3); fl.position.set(-4, 7, 8); f.add(fl, fl.target); s.tf = N.telefonTangan(); s.tf.lukis('slot', uiSlot); s.tg = tanganBaru(); f.add(s.tf, s.tg.root); shadows(f, fl, 4, 1024); fl.shadow.normalBias = .02; noCast(f); s.tf.traverse(m => { if (m.isMesh) m.receiveShadow = false; });
  s.dm = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, map: canvasTex(8, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(40,22,110,.95)'); q.addColorStop(.56, 'rgba(34,18,94,.90)'); q.addColorStop(.66, 'rgba(30,16,84,.60)'); q.addColorStop(.76, 'rgba(24,14,70,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }) })); s.dm.position.z = -4; f.add(s.dm);
  // [t, x, y, scale, turn y, turn z] of the phone; 358 px to a unit at z = 0
  const TP = jalur([[J, .55, -4.6, .92, -.5, .10], [C.infaq + .15, .50, -3.4, .92, -.45, .10], [C.jom + .2, .28, -1.40, .92, -.20, .05], [C.rm + .6, .24, -1.18, .94, -.16, .04], [C.qr - .1, .20, -1.12, .96, -.12, .03], [C.qr + 1.0, 0, .36, 1.07, 0, 0], [DURATION + 1, 0, .36, 1.08, 0, 0]]);
  s.draw = t => { const x = s.kam(t); view(x, 2); langit(s, ['msi', 'msi', 0], t, T1.set(0, 0, 0)); g.rotation.y = -.42 * (1 - eio(p(t, J - .6, C.rm))); s.aw.position.x = 1.2 * (t - J); renderer.render(sc, cam); renderer.clearDepth(); view([0, 0, 10, 0, 0, 0, 30, 0], .1); const a = TP(t), tn = 1 - eio(p(t, C.qr + .3, C.qr + 1.1)); s.tf.position.set(a[0], a[1] + .025 * Math.sin(t * 1.1) * tn, 0); s.tf.scale.setScalar(a[2]); s.tf.rotation.set(-.10 * tn, a[3], a[4]); s.dm.material.opacity = eio(p(t, C.qr, C.qr + .7)); pegangTelefon(s.tg, s.tf, a[2], tc(985, 1560), .05); renderer.render(f, cam); };
}
const pilih = t => (t < B[12] ? F.h : t < B[14] ? F.t : t < B[15] ? F.k : t < B[17] ? F.p : t < T_MSI ? F.k : F.m).draw(t);
// ======================================================================
// On-screen text (wording of the storyboard)
const scenes = [], NAVY = '10,12,40', EMAS = '#ffc845';
function addScene(k) { const s = { k, start: B[k], end: B[k + 1] }; s.layer = el(layers, '', 'layer'); scenes.push(s); s.update = () => {}; return s; }
const shade = (e, c = NAVY) => { e.style.textShadow = `0 4px 0 rgba(${c},.75), 0 0 18px rgba(${c},.55), 0 6px 30px rgba(${c},.9)`; e.style.webkitTextStroke = `8px rgba(${c},.85)`; e.style.paintOrder = 'stroke fill'; return e; };
const cp = (s, txt, top, size = 40) => { const e = chip(s.layer, txt, top); e.style.fontSize = size + 'px'; return e; };
// a verse on the series panel, its reference on a chip above it. hl: [word from, word to, time]; mk: [html, time]
function ayat(s, words, no, ref, top, size, hl, mk, lh = 1.95, mkSize = 41, pt = 50) { const ch = cp(s, ref, top, 42), q = panel(s, [[words, no]], top + 98, hl.map(([a, b, t]) => [0, a, b, t]), mk, size), e = q.e; Object.assign(e.style, { boxSizing: 'border-box', padding: `${pt}px 34px 24px` }); const ay = e.querySelector('.ay'); ay.style.lineHeight = lh; ay.lang = 'ar'; e.querySelector('hr').style.cssText = 'width:80%;margin:12px auto 18px'; e.querySelector('.mk').style.fontSize = mkSize + 'px'; el(e, 'Terjemahan Basmeih', 'tj');
  return { e, ch, upd: (t, a, z) => { const k = eo(p(t, a, a + .6)); fx(e, p(t, a, a + .3) * z, (1 - k) * 60); fx(ch, p(t, a + .15, a + .45) * z); q.upd(t); } }; }
// a hadith on the same panel: Arabic, the translation as it is spoken, the source. parts: [html, time]; terang: { word: [time, next] }, words that glow
function hadis(s, k, top, size, parts, src, { mk = 43, lh = 1.85, nota = '', terang = {} } = {}) {
  const e = el(s.layer, '', 'ayp', { top: top + 'px', boxSizing: 'border-box', padding: '34px 34px 28px', background: 'rgba(12,18,62,.985)' }), a = el(e, '', 'hd', { fontSize: size + 'px', lineHeight: lh, color: '#fff', wordSpacing: '6px' }); a.lang = 'ar'; const w = HADIS[k].map((x, i) => { const q = document.createElement('span'); q.textContent = x; a.append(q, i < HADIS[k].length - 1 ? ' ' : ''); return q; });
  const hr = document.createElement('hr'); hr.style.cssText = 'width:80%;margin:12px auto 20px'; e.append(hr); const m = el(e, parts.map(x => `<span>${x[0]}</span>`).join(' '), 'mk', { fontSize: mk + 'px', fontWeight: 600 }), ms = [...m.children]; el(e, src, 'rj', { fontSize: '36px', marginTop: '18px' }); if (nota) el(e, nota, 'mk', { fontSize: '33px', fontWeight: 500, color: '#d8d6f0', marginTop: '10px' });
  return { e, upd(t, T, z) { fx(e, p(t, T, T + .3) * z, (1 - eo(p(t, T, T + .6))) * 60); ms.forEach((q, i) => { const ya = t >= parts[i][1] - .05, kini = ya && (i === parts.length - 1 || t < parts[i + 1][1] - .05); q.style.color = kini ? '#ffd977' : ya ? '#ffffff' : ''; });
    for (const i in terang) { const T0 = terang[i], u = eio(p(t, T0, T0 + .5)), q = w[i], n = .75 + .25 * Math.sin(t * 2.4); q.style.color = `rgb(255,${Math.round(lerp(255, 200, u))},${Math.round(lerp(255, 69, u))})`; q.style.textShadow = u > .01 ? `0 0 ${34 * u * n}px rgba(255,190,60,.95), 0 0 ${70 * u * n}px rgba(255,170,40,.65)` : 'none'; } } }; }
// a saying in Malay with the source it comes from. parts: [html, time]
function kata(s, top, parts, ref, size = 50, samar = 0) { const e = el(s.layer, '', 'ayp', { top: top + 'px', boxSizing: 'border-box', padding: '34px 40px 30px' }), m = el(e, parts.map(x => `<span>${x[0]}</span>`).join(' '), 'mk', { fontSize: size + 'px', fontWeight: 600, color: '#fff', lineHeight: 1.32 }), ms = [...m.children]; const r = ref ? el(e, ref, 'rj', { fontSize: '36px', marginTop: '16px' }) : null; return { e, upd: (t, a, z) => { const k = eo(p(t, a, a + .6)); fx(e, p(t, a, a + .3) * z, (1 - k) * 60); ms.forEach((q, i) => { q.style.opacity = lerp(samar, 1, p(t, parts[i][1] - .05, parts[i][1] + .25)); }); if (r) r.style.opacity = p(t, a + .3, a + .6); } }; }
const tamat = (t, k, d = .3) => 1 - p(t, B[k + 1] - d - .03, B[k + 1] - .03);
const T_ = (s, html, top, size, m = 24) => { const e = shade(title(s.layer, html, top, size)); e.style.left = e.style.right = m + 'px'; return e; };
// lines that come one after another: parts [html, time]; earlier lines stay
const baris = (s, parts, top, size) => { const e = T_(s, parts.map(x => `<span style="display:block">${x[0]}</span>`).join(''), top, size), c = [...e.children]; return (t, z) => { fx(e, z); c.forEach((q, i) => { const T = parts[i][1], o = p(t, T, T + .22); q.style.opacity = o; q.style.transform = `translateY(${(1 - eo(p(t, T, T + .4))) * 34}px)`; }); }; };
function buildText() {
  addScene(1); // “1 mesej baru” is written on the big screen itself, and on the phone
  { const s = addScene(2), b = baris(s, [['Ada perkara yang kita', C.sebab2], ['<em>tak sanggup</em>', at(2, 'tak') - .1], ['orang lain baca.', at(2, 'orang') - .1]], 236, 78); s.update = t => b(t, tamat(t, 2)); }
  { const s = addScene(3), b = baris(s, [['Tiada wayar', C.tiada3], ['<em>untuk dicabut.</em>', at(3, 'untuk') - .1]], 252, 88); s.update = t => b(t, tamat(t, 3)); }
  { const s = addScene(4), a = ayat(s, AYAT['69:18'], 18, 'Surah Al-Haqqah 69:18', 214, 84, [[0, 5, 1e9]], [['Pada hari itu,', C.ayat4 + .3], ['kamu semua dihadapkan (untuk hitungan amal);', at(4, 'kamu') - .1], ['tidak ada sesuatu pun yang tersembunyi (kepada Allah)', C.tidak4], ['dari perkara-perkara kamu yang tersembunyi', at(4, 'dari') - .1]], 2.0, 44); s.update = t => a.upd(t, C.ayat4 - .9, tamat(t, 4)); }
  { const s = addScene(5), a = kata(s, 236, [['“Yang Maha Mengetahui', at(5, 'Yang') - .1], ['<span style="color:#ffc845">rahsia dan bisikan</span>”', C.rahsia5]], 'Tafsir Ibnu Kathir, 69:18', 60, .30); s.update = t => a.upd(t, C.kepada5 - .1, tamat(t, 5)); }
  { const s = addScene(6), a = hadis(s, 6, 204, 74, [['“Sesungguhnya Allah mendekatkan orang mukmin,', C.hadis6 + .3], ['lalu meletakkan lindungan-Nya ke atasnya', C.lalu6], ['dan menutupinya.”', C.dan6]], 'Sahih Al-Bukhari 2441 (petikan)', { mk: 44 }); s.update = t => a.upd(t, C.hadis6, tamat(t, 6)); }
  { const s = addScene(7), a = hadis(s, 7, 470, 84, [['“Lalu Dia berfirman:', C.hadis7 + .2], ['Adakah kamu tahu dosa ini?', C.tahu7], ['Adakah kamu tahu dosa ini?', at(7, 'Adakah', 1) - .1], ['Maka dia menjawab:', C.jawab7], ['Ya, wahai Tuhanku.”', at(7, 'Ya') - .1]], 'Sahih Al-Bukhari 2441 (petikan)', { mk: 47, lh: 1.95 }); s.update = t => a.upd(t, C.hadis7 + .1, tamat(t, 7)); }
  { const s = addScene(8), a = hadis(s, 8, 470, 84, [['“Sehingga apabila Dia telah membuatnya mengakui dosa-dosanya,', C.hadis8 + .2], ['dan dia melihat dalam dirinya bahawa dia telah binasa,”', C.dan8]], 'Sahih Al-Bukhari 2441 (petikan)', { mk: 47, lh: 1.95 }); s.update = t => a.upd(t, C.hadis8 + .1, tamat(t, 8)); }
  { const s = addScene(9), a = hadis(s, 9, 440, 84, [['“Dia berfirman:', C.hadis9 + .2], ['Aku telah menutupinya bagimu di dunia,', C.tutup9], ['dan Aku mengampunkannya untukmu pada hari ini.', C.ampun9], ['Lalu dia diberikan kitab kebaikannya.”', C.beri9]], 'Sahih Al-Bukhari 2441 (petikan)', { mk: 47, lh: 1.95, terang: { 1: at(9, 'menutupinya') - .1, 6: C.ampun9b } }); s.update = t => a.upd(t, C.hadis9 + .1, tamat(t, 9)); }
  { const s = addScene(10), a = ayat(s, AYAT['69:19'], 19, 'Surah Al-Haqqah 69:19', 330, 80, [[7, 8, C.baca10]], [['Maka sesiapa yang diberikan menerima Kitab amalnya dengan tangan kanannya,', C.ayat10 + .3], ['maka ia akan berkata', C.maka10], ['(dengan sukacitanya kepada sesiapa yang ada di sisinya):', C.dengan10], ['Nah! Bacalah kamu Kitab amalku ini', C.nah10]], 1.95, 42); const w = [...a.e.querySelectorAll('.ay span')].slice(7, 9); s.update = t => { a.upd(t, C.ayat10, tamat(t, 10)); const u = eio(p(t, C.baca10, C.baca10 + .5)), n = .8 + .2 * Math.sin(t * 2.4); w.forEach(q => { q.style.textShadow = u > .01 ? `0 0 ${34 * u * n}px rgba(255,190,60,.95), 0 0 ${70 * u * n}px rgba(255,170,40,.65)` : 'none'; }); }; }
  { const s = addScene(11), g = el(s.layer, '', ''); g.id = 'belah'; const a = shade(el(s.layer, 'Tak sanggup<br>dibaca', 'kiri', { top: '226px', color: '#d4dafc' })), b = shade(el(s.layer, '“Bacalah”', 'kanan', { top: '258px', color: EMAS, fontSize: '82px' })), k = kata(s, 1086, [['Keampunan dosa,', C.ampun11], ['penutupan aib', C.tutup11]], '(As-Sa’di)', 56, .30); s.update = t => { const z = tamat(t, 11, .5), x = F.h.belah ?? 0; g.style.left = (x - 4) + 'px'; g.style.opacity = x > 6 ? eio(p(t, B[11], B[11] + .4)) * z : 0; fx(a, p(t, at(11, 'tak') - .1, at(11, 'tak') + .2) * z * (1 - p(t, B[12] - .95, B[12] - .7)), (1 - eo(p(t, at(11, 'tak') - .1, at(11, 'tak') + .4))) * 34); fx(b, p(t, C.baca11, C.baca11 + .2) * z, 0, .7 + .3 * eback(p(t, C.baca11, C.baca11 + .5))); k.upd(t, C.syurga11, z); }; }
  { const s = addScene(12), b = baris(s, [['Bukan kerana kita', C.bukan12], ['<em>pandai menyorok.</em>', at(12, 'pandai') - .1]], 252, 84); s.update = t => b(t, tamat(t, 12)); }
  { const s = addScene(13), a = hadis(s, 13, 204, 62, [['“Setiap umatku dimaafkan, kecuali orang yang berterang-terangan.', C.hadis13 + .3], ['Dan antara perbuatan tidak tahu malu ialah seseorang melakukan suatu perbuatan pada waktu malam,', C.dan13], ['kemudian tiba waktu pagi sedangkan Allah telah menutupinya,”', C.pagi13]], 'Sahih Al-Bukhari 6069', { mk: 39, lh: 1.8 }); s.update = t => a.upd(t, C.hadis13, tamat(t, 13, .5)); }
  { const s = addScene(14), a = hadis(s, 14, 204, 62, [['“lalu dia berkata: Wahai si fulan, semalam aku telah melakukan begini dan begini.', C.lalu14 + .2], ['Sedangkan dia bermalam dalam keadaan Tuhannya menutupinya,', C.sedang14], ['dan pada waktu pagi dia menyingkap penutup Allah daripada dirinya.”', C.dan14]], 'Sahih Al-Bukhari 6069', { mk: 39, lh: 1.8 }); s.update = t => a.upd(t, C.lalu14 + .1, tamat(t, 14)); }
  addScene(15); // “Kongsi” is written on the button
  { const s = addScene(16), a = hadis(s, 16, 204, 78, [['“Sesiapa yang menutup (aib) seorang Muslim,', C.hadis16 + .3], ['Allah akan menutup (aib)nya pada hari kiamat.”', C.allah16]], 'Sahih Al-Bukhari 2442 (petikan)', { mk: 45, nota: 'Kezaliman dan jenayah tetap perlu dilaporkan.' }); s.update = t => a.upd(t, C.hadis16, tamat(t, 16)); }
  { const s = addScene(17), a = T_(s, 'Dosa sendiri: <em>taubat</em>', 252, 84), b = T_(s, 'Aib orang:<br><em>berhenti di sini</em>', 252, 84), m = a.querySelector('em'), n = b.querySelector('em'); s.update = t => { fx(a, p(t, C.dosa17, C.dosa17 + .25) * (1 - p(t, C.aib17 - .4, C.aib17 - .12)), (1 - eo(p(t, C.dosa17, C.dosa17 + .45))) * 34); m.style.opacity = p(t, C.taubat17, C.taubat17 + .25); fx(b, p(t, C.aib17, C.aib17 + .25) * tamat(t, 17), (1 - eo(p(t, C.aib17, C.aib17 + .45))) * 34); n.style.opacity = p(t, C.henti17, C.henti17 + .25); }; }
  { const s = addScene(18), b = baris(s, [['Jangan tangan kita', C.jangan18], ['<em>yang membukanya.</em>', at(18, 'yang') - .1]], 252, 84); s.update = t => b(t, tamat(t, 18)); }
  { const s = addScene(19), HT = 'Infaq serendah <em>RM1</em><br>Masjid Saujana Impian'; s.t = T_(s, HT, 236, 78); s.ctaT = T_(s, HT, 236, 70, 30);
    s.acct = el(s.layer, QR ? `<div style="font-size:25px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:52px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.12">1209 201 000 4744</div><div style="font-size:25px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>` : '<div class="ruangakaun"></div>', 'card', { left: '160px', right: '160px', top: '1262px', padding: '12px 10px', textAlign: 'center', borderRadius: '34px' });
    s.update = t => { const C0 = C.qr; fx(s.t, ...rise(t, C.jom, C0 + .1)); fx(s.ctaT, ...rise(t, C0 + .15)); fx(s.acct, ...rise(t, C0 + .75)); }; }
}
// ======================================================================
// captions, transitions
const capEl = document.getElementById('cap'), fadeEl = document.getElementById('fade'), whiteEl = document.getElementById('white'), darkEl = document.getElementById('dark'); fadeEl.style.background = '#04060f';
// while a panel carries the spoken words in full, the captions stay off
const CAP_OFF = [[C.ayat4, B[5]], [C.hadis6, B[10]], [C.ayat10, B[11]], [C.hadis13, B[15]], [C.hadis16, B[17]], [C.jom - .1, 999]]; let capIdx = -1;
const capAtas = c => c.k === 16 ? 1540 : 1430;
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
  renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.clear(); pilih(t); s.update(t); updateCaptions(t);
  whiteEl.style.opacity = Math.max(eio(jam_(t, B[6], .40, .55)) * .96, eio(jam_(t, B[12], .35, .5)), eio(jam_(t, B[14], .22, .35)) * .9, eio(jam_(t, T_MSI, .40, .6))); darkEl.style.opacity = Math.max(eio(jam_(t, B[17], .25, .40)), eio(jam_(t, B[18], .28, .40))); fadeEl.style.opacity = p(t, DURATION - .5, DURATION);
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), QR && loadImg('qr', 'qr_phone.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسرﷺ'))]); await document.fonts.ready;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; for (const f of [buildDewan, buildJalan, buildBilik, buildTelefon, buildMasjid]) f(); buildText(); if (!new URLSearchParams(location.search).has('cepat')) for (const t of [DURATION - 3, B[16] + 2, B[13] + 2, B[5] + 3, B[11] + 1, 0]) renderAt(t);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) window.ready.then(() => {
  const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
});
