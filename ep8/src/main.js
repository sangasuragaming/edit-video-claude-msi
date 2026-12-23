// Tadabbur Empat Lapis Hati — EP8 Masjid Saujana Impian
// One continuous walk with a pelita: gate, yard (sadr), house (qalb), room (fu'ad), chest (lubb), then out again at subuh.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, pop, vis, rng, jitter, camera, lights, glow, canvasTex,
  skyBg, island, tree, palm, box, project, el, fx, rise, M } from '../../src/lib.js';
import { CAPTIONS, SCENES, DURATION } from './captions.js';
import { AYAT, HADIS } from './ayat.js';
import * as HD from '../../ep7/src/hand.js';
import { layers, chip, title, V, bez, stars, src2, msiMosque, basic, panel, aim, pin, coin, smooth, Batch } from './kit.js';
const { makeHand, mix } = HD;

const at = (k, word, n = 0) => { const q = CAPTIONS.filter(c => c.k === k).flatMap(c => c.w).filter(w => w[2].toLowerCase().startsWith(word.toLowerCase())); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n][0]; };
const st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
// Cues. Each layer opens with three knocks in the silence before its line (babak 4 has only 1 s of silence, so its knocks sit under "Lapisan pertama").
export const CUE = {
  k1: [3.62, 4.12, 4.62], k4: [st(4) + .12, st(4) + .5, st(4) + .88], k7: [st(7) - 1.12, st(7) - .7, st(7) - .28], k11: [st(11) - 1.35, st(11) - .93, st(11) - .51], k13: [st(13) - 1.0, st(13) - .55, st(13) - .1],
  gate1: 5.0, gate4: st(4) + 1.15, door: st(7) + .05, room: st(11) - .1, win: at(12, 'melihat') - .5, lid: at(13, 'peti') - .35,
  lampOn: 10.75, flare: at(11, 'menyala'), clap: [st(9) + .1, at(9, 'berbolak')], spread: at(10, 'baiklah'), walls: at(6, 'lapangkan') - .5,
  teras: at(15, 'semuanya'), iman: at(15, 'boleh', 1), sweep: st(16) + 1.9, drop: at(17, 'mengalir') - .3, qr: at(17, 'RM1') + .25, words: [at(2, 'empat'), at(2, 'apa'), at(2, 'ulama'), at(2, 'lapisan')],
};
const B = [0, 0, st(2) - .35, st(3) - .5, st(4) - .4, st(5) - .3, st(6) - .35, st(7) - 1.35, st(8) - .35, st(9) - .3, st(10) - .55, st(11) - 1.75, st(12) - .35, st(13) - 1.35, st(14) - .5, st(15) - .75, st(16) - .5, st(17) - .4, DURATION + 1];
CUE.B = B; window.CUE = CUE;
const A = '../../assets/img/';
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.setPixelRatio(1); renderer.setSize(W, H, false);
const IMG = {};
const loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; });
const scenes = [];
function addScene(k, scene, cam) { const s = { k, start: B[k], end: B[k + 1], scene, camera: cam }; s.layer = el(layers, '', 'layer'); scenes.push(s); return s; }
const noShadow = m => { m.traverse(o => { o.userData.noSh = true; }); return m; };

// ======================================================================
// The world. Regions (yard, ext, house, room, ...) are lit by scaling their materials, so a layer can glow while the next stays dark.
const sc = new THREE.Scene(), cam = camera(42); sc.add(cam);
const REG = {};
function RM(reg, c, o = {}) { const m = new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o }); m.userData.base = m.color.clone(); (REG[reg] ??= []).push(m); return m; }
const lit = (reg, k, tint) => REG[reg].forEach(m => { m.color.copy(m.userData.base).multiplyScalar(k); if (tint) m.color.multiply(tint); });
const FL = 1, ZF = -14, ZP = -18.5, ZB = -22, HX = 3.2, TOP = 3.75; // floor height, front wall, partition, back wall, half width, wall top
const w = {}; // everything animated

function wall(b, mat, axis, c, u0, u1, th, holes) { // vertical planks with openings; axis 'x' = wall runs along x at z=c
  const cuts = [u0, u1, ...holes.flatMap(h => [h[0], h[1]])].sort((a, d) => a - d); let n = 0;
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i], d = cuts[i + 1], len = d - a; if (len < .02) continue; const m = Math.max(1, Math.round(len / .36)), h = holes.find(q => (a + d) / 2 > q[0] && (a + d) / 2 < q[1]);
    for (let j = 0; j < m; j++, n++) { const u = a + (j + .5) * len / m, ww = len / m - .012, put = (y0, y1) => { if (y1 - y0 < .02) return; const q = mat[n % mat.length]; axis === 'x' ? b.add(q, ww, y1 - y0, th, u, (y0 + y1) / 2, c) : b.add(q, th, y1 - y0, ww, c, (y0 + y1) / 2, u); };
      if (h) { put(FL, h[2]); put(h[3], TOP); } else put(FL, TOP); }
  }
}
function leaf(par, mats, wd, ht, hx, y, z, dir, reg) { // a hinged door/shutter leaf; dir = +1 extends to +x
  const g = new THREE.Group(); g.position.set(hx, y, z); par.add(g); const n = Math.max(2, Math.round(wd / .2));
  for (let i = 0; i < n; i++) g.add(box(wd / n - .012, ht, .05, mats[i % mats.length], dir * (i + .5) * wd / n, ht / 2, 0));
  const r = RM(reg, 0x5a3422); g.add(box(wd * .92, .1, .08, r, dir * wd / 2, ht * .2, 0), box(wd * .92, .1, .08, r, dir * wd / 2, ht * .8, 0)); return g;
}
function pelita() {
  const g = new THREE.Group(), tin = M(0xc9a24a, { emissive: 0x2a1600 }), dark = M(0x8a6a2c);
  const pts = [[0, 0], [.17, 0], [.18, .03], [.17, .2], [.12, .27], [.05, .3], [.05, .36], [0, .36]].map(q => new THREE.Vector2(...q));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 10), tin)); const h = new THREE.Mesh(new THREE.TorusGeometry(.09, .018, 5, 10), dark); h.position.set(.2, .13, 0); g.add(h, box(.03, .06, .03, basic(0xf4ead0), 0, .38, 0));
  const f = new THREE.Group(); f.position.y = .39; g.add(f); const c = (r, hh, col, z) => { const q = new THREE.ConeGeometry(r, hh, 7); q.translate(0, hh / 2, 0); const m = new THREE.Mesh(q, basic(col)); m.position.z = z; return m; };
  f.add(c(.06, .24, 0xffa630, 0), c(.035, .15, 0xfff4c2, .035)); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(.058, 1), basic(0xffa630)); s.position.y = .02; f.add(s);
  g.userData = { f, gl: glow(0xffb347, 1.6) }; g.userData.gl.position.y = .5; g.add(g.userData.gl); return g;
}

function buildWorld() {
  w.sky = skyBg(0x2a1f5c, 0x8a4a78, 0xf09a62, { midPos: .5, vig: .5, paper: .08 }); sc.add(w.sky.mesh);
  w.hemi = new THREE.HemisphereLight(0xffffff, 0x6a5a5a, 1); w.dir = new THREE.DirectionalLight(0xffffff, 1); w.dir.castShadow = true; sc.add(w.hemi, w.dir, w.dir.target); w.dir.target.position.set(0, 0, -11);
  Object.assign(w.dir.shadow.camera, { left: -13, right: 13, top: 15, bottom: -15, near: 1, far: 60 }); w.dir.shadow.mapSize.set(2048, 2048); w.dir.shadow.bias = -.001; w.dir.shadow.normalBias = .04; w.dir.shadow.radius = 2;
  w.lamp = new THREE.PointLight(0xffa850, 0, 11, 1.3); cam.add(w.lamp);
  // sky
  const r = rng(8); w.starM = basic(0xfff2cc, { transparent: true }); const sb = new Batch(sc); for (let i = 0; i < 620; i++) { const back = i < 380, a = back ? (r() - .5) * 1.5 : r() * 6.283, e = back ? r() * .75 : .06 + r() * 1.3, R = 90, q = .12 + r() ** 3 * .42; sb.add(w.starM, q, q, q, Math.sin(a) * Math.cos(e) * R, Math.sin(e) * R + 1, -Math.cos(a) * Math.cos(e) * R, r(), r(), r()); } w.stars = noShadow(sb.done(new THREE.OctahedronGeometry(1, 0)));
  w.milky = [...Array(26)].map((_, i) => { const k = i / 25, g = glow([0x8fa8ff, 0xc8b4ff, 0xffe2c0][i % 3], 16 + r() * 14); g.position.set(lerp(-34, 34, k) + (r() - .5) * 6, lerp(4, 42, k) + (r() - .5) * 7, -88); sc.add(g); return g; });
  w.sun = glow(0xffc070, 46); w.sun.position.set(-3, 6, 80); w.sun2 = glow(0xfff0c0, 15); w.sun2.position.set(-3, 5, 78); sc.add(w.sun, w.sun2);
  // ground, hills, path, grass
  const gm = RM('yard', 0x7cb860), gg = jitter(new THREE.PlaneGeometry(26, 40, 26, 40), .22, 3); gg.rotateX(-Math.PI / 2); const pos = gg.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) * .5 - .06); const g0 = new THREE.Mesh(gg, gm); g0.position.set(0, 0, -11); sc.add(g0);
  const fm = RM('far', 0x4f8a52), far = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), fm); far.rotation.x = -Math.PI / 2; far.position.y = -.35; sc.add(far);
  for (const [x, z, sx, sy] of [[-22, -60, 20, 5], [16, -66, 26, 4], [30, -48, 14, 6], [-26, 44, 22, 5], [24, 48, 24, 6], [0, 62, 30, 4]]) { const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(1, 2), .14, x + 50), fm); m.scale.set(sx, sy, 9); m.position.set(x, -.6, z); sc.add(noShadow(m)); }
  w.stones = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(jitter(new THREE.CylinderGeometry(.46, .5, .12, 8), .06, i + 4), RM('stone' + i, 0xcfc4b0)); m.position.set(Math.sin(i * 1.7) * .13, .03, -.7 - i * .97); m.rotation.y = i; sc.add(m); const gl = glow(0xffc860, 1.7); gl.position.set(m.position.x, .12, m.position.z); sc.add(gl); w.stones.push({ m, gl, reg: 'stone' + i }); }
  const cone = new THREE.ConeGeometry(.5, 1, 4), gb = new Batch(sc), gs = [RM('yard', 0x6aa84e), RM('yard', 0x8cc866), RM('yard', 0x5c9a48)];
  for (let i = 0; i < 620; i++) { const x = (r() - .5) * 13, z = -.4 - r() * 13; if (Math.abs(x) < .62 || (Math.abs(x) < 1 && z < -11.5)) continue; const s = .1 + r() * .22; gb.add(gs[i % 3], .07, s * 1.6, .07, x, s * .7, z, (r() - .5) * .5, r() * 3, (r() - .5) * .5); } gb.done(cone);
  for (const [i, x, z, s] of [[1, -3.4, -5.2, 2.3], [2, 3.7, -8.2, 2.6], [3, -4.7, -10.6, 2.8], [4, 5.2, -3.4, 2.2], [5, 6.2, -15, 2.9], [6, -6.3, -17, 2.7], [7, -5.6, -24, 2.6], [8, 5.2, -25, 3], [9, 3.4, 9, 2.6], [10, -4.2, 13, 3], [11, 5.5, 16, 3], [12, -2.2, 21, 2.8]]) { const q = palm(i * 13, s); q.traverse(m => { if (m.isMesh) m.material = RM('tree', m.material.color.getHex()); }); q.position.set(x, 0, z); q.rotation.y = i * 1.3; sc.add(q); }
  for (const [i, x, z, s] of [[1, 5.6, -6, 1.5], [2, -6, -7.8, 1.7], [3, -6.6, -2.4, 1.4], [4, -2.6, 7, 1.8], [5, 4.6, 12, 2.2], [6, 1.6, 19, 2.4]]) { const q = tree(i * 7, s); q.traverse(m => { if (m.isMesh) m.material = RM('tree', m.material.color.getHex()); }); q.position.set(x, 0, z); sc.add(q); }
  // fence; the gate leaves double as the shirt of the hook
  const fb = new Batch(sc), f1 = RM('fence', 0xa8794a), f2 = RM('fence', 0x96683c), post = RM('fence', 0x7a4f2e);
  for (const sd of [-1, 1]) { fb.add(post, .16, 1.75, .16, sd * .92, .87, 0); fb.add(post, .22, .1, .22, sd * .92, 1.78, 0); for (let i = 0; i < 23; i++) fb.add(i % 2 ? f1 : f2, .13, 1.1 + (i % 3) * .05, .05, sd * (1.16 + i * .235), .56, 0); for (const y of [.35, .85]) fb.add(post, 5.5, .08, .06, sd * 3.75, y, -.05); }
  for (const sd of [-1, 1]) for (let i = 0; i < 92; i++) fb.add(i % 2 ? f1 : f2, .05, 1.1, .13, sd * 6.5, .56, -.2 - i * .27); fb.done();
  w.gate = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * .8, 0, 0); sc.add(g); g.userData.st = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ flatShading: true })), cp = new THREE.Mesh(new THREE.ConeGeometry(.7071, 1, 4), m.material); cp.geometry.rotateY(Math.PI / 4); cp.scale.set(.17, .12, .05); g.add(m, cp); g.userData.st.push({ m, cp, x: sd * (.1 + i * .2), i }); } g.userData.rail = [.4, 1.05].map(y => { const q = box(.78, .1, .05, post, -sd * .4, y, -.05); g.add(q); return q; }); return g; });
  // torso parts around the shirt panels
  w.body = new THREE.Group(); sc.add(w.body); const sh = M(0x4fa3a0), sk = M(0xe2a878), tr = M(0x3c8683);
  for (const sd of [-1, 1]) { const a = new THREE.Mesh(jitter(new THREE.CapsuleGeometry(.27, 1.5, 4, 9), .03, 5 + sd), sh); a.position.set(sd * .93, .72, -.12); a.rotation.z = sd * .13; const q = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.4, 2), .015, 9), sh); q.position.set(sd * .74, 1.5, -.12); q.scale.set(1.05, .72, .85); w.body.add(a, q); }
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(.3, .34, .9, 10), sk); nk.position.set(0, 2.1, -.08); const co = new THREE.Mesh(new THREE.CylinderGeometry(.35, .42, .2, 10, 1, true), tr); co.position.set(0, 1.93, -.05); co.material.side = THREE.DoubleSide; const bk = box(1.5, 3, .3, sh, 0, .4, -.25); w.body.add(nk, co, bk);
  w.btn = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.035, 1), M(0xd9a441, { emissive: 0x3a2000 })); m.position.set(0, 1.52 - i * .22, .455); w.body.add(m); return m; }); w.placket = box(.13, .95, .03, tr, 0, 1.4, .43); w.body.add(w.placket);
  // the kampung house
  const eb = new Batch(sc), hb = new Batch(sc), rb = new Batch(sc);
  const E = [RM('ext', 0x9a6238), RM('ext', 0x8c5631), RM('ext', 0xa66c40)], HI = [RM('house', 0xb07a48), RM('house', 0xa26c3e), RM('house', 0xbc8654)], RI = [RM('room', 0xa87650), RM('room', 0x9a6a46), RM('room', 0xb4825a)];
  const door = [-.65, .65, FL, 3.1], wf = [[-2.45, -1.45, 1.75, 2.95], [1.45, 2.45, 1.75, 2.95]], wl = [-16.95, -15.65, 1.7, 3.0], wrm = [-20.8, -19.8, 1.8, 2.95], wb = [-.8, .8, 1.75, 3.25];
  wall(eb, E, 'x', ZF + .05, -HX, HX, .06, [door, ...wf]); wall(hb, HI, 'x', ZF - .02, -HX, HX, .06, [door, ...wf]);
  for (const sd of [-1, 1]) { const X = sd * HX; wall(eb, E, 'z', X + sd * .05, ZB, ZF, .06, [wl, wrm]); wall(hb, HI, 'z', X - sd * .02, ZP, ZF, .06, [wl]); wall(rb, RI, 'z', X - sd * .02, ZB, ZP, .06, [wrm]); }
  wall(hb, HI, 'x', ZP + .035, -HX, HX, .06, [door]); wall(rb, RI, 'x', ZP - .035, -HX, HX, .06, [door]);
  wall(eb, E, 'x', ZB - .05, -HX, HX, .06, [wb]); wall(rb, RI, 'x', ZB + .02, -HX, HX, .06, [wb]);
  const F1 = [RM('house', 0x9a5e36), RM('house', 0x8c5430)], F2 = [RM('room', 0x8a5836), RM('room', 0x7c4e30)]; for (let i = 0; i < 16; i++) { const x = -HX + .2 + i * .4; hb.add(F1[i % 2], .39, .12, 4.5, x, FL - .06, (ZF + ZP) / 2); rb.add(F2[i % 2], .39, .12, 3.5, x, FL - .06, (ZP + ZB) / 2); }
  const tim = RM('ext', 0x6a4026), trim = RM('ext', 0xe8d8b0), step = RM('ext', 0xb8885a); for (const x of [-3, -1, 1, 3]) for (const z of [-14.2, -16.8, -19.4, -21.8]) eb.add(tim, .2, 1.1, .2, x, .45, z); eb.add(tim, 6.7, .16, .16, 0, .9, ZF + .1);
  for (const sd of [-1, 1]) eb.add(tim, .16, .16, 8.1, sd * 3.25, .9, -18);
  for (let i = 0; i < 4; i++) eb.add(step, 1.7, .12, .42, 0, .2 + i * .24, -12.5 - i * .36); for (const sd of [-1, 1]) { eb.add(tim, .12, .16, 1.9, sd * .9, .5, -13.0, .59); for (const [y, z] of [[.75, -12.4], [1.4, -13.75]]) eb.add(tim, .1, 1.1, .1, sd * .9, y, z); eb.add(trim, .1, .1, 1.75, sd * .9, 1.62, -13.05, .45); }
  const frame = (b, m, x0, x1, y0, y1, z, t = .1) => { b.add(m, x1 - x0 + 2 * t, t, .12, (x0 + x1) / 2, y1 + t / 2, z); if (y0 > FL) b.add(m, x1 - x0 + 2 * t, t, .16, (x0 + x1) / 2, y0 - t / 2, z); for (const x of [x0 - t / 2, x1 + t / 2]) b.add(m, t, y1 - y0, .12, x, (y0 + y1) / 2, z); };
  frame(eb, trim, ...door, ZF + .09); wf.forEach(q => frame(eb, trim, ...q, ZF + .09)); const it = RM('house', 0xe0c48c), ir = RM('room', 0xd8b47c); frame(hb, it, ...door, ZP + .08); frame(rb, ir, ...wb, ZB + .07);
  for (const sd of [-1, 1]) for (const [q, b, m] of [[wl, hb, it], [wrm, rb, ir]]) { const X = sd * (HX - .07); b.add(m, .1, .1, q[1] - q[0] + .2, X, q[3] + .05, (q[0] + q[1]) / 2); b.add(m, .16, .1, q[1] - q[0] + .2, X, q[2] - .05, (q[0] + q[1]) / 2); for (const z of [q[0] - .05, q[1] + .05]) b.add(m, .1, q[3] - q[2], .1, X, (q[2] + q[3]) / 2, z); eb.add(trim, .06, .08, q[1] - q[0] + .2, sd * (HX + .1), q[3] + .04, (q[0] + q[1]) / 2); eb.add(trim, .06, .08, q[1] - q[0] + .2, sd * (HX + .1), q[2] - .04, (q[0] + q[1]) / 2); }
  eb.done(); hb.done(); rb.done();
  // roof + ceiling, lifted away whenever we look in from above
  w.roof = new THREE.Group(); sc.add(w.roof); const rm = [RM('roof', 0xa8483a), RM('roof', 0x96402f)], rbk = new Batch(w.roof), an = Math.atan2(2.9, 4.75), L = Math.hypot(2.9, 4.75);
  for (const sd of [-1, 1]) for (let i = 0; i < 14; i++) rbk.add(rm[i % 2], .56, .12, L + .1, -3.64 + i * .56, 3.65 + 1.45, -18 + sd * 2.375, sd * an);
  const ce = [RM('house', 0x7a4c2c), RM('room', 0x6a442c)]; rbk.add(ce[0], 6.4, .06, 4.5, 0, TOP + .02, (ZF + ZP) / 2); rbk.add(ce[1], 6.4, .06, 3.5, 0, TOP + .02, (ZP + ZB) / 2); rbk.add(rm[1], 8, .16, .3, 0, 6.58, -18); rbk.done();
  for (const sd of [-1, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([sd * HX, TOP, -13.9, sd * HX, TOP, -22.1, sd * HX, 6.4, -18], 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, RM('ext', 0xb07a48, { side: THREE.DoubleSide })); w.roof.add(m); }
  // openings: doors, shutters, warm panes that show only from outside
  const dm = [RM('ext', 0x7a4a2a), RM('ext', 0x6c4024)], dr = [RM('room2', 0x7c5236), RM('room2', 0x6e472e)], sm = [RM('shut', 0x3f8a7c), RM('shut', 0x357668)];
  w.door = [leaf(sc, dm, .655, 2.08, -.65, FL, ZF, 1, 'ext'), leaf(sc, dm, .655, 2.08, .65, FL, ZF, -1, 'ext')]; w.rdoor = [leaf(sc, dr, .655, 2.08, -.65, FL, ZP, 1, 'room2'), leaf(sc, dr, .655, 2.08, .65, FL, ZP, -1, 'room2')];
  for (const q of wf) { const a = leaf(sc, sm, .5, 1.2, q[0], q[2], ZF + .12, 1, 'shut'), b = leaf(sc, sm, .5, 1.2, q[1], q[2], ZF + .12, -1, 'shut'); a.rotation.y = -2.5; b.rotation.y = 2.5; }
  w.shut = [0, 1].map(i => { const g = new THREE.Group(); g.position.set(-HX - .06, wl[2], wl[i]); sc.add(g); const s = i ? -1 : 1; for (let j = 0; j < 3; j++) g.add(box(.05, 1.3, .205, sm[j % 2], 0, .65, s * (.11 + j * .215))); return g; });
  w.bwin = [leaf(sc, dr, .805, 1.5, wb[0], wb[2], ZB, 1, 'room2'), leaf(sc, dr, .805, 1.5, wb[1], wb[2], ZB, -1, 'room2')];
  const pane = (wd, ht, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), basic(0xffc860, { transparent: true, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; sc.add(m); const g = glow(0xffb050, 3.2); g.position.set(x + (ry ? -.3 : 0), y, z + (ry ? 0 : .3)); sc.add(g); return { m, g }; };
  w.panes = [pane(1.3, 2.1, 0, 2.05, ZF - .06), pane(1, 1.2, 1.95, 2.35, ZF - .06), pane(1, 1.2, -1.95, 2.35, ZF - .06), pane(1.3, 1.3, -HX + .03, 2.35, -16.3, 1), pane(1, 1.15, -HX + .03, 2.375, -20.3, 1)];
  w.spill = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3), basic(0xffb45a, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, map: canvasTex(64, 256, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#fff'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, a, b); }) })); w.spill.position.set(0, .72, -12.9); w.spill.rotation.x = -.99; sc.add(w.spill); w.dg = glow(0xffc070, 4.5); w.dg.position.set(0, 2.1, ZF - .6); sc.add(w.dg);
  // living room decoration: mat, carved panel, curtains, low table with flowers
  const mt = canvasTex(640, 420, (g, a, b) => { g.fillStyle = '#d9a852'; g.fillRect(0, 0, a, b); for (let i = 0; i < 32; i++) for (let j = 0; j < 21; j++) { const d = (i + j) % 4, e = (i - j + 40) % 4; g.fillStyle = d === 0 ? '#8a2f4a' : e === 0 ? '#2f7a5a' : (i + j) % 2 ? '#e8c478' : '#d9a852'; g.fillRect(i * 20 + 1, j * 20 + 1, 18, 18); } g.strokeStyle = '#8a2f4a'; g.lineWidth = 26; g.strokeRect(13, 13, a - 26, b - 26); });
  const tk = new THREE.Mesh(new THREE.BoxGeometry(2.1, .03, 3.0), RM('tikar', 0xffffff, { map: mt })); tk.position.set(-1.35, FL + .02, -16.3); sc.add(tk);
  const uk = new Batch(sc), um = RM('ukir', 0xe8b04a), ub = RM('ukir', 0x7a4a26); uk.add(ub, .04, .46, 1.9, -HX + .08, 3.36, -16.3); for (let i = 0; i < 9; i++) { uk.add(um, .05, .17, .17, -HX + .11, 3.36, -17.06 + i * .19, Math.PI / 4); if (i < 8) for (const y of [3.22, 3.5]) uk.add(um, .05, .08, .08, -HX + .11, y, -16.965 + i * .19, Math.PI / 4); } for (const y of [3.14, 3.58]) uk.add(um, .07, .05, 1.94, -HX + .1, y, -16.3); uk.done();
  w.cur = [-1, 1].map(sd => { const g = new THREE.PlaneGeometry(.5, 1.75, 8, 8), m = new THREE.Mesh(g, RM('langsir', sd < 0 ? 0xf0e2d0 : 0xeadac6, { side: THREE.DoubleSide })); m.position.set(-HX + .2, 2.28, -16.3 + sd * .68); m.rotation.y = Math.PI / 2; sc.add(m); m.userData = { o: g.attributes.position.array.slice(), sd }; return m; }); const rod = box(.05, .05, 2, RM('langsir', 0xc8963c), -HX + .2, 3.13, -16.3); sc.add(rod);
  const tb = new Batch(sc), tw = RM('ukir', 0x8a5230); tb.add(tw, .55, .07, .55, -2.75, FL + .48, -14.95); for (const a of [-1, 1]) for (const b of [-1, 1]) tb.add(tw, .07, .46, .07, -2.75 + a * .2, FL + .23, -14.95 + b * .2); tb.done(); const vs = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, .3, 7), RM('langsir', 0x4a8ab0)); vs.position.set(-2.75, FL + .66, -14.95); sc.add(vs); for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.09, 0), RM('langsir', [0xe8607a, 0xf0b040, 0xffffff][i % 3])); f.position.set(-2.75 + Math.cos(i * 1.05) * .13, FL + .92 + (i % 2) * .1, -14.95 + Math.sin(i * 1.05) * .13); sc.add(f); }
  w.dec = [glow(0xffb850, 2.6), glow(0xffc860, 2.6), glow(0xffe0b0, 2.8)]; w.dec[0].position.set(-1.6, 1.2, -16.3); w.dec[1].position.set(-2.9, 3.36, -16.3); w.dec[2].position.set(-2.8, 2.3, -16.3); w.dec.forEach(g => sc.add(g));
  // the chest
  w.chest = new THREE.Group(); w.chest.position.set(0, FL, -21.3); sc.add(w.chest); const cw = [RM('chest', 0x7a4526), RM('chest', 0x6c3b20)], cg = RM('chest', 0xe3ad3e, { emissive: 0x3a2400 }), cb = new Batch(w.chest);
  for (let i = 0; i < 5; i++) for (const z of [-.28, .28]) cb.add(cw[i % 2], .2, .5, .05, -.4 + i * .2, .29, z); for (const x of [-.5, .5]) cb.add(cw[0], .05, .5, .6, x, .29, 0); cb.add(cw[1], 1, .05, .56, 0, .06, 0); for (const x of [-.36, .36]) cb.add(cg, .07, .52, .64, x, .29, 0); for (const x of [-.36, .36]) cb.add(cw[1], .09, .46, .5, x, .29, 0); cb.add(cg, 1.08, .05, .66, 0, .05, 0); cb.done();
  w.lid = new THREE.Group(); w.lid.position.set(0, .55, -.31); w.chest.add(w.lid); const half = (r2, l, m) => { const g = new THREE.CylinderGeometry(r2, r2, l, 8, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); g.scale(1, .72, 1); const q = new THREE.Mesh(g, m); q.position.set(0, 0, .31); return q; }; const l0 = half(.31, 1.04, cw[0]); w.lid.add(l0); for (const x of [-.36, .36]) { const q = half(.325, .08, cg); q.position.x = x; w.lid.add(q); } w.lid.add(box(1.06, .05, .64, cg, 0, .01, .31), box(.16, .18, .05, cg, 0, -.04, .645));
  w.cin = new THREE.Mesh(new THREE.PlaneGeometry(.94, .5), basic(0xfffaf0, { transparent: true })); w.cin.rotation.x = -Math.PI / 2; w.cin.position.y = .5; w.chest.add(w.cin); w.cgl = glow(0xfff6e0, 3); w.cgl.position.y = .8; w.chest.add(w.cgl);
  const cn = new THREE.CylinderGeometry(1.1, .4, 2.4, 14, 1, true); cn.translate(0, 1.2, 0); w.beam = new THREE.Mesh(cn, basic(0xfff2d0, { transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, map: canvasTex(8, 128, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#000'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, a, b); }) })); w.beam.position.y = .5; w.beam.scale.z = .6; w.chest.add(w.beam); w.mote = [...Array(16)].map((_, i) => { const g = glow(0xfff4d0, .12); g.userData = { x: (r() - .5) * .9, z: (r() - .5) * .4, ph: r(), i }; w.chest.add(g); return g; });
  // stone walls (babak 6)
  w.stone = [-1, 1].map(sd => { const g = new THREE.Group(), b = new Batch(g), ms = [RM('batu', 0x8d8a98), RM('batu', 0x7d7a8a), RM('batu', 0x9b98a4)]; sc.add(g); for (let j = 0; j < 11; j++) for (let i = 0; i < 12; i++) b.add(ms[Math.floor(r() * 3)], .62 + r() * .26, .57, .97, sd * .3, .28 + j * .58, -2.2 - i + (j % 2) * .5, 0, (r() - .5) * .05); b.done(); return g; });
  // four thresholds (babak 2): laid out on screen for the fixed camera of that shot
  const F = 960 / Math.tan(44 * Math.PI / 360), N = [['صدر', 452, 455, 150], ['قلب', 345, 640, 118], ['فؤاد', 255, 800, 92], ['لبّ', 178, 935, 74]]; w.th = N.map(([ar, hw, py, fs], i) => {
    const d = [3.4, 5.2, 7.6, 10.4][i], k = d / F, g = new THREE.Group(), m = basic(0xffc860, { transparent: true }), hwu = hw * k, y1 = 1.6 + (960 - py) * k, t = 11 * k; g.position.set(0, 0, .9 - d); sc.add(g); g.add(box(hwu * 2 + t, t, t, m, 0, y1, 0), box(t, y1, t, m, -hwu, y1 / 2, 0), box(t, y1, t, m, hwu, y1 / 2, 0));
    const tex = canvasTex(1024, 384, (c, a, b) => { c.font = '700 230px Amiri'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.shadowColor = '#ffb030'; c.shadowBlur = 40; c.fillStyle = '#ffe9a8'; c.fillText(ar, a / 2, b / 2); }), q = fs / 230 * k; const tx = new THREE.Mesh(new THREE.PlaneGeometry(1024 * q, 384 * q), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); tx.position.set(0, y1 + fs * .62 * k, .01); g.add(tx); const gl = glow(0xffb040, 300 * k * fs / 100); gl.position.copy(tx.position); g.add(gl); return { g, m, tx: tx.material, gl, t: CUE.words[i] }; });
  // floor plan drawn with light (babak 3)
  w.plan = [[-6.5, 6.5, 0, -24.5, .2, 'laman'], [-HX, HX, ZF, ZB, 3.75, 'rumah'], [-HX, HX, ZP, ZB, 3.75, 'bilik'], [-.55, .55, -20.95, -21.65, 1.6, 'peti']].map(([x0, x1, z0, z1, y, word], i) => { const m = basic([0x9fe8a0, 0xffd060, 0xffa048, 0xffffff][i], { transparent: true, depthTest: false }), g = new THREE.Group(); sc.add(g); const e = [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]].map(([a, b, c, d]) => { const q = new THREE.Mesh(new THREE.BoxGeometry(1, .05, 1), m); q.renderOrder = 20 + i; g.add(q); return { q, a, b, c, d }; }); const gl = glow([0x60c070, 0xffb030, 0xff8020, 0xffffff][i], 3); gl.material.depthTest = false; gl.renderOrder = 25; g.add(gl); return { m, g, e, gl, y, t: i === 3 ? at(3, 'ada', 3) : at(3, word), th: [.13, .15, .13, .12][i] }; });
  // hands and the pelita
  w.h = makeHand(); sc.add(w.h.root); w.pel = new THREE.Group(); cam.add(w.pel); w.pl = pelita(); w.pel.add(w.pl); w.lh = makeHand({ mirror: true }); w.pel.add(w.lh.root); w.lh.root.scale.setScalar(.46); w.lh.pose(mix(HD.CUP, HD.OPEN, .35)); aim(w.lh, [.45, .22, -.9], [0, 1, .16]); w.lh.root.position.set(-.18, -.16, .27);
  w.match = new THREE.Group(); w.match.add(box(.018, .5, .018, M(0xe8cfa0), 0, .25, 0)); w.mf = glow(0xffb040, .5); w.mf.position.y = .54; const mc = new THREE.Mesh(new THREE.ConeGeometry(.035, .13, 6), basic(0xffd070)); mc.position.y = .56; w.match.add(w.mf, mc); sc.add(w.match);
  // broom and leaves (babak 16)
  w.broom = new THREE.Group(); sc.add(w.broom); const bb = new Batch(w.broom), bm = [M(0xb98a4a), M(0xa67838), M(0xcc9c58)]; for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()), sp = .17 * d; bb.add(bm[i % 3], .014, 1.15, .014, Math.cos(a) * (sp * .55 + .012), -.42, Math.sin(a) * (sp * .4 + .012), -Math.sin(a) * sp * .55, 0, Math.cos(a) * sp * .8); } bb.add(M(0xc23a3a), .13, .07, .13, 0, .02, 0); bb.add(M(0xc23a3a), .12, .05, .12, 0, -.09, 0); bb.done();
  w.leaves = [...Array(34)].map((_, i) => { const g = new THREE.CircleGeometry(.09 + r() * .06, 5), m = new THREE.Mesh(g, M([0xc87830, 0xd9a040, 0x9a5a28][i % 3], { side: THREE.DoubleSide })); m.scale.y = .55; m.userData = { x: (r() - .5) * 1.8, z: -1.2 - r() * 1.9, a: r() * 6, d: r() }; sc.add(m); return m; });
  sc.traverse(m => { if (m.isMesh && m.material.isMeshLambertMaterial && !m.userData.noSh) { m.receiveShadow = true; m.castShadow = true; } }); g0.castShadow = far.castShadow = false;
}

// three knocks: the hand slides in, raps the surface with its knuckles, slides out
const knockAmt = (t, ks) => Math.max(...ks.map(k => (t < k ? eio(p(t, k - .17, k)) : 1 - eo(p(t, k, k + .2)))));
function knock(t, ks, pt, sz, f, q, nrm, side) {
  const e = eio(p(t, ks[0] - .62, ks[0] - .2)) * (1 - eio(p(t, ks[2] + .2, ks[2] + .7))); w.h.root.visible = e > .001; if (!w.h.root.visible) return;
  w.h.root.scale.setScalar(sz); w.h.pose(HD.GRIP); const a = knockAmt(t, ks), ff = [f[0], f[1] - .12 * (1 - a), f[2]]; aim(w.h, ff, q);
  pin(w.h, w.h.fingers[1].b, V(0, 0, 0), V(...pt).addScaledVector(V(...nrm), .15 * sz + .24 * (1 - a) * sz * 2).addScaledVector(V(...side), 1 - e));
}
const C2 = [0, 1.6, .9, 0, 1.6, -8, 44];
// camera: time -> [position, target, fov]
const camKeys = () => [
  [0, [0, 1.2, 3.2, 0, 1.2, 0, 41]], [1.5, [0, 1.17, 3.02, 0, 1.17, 0, 41]], [CUE.gate1 - .5, [0, 1.17, 3.02, 0, 1.17, 0, 41]], [6.9, [0, 1.4, 3.1, 0, 1.5, -4, 43]], [9.35, C2], [17.1, C2],
  [18.7, [0, 37, -7, 0, 0, -13, 42]], [24.35, [0, 36, -7, 0, 0, -13, 42]], [CUE.k4[0] - .05, [0, 1.62, 2.9, 0, 1.15, 0, 44]], [CUE.gate4 + .2, [0, 1.62, 2.7, 0, 1.2, 0, 44]], [32.6, [0, 1.65, -3.0, 0, 1.75, -14, 46]],
  [41.2, [0, 1.65, -5.0, 0, 1.75, -14, 46]], [44.9, [0, 1.65, -5.6, 0, 2.0, -14, 46]], [47.0, [0, 1.75, -6.6, 0, 2.7, -14, 48]], [CUE.k7[0] - .1, [0, 2.65, -11.7, 0, 2.3, -14, 46]], [CUE.door + .7, [0, 2.65, -11.6, 0, 2.3, -14, 46]],
  [54.4, [0, 2.6, -14.6, -.8, 2.4, -18, 52]], [56.4, [1.95, 2.55, -16.0, -3.2, 2.68, -16.3, 60]], [64.0, [1.7, 2.55, -16.1, -3.2, 2.68, -16.3, 58]], [67.2, [1.0, 2.5, -16.2, -3.2, 2.62, -16.3, 56]]];
const camIn = () => [[B[10], [-3.0, 1.75, 1.6, -.15, 5.2, -14, 50]], [77.4, [-2.2, 1.75, .6, -.1, 5.0, -14, 50]]];
const camRoom = () => [[B[11], [0, 2.6, -15.9, 0, 2.2, -18.5, 46]], [CUE.room + .7, [0, 2.6, -16.0, 0, 2.2, -18.5, 46]], [83.6, [0, 2.45, -18.25, 0, 2.05, -22, 56]], [88.8, [0, 2.4, -18.6, 0, 2.1, -22, 56]], [91.2, [0, 2.1, -19.5, 0, 2.86, -22, 58]], [97.0, [0, 2.05, -19.8, 0, 2.9, -22, 58]],
  [CUE.k13[0] - .1, [0, 2.65, -18.85, 0, 1.95, -21.3, 48]], [CUE.lid + 1.5, [0, 2.6, -18.8, 0, 2.0, -21.3, 48]], [111.4, [0, 2.65, -19.0, 0, 1.95, -21.3, 46]], [B[14] + 1.1, [0, 2.5, -20.75, 0, 1.4, -21.3, 46]], [B[15] + .1, [0, 3.6, -20.0, 0, 1.0, -21.3, 46]], [129.3, [0, 24, -.4, 0, 0, -16.3, 41]], [138, [0, 24.4, -.2, 0, 0, -16.3, 41]]];
const camDawn = () => [[B[16], [.25, 1.8, -4.7, .25, .95, 0, 54]], [B[17] + .4, [.2, 1.8, -4.4, .2, .97, 0, 54]]];
let KEYS;
const MOOD = { senja: [0x2a1f5c, 0x8a4a78, 0xf09a62], senja2: [0x1c1848, 0x55346c, 0xa85a5c], malam: [0x0a1034, 0x1c2860, 0x3a4a86], gelap: [0x060a26, 0x121a48, 0x24305e], subuh: [0x3a5a9c, 0xf0a48c, 0xffd49a] };
const mood = n => ({ top: MOOD[n][0], mid: MOOD[n][1], bot: MOOD[n][2] });
const col = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);

function world(t) {
  const q = smooth(t, KEYS[t < B[10] ? 0 : t < B[11] ? 1 : t < B[16] ? 2 : 3]), walk = vis(t, CUE.gate4 + .4, 32.6, .5, .5) + vis(t, 47.0, 48.1, .3, .3) * .8, bob = Math.sin(t * 7.2) * .03 * walk, dr = t < B[10] || (t > B[11] && t < B[14]) ? 1 : 0;
  cam.position.set(q[0] + Math.sin(t * 3.6) * .025 * walk + Math.sin(t * .7) * .012 * dr, q[1] + bob + Math.sin(t * .9) * .01 * dr, q[2]); cam.fov = q[6]; cam.updateProjectionMatrix(); cam.lookAt(q[3], q[4], q[5]); cam.updateMatrixWorld(true);
  const top = vis(t, 17.75, 25.0, .25, .25), doll = t >= B[15] - .2 && t < B[16], out = t >= B[10] && t < B[11], dawn = t >= B[16]; w.roof.visible = !(top > .5 || doll);
  // --- sky and key light
  const nite = p(t, 17.5, 19), dusk2 = p(t, 8.5, 11); if (dawn) w.sky.mix(mood('subuh'), mood('subuh'), 0); else if (t < 17.4) w.sky.mix(mood('senja'), mood('senja2'), dusk2); else w.sky.mix(mood('senja2'), mood(t > 88 ? 'gelap' : 'malam'), nite);
  const open = eio(p(t, CUE.walls, 48.3)), bw = eio(p(t, CUE.win, CUE.win + 1.5));
  w.starM.opacity = dawn ? 0 : t < 40 ? .7 * nite : 1; const mk = dawn || out ? 0 : t > 88 ? 1 : t > B[6] ? .55 * open : 0; w.milky.forEach((g, i) => { g.material.opacity = mk * (.17 + .05 * Math.sin(t * .8 + i)); g.visible = mk > .01; }); w.sun.visible = w.sun2.visible = dawn; w.sun.material.opacity = .85; w.sun2.material.opacity = .9;
  const inn = t > 54 && !out && !doll && !dawn; let hi = lerp(1.55, .62, dusk2), di = lerp(2.3, .75, dusk2), dc = 0xffc890, hc = 0xf0dcff; if (t > 17.4) { hi = .62; di = .6; dc = 0x9ab4ff; hc = 0xb0c0ff; } if (top) { hi = 1.0; di = .8; } if (inn) { hi = .75; di = .25; hc = 0xe8dcff; } if (out) { hi = .8; di = .75; } if (doll) { hi = 2.0; di = 1.7; dc = 0xfff0d8; hc = 0xffffff; } if (dawn) { hi = 1.7; di = 2.5; dc = 0xffcf98; hc = 0xffeedd; }
  w.hemi.intensity = hi; w.hemi.color.setHex(hc); w.dir.intensity = di; w.dir.color.setHex(dc); w.dir.position.set(...(dawn ? [-7, 11, 9] : doll ? [-9, 24, 6] : [-10, 18, 6]));
  // --- how much each layer glows
  let yard = 1, ext = 1, house = .5, room = .4, chest = 1; const D = p(t, B[10] - .1, B[10] + .1), flare = p(t, CUE.flare - .05, CUE.flare + .5), sp = eio(p(t, CUE.spread, CUE.spread + 1.5)); w.fl = flare;
  if (top) { yard = .75; ext = house = .95; room = .95; }
  if (inn) { house = .55; room = lerp(.3, 1.2, eio(flare)); if (t > B[14]) room = 1.4; }
  if (out) { yard = lerp(.8, 1.5, sp); ext = lerp(.65, 1.35, sp); }
  const ter = eio(p(t, CUE.teras, CUE.teras + 1.6)), im = eio(p(t, CUE.iman, CUE.iman + .9)), is = eio(p(t, 128.2, 129.4));
  if (doll) { yard = lerp(.16, .95, is); ext = lerp(.18, .5, is) + .4 * im; house = lerp(.07, 1.05, im); room = lerp(.06, 1.25, ter); chest = lerp(.12, 1.3, ter); yard += .2 * ter; house += .15 * ter; }
  if (dawn) { yard = 1.05; }
  const warm = col(0xffffff, 0xffdca8, out ? sp : doll ? .35 : 0); lit('yard', yard, warm); lit('far', top || doll ? yard * .6 : inn ? .4 : 1); lit('tree', inn ? .4 : yard); lit('fence', yard); lit('ext', ext, warm); lit('roof', out ? lerp(.7, 1.3, sp) : 1); lit('shut', ext); lit('house', house, col(0xffffff, 0xffe0b0, .5)); lit('room', room, col(0xffffff, 0xffe0b0, .5)); lit('room2', doll ? Math.max(room, house * .5) : inn ? Math.max(.5, room) : 1); lit('chest', chest); lit('batu', 1);
  const dec = [at(8, 'iman'), at(8, 'cintai') + .1, at(8, 'diperhiaskannya') + .1].map(a => eio(p(t, a, a + .6))), dk = i => (doll ? house : lerp(.4, 1.7, dec[i])); lit('tikar', dk(0)); lit('ukir', dk(1)); lit('langsir', dk(2)); w.dec.forEach((g, i) => { g.material.opacity = inn && t < 68 ? .34 * dec[i] + .4 * vis(t, [at(8, 'iman'), at(8, 'cintai'), at(8, 'diperhiaskannya')][i], [at(8, 'iman'), at(8, 'cintai'), at(8, 'diperhiaskannya')][i] + 1, .3, .7) : 0; g.visible = g.material.opacity > .01; });
  w.stones.forEach((s, i) => { const a = lerp(35.9, 37.6, i / 11), k = t < B[7] + 2 ? eio(p(t, a, a + .5)) : 0; lit(s.reg, doll ? yard : top ? .6 : 1 + 1.1 * k, k > 0 ? col(0xffffff, 0xffd890, k) : null); s.gl.material.opacity = .5 * k; s.gl.visible = k > .01; });
  // --- hook: shirt panels turn into the gate on the third knock
  const K3 = CUE.k1[2], op = t < 17.4 ? eio(p(t, CUE.gate1, CUE.gate1 + 2.4)) : dawn ? .9 : eio(p(t, CUE.gate4, CUE.gate4 + 1.7)), fk = yard;
  w.gate.forEach((g, gi) => { const sd = gi ? 1 : -1; g.rotation.y = -sd * op * 1.75; g.userData.st.forEach(s => { const k = eio(p(t, K3 + .02 + s.i * .07, K3 + .42 + s.i * .07)), X = s.x, z = .42 * Math.cos(X / .8 * 1.2) - .06, sl = Math.atan(.42 * 1.5 * Math.sin(X / .8 * 1.2)), h = lerp([2.58, 2.56, 2.5, 2.42][s.i], 1.42 + .1 * (3 - s.i) / 3, k), y0 = lerp(-.7, .1, k); s.m.scale.set(lerp(.2 / Math.cos(sl) + .012, .172, k), h, lerp(.12, .05, k)); s.m.position.set(X - sd * .8, y0 + h / 2, z * (1 - k)); s.m.rotation.y = sl * (1 - k); s.cp.visible = k > .02; s.cp.position.set(X - sd * .8, y0 + h + .06 * k, 0); s.cp.scale.set(.172 * k, .12 * k, .05 * k); s.m.material.color.setHex(0x4fa3a0).lerp(new THREE.Color(s.i % 2 ? 0xa8794a : 0x96683c), k).multiplyScalar(k < 1 ? 1 : fk); }); g.userData.rail.forEach(r => { r.visible = t > K3 + .3; }); });
  const bd = eio(p(t, K3, K3 + .4)); w.body.visible = bd < 1; w.body.position.z = -bd * .8; w.body.scale.setScalar(Math.max(.01, 1 - bd * .35)); w.btn.forEach(m => { m.visible = bd < .1; }); w.placket.visible = bd < .1;
  // --- doors, shutters, wind
  const swing = (l, k, m = 1.7) => { l[0].rotation.y = k * m; l[1].rotation.y = -k * m; }, dOpen = doll ? im : t < B[10] ? eio(p(t, CUE.door, CUE.door + 1.6)) : inn ? 1 : 0; swing(w.door, dOpen); swing(w.rdoor, doll ? ter : t < B[11] ? 0 : eio(p(t, CUE.room, CUE.room + 1.7))); swing(w.bwin, doll || out || t < B[11] ? 0 : bw, -2.2);
  const wind = vis(t, st(9) - .2, B[10] + .5, .4, .4); let sa = 2.2; for (const c of CUE.clap) sa = Math.min(sa, t < c ? lerp(2.2, 0, eio(p(t, c - .3, c)) ) : lerp(0, 2.2, eio(p(t, c + .12, c + .6)))); if (wind > 0) sa = Math.min(2.2, sa + Math.sin(t * 9) * .08 * wind * (sa > .5 ? 1 : 0)); w.shut[0].rotation.y = -sa; w.shut[1].rotation.y = sa; if (out || doll) { w.shut[0].rotation.y = -2.2; w.shut[1].rotation.y = 2.2; }
  w.cur.forEach(m => { const a = m.geometry.attributes.position, o = m.userData.o; for (let i = 0; i < a.count; i++) { const x = o[i * 3], y = o[i * 3 + 1], dn = (.875 - y) / 1.75; a.setXYZ(i, x + Math.sin(t * 5 + dn * 3) * .06 * wind * dn, y, Math.sin(x * 26) * .035 + dn * dn * wind * (.42 + .2 * Math.sin(t * 7 + dn * 4 + m.userData.sd))); } a.needsUpdate = true; });
  // --- light seen through openings
  w.panes.forEach((o, i) => { let k = 0; if (out) k = i === 0 ? lerp(0, 1, eio(p(t, at(10, 'seketul'), at(10, 'seketul') + .8))) : eio(p(t, CUE.spread + (i - 1) * .32, CUE.spread + (i - 1) * .32 + .5)); o.m.material.opacity = k; o.g.material.opacity = k * .55; o.m.visible = o.g.visible = k > .01; }); if (out) { swing(w.door, eio(p(t, at(10, 'seketul'), at(10, 'seketul') + 1))); }
  const spk = out ? eio(p(t, at(10, 'seketul'), at(10, 'seketul') + 1)) : t < B[8] ? dOpen : 0; w.spill.material.opacity = .6 * spk; w.dg.material.opacity = (out ? .8 : .45) * spk * (t < B[8] ? 1 - p(t, 51, 52.6) : 1); w.spill.visible = w.dg.visible = spk > .01;
  if (t < B[8] && t > B[7]) lit('house', lerp(.55, 1.5, dOpen * (1 - p(t, 52.5, 55))), col(0xffffff, 0xffd090, .8));
  // --- chest
  const ld = doll ? ter : eio(p(t, CUE.lid, CUE.lid + 1.7)), puls = 1 + .04 * Math.sin(t * 1.6); w.lid.rotation.x = -ld * 1.75; w.cin.material.opacity = ld; w.cgl.material.opacity = ld * (doll ? .95 : .5); w.cgl.scale.setScalar((doll ? lerp(1, 13, ter) : lerp(.5, 1.9, ld)) * puls); w.beam.material.opacity = ld * (doll ? .3 : .24); w.beam.visible = w.cgl.visible = ld > .01; w.mote.forEach(g => { const u = (g.userData.ph + t * .11) % 1; g.position.set(g.userData.x + Math.sin(t + g.userData.i) * .05, .5 + u * 1.5, g.userData.z); g.material.opacity = ld * Math.sin(u * Math.PI) * .9; g.visible = ld > .01; });
  // --- stone walls slide in, then away
  const shutIn = eio(p(t, B[6] - .55, B[6] + .35)); w.stone.forEach((g, i) => { const sd = i ? 1 : -1; g.visible = t > B[6] - .6 && t < B[7]; g.position.x = sd * (lerp(5.5, .82, shutIn) + open * 6.2); g.position.y = -open * 3.4; });
  // --- thresholds
  const thv = vis(t, 9.4, 17.55, .6, .4); w.th.forEach((o, i) => { o.g.visible = thv > .01; const on = eo(p(t, o.t, o.t + .5)), fl2 = 1 + .06 * Math.sin(t * 6 + i); o.m.opacity = thv * lerp(.05, .9, on); o.tx.opacity = thv * on; o.gl.material.opacity = thv * .42 * on * fl2; });
  // --- plan
  w.plan.forEach((o, i) => { const k = p(t, o.t - .15, o.t + (i === 3 ? .5 : .8)), a = k > 0 ? 1 - p(t, 24.5, 24.9) : 0; o.g.visible = a > .01; o.m.opacity = a; o.e.forEach((s, j) => { const u = clamp(k * 4 - j), dx = s.c - s.a, dz = s.d - s.b, L = Math.hypot(dx, dz) * u; s.q.visible = u > .001; s.q.position.set(s.a + dx * u / 2, o.y, s.b + dz * u / 2); s.q.scale.set(dx ? L + o.th : o.th, 1, dz ? L + o.th : o.th); if (u > 0 && u < 1) o.gl.position.set(s.a + dx * u, o.y, s.b + dz * u); }); o.gl.material.opacity = k < 1 && k > 0 ? .9 : 0; });
  // --- pelita, carried in the lower left
  const hold = vis(t, 8.9, 17.8, .8, .4) + vis(t, 25.0, B[10] + .3, .6, .3) + vis(t, B[11] - .3, B[14] + .5, .3, .6), ctr = 1 - p(t, 17, 18), on = t < 20 ? eo(p(t, CUE.lampOn, CUE.lampOn + .5)) : 1; w.pel.visible = hold > .01;
  const tn = Math.tan(cam.fov * Math.PI / 360), dpt = 1.45, lx = lerp(-.4, -.12, ctr), ly = lerp(-.5, -.4, ctr) - (1 - eio(clamp(hold))) * .75 + (t < 60 && t > 27 ? Math.sin(t * 7.2 + .6) * .008 * walk : 0); w.pel.position.set(lx * tn * dpt * 1.0, ly * 2 * tn * dpt * .5 * 1.25, -dpt); w.pel.scale.setScalar(lerp(.42, .5, ctr) * tn / .404); w.pel.rotation.z = Math.sin(t * 3.1) * .02;
  const { f, gl } = w.pl.userData, flk = 1 + .06 * Math.sin(t * 17) + .04 * Math.sin(t * 29 + 1), big = t > B[11] && t < B[14] ? lerp(.62, 1.75, eo(p(t, CUE.flare - .05, CUE.flare + .25))) + .35 * vis(t, CUE.flare, CUE.flare + .7, .1, .6) : 1; f.visible = on > .01; f.scale.set((2 - flk) * lerp(1, big, .45) * on, flk * big * on * (1 - .3 * wind), (2 - flk) * on); f.rotation.z = wind * (.75 + .4 * Math.sin(t * 11)) + Math.sin(t * 2.3) * .05; f.rotation.x = -wind * .2; gl.material.opacity = .8 * on * clamp(big, .6, 1); gl.scale.setScalar(1.5 * flk * lerp(1, big, .6)); gl.position.y = .5 + .08 * big;
  w.lamp.position.set(-.45, .15, -.1); w.lamp.intensity = (w.pel.visible ? 1 : 0) * clamp(hold) * on * flk * (t < 20 ? 6 : t < B[8] ? lerp(13, 8, p(t, 46, 48.3)) : t < B[10] ? 8 * (1 - .3 * wind * (1 + Math.sin(t * 13)) / 2) : lerp(3, 7.5, eo(flare)) * (t > B[13] ? .7 : 1)); w.lamp.distance = t < 40 ? lerp(9, 15, eio(p(t, 28.5, 32.5))) : 13;
  // --- the right hand
  w.h.root.visible = false; w.match.visible = false;
  if (t < 6) { // palm on the chest, then three knocks
    const e = eio(p(t, .0, .75)), k = eio(p(t, 2.6, 3.25)), a = t > 3.2 ? knockAmt(t, CUE.k1) : lerp(1, 0, k), o = eio(p(t, K3 + .12, K3 + .75)); w.h.root.visible = o < 1; w.h.root.scale.setScalar(.52); w.h.pose(mix(mix(HD.RELAX, HD.FLAT, .6), HD.GRIP, k)); aim(w.h, [.82, .52, lerp(.02, -.12, k)], [lerp(.12, -.25, k), lerp(-.05, .1, k), -1]);
    const tgt = V(-.02, 1.06, .47); if (k < .5) pin(w.h, w.h.wrist, V(0, .75, lerp(.16, .3, k * 2)), tgt.clone().add(V(-.55 * (1 - e), -1.1 * (1 - e), .55 * (1 - e) + .3 * k))); else pin(w.h, w.h.fingers[1].b, V(0, 0, 0), tgt.clone().add(V(-.7 * o, -1.4 * o, .09 + .26 * (1 - a) + .5 * o)));
  } else if (t < 13) { // lights the wick with a match
    const e = eio(p(t, 9.45, CUE.lampOn - .1)) * (1 - eio(p(t, CUE.lampOn + .35, CUE.lampOn + 1.2))); if (e > .001) { w.pl.updateWorldMatrix(true, true); const wk = w.pl.localToWorld(V(0, .42, 0)), r = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), tip = wk.clone().addScaledVector(r, .012 + (1 - e) * .5).add(V(0, -(1 - e) * .5, .02)); w.h.root.visible = w.match.visible = true; w.h.root.scale.setScalar(.24); w.h.pose(HD.PINCH); aim(w.h, [-.75, .5, -.45], [-.35, -.8, .4]); w.match.rotation.set(0, 0, .85); w.match.scale.setScalar(.42); const d = V(0, .52 * .42, 0).applyEuler(w.match.rotation); w.match.position.copy(tip).sub(d); w.mf.material.opacity = .9 * (1 - p(t, CUE.lampOn + .4, CUE.lampOn + .7)); pin(w.h, w.h.fingers[0].c, V(0, .2, .1), w.match.position); }
  } else if (t < 28.5) knock(t, CUE.k4, [.13, 1.12, 0], .4, [-.3, .8, -.5], [-.1, -.35, -1], [0, 0, 1], [.35, -.9, .3]);
  else if (t < 52) knock(t, CUE.k7, [.2, 2.12, ZF + .06], .36, [-.3, .8, -.5], [-.1, -.35, -1], [0, 0, 1], [.35, -.9, .3]);
  else if (t < 82) { if (t > B[11]) knock(t, CUE.k11, [.2, 2.12, ZP + .06], .36, [-.3, .8, -.5], [-.1, -.35, -1], [0, 0, 1], [.35, -.9, .3]); }
  else if (t < B[14]) { // taps the lid, then lifts it by the rim
    if (t < CUE.lid - .25) knock(t, CUE.k13, [.14, FL + .775, -20.95], .36, [-.35, .35, -.8], [-.1, -1, -.25], [0, 1, .1], [.4, -.1, .9]); else { const e = eio(p(t, CUE.lid - .7, CUE.lid - .02)), x = eio(p(t, CUE.lid + 1.25, CUE.lid + 2)); w.h.root.visible = x < 1; w.h.root.scale.setScalar(.36); w.h.pose({ c: [0, 1, 2, 3].map(() => [.3, .5, .4]), thd: HD.CUP.thd, sp: .05 }); aim(w.h, [-.3, .45 + .3 * ld, -.8], [0, 1 - .4 * ld, .5]); w.lid.updateWorldMatrix(true, false); const g = w.lid.localToWorld(V(.2, .0, .68)); pin(w.h, w.h.fingers[1].c, V(0, .1, .13), g.add(V(.5 * x + .25 * (1 - e), -.9 * x - .3 * (1 - e), .7 * x + .4 * (1 - e)))); }
  }
  // --- broom at subuh
  w.broom.visible = dawn; w.leaves.forEach(m => { m.visible = dawn; }); if (dawn) {
    const T = CUE.sweep, g = eio(p(t, T - 1.5, T - .55)), k = eio(p(t, T - .45, T + .35)), ph = Math.max(0, t - T - .2) * Math.PI * 1.55, s = Math.sin(ph), sx = .2 + s * .36 * p(t, T, T + .5), base = V(lerp(.7, sx, k), lerp(.98, 1.0, k), lerp(-.3, -2.15, k)); w.broom.position.copy(base); w.broom.rotation.set(lerp(.17, -.32, k), 0, lerp(.1, -s * .32 * k, k)); w.broom.updateMatrixWorld(true);
    const hp = w.broom.localToWorld(V(0, .08, 0)); w.h.root.visible = g > .001; w.h.root.scale.setScalar(.4); w.h.pose(mix(HD.CUP, HD.GRIP, eio(p(t, T - .7, T - .45)))); aim(w.h, [lerp(-.2, -.3, k), .28, 1], [1, 0, -.15]); pin(w.h, w.h.wrist, V(0, .82, .28), hp.add(V(.35 * (1 - g), -.35 * (1 - g), -1.6 * (1 - g))));
    w.leaves.forEach(m => { const u = m.userData, a = T + .5 + u.d * 2.0, k2 = eo(p(t, a, a + .8)), dirx = u.x > .1 ? 1 : -1; m.position.set(u.x + dirx * k2 * 1.6, .07 + Math.sin(k2 * Math.PI) * .22, u.z + k2 * .5); m.rotation.set(-Math.PI / 2 + Math.sin(k2 * 6) * k2 * (1 - k2) * 3, 0, u.a + k2 * 5); });
  }
}

// ======================================================================
// On-screen text per babak
const LAYER = [['صدر', 4], ['قلب', 7], ['فؤاد', 11], ['لبّ', 13]];
function layerText(k, ar, tr, eq, mean, house, tEq, tHouse, source, tEnd) {
  const s = addScene(k, sc, cam), T0 = tEq; s.a = el(s.layer, ar, 'word', { top: '205px', fontSize: '210px' }); s.b = title(s.layer, `${tr} = <em>${mean}</em>`, 478, 74); s.c = chip(s.layer, house, 582); s.c.style.fontSize = '40px'; if (source) s.d = src2(s, source, 668);
  s.update = t => { fx(s.a, vis(t, T0 - .1, tEnd), 0, .7 + .3 * pop(t, T0 - .1, .5)); fx(s.b, ...rise(t, eq, tEnd)); fx(s.c, ...rise(t, tHouse, tEnd)); if (s.d) fx(s.d, ...rise(t, tHouse + .5, tEnd)); }; return s;
}
function buildText() {
  let s;
  { const s = addScene(1, sc, cam); s.t1 = title(s.layer, 'Letak tangan<br>di <em>dada.</em>', 232, 104); s.t2 = title(s.layer, '<em>Ketuk.</em>', 270, 150); const T = at(1, 'ketuk') - .1; s.update = t => { fx(s.t1, ...rise(t, -.4, T, 30)); fx(s.t2, vis(t, T, CUE.k1[2] + .5, .15), 0, .7 + .3 * pop(t, T, .35) + .05 * knockAmt(t, CUE.k1)); }; }
  { const s = addScene(2, sc, cam); s.c = chip(s.layer, 'Luar → dalam', 226); s.c.style.fontSize = '38px'; s.d = src2(s, 'Sumber: Ghara’ib al-Quran (al-Nisaburi), 4/535', 1610); s.update = t => { fx(s.c, ...rise(t, CUE.words[0] - .2, B[3] - .1)); fx(s.d, ...rise(t, at(2, 'ulama'), B[3] - .1)); }; }
  { const s = addScene(3, sc, cam); s.t = title(s.layer, 'Bayangkan sebuah<br><em>rumah kampung</em>', 232, 76); s.l = [['Laman', 0, .3, -7.2], ['Rumah', 0, 1, -16.2], ['Bilik', -1.9, 1, -20.2], ['Peti', 1.9, 1, -21.3]].map(([n, x, y, z], i) => ({ e: el(s.layer, n, 'lay', { fontSize: i > 1 ? '42px' : '54px' }), v: V(x, y, z), t: w.plan[i].t }));
    s.update = t => { fx(s.t, ...rise(t, st(3), 19.95)); s.l.forEach(o => { const [x, y] = project(o.v, cam); o.e.style.left = x + 'px'; o.e.style.top = y + 'px'; o.e.dataset.base = 'translate(-50%,-50%)'; fx(o.e, vis(t, o.t, 24.75, .2, .25), 0, .6 + .4 * pop(t, o.t, .4)); }); }; }
  layerText(4, 'صدر', 'Sadr', at(4, 'dada'), 'dada', 'Laman = Islam', at(4, 'sadr'), at(4, 'laman'), null, B[5] - .1);
  { const s = addScene(5, sc, cam), a = at(5, 'Allah'); s.ch = chip(s.layer, 'Surah Az-Zumar 39:22', 222); s.pan = panel(s, [[AYAT['39:22'], null]], 296, [[0, 3, 3, a]], [['“Jika demikian, adakah orang yang telah', st(5)], ['dilapangkan Allah dadanya untuk menerima Islam,', a], ['lalu ia tetap berada dalam cahaya (hidayah petunjuk) dari Tuhannya…”', at(5, 'dia')]], 74); s.pan.e.querySelector('.ay').style.lineHeight = '2.45'; s.pan.e.querySelector('.mk').style.fontSize = '36px'; s.update = t => { const o = vis(t, B[5] + .05, B[6] - .05, .3, .25); fx(s.pan.e, o); fx(s.ch, o); s.pan.upd(t); }; }
  { const s = addScene(6, sc, cam); s.ch = chip(s.layer, 'Doa Nabi Musa', 222); s.ch.style.fontSize = '34px'; s.pan = panel(s, [[AYAT['20:25'], 25]], 300, [[0, 2, 4, at(6, 'lapangkan')]], [['', 0]], 84); s.pan.e.querySelector('hr').remove(); s.pan.e.querySelector('.mk').remove(); s.d = src2(s, 'Sumber: Taha 20:25 · Ghara’ib al-Quran (al-Nisaburi)', 545); const a = at(6, 'berdoa') - .1; s.update = t => { const o = vis(t, a, B[7] - .05, .35, .25); fx(s.pan.e, o); fx(s.ch, o); fx(s.d, vis(t, a + .4, B[7] - .05, .35, .25)); s.pan.upd(t); }; }
  layerText(7, 'قلب', 'Qalb', at(7, 'hati'), 'hati', 'Rumah = iman', at(7, 'qalb'), at(7, 'rumahnya'), null, B[8] - .05);
  { const s = addScene(8, sc, cam); s.ch = chip(s.layer, 'Surah Al-Hujurat 49:7', 222); s.pan = panel(s, [[AYAT['49:7'], null]], 296, [[0, 7, 7, at(8, 'hati')]], [['“…Allah menjadikan iman suatu perkara yang kamu cintai', st(8)], ['serta diperhiaskannya dalam hati kamu”', at(8, 'serta')]], 74); s.update = t => { const o = vis(t, B[8] + .05, B[9] - .03, .3, .25); fx(s.pan.e, o); fx(s.ch, o); s.pan.upd(t); }; }
  { const s = addScene(9, sc, cam); s.a = el(s.layer, 'قلب', 'word', { top: '205px', fontSize: '190px' }); s.b = title(s.layer, '<em>Berbolak-balik</em>', 455, 92); s.d = src2(s, 'Sumber: Syarh al-Arba’in (Ibn Daqiq al-’Id)', 590); s.update = t => { const z = vis(t, st(9), B[10] - .1); fx(s.a, z); s.a.style.transform += ` rotate(${(Math.sin(t * 7) * 7 * vis(t, st(9), B[10], .4)).toFixed(2)}deg)`; fx(s.b, vis(t, at(9, 'berbolak') - .1, B[10] - .1, .15), 0, .7 + .3 * pop(t, at(9, 'berbolak') - .1, .35)); s.b.style.transform += ` rotate(${(-Math.sin(t * 7) * 2).toFixed(2)}deg)`; fx(s.d, ...rise(t, at(9, 'sesuatu'), B[10] - .1)); }; }
  { const s = addScene(10, sc, cam), a = at(10, 'dalam'); s.ch = chip(s.layer, 'Hadis Nabi ﷺ', 222); s.pan = panel(s, HADIS.map(r => [r, null]), 292, [[0, 0, 4, at(10, 'dalam')], [1, 0, 4, at(10, 'Jika')], [3, 0, 2, at(10, 'Ketahuilah')]], [['“Ketahuilah, dalam jasad ada seketul daging;', a], ['jika ia baik, baiklah seluruh jasad,', at(10, 'Jika')], ['dan jika ia rosak, rosaklah seluruh jasad;', at(10, 'jasad', 1) + .4], ['ketahuilah, itulah hati.”', at(10, 'Ketahuilah')]], 58); s.pan.e.querySelectorAll('.ay').forEach(e => { e.style.lineHeight = '1.62'; }); s.pan.e.querySelector('.mk').style.fontSize = '35px'; s.pan.e.style.padding = '18px 30px 22px'; s.d = src2(s, 'Sumber: Sahih al-Bukhari no. 52', 918); s.update = t => { const o = vis(t, B[10] + .2, B[11] - .05, .35, .25); fx(s.pan.e, o); fx(s.ch, o); fx(s.d, o); s.pan.upd(t); }; }
  layerText(11, 'فؤاد', 'Fu’ad', CUE.flare - .1, 'menyala', 'Bilik = melihat', at(11, 'fu'), at(11, 'dilihat') - .1, 'Sumber: Syarh al-Mawahib (al-Zarqani)', B[12] - .05);
  { const s = addScene(12, sc, cam); s.ch = chip(s.layer, 'Surah An-Najm 53:11', 222); s.pan = panel(s, [[AYAT['53:11'], 11]], 296, [[0, 2, 2, at(12, 'fu')]], [['“Hati (Nabi Muhammad) tidak mendustakan', at(12, 'fu')], ['apa yang dilihatnya.”', at(12, 'apa')]], 78); s.d = src2(s, 'Sumber: tafsiran Ibnu Mas’ud, Sahih Muslim no. 174', 672); s.update = t => { const o = vis(t, B[12] + .05, B[13] - .03, .3, .25); fx(s.pan.e, o); fx(s.ch, o); fx(s.d, o); s.pan.upd(t); }; }
  { const s = layerText(13, 'لبّ', 'Lubb', at(13, 'akal') - .1, 'teras', 'Peti = tauhid', at(13, 'lubb'), at(13, 'tempat'), 'Sumber: Al-’Ayn (al-Khalil) · Ghara’ib al-Quran', B[14] + .2); s.b.innerHTML = 'Lubb = <em>teras, akal yang murni</em>'; s.b.style.fontSize = '58px'; s.b.style.top = '486px'; }
  { const s = addScene(14, sc, cam); s.ch = chip(s.layer, 'Surah Az-Zumar 39:9', 330); s.pan = panel(s, [[AYAT['39:9'].slice(0, 8), null], [AYAT['39:9'].slice(8), null]], 410, [[1, 2, 3, at(14, 'hanyalah')]], [['“Adakah sama orang-orang yang mengetahui dengan orang-orang yang tidak mengetahui?', st(14)], ['Sesungguhnya orang-orang yang dapat mengambil pelajaran dan peringatan', at(14, 'Sesungguhnya')], ['hanyalah orang-orang yang berakal sempurna.”', at(14, 'hanyalah')]], 66); s.pan.e.querySelector('.ay').style.lineHeight = '2.3'; s.update = t => { const o = vis(t, B[14] + .35, B[15] - .02, .35, .3); fx(s.pan.e, o); fx(s.ch, o); s.pan.upd(t); }; }
  { const s = addScene(15, sc, cam); s.t = title(s.layer, 'Sampai lapisan <em>mana?</em>', 236, 72); s.l = [['Islam', 'sadr · laman', 0, .3, -11.9, at(15, 'Islam') + .3], ['Iman', 'qalb · rumah', .9, 1, -16.2, at(15, 'beriman')], ['Penyaksian', 'fu’ad · bilik', -1.65, 1, -19.7, CUE.teras + .15], ['Tauhid', 'lubb · peti', 1.7, 1, -21.1, at(15, 'bergantung')]].map(([n, u, x, y, z, a]) => ({ e: el(s.layer, `${n}<small>${u}</small>`, 'lay', { fontSize: n === 'Penyaksian' ? '38px' : '46px' }), v: V(x, y, z), a })); s.update = t => { fx(s.t, ...rise(t, 128.6, B[16] - .1)); s.l.forEach(o => { const [x, y] = project(o.v, cam); o.e.style.left = x + 'px'; o.e.style.top = y + 'px'; o.e.dataset.base = 'translate(-50%,-50%)'; const a = Math.max(o.a, 129.1); fx(o.e, vis(t, a, B[16] - .05, .2, .2), 0, .6 + .4 * pop(t, a, .4)); }); }; }
  { const s = addScene(16, sc, cam); s.t = title(s.layer, 'Lapisan mana<br><em>dahulu?</em>', 236, 100); s.update = t => fx(s.t, ...rise(t, at(16, 'lapisan') - .1, 1e9)); }
}

// ======================================================================
// Babak 17 — CTA: tangan yang sama memasukkan RM1 (series ending, with the mosque doors opening)
function buildCTA() {
  const s = addScene(17, new THREE.Scene(), camera()), sc = s.scene, T0 = s.start; s.bg = skyBg(0x141c56, 0x5a4a98, 0xe89a80, { midPos: .45, vig: .5 }); sc.add(s.bg.mesh); const L = lights(sc, { sky: 0xffe8cc, ground: 0x5a4a3a, hemi: 1.7, dirCol: 0xffd8a8, dirI: 2.7, dir: [-5, 8, 6] }); L.dir.castShadow = true; L.dir.target.position.set(0, 1, 1); sc.add(L.dir.target); Object.assign(L.dir.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: .1, far: 40 }); L.dir.shadow.mapSize.set(1024, 1024); L.dir.shadow.bias = -.0015; L.dir.shadow.normalBias = .025; L.dir.shadow.radius = 3;
  s.stars = stars(sc, 50, 91, [14, 12]); s.stars.forEach(m => { m.position.y += 8; m.position.z -= 4; }); sc.add(island(4.6, { seed: 92, h: 1.3, seg: 13 })); s.mosque = msiMosque(); s.mosque.position.set(0, 0, -1.6); sc.add(s.mosque);
  s.mdoor = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * .3, .3, 1.46); g.add(box(.3, .85, .05, M(0x6a3f24), -sd * .15, .42, 0), box(.05, .12, .07, M(0xe3ad3e), -sd * .25, .42, .02)); s.mosque.add(g); return g; }); s.mpane = new THREE.Mesh(new THREE.PlaneGeometry(.6, .85), basic(0xffe6a0)); s.mpane.position.set(0, .725, 1.43); s.mosque.add(s.mpane); s.mgl = glow(0xffd070, 2.4); s.mgl.position.set(0, .75, 1.9); s.mosque.add(s.mgl);
  [[-3.6, -1.0, 0], [3.7, -.6, 1], [-3.2, 1.6, 2], [3.5, 1.6, 3]].forEach(([x, z, i]) => { const tr = (i % 2 ? palm(500 + i, 1.2) : tree(500 + i, 1.15)); tr.position.set(x, 0, z); sc.add(tr); });
  const logoTex = canvasTex(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#3b2391'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.fillText('TABUNG', w / 2, 120); const im = IMG.logo, iw = 440, ih = iw * im.height / im.width; g.drawImage(im, (w - iw) / 2, 160, iw, ih); g.fillStyle = '#2f9a45'; g.font = '800 64px Poppins'; g.fillText('INFAQ', w / 2, 470); });
  s.tab = new THREE.Group(); const green = M(0x2f9a45), goldM = M(0xe3ad3e, { emissive: 0x3a2000 }); s.tab.add(box(1.3, 1.5, 1.0, green, 0, .75, 0)); const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshLambertMaterial({ map: logoTex })); fr.position.set(0, .78, .505); s.tab.add(fr, box(1.4, .12, 1.1, goldM, 0, 1.52, 0), box(1.4, .1, 1.1, goldM, 0, .05, 0), box(.7, .04, .14, M(0x111111), 0, 1.59, 0)); s.tab.position.set(-1.15, 0, 3.0); s.tab.rotation.y = .12; s.tab.scale.setScalar(1.1); sc.add(s.tab);
  const face = canvasTex(256, 256, g => { const gr = g.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#fff0a8'); gr.addColorStop(1, '#d99a22'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#b07a10'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.fillStyle = '#8a5a00'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RM1', 128, 134); });
  s.coin = coin(.3, face); sc.add(s.coin); s.cg = glow(0xffe08a, 1.7); sc.add(s.cg); s.h = makeHand(); s.h.root.scale.setScalar(1.05); sc.add(s.h.root);
  s.flow = [...Array(34)].map((_, i) => { const g = glow(i % 2 ? 0xfff0a0 : 0xb8ffc0, .5); g.userData.ph = i / 34; sc.add(g); return g; }); s.dg = glow(0xffd070, 5); s.dg.position.set(0, 3.5, -1.4); sc.add(s.dg);
  s.t = title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 250, 62); s.tb = title(s.layer, 'Jom infaq serendah <em>RM1</em>', 262, 64);
  s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.92) 0%, rgba(30,16,80,.86) 55%, rgba(20,60,40,.9) 100%)' }); s.ctaT = el(s.layer, 'Infaq <em>RM1</em> untuk<br>Masjid Saujana Impian (MSI)', 'title', { top: '235px', fontSize: '60px' });
  s.qr = el(s.layer, `<img src="${A}qr_phone.png" style="height:780px;display:block">`, '', { position: 'absolute', left: '50%', top: '430px', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,.45))' }); s.qr.dataset.base = 'translateX(-50%)';
  s.acct = el(s.layer, `<div style="font-size:28px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:58px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.15">1209 201 000 4744</div><div style="font-size:28px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>`, 'card', { left: '130px', right: '130px', top: '1235px', padding: '18px 10px', textAlign: 'center' });
  s.end16 = el(s.layer, 'Sedikit dari kita, <em>besar manfaatnya</em><br>untuk rumah Allah.', 'title', { top: '1500px', fontSize: '50px' });
  sc.traverse(m => { if (m.isMesh && m.material.isMeshLambertMaterial) { m.castShadow = true; m.receiveShadow = true; } });
  s.update = t => {
    for (const m of s.stars) m.rotation.set(t * .6, t * .4, 0); const k = eio(p(t, T0, T0 + 4)); s.camera.position.set(lerp(1.0, 0, k), lerp(4.6, 4.2, k), lerp(12.2, 15.6, k)); s.camera.lookAt(0, lerp(1.6, 1.4, k), 0);
    const D = CUE.drop, top = V(0, 1.62, 0); s.tab.updateMatrixWorld(true); s.tab.localToWorld(top); const hv = eio(p(t, T0 + .2, T0 + 1.3)), tip = eio(p(t, D - .4, D + .05)), out = eio(p(t, D + .7, D + 1.6)), c = top.clone().add(V(lerp(1.4, .0, hv), 1.05 + lerp(.6, 0, hv) + Math.sin(t * 2) * .02, 0));
    // open palm carries the coin, tilts, lets go
    s.h.pose(mix(HD.CUP, HD.OPEN, tip * .8 + out * .2)); const tl = tip * 1.0; aim(s.h, [-1, lerp(.12, -.55, tip), -.12], [lerp(0, -.65, tip), 1, .45]); const base = c.clone().add(V(.72 + tip * .25 + out * 3.2, -.2 + tip * .18 + out * .25, .02)); s.h.root.position.copy(base); s.h.root.updateMatrixWorld(true);
    const palm = V(0, .62, .33); s.h.wrist.localToWorld(palm); const f = p(t, D, D + .38); s.coin.visible = s.cg.visible = f < 1; if (f <= 0) { s.coin.position.copy(palm); s.coin.quaternion.copy(s.h.root.quaternion); s.coin.rotateX(Math.PI / 2); s.coin.rotateY(-Math.PI / 2); } else { s.coin.position.copy(palm).lerp(top, f * f); s.coin.position.x = lerp(palm.x, top.x, eo(f)); s.coin.rotation.set(Math.PI / 2, 0, f * 3); } s.cg.position.copy(s.coin.position); s.cg.material.opacity = .7;
    const fl = vis(t, D + .38, 1e9, .4), P = bez(top, V(1.8, 5.2, 1.4), V(0, 3.4, -1.4)); for (const g of s.flow) { const ph = (g.userData.ph + (t - D) * .45) % 1; g.position.copy(P(ph)); g.material.opacity = fl * Math.sin(ph * Math.PI); } const lit = eo(p(t, D + .8, D + 2)); s.dg.material.opacity = lit * .9; { const o = eio(p(t, D + 1.0, D + 2.2)); s.mdoor[0].rotation.y = -o * 1.7; s.mdoor[1].rotation.y = o * 1.7; s.mgl.material.opacity = .9 * o; } s.dg.scale.setScalar(4 + lit * 2 + Math.sin(t * 3) * .2); for (const w of s.mosque.userData.wins) w.material.emissive.setRGB(.9 * lit, .65 * lit, .2 * lit);
    const C0 = CUE.qr, cta = vis(t, C0, 999, .45), J = at(17, 'Jom'); fx(s.t, ...rise(t, T0 + .35, J - .05)); fx(s.tb, ...rise(t, J, C0 + .1)); s.dim.style.opacity = cta; fx(s.ctaT, ...rise(t, C0 + .1)); fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60); fx(s.acct, ...rise(t, C0 + .6)); fx(s.end16, ...rise(t, at(17, 'Sedikit')));
  };
}

// ======================================================================
// captions, progress, transitions
const capEl = document.getElementById('cap'), white = document.getElementById('white'), prog = document.getElementById('prog'), fade = document.getElementById('fade'), wipe = document.getElementById('wipe');
const CAP_OFF = [[B[8], B[9]], [B[14], B[15]], [CUE.qr, 999]]; // the panel / CTA already shows these words
let capIdx = -1;
function updateCaptions(t) {
  let g = -1; for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1], show = cur && !CAP_OFF.some(([a, b]) => t >= a && t < b) && t < cur.e + .7 && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0; if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  cur.w.forEach((w, i) => capEl.children[i].classList.toggle('on', t >= w[0] - .03)); capEl.style.transform = `translateY(${(1 - clamp((t - cur.s + .05) / .15)) * 12}px)`;
}
const PT = [at(4, 'sadr'), at(7, 'qalb'), at(11, 'fu'), at(13, 'lubb')], pills = LAYER.map(([ar]) => el(prog, ar));
function updateProg(t) { prog.style.opacity = vis(t, B[4] + .3, B[15] + .3, .4, .4); pills.forEach((e, i) => { const k = p(t, PT[i], PT[i] + .3); e.style.background = `rgba(${lerp(20, 255, k)},${lerp(14, 200, k)},${lerp(60, 69, k)},${lerp(.72, 1, k)})`; e.style.color = k > .5 ? '#3b2391' : '#8f8ab8'; e.style.transform = `scale(${1 + .25 * Math.sin(Math.PI * p(t, PT[i], PT[i] + .5))})`; }); }
function renderAt(t) {
  const s = scenes.find(x => t >= x.start && t < x.end) || scenes[scenes.length - 1];
  for (const o of scenes) o.layer.style.display = o === s ? 'block' : 'none';
  if (s.k < 17) world(t); s.update(t); renderer.render(s.scene, s.camera); updateCaptions(t); updateProg(t);
  white.style.opacity = vis(t, B[14] + .1, B[15] + .75, .9, .75);
  const kw = (t - B[17] + .32) / .64, wo = kw > 0 && kw < 1; wipe.style.display = wo ? 'block' : 'none'; if (wo) wipe.style.transform = `translateY(${lerp(1920, -2700, eio(kw))}px) skewY(-8deg)`;
  const dip = [B[10], B[11], B[16]].reduce((a, q) => Math.max(a, 1 - Math.abs(t - q) / .3), 0); fade.style.opacity = Math.max(.6 * (1 - p(t, 0, .3)), dip, p(t, DURATION - .5, DURATION));
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسر'))]); await document.fonts.ready;
  KEYS = [camKeys(), camIn(), camRoom(), camDawn()]; buildWorld(); buildText(); buildCTA(); renderAt(DURATION - 3); renderAt(0);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) window.ready.then(() => {
  const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
});
