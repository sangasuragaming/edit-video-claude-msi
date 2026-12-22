// "Siapa Yang Diharamkan Neraka Ke Atasnya?" — EP4 Masjid Saujana Impian (hadis empat sifat, Ali Imran 3:159)
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, eback, pop, vis, rng, M, jitter, camera, lights, glow, canvasTex,
  skyBg, imageBg, island, tree, pine, palm, rock, cloud, rain, lamp, setLamp, hip, box, project, el, fx, rise, v3 } from '../../src/lib.js';
import { CAPTIONS } from './captions.js';
import { makeChar as baseChar, blend, idle, walk, DOA, PRESETS } from '../../src/char.js';

export const DURATION = 157.2;
const A = '../../assets/img/';
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
const layers = document.getElementById('layers');
const loader = new THREE.TextureLoader();
const T = {};
async function loadTex(name, file) { T[name] = await loader.loadAsync(A + file); T[name].colorSpace = THREE.SRGBColorSpace; T[name].anisotropy = 8; }
const IMG = {};
function loadImg(name, file) { return new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; }); }


const scenes = [];
function addScene(start, end) {
  const s = { start, end, scene: new THREE.Scene(), camera: camera() };
  s.layer = el(layers, '', 'layer'); scenes.push(s); return s;
}
const chip = (parent, text, top) => { const e = el(parent, text, 'chip', { top: top + 'px' }); e.dataset.base = 'translateX(-50%)'; return e; };
const title = (parent, html, top, size) => el(parent, html, 'title', { top: top + 'px', ...(size ? { fontSize: size + 'px' } : {}) });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const bez = (a, c, b) => u => { const q = 1 - u; return V(q * q * a.x + 2 * q * u * c.x + u * u * b.x, q * q * a.y + 2 * q * u * c.y + u * u * b.y, q * q * a.z + 2 * q * u * c.z + u * u * b.z); };
// a soft beam / streak made from a chain of glow sprites
function chain(sc, n, color, size) {
  const arr = [];
  for (let i = 0; i < n; i++) { const g = glow(color, size); g.material.opacity = 0; sc.add(g); arr.push(g); }
  return { arr, set(P, u0, u1, op) { arr.forEach((g, i) => { const k = i / (n - 1); g.position.copy(P(lerp(u0, u1, k))); g.material.opacity = Math.max(0, op) * (.3 + .7 * k); }); } };
}
function silhouette(root, col = 0x2b2446, em = 0x0c0a1a) {
  const m = new THREE.MeshLambertMaterial({ color: col, emissive: em, flatShading: true });
  root.traverse(o => { if (o.isMesh) o.material = m; }); return m;
}
function tag(e, pos, cam, a, dy = 0) {
  if (e.dataset.base === undefined) e.dataset.base = e.classList.contains('bubble') ? 'translate(-50%,-100%)' : 'translate(-50%,-50%)';
  cam.updateMatrixWorld(); const [x, y] = project(pos, cam); e.style.left = x + 'px'; e.style.top = (y + dy) + 'px'; fx(e, a, 0, .6 + .4 * clamp(a));
}
// Arabic lines with per-word spans
function arLines(parent, lines, top, gap, size) {
  return lines.map((ws, i) => {
    const line = el(parent, '', 'arl ar', { top: (top + i * gap) + 'px', ...(size ? { fontSize: size + 'px' } : {}) });
    return ws.map(w => el(line, w, ''));
  }).flat();
}
function karaoke(spans, t, revealAt, active, orange) {
  spans.forEach((sp, j) => {
    const a = revealAt[j], shown = clamp((t - a + .1) / .3);
    const on = active.some(([i0, i1, a0, b0]) => j >= i0 && j <= i1 && t >= a0 && t < b0);
    const or = orange.some(([i, a0]) => j === i && t >= a0);
    sp.style.opacity = shown;
    sp.style.color = on ? (or ? '#ff9a3a' : '#ffc845') : or ? '#ff8a2a' : '#ffffff';
    sp.style.textShadow = on || or ? `0 0 28px ${or ? 'rgba(255,138,42,.8)' : 'rgba(255,200,69,.85)'}` : '0 0 0 transparent';
    sp.style.transform = `translateY(${(1 - eo(clamp((t - a + .1) / .4))) * 24}px) scale(${on ? 1.08 : 1})`;
  });
}
function stars(sc, n, seed, spread = [8, 13]) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(.04 + r() * .08, 0), M(i % 3 ? 0xffe6a0 : 0x9fd8ff, { emissive: i % 3 ? 0x8a6a20 : 0x2a5a7a }));
    m.position.set((r() - .5) * spread[0], (r() - .5) * spread[1], -4 - r() * 5); m.userData.sp = .1 + r() * .2; sc.add(m); out.push(m);
  }
  return out;
}
function mound(seed, col, sx, sy, sz) { const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(1, 2), .14, seed), M(col)); m.scale.set(sx, sy, sz); return m; }
function kampungHouse(seed, roof) {
  const g = new THREE.Group(), wood = M(0x7a5a48), dark = M(0x3a2a2c), lit = new THREE.MeshBasicMaterial({ color: 0xffcf70 });
  for (const x of [-.8, .8]) for (const z of [-.5, .5]) g.add(box(.12, .6, .12, dark, x, .3, z));
  g.add(box(2, 1.05, 1.3, wood, 0, 1.1, 0), box(.36, .4, .04, lit, -.55, 1.2, .67), box(.36, .4, .04, lit, .55, 1.2, .67), box(.32, .66, .04, dark, 0, 1.0, .67));
  const r = hip(2.5, .9, 1.8, M(roof)); r.position.y = 1.62; g.add(r); return g;
}
function msiMosque() {
  const g = new THREE.Group();
  const wall = M(0xf0c98d), wall2 = M(0xe2b276), roof = M(0xb4553c), roof2 = M(0x9a4532), trim = M(0xfff3dc);
  const gold = M(0xe3ad3e, { emissive: 0x4a2c00 }), win = M(0x2e4f63, { emissive: 0x000000 }), base = M(0xd8d0c4);
  g.add(box(5.2, .25, 3.8, base, 0, .12, 0));
  g.add(box(4.2, 1.05, 2.8, wall, 0, .77, 0));
  const r1 = hip(4.9, .6, 3.5, roof); r1.position.y = 1.29; g.add(r1);
  g.add(box(3.0, .75, 2.0, wall2, 0, 1.75, 0));
  const r2 = hip(3.5, .55, 2.5, roof2); r2.position.y = 2.1; g.add(r2);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(.72, .78, .7, 8), wall); drum.position.y = 2.75; g.add(drum);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.74, .74, .26, 8), M(0x5aa3a0)); band.position.y = 2.78; g.add(band);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.86, .86, .08, 8), trim); ring.position.y = 3.12; g.add(ring);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.78, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), gold); dome.position.y = 3.14; dome.scale.y = 1.05; g.add(dome);
  const fin = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, .5, 5), gold); fin.position.y = 4.1; g.add(fin);
  const fb = new THREE.Mesh(new THREE.IcosahedronGeometry(.08, 0), gold); fb.position.y = 4.3; g.add(fb);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 2.4, 4), M(0xdddddd)); pole.position.set(-.95, 3.5, -.2); g.add(pole);
  const porch = new THREE.Group();
  for (let i = 0; i < 4; i++) porch.add(box(.2, .95, .2, trim, -1.1 + i * .73, .72, 0));
  porch.add(box(2.7, .16, 1.1, wall, 0, 1.25, -.35));
  const pr = hip(3.0, .38, 1.4, roof); pr.position.set(0, 1.32, -.35); porch.add(pr);
  porch.position.set(0, 0, 1.85); g.add(porch);
  g.add(box(1.8, .12, .5, base, 0, .06, 2.45));
  const wins = [];
  for (let i = 0; i < 7; i++) { if (i === 3) continue; const w = box(.26, .42, .04, win, -1.65 + i * .55, .82, 1.41); g.add(w); wins.push(w); }
  for (let i = 0; i < 5; i++) { const w = box(.22, .32, .04, win, -1.1 + i * .55, 1.78, 1.01); g.add(w); wins.push(w); }
  for (let side of [-1, 1]) for (let i = 0; i < 4; i++) { const w = box(.04, .42, .26, win, side * 2.11, .82, -.9 + i * .6); g.add(w); wins.push(w); }
  for (let i = 0; i < 6; i++) g.add(box(.5, .3, .04, M(0xffffff), -1.9 + i * .76, .4, 1.6 + (i > 1 && i < 4 ? .9 : 0)));
  g.userData.wins = wins;
  return g;
}
// ======================================================================
// EP4 shared: hanging pelita, side characters, helpers
const LIT = [50.4, 60.5, 86.08, 98.0];                     // the four pelita: hayyin, layyin, qarib, sahl
const NAMES = ['Hayyin', 'Layyin', 'Qarib', 'Sahl'];
Object.assign(PRESETS, {
  ibu: { baju: 0xc98aa8, kain: ['#7a4468', '#4a2440', '#e8b8cc'], cap: 'kopiah' },
  makcik: { baju: 0x6aa79a, kain: ['#3a6a62', '#20403c', '#b8e0d4'], cap: 'kopiah' },
  adik: { baju: 0xf0b45a, kain: ['#8a4a2a', '#4a2412', '#f0d090'], cap: 'kopiah' },
  jiran: { baju: 0x6f9a62, kain: ['#3a3f6a', '#1c1f3a', '#b8c0e8'], cap: 'songkok' },
  atuk: { baju: 0xb9b2a4, kain: ['#4a5a4a', '#26302a', '#c0c8a8'], cap: 'kopiah' },
  pelayan: { baju: 0x4f86c6, kain: ['#3a3a44', '#1c1c24', '#8a8a9a'], cap: 'kopiah' },
  pembeli: { baju: 0xd9a066, kain: ['#28506a', '#122a3a', '#a8d0e0'], cap: 'kopiah' },
});
const GOLDTAG = { background: '#ffc845', color: '#3b2391', fontWeight: 800 };
const basicM = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
// shirt hem over the sarong, so the hips never poke through the baju when a character bends or walks
function makeChar(pre) { const c = baseChar(pre), h = new THREE.Mesh(new THREE.CylinderGeometry(.35, .405, .4, 10), M(PRESETS[pre].baju)); h.position.y = -.06; c.hips.add(h); return c; }
// keep decorative stars out of a text block (px rectangle): they read as stray dots on Arabic letters
function clearText(list, cam, y0, y1, x0 = 40, x1 = 1040) { cam.updateMatrixWorld(); for (const m of list) { const [x, y] = project(m.position, cam); if (x > x0 && x < x1 && y > y0 && y < y1) m.visible = false; } }
const wpos = o => o.getWorldPosition(new THREE.Vector3());
function lantern(seed = 1, withLight = false) { // origin = hook
  const g = new THREE.Group(), br = M(0xb9802c, { emissive: 0x1a0d00 }), dk = M(0x6b4a24);
  const add = (geo, m, y) => { const q = new THREE.Mesh(geo, m); q.position.y = y; g.add(q); return q; };
  add(new THREE.TorusGeometry(.07, .018, 4, 8), dk, -.05);
  add(new THREE.ConeGeometry(.3, .24, 8), br, -.23);
  add(new THREE.CylinderGeometry(.1, .1, .08, 8), dk, -.11);
  add(new THREE.CylinderGeometry(.27, .22, .1, 8), br, -.84);
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .4; g.add(box(.03, .46, .03, dk, Math.cos(a) * .2, -.57, Math.sin(a) * .2)); }
  const gm = new THREE.MeshLambertMaterial({ color: 0x9fb0d8, transparent: true, opacity: .32, depthWrite: false, flatShading: true });
  add(new THREE.CylinderGeometry(.18, .18, .44, 8), gm, -.57);
  const wick = add(new THREE.CylinderGeometry(.03, .04, .1, 5), dk, -.75);
  const fl = new THREE.Group(); fl.position.y = -.72; g.add(fl);
  const f1 = new THREE.Mesh(new THREE.ConeGeometry(.085, .32, 6), basicM(0xffa630)); f1.position.y = .16;
  const f2 = new THREE.Mesh(new THREE.ConeGeometry(.045, .18, 6), basicM(0xfff4c2)); f2.position.set(0, .11, .05); fl.add(f1, f2);
  const gl = glow(0xffb347, 2); gl.position.set(0, -.56, .1); g.add(gl);
  let li = null; if (withLight) { li = new THREE.PointLight(0xffb85a, 0, 9, 1.2); li.position.set(0, -.6, .7); g.add(li); }
  g.userData = { fl, gl, gm, li, br, seed }; return g;
}
function setLant(l, on, t, size = 2.2, power = 10) {
  const u = l.userData, f = 1 + .07 * Math.sin(t * 15 + u.seed * 2) + .05 * Math.sin(t * 27 + u.seed), k = Math.max(.001, on);
  u.fl.visible = on > .01; u.fl.scale.set(k * (2 - f), k * f, k * (2 - f));
  u.gl.material.opacity = Math.min(1, Math.max(0, on)) * .85; u.gl.scale.setScalar(Math.max(.01, size * k * f));
  u.gm.emissive.setRGB(.7 * clamp(on), .42 * clamp(on), .1 * clamp(on)); u.gm.opacity = .32 + .2 * clamp(on);
  u.br.emissive.setRGB(.1 + .28 * clamp(on), .05 + .15 * clamp(on), .02 * clamp(on));
  if (u.li) u.li.intensity = power * clamp(on);
}
const lit = (t, a) => pop(t, a, .5);
function hang(sc, x, y, z, seed, rope = 2, sc0 = 1, light = true) { // lantern plus its cord
  const l = lantern(seed, light); l.position.set(x, y, z); l.scale.setScalar(sc0); sc.add(l);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, rope, 4), M(0x8a6a44)); c.position.y = rope / 2; l.add(c); l.userData.cord = c; return l;
}
function tudung(ch, col) {
  const m = M(col); ch.head.children[ch.head.children.length - 1].visible = false;
  const h = new THREE.Mesh(new THREE.IcosahedronGeometry(.425, 2), m); h.position.set(0, .04, -.11); ch.head.add(h);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.2, .5, .5, 9), m); c.position.y = .0; c.scale.z = .85; ch.neck.add(c); return ch;
}
function whiteBeard(ch) {
  const m = M(0xe8e6e0); const b = new THREE.Mesh(new THREE.ConeGeometry(.2, .3, 7), m); b.rotation.x = Math.PI - .15; b.scale.set(1, 1, .6); b.position.set(0, -.33, .23); ch.head.add(b);
  ch.head.children[1].material = m; return ch;
}
const SIT = { hipY: .72, spineX: .04, lFoot: [.17, -.6, .5], rFoot: [-.17, -.6, .5], lLegPole: [.2, .3, 1], rLegPole: [-.2, .3, 1], lHand: [.2, .08, .44], rHand: [-.2, .08, .44], lPole: [1, -.4, -.4], rPole: [-1, -.4, -.4] };
const KNEEL = { hipY: .52, spineX: .5, neckX: .1, lFoot: [.16, -.44, .34], rFoot: [-.16, -.42, -.3], lLegPole: [.1, .3, 1], rLegPole: [-.1, .1, 1], lHand: [.24, -.2, .5], rHand: [-.24, -.2, .5] };
// pose with one or both hands at world positions, k = 0..1 blend from the pose's own hands
function reach(ch, pose, tg, k = 1) {
  ch.setPose(pose); ch.root.updateMatrixWorld(true); const q = { ...pose };
  for (const h of ['l', 'r']) if (tg[h]) { const loc = ch.spine.worldToLocal(tg[h].clone()).toArray(); q[h + 'Hand'] = lerpA(pose[h + 'Hand'] ?? (h === 'l' ? [.44, -.09, .06] : [-.44, -.09, .06]), loc, k); }
  ch.setPose(q); ch.root.updateMatrixWorld(true);
}
const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const path3 = (t, keys) => { // [[t, v...], ...] eased between keys
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = a === b ? 0 : eio(p(t, a[0], b[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k));
};
function setCam(s, t, keys) { const [x, y, z, a, b, c] = path3(t, keys); s.camera.position.set(x, y, z); s.camera.lookAt(a, b, c); s.camera.updateMatrixWorld(); }
// heading for each sifat: Arabic word, latin name, one-line meaning
function sifat(s, ar, name, sub, a, b) {
  const sh = el(s.layer, '', '', { position: 'absolute', left: 0, right: 0, top: 0, height: '760px', background: 'linear-gradient(180deg, rgba(14,14,50,.82) 0%, rgba(14,14,50,.6) 62%, rgba(14,14,50,0) 100%)' });
  const e1 = el(s.layer, ar, 'ar', { position: 'absolute', left: 0, right: 0, top: '208px', lineHeight: '1.25', textAlign: 'center', fontSize: '165px', fontWeight: 700, color: '#ffc845', textShadow: '0 8px 34px rgba(0,0,0,.55)' });
  const e2 = title(s.layer, name, 440, 66), e3 = title(s.layer, sub, 525, 44); e3.style.color = '#ffe7a6'; e3.style.fontWeight = 600;
  return t => { sh.style.opacity = vis(t, a - .3, b + .2); fx(e1, vis(t, a, b), 0, .7 + .3 * pop(t, a, .5)); fx(e2, ...rise(t, a + .1, b)); fx(e3, ...rise(t, a + .85, b)); };
}
function paperBg(sc) { const b = skyBg(0x0c1440, 0x111d4d, 0x0a1233, { paper: .24, noise: .03, vig: .9, midPos: .45 }); sc.add(b.mesh); return b; }

// ======================================================================
// the kampung lane with the long veranda (babak 1, 11, 12): x runs along the lane
const LX = [-1.25, 0, 1.25, 4.45, 5.5, 6.55, 7.6], LY = 4.22, LZ = -.35, LANE = 1.6;
function berandaWorld(sc, long) {
  const w = new THREE.Group(); sc.add(w);
  const gnd = new THREE.Mesh(jitter(new THREE.PlaneGeometry(110, 60, 56, 20), .12, 2), M(0x34506a)); gnd.rotation.x = -Math.PI / 2; gnd.position.set(16, -.05, 2); w.add(gnd);
  const lane = new THREE.Mesh(jitter(new THREE.PlaneGeometry(long ? 40 : 44, 2.3, 60, 2), .04, 9), M(0x7c7f98)); lane.rotation.x = -Math.PI / 2; lane.position.set(long ? 4.5 : 4, .06, LANE); w.add(lane);
  const wood = M(0x7d5640), wood2 = M(0x694536), dark = M(0x3a2a2c), rf = M(0x7d3540), rail = M(0x8f6446);
  // stilts, floor, plank wall, posts, beam, railing, roof
  for (let i = 0; i < 7; i++) w.add(box(.2, .8, .2, dark, -2.4 + i * 1.8, .4, -.5));
  w.add(box(11.8, .18, 2.7, wood2, 3, .85, -1.35));
  for (let i = 0; i < 20; i++) w.add(box(.58, 3.5, .12, i % 2 ? wood : wood2, -2.6 + i * .59, 2.6, -2.5));
  for (const x of [-2.55, 2.85, 8.6]) w.add(box(.17, 3.5, .17, dark, x, 2.6, LZ));
  w.add(box(11.8, .2, .2, dark, 3, 4.35, LZ));
  for (const [a, b] of [[-2.5, 1.95], [3.75, 8.6]]) { w.add(box(b - a, .08, .08, rail, (a + b) / 2, 1.62, LZ + .05)); for (let x = a; x <= b; x += .3) w.add(box(.05, .62, .05, rail, x, 1.27, LZ + .05)); }
  for (let i = 0; i < 4; i++) w.add(box(1.5, .14, .32, wood2, 2.85, .75 - i * .2, LZ + .25 + i * .3));
  const r = hip(13.4, 2.0, 5.6, rf); r.position.set(3, 4.45, -1.7); w.add(r);
  const win = basicM(0xffcf70), winD = M(0x23223a);
  for (const [x, on] of [[-1.6, 1], [1.0, 1], [4.9, 0], [7.1, 0]]) { w.add(box(1.0, 1.15, .06, dark, x, 2.55, -2.42), box(.82, .95, .08, on ? win : winD, x, 2.55, -2.41), box(.05, .95, .1, dark, x, 2.55, -2.4), box(.82, .05, .1, dark, x, 2.55, -2.4)); }
  w.add(box(1.0, 2.1, .08, dark, 2.85, 2.0, -2.42));
  const q = rng(14);
  for (let i = 0; i < 14; i++) { const x = -9 + i * 3.1 + q(), z = -4.6 - q() * 3; if (long && x > 16) continue; const m = i % 3 ? palm(30 + i, 1.7 + q() * .5) : pine(30 + i, 2.2, 0x2c5a54); m.position.set(x, 0, z); w.add(m); }
  for (let i = 0; i < 30; i++) { const st = rock(80 + i, .07 + q() * .07, 0x7a7e98); st.position.set(-8 + i * .85, .05, LANE + (i % 2 ? 1.3 : -1.25) + q() * .2); w.add(st); }
  for (let i = 0; i < 7; i++) { const h = mound(90 + i, 0x222c58, 4 + q() * 3, 2.4 + q(), 2); h.position.set(-10 + i * 6, 0, -13); sc.add(h); }
  const L = LX.map((x, i) => { const l = lantern(i + 1, i === 1 || i === 4); l.position.set(x, LY, LZ + .02); w.add(l); return l; });
  return { w, L };
}
const NIGHT = { top: 0x0a1030, mid: 0x1a2254, bot: 0x38406e }, DAWN = { top: 0x3b5ab0, mid: 0xe89a86, bot: 0xffd08a };
function moon(sc, x, y, z) { const m = new THREE.Mesh(new THREE.CircleGeometry(.75, 14), basicM(0xf6f0d6)); m.position.set(x, y, z); const g = glow(0xc8d4ff, 5); g.position.set(x, y, z + .1); g.material.opacity = .5; sc.add(m, g); return [m, g]; }

// Babak 1 — Hook (0 – 17.85)
function buildS1() {
  const s = addScene(0, 17.85), sc = s.scene;
  s.bg = skyBg(NIGHT.top, NIGHT.mid, NIGHT.bot, { midPos: .5, vig: .7, paper: .12 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0x9fb0ec, ground: 0x262a40, hemi: 1.5, dirCol: 0xb4c4ff, dirI: 1.3, dir: [-3, 5, 7] });
  s.W = berandaWorld(sc, false); s.stars = stars(sc, 40, 5, [22, 6]); s.stars.forEach(m => { m.position.y += 9; m.position.z -= 5; });
  moon(sc, 3.1, 10.3, -12);
  s.ch = makeChar('main'); s.ch.root.position.set(-.55, .06, LANE); sc.add(s.ch.root);
  s.rimL = new THREE.PointLight(0x8fa8ff, 0, 9, 1); s.rimL.position.set(6, 3.2, 3); sc.add(s.rimL);
  s.t1 = title(s.layer, 'Siapa yang<br><em>diharamkan neraka</em><br>ke atasnya?', 262, 86);
  s.labs = ['Solat', 'Puasa', 'Sedekah'].map(n => el(s.layer, n, 'cloudlab', GOLDTAG));
  const on = [7.98, 9.18, 10.68];
  s.update = t => {
    s.W.L.forEach((l, i) => setLant(l, i < 3 ? lit(t, on[i]) : 0, t, 2.1, 14));
    const u = eio(p(t, 15.3, 16.7));
    setCam(s, t, [[0, .1, 2.7, 10.4, -.1, 2.75, 0], [6.2, -.1, 3.1, 12.2, 0, 3.0, 0], [15.3, 0, 3.0, 11.6, 0, 3.0, 0], [16.7, 6.0, 2.9, 11.2, 6.0, 3.0, 0], [17.85, 6.0, 2.95, 10.4, 6.0, 3.05, 0]]);
    s.rimL.intensity = 9 * u;
    // thinking, then turns to look up at each lamp
    const th = eio(p(t, .4, 1.1)) * (1 - eio(p(t, 6.2, 7.0))), lk = eio(p(t, 6.4, 7.4));
    const base = { ...idle(t), neckX: lerp(.02, -.3, lk) + .05 * th, neckY: lerp(.2, -.1, lk) + .3 * u };
    s.ch.root.rotation.y = lerp(.35, 2.55, lk) - .75 * u;
    s.ch.setPose({ ...base, rHand: lerpA(base.rHand, [-.07, .78, .42], th), rPole: lerpA([-.4, 0, -1], [-.6, -.8, .2], th), lHand: lerpA(base.lHand, [-.1, .34, .36], th), lPole: lerpA([.4, 0, -1], [1, -.5, .2], th) });
    for (const m of s.stars) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0);
    fx(s.t1, ...rise(t, .35, 6.3));
    s.labs.forEach((e, i) => tag(e, V(LX[i], LY - 1.2, LZ + .2), s.camera, pop(t, on[i] + .1, .4) * (1 - p(t, 15.3, 15.6))));
  };
}

// Babak 2 — Hadis empat sifat (17.85 – 38.3)
const HADA = [['أَلَا', 'أُخْبِرُكُمْ', 'بِمَنْ', 'يَحْرُمُ', 'عَلَى', 'النَّارِ'], ['أَوْ', 'مَنْ', 'تَحْرُمُ', 'عَلَيْهِ', 'النَّارُ؟'], ['عَلَى', 'كُلِّ', 'هَيِّنٍ', 'لَيِّنٍ', 'قَرِيبٍ', 'سَهْلٍ']];
function buildS2() {
  const s = addScene(17.85, 38.3), sc = s.scene; paperBg(sc);
  lights(sc, { sky: 0xd0d8ff, ground: 0x3a3a60, hemi: 1.6, dirCol: 0xffe2b0, dirI: 1.8, dir: [-2, 3, 6] });
  s.stars = stars(sc, 60, 21); s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0); clearText(s.stars, s.camera, 230, 1330, 20, 1060);
  s.beam = box(4.0, .12, .12, M(0x7a5232), 0, 0, -.02); sc.add(s.beam);
  s.L = NAMES.map((_, i) => hang(sc, -1.35 + i * .9, 0, 0, i + 3, .3, .82, false));
  s.t0 = title(s.layer, 'Rasulullah ﷺ bersabda:', 270, 58);
  s.spans = arLines(s.layer, HADA, 385, 150, 92);
  s.src = chip(s.layer, 'Riwayat Ibnu Mas‘ud · Sunan at-Tirmizi 2488', 865);
  s.labs = NAMES.map(n => el(s.layer, n, 'cloudlab', { fontSize: '29px' }));
  const rev = [20.7, 20.9, 21.1, 21.3, 21.5, 21.7, 24.9, 25.1, 25.3, 25.5, 25.7, 27.4, 27.6, 27.9, 28.1, 28.3, 28.5];
  s.update = t => {
    karaoke(s.spans, t, rev, [[0, 1, 20.92, 22.7], [2, 5, 22.7, 25.0], [6, 10, 25.06, 27.4], [11, 12, 27.46, 29.15], [13, 13, 29.18, 30.1], [14, 14, 30.14, 31.15], [15, 15, 31.2, 31.95], [16, 16, 31.98, 32.9]], [[13, 29.18], [14, 30.14], [15, 31.2], [16, 31.98]]);
    for (const m of s.stars) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0);
    const d = eo(p(t, 32.95, 34.1)), y = lerp(-6.2, -.55, d); // rises under the card so it never crosses the text
    s.beam.position.y = y + .27; s.beam.visible = d > 0;
    s.L.forEach((l, i) => { l.visible = d > 0; l.position.y = y + .2; l.rotation.z = Math.sin(t * 1.6 + i) * .05 + Math.sin(t * 5 + i) * .12 * (1 - p(t, 33.6, 35.6)); setLant(l, 0, t);
      tag(s.labs[i], V(l.position.x, y - .82, 0), s.camera, pop(t, 34.0 + i * .22, .4)); });
    fx(s.t0, ...rise(t, 18.1)); fx(s.src, vis(t, 21.6));
  };
}

// Babak 3 — Hayyin: dapur (38.3 – 52.45)
function plateOf(sc, x, y, z, food = 0xfaf6ea) { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.CylinderGeometry(.24, .17, .06, 9), M(0xf2f4fa)); const f = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.13, 1), .03, 5), M(food)); f.scale.y = .6; f.position.y = .06; g.add(a, f); g.position.set(x, y, z); sc.add(g); return g; }
function buildS3() {
  const s = addScene(38.3, 52.45), sc = s.scene;
  s.bg = skyBg(0x3a2c5c, 0x4a3450, 0x3a2438, { vig: .6 }); sc.add(s.bg.mesh);
  const L = lights(sc, { sky: 0xfff0dc, ground: 0x6a4a3a, hemi: 1.6, dirCol: 0xffe6c0, dirI: 1.7, dir: [-3, 6, 6] });
  const fr = M(0x8a5a34), fr2 = M(0x6e4426), wall = [M(0x9a7a72), M(0x8d6d68)];
  for (let i = 0; i < 12; i++) sc.add(box(.78, 7, .2, wall[i % 2], -4.3 + i * .78, 3, -2.9));
  for (let i = 0; i < 10; i++) sc.add(box(1.02, .16, 9, M(i % 2 ? 0x9a6a40 : 0x8a5c36), -4.6 + i * 1.03, -.08, 1));
  // window, shelf with jars
  sc.add(box(1.5, 1.4, .1, fr2, 1.35, 3.0, -2.78), box(1.26, 1.16, .12, basicM(0x2a3c7c), 1.35, 3.0, -2.77), box(.06, 1.16, .16, fr2, 1.35, 3.0, -2.76), box(1.26, .06, .16, fr2, 1.35, 3.0, -2.76));
  sc.add(box(1.9, .1, .4, fr, -1.35, 2.6, -2.6)); [0xd9a441, 0x5aa3a0, 0xe0567a, 0x7cb860].forEach((c, i) => sc.add(box(.26, .36 + (i % 2) * .1, .24, M(c), -2.0 + i * .42, 2.86, -2.6)));
  // table and family
  sc.add(box(3.3, .12, 1.15, fr, .25, 1.0, -.85)); for (const x of [-1.2, 1.7]) for (const z of [-1.3, -.4]) sc.add(box(.12, 1, .12, fr2, x, .5, z));
  sc.add(box(3.3, .12, .5, fr2, .25, .56, -1.85)); // bench
  s.pl = [[-.95, -.75], [.2, -.75], [1.3, -.75]].map(([x, z]) => plateOf(sc, x, 1.09, z));
  const dish = plateOf(sc, -.35, 1.09, -1.0, 0xe07a3a); dish.scale.setScalar(1.1); const dish2 = plateOf(sc, .78, 1.09, -1.0, 0x5fae4e); dish2.scale.setScalar(1.1);
  s.fam = [tudung(makeChar('ibu'), 0xe8b4c8), makeChar('kid')]; s.fam[0].root.position.set(.2, .1, -1.85); s.fam[1].root.position.set(1.3, .42, -1.7); s.fam[1].root.scale.setScalar(.78); s.fam.forEach(f => sc.add(f.root));
  // stove + pot
  const st = new THREE.Group(); st.position.set(-1.15, 0, 1.5); sc.add(st);
  st.add(box(1.5, .95, .9, M(0x5a6e86), 0, .47, 0), box(1.6, .08, 1.0, M(0xc2cad8), 0, .98, 0), box(1.1, .5, .04, M(0x2e3c50), 0, .42, .46)); s.knob = box(.14, .14, .08, M(0xe05a3a), .5, .8, .48); st.add(s.knob);
  s.fl = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, f = new THREE.Mesh(new THREE.ConeGeometry(.07, .3, 5), basicM(i % 2 ? 0xffa630 : 0x5aa8ff)); f.position.set(Math.cos(a) * .3, 1.12, Math.sin(a) * .3); st.add(f); s.fl.push(f); }
  s.pot = new THREE.Group(); s.pot.position.set(0, 1.18, 0); st.add(s.pot);
  s.pot.add(new THREE.Mesh(new THREE.CylinderGeometry(.46, .4, .56, 10), M(0xb8c0d0))); s.pot.children[0].position.y = .28;
  for (const x of [-1, 1]) s.pot.add(box(.16, .06, .12, M(0x2a2a34), x * .52, .4, 0));
  s.lid = new THREE.Group(); const l1 = new THREE.Mesh(new THREE.CylinderGeometry(.2, .48, .12, 10), M(0xd4dae6)); l1.position.y = .05; const l2 = new THREE.Mesh(new THREE.IcosahedronGeometry(.08, 0), M(0x2a2a34)); l2.position.y = .17; s.lid.add(l1, l2); sc.add(s.lid);
  s.fg = glow(0xff7a20, 2.6); s.fg.position.set(-1.15, 1.2, 2.15); sc.add(s.fg);
  s.red = new THREE.PointLight(0xff5a2a, 0, 8, 1); s.red.position.set(-1, 2.6, 1.8); sc.add(s.red);
  s.steam = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.17, 0), .05, i), new THREE.MeshLambertMaterial({ color: 0xf4f4ff, transparent: true, opacity: .5, flatShading: true, depthWrite: false })); sc.add(m); s.steam.push(m); }
  s.ch = makeChar('main'); sc.add(s.ch.root);
  s.lan = hang(sc, .72, 3.62, -.5, 1, 3, .8); s.halo = glow(0xffc870, 5); s.halo.position.set(.5, 1.9, -.4); sc.add(s.halo);
  s.head = sifat(s, 'هَيِّن', 'Hayyin', 'Tenang, tidak cepat melenting', 39.5, 52.4);
  s.update = t => {
    const boil = lerp(.35, 1, p(t, 38.6, 45.4)) * (1 - eio(p(t, 46.8, 47.6))), tense = eio(p(t, 41.5, 45.2)) * (1 - eio(p(t, 47.0, 48.2)));
    const shake = boil * boil, seated = t >= 49.55, calm = eio(p(t, 47.0, 48.5));
    const jx = Math.sin(t * 61) * .02 * shake, jy = Math.abs(Math.sin(t * 43)) * .09 * shake;
    s.pot.position.set(jx, 1.18, Math.sin(t * 53) * .015 * shake); s.pot.rotation.z = Math.sin(t * 47) * .03 * shake;
    s.fl.forEach((f, i) => { f.scale.set(1, Math.max(.12, boil * 1.25 + .1 * Math.sin(t * 20 + i * 2)), 1); f.position.y = 1.0 + .13 * f.scale.y; f.visible = !seated; });
    s.fg.material.opacity = .55 * boil; s.red.intensity = 8 * tense; L.hemi.intensity = 1.6 - .35 * tense + .15 * calm; s.knob.rotation.z = 1.5 * eio(p(t, 46.4, 47.0));
    // the character
    const wx = lerp(-3.9, -1.15, eio(p(t, 43.6, 45.7))), walking = 1 - p(t, 45.4, 45.7);
    const lidHome = V(-1.15 + jx, 1.74 + jy, 1.5);
    if (!seated) {
      s.ch.root.position.set(wx, 0, .62); s.ch.root.rotation.y = lerp(0, 1.35, walking);
      const base = blend(idle(t), walk(t, 1.1), walking); const kn = eio(p(t, 45.9, 46.4)) * (1 - eio(p(t, 47.0, 47.4))), up = eio(p(t, 46.7, 47.2)), hold = lidHome.clone().add(V(-.62 * eio(p(t, 47.2, 48.1)), .3 * Math.sin(p(t, 47.2, 48.1) * 2.2) + .24, -.1));
      ({ ...base });
      s.ch.setPose(base); s.ch.root.updateMatrixWorld(true);
      const lw = s.ch.spine.worldToLocal(V(-.62, 1.16, 1.35)).toArray(), rw = s.ch.spine.worldToLocal(hold.clone()).toArray();
      s.ch.setPose({ ...base, neckX: .22 * (1 - walking), lHand: lerpA(base.lHand, lw, kn), rHand: lerpA(base.rHand, rw, up), rPole: [-1, -.3, -.3], lPole: [1, -.2, -.3] });
      s.lid.position.copy(lidHome); if (t > 47.2) s.lid.position.copy(hold).add(V(0, -.22, 0)); s.lid.rotation.z = Math.sin(t * 57) * .09 * shake - .5 * eio(p(t, 47.2, 48.1));
    } else {
      s.ch.root.position.set(-.95, .1, -1.85); s.ch.root.rotation.y = .1; s.lid.position.set(-1.75, 1.05, 1.6); s.lid.rotation.z = 0;
    }
    // eating: hand to mouth and back
    const eat = (ph) => { const c = (Math.sin(t * 2.3 + ph) + 1) / 2; return lerpA([-.12, .28, .55], [-.05, .84, .42], eio(c)); };
    if (seated) s.ch.setPose({ ...SIT, neckX: .16, neckY: .25, rHand: eat(0), lHand: [.26, .3, .5], rPole: [-1, -.7, .1], lPole: [1, -.6, 0] });
    s.fam.forEach((f, i) => {
      const e = eio(p(t, 48.8, 49.6)), jt = Math.sin(t * 24 + i) * .008 * tense;
      f.setPose({ ...SIT, spineX: lerp(.02, -.12, tense) + .06 * e, neckX: lerp(.1, -.06, tense), neckY: lerp(-.1, -.5, tense), rHand: lerpA(lerpA([-.2, .3, .46], [-.16, .62, .32], tense), eat(2 + i * 2), e), lHand: lerpA([.24, .3, .48], [.16, .62, .32], tense), rPole: [-1, -.7, .1], lPole: [1, -.7, .1] });
      for (const [k, sg] of [['l', 1], ['r', -1]]) f.arms[k].sh.position.set(sg * lerp(.36, .3, tense), .66 + .13 * tense + jt, 0); // shoulders up, then down
    });
    const r = rng(9); s.steam.forEach((m, i) => { const ph = (t * (.5 + .5 * boil) + r()) % 1, a = r() * 6.28; m.position.set(-1.15 + Math.cos(a) * (.25 + ph * .5), 1.85 + ph * 1.35, 1.5 + Math.sin(a) * .3); m.scale.setScalar(.35 + ph * 1.15); m.material.opacity = Math.sin(ph * Math.PI) * (seated ? .06 : .08 + .3 * boil) * (1 - .6 * p(t, 44.4, 45.6)); });
    const on = lit(t, LIT[0]); setLant(s.lan, on, t, 2.4, 12); s.halo.material.opacity = .3 * clamp(on);
    if (!seated) setCam(s, t, [[38.3, -.7, 2.8, 8.0, -.6, 2.35, 0], [41.2, -.6, 2.8, 8.3, -.5, 2.35, 0], [44.0, .1, 3.0, 10.4, 0, 2.15, 0], [49.55, -.1, 3.0, 9.6, -.1, 2.15, 0]]);
    else setCam(s, t, [[49.55, 1.1, 3.5, 8.0, .15, 2.35, -.8], [52.45, .8, 3.3, 7.6, .15, 2.4, -.8]]);
    s.head(t);
  };
}
// Babak 4 — Layyin: warung (52.45 – 61.6). Crowd is rendered to its own target so it can go out of focus.
function buildS4() {
  const s = addScene(52.45, 61.6), sc = s.scene, B = s.BG = new THREE.Scene(); B.background = new THREE.Color(0xf2b07a);
  for (const q of [sc, B]) lights(q, { sky: 0xfff0dc, ground: 0x7a5a48, hemi: 1.9, dirCol: 0xffe2b4, dirI: 2.2, dir: [-4, 6, 6] });
  const fr = M(0x8a5a34), fr2 = M(0x6e4426);
  const fl = new THREE.Mesh(jitter(new THREE.PlaneGeometry(26, 18, 18, 12), .06, 4), M(0xb79a86)); fl.rotation.x = -Math.PI / 2; fl.position.y = -.03; B.add(fl);
  // stall at the back
  B.add(box(5.6, 1.2, .5, M(0x3f8f86), 0, .6, -6.2), box(5.8, .1, .8, fr, 0, 1.24, -6.1), box(6, 4, .2, M(0x8d6d68), 0, 2, -7));
  for (let i = 0; i < 12; i++) { const a = box(.5, .06, 1.5, M(i % 2 ? 0xf6f1e4 : 0x2f9a45), -2.75 + i * .5, 3.55, -5.6); a.rotation.x = .35; B.add(a); }
  for (const x of [-2.7, 2.7]) B.add(box(.12, 3.6, .12, fr2, x, 1.8, -5.2));
  for (let i = 0; i < 5; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.15, .13, .4, 7), M([0xe07a3a, 0xf2d060, 0xc0504a, 0x7cb860, 0xe8dcc0][i])); j.position.set(-1.8 + i * .8, 1.5, -6.0); B.add(j); }
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 1), basicM(0xffe6a0)); b.position.set(-2 + i * 1.35, 4.0 - (i % 2) * .15, -4.4); B.add(b); }
  s.crowd = [];
  const seat = (pre, x, z, ry, look, hood) => { const c = makeChar(pre); if (hood) tudung(c, hood); c.root.position.set(x, 0, z); B.add(c.root); const stl = new THREE.Mesh(new THREE.CylinderGeometry(.3, .24, .5, 8), M(0xd0483c)); stl.position.set(x, .28, z); B.add(stl); s.crowd.push({ c, ry, look, x }); };
  const table = (x, z) => { const a = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .1, 10), M(0xe8dcc8)); a.position.set(x, 1.0, z); const b = new THREE.Mesh(new THREE.CylinderGeometry(.08, .2, 1, 6), fr2); b.position.set(x, .5, z); B.add(a, b); plateOf(B, x - .25, 1.08, z + .1, 0xe07a3a); plateOf(B, x + .3, 1.08, z, 0x5fae4e); };
  table(-1.75, -3.4); table(1.75, -3.6);
  seat('jiran', -2.6, -3.7, 1.4, .55); seat('makcik', -1.0, -4.0, -.9, .25, 0xf0d0a0); seat('pembeli', 1.0, -4.1, .9, -.1); seat('ibu', 2.5, -3.9, -1.3, -.5, 0xc0d8f0);
  const std = makeChar('atuk'); std.root.position.set(0, 0, -5.0); B.add(std.root); s.std = std;
  s.rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
  s.u = { map: { value: s.rt.texture }, blur: { value: 0 }, dim: { value: 1 } };
  const qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: s.u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform float blur, dim; varying vec2 vUv;
    void main(){ vec3 c = vec3(0.); float n = 0.; for (int i=-4;i<=4;i++) for (int j=-4;j<=4;j++) { vec2 o = vec2(float(i), float(j)); float w = exp(-dot(o,o)/10.); c += w * texture2D(map, vUv + o * blur * vec2(1.,.5625) * .0036).rgb; n += w; }
      c = pow(clamp(c/n, 0., 1.), vec3(1./2.2)); float l = dot(c, vec3(.3,.59,.11)); c = mix(c, mix(vec3(l), c, .7) * vec3(.62,.62,.8), 1.-dim); gl_FragColor = vec4(c, 1.); }` }));
  qm.frustumCulled = false; qm.renderOrder = -100; sc.add(qm);
  // foreground
  s.w = makeChar('pelayan'); s.ch = makeChar('main'); sc.add(s.w.root, s.ch.root); s.w.root.scale.setScalar(.93);
  s.tray = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.46, .42, .05, 12), M(0xc2cad8, { emissive: 0x14161c })); s.tray.add(tr); sc.add(s.tray);
  s.it = [[-.2, .05, 0], [.2, .1, 1], [0, -.2, 2], [.05, .22, 3]].map(([x, z, k]) => { const m = k === 0 || k === 3 ? new THREE.Mesh(new THREE.CylinderGeometry(.11, .08, .2, 8), M(k ? 0xe07a3a : 0x8fd0c0)) : new THREE.Mesh(new THREE.CylinderGeometry(.18, .12, .06, 9), M(0xf6f1e4)); sc.add(m); return { m, o: V(x, .08, z), f: V(-.35 + k * .42 - .1, .1, 1.15 + (k % 2) * .5), k }; });
  s.pud = new THREE.Mesh(new THREE.CircleGeometry(.5, 9), basicM(0xc8783a, { transparent: true, opacity: .7 })); s.pud.rotation.x = -Math.PI / 2; s.pud.position.set(.15, .02, 1.35); sc.add(s.pud);
  s.lan = hang(sc, 1.35, 3.72, -.6, 2, 3, .8); s.halo = glow(0xffc870, 6); s.halo.position.set(0, 2, -.4); sc.add(s.halo);
  s.head = sifat(s, 'لَيِّن', 'Layyin', 'Tegur tanpa memalukan', 53.68, 61.55);
  const DROP = 53.3;
  s.pre = t => {
    const lk = eio(p(t, 53.5, 54.0)), back = eio(p(t, 57.4, 58.4));
    s.crowd.forEach((o, i) => { o.c.root.rotation.y = lerp(o.ry, o.look, lk * (1 - .8 * back)); o.c.setPose({ ...SIT, neckX: .1 - .12 * lk, neckY: Math.sin(t * .7 + i) * .1, rHand: lerpA([-.12, .3 + .25 * (Math.sin(t * 2 + i) + 1) * (1 - lk), .5], [-.2, .28, .46], lk), lHand: [.22, .28, .46] }); });
    s.std.setPose(idle(t, 2)); s.std.root.rotation.y = lerp(1.0, 0, lk);
    const bl = eio(p(t, 55.6, 57.2)); s.u.blur.value = .0 + 1.0 * bl; s.u.dim.value = 1 - .75 * bl;
    renderer.setRenderTarget(s.rt); renderer.render(B, s.camera); renderer.setRenderTarget(null);
  };
  s.update = t => {
    setCam(s, t, [[52.45, .1, 2.8, 10.6, .05, 2.2, 0], [55, 0, 2.6, 9.6, 0, 2.1, 0], [58, 0, 2.6, 8.6, 0, 2.2, 0], [61.6, 0, 2.6, 8.2, 0, 2.25, 0]]);
    // waiter
    const wx = lerp(2.7, .75, clamp((t - 52.3) / (DROP - 52.3))), wk = 1 - p(t, DROP - .1, DROP + .15), kn = eio(p(t, 54.5, 55.2)) * (1 - eio(p(t, 56.9, 57.5))), sad = eio(p(t, DROP + .1, DROP + .5)) * (1 - eio(p(t, 59.4, 60.2)));
    const nod = Math.sin(p(t, 59.6, 60.9) * Math.PI * 4) * .16 * (t > 59.6 && t < 60.9 ? 1 : 0), trip = Math.sin(p(t, DROP - .15, DROP + .5) * Math.PI);
    s.w.root.position.set(wx, 0, .35); s.w.root.rotation.y = lerp(-1.25, -.85, 1 - wk);
    const tray0 = V(wx - .42, 1.72, .72), trayF = V(.1, .04, 1.25), fall = p(t, DROP, DROP + .42), pick = eio(p(t, 56.3, 57.4));
    const hold = V(.28, 1.55, .95);
    s.tray.position.lerpVectors(tray0, trayF, fall * fall); s.tray.rotation.set(0, 0, fall < 1 ? 1.4 * Math.sin(fall * Math.PI) : Math.sin((t - DROP) * 26) * .12 * Math.exp(-(t - DROP - .42) * 5));
    if (t > 56.3) { s.tray.position.lerpVectors(trayF, hold, pick); s.tray.rotation.set(0, 0, 0); }
    s.it.forEach(o => { const on = s.tray.position.clone().add(o.o); const put = eio(p(t, 55.3 + o.k * .24, 55.75 + o.k * .24)), f2 = p(t, DROP + .02 * o.k, DROP + .5); o.m.position.copy(on).lerp(o.f, f2); o.m.position.y += Math.sin(f2 * Math.PI) * .5; if (put > 0) { o.m.position.lerpVectors(o.f, on, put); o.m.position.y += Math.sin(put * Math.PI) * .35; } o.m.rotation.set(0, 0, f2 * 1.45 * (o.k % 2 ? 1 : -1) * (1 - put)); });
    s.pud.scale.setScalar(Math.max(.001, eo(p(t, DROP + .4, DROP + .9)) * (1 - p(t, 56.2, 57)))); 
    let wp = blend(blend(idle(t, 1), walk(t, 1.2), wk), KNEEL, kn); wp = { ...wp, spineX: (wp.spineX || 0) + .3 * trip, neckX: lerp(0, .42, sad * (1 - kn)) + nod + .1 * kn };
    const tw = s.tray.position, carry = t < DROP ? 1 : 0, regrab = eio(p(t, 56.5, 57.2));
    if (carry || regrab > 0) reach(s.w, wp, { l: tw.clone().add(V(-.12, 0, .3)), r: tw.clone().add(V(.25, 0, -.2)) }, carry || regrab);
    else { const g = kn; s.w.setPose({ ...wp, lHand: lerpA(lerpA([.3, .3, .5], [.12, .78, .34], sad * (1 - g)), [.24, -.12 + .1 * Math.sin(t * 6), .5], g), rHand: lerpA(lerpA([-.3, .3, .5], [-.12, .78, .34], sad * (1 - g)), [-.24, -.12 - .1 * Math.sin(t * 6), .5], g) }); }
    // main character comes over, helps, then speaks quietly beside him
    const mx = lerp(lerp(-3.4, -.95, eio(p(t, 53.6, 55.0))), -.42, eio(p(t, 57.3, 58.0))), mk = eio(p(t, 55.0, 55.5)) * (1 - eio(p(t, 56.8, 57.4))), mw = p(t, 53.6, 53.8) * (1 - p(t, 54.8, 55.05)), talk = eio(p(t, 57.6, 58.2));
    s.ch.root.position.set(mx, 0, .45 - .1 * talk); s.ch.root.rotation.y = lerp(1.25, 1.0, mk + talk);
    let mp = blend(blend(idle(t), walk(t, 1.3), mw), KNEEL, mk); mp = { ...mp, spineX: (mp.spineX || 0) + .14 * talk, neckX: .16 * talk + Math.sin(t * 5) * .03 * talk, neckY: .1 * talk, lHand: lerpA(mp.lHand, [.24, -.12 + .12 * Math.sin(t * 7), .5], mk), rHand: lerpA(lerpA(mp.rHand, [-.24, -.12 - .12 * Math.sin(t * 7), .5], mk), [-.12, .42 + .05 * Math.sin(t * 3), .46], talk), rPole: lerpA([-.4, 0, -1], [-1, -.6, 0], talk) };
    const shd = wpos(s.w.arms.r.sh).add(V(-.02, .12, .08)); reach(s.ch, mp, { l: shd }, talk);
    const on = lit(t, LIT[1]); setLant(s.lan, on, t, 2.4, 9); s.halo.material.opacity = .28 * clamp(on);
    s.head(t);
  };
}

// Babak 5 — Hadis kelembutan: ukiran awan larat (61.6 – 73.05)
const HADB = [['إِنَّ', 'الرِّفْقَ', 'لَا', 'يَكُونُ', 'فِي', 'شَيْءٍ', 'إِلَّا', 'زَانَهُ'], ['وَلَا', 'يُنْزَعُ', 'مِنْ', 'شَيْءٍ', 'إِلَّا', 'شَانَهُ']];
function buildS5() {
  const s = addScene(61.6, 73.05), sc = s.scene;
  s.bg = skyBg(0x161a48, 0x2c2350, 0x1c1636, { paper: .16, vig: .85, midPos: .45 }); sc.add(s.bg.mesh);
  s.li = lights(sc, { sky: 0xe8e0ff, ground: 0x4a3a50, hemi: 1.1, dirCol: 0xffe0a8, dirI: 2.0, dir: [-4, 4, 4] });
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  const G = s.G = new THREE.Group(); G.position.set(0, -1.28, 0); sc.add(G);
  s.wm = M(0xa86e3c); s.wm2 = M(0x8a5630);
  const plank = [-1, 0, 1].map(i => { const b = new THREE.Mesh(jitter(new THREE.BoxGeometry(3.5, .98, .22, 8, 3, 1), .025, 20 + i), s.wm); b.position.y = i * .99; G.add(b); return b; });
  G.add(box(3.8, .16, .34, s.wm2, 0, 1.56, 0), box(3.8, .16, .34, s.wm2, 0, -1.56, 0), box(.16, 3.2, .34, s.wm2, -1.82, 0, 0), box(.16, 3.2, .34, s.wm2, 1.82, 0, 0));
  // vines: mirrored spirals growing from the bottom centre
  s.gm = M(0xe8b45c, { emissive: 0x3a2000 }); s.lm = M(0xf4cc7a, { emissive: 0x3a2400 }); s.v = []; s.lf = [];
  const spiral = (pts, cx, cy, R, a0, dir, turns) => { for (let i = 0; i <= 26; i++) { const u = i / 26, a = a0 + dir * u * turns * 6.283, r = R * (1 - u * .86); pts.push(V(cx + Math.cos(a) * r, cy + Math.sin(a) * r, .15)); } return pts; };
  const defs = [ // start stem point(s), spiral
    [[[0, -1.4], [.2, -1.15]], .72, -.62, .55, -2.2, 1, 1.35, 0], [[[.05, -.7], [.1, -.2]], .72, .48, .5, Math.PI, -1, 1.4, .22], [[[1.05, -.35], [1.35, -.1]], 1.34, .1, .24, -1.57, 1, 1.1, .42], [[[1.1, .8], [1.3, .95]], 1.3, 1.1, .22, -1.9, 1, 1.0, .5], [[[.1, .2], [.08, .85]], .32, 1.12, .24, Math.PI, -1, 1.1, .45], [[[1.1, -1.05], [1.3, -1.15]], 1.36, -1.0, .2, -1.6, 1, 1.0, .3]];
  for (const [st, cx, cy, R, a0, dir, tn, dl] of defs) for (const mx of [1, -1]) {
    const pts = spiral(st.map(([x, y]) => V(x, y, .15)), cx, cy, R, a0, dir, tn).map(q => V(q.x * mx, q.y, q.z)), cv = new THREE.CatmullRomCurve3(pts), geo = new THREE.TubeGeometry(cv, 72, .042, 5);
    const m = new THREE.Mesh(geo, s.gm); G.add(m); s.v.push({ m, n: geo.index.count, dl });
    const nl = Math.round(R * 18); for (let i = 1; i <= nl; i++) { const u = i / (nl + 1) * .8 + .04, q = cv.getPointAt(u), tg = cv.getTangentAt(u), sd = i % 2 ? 1 : -1; const l = new THREE.Mesh(new THREE.OctahedronGeometry(.1, 0), s.lm); l.position.set(q.x - tg.y * .1 * sd, q.y + tg.x * .1 * sd, .17); l.rotation.z = Math.atan2(tg.y, tg.x) + sd * .8; l.userData.s = V(1.15, .5, .45); G.add(l); s.lf.push({ l, at: dl + u * .5 }); }
    const e = cv.getPointAt(1), fl = new THREE.Group(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, pt = new THREE.Mesh(new THREE.OctahedronGeometry(.07, 0), s.lm); pt.position.set(Math.cos(a) * .075, Math.sin(a) * .075, 0); pt.rotation.z = a; pt.scale.set(1.1, .6, .5); fl.add(pt); } fl.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.045, 0), s.gm)); fl.position.copy(e).setZ(.2); fl.scale.setScalar(.001); fl.userData.s = V(R * 2 + .3, R * 2 + .3, 1); G.add(fl); s.lf.push({ l: fl, at: dl + .5 });
  }
  // cracks
  s.cr = []; const r = rng(31); for (let c = 0; c < 9; c++) { let x = -1.5 + c * .38, y = (r() - .5) * 2.6, a = r() * 6.28; for (let i = 0; i < 7; i++) { const l = .12 + r() * .2, nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; if (Math.abs(nx) > 1.68 || Math.abs(ny) > 1.42) break; const b = box(l * 1.15, .035 * (1 - i * .1), .02, basicM(0x1a0f0c), (x + nx) / 2, (y + ny) / 2, .135); b.rotation.z = a; G.add(b); s.cr.push({ b, t: 71.75 + c * .05 + i * .07 }); x = nx; y = ny; a += (r() - .5) * 1.5; } }
  s.beam = glow(0xffe2a0, 5); sc.add(s.beam); s.orb = glow(0xfff4d0, 1.5); sc.add(s.orb); s.pl = new THREE.PointLight(0xffdc90, 0, 7, 1); sc.add(s.pl);
  s.mote = []; for (let i = 0; i < 24; i++) { const g = glow(0xffe0a0, .22); sc.add(g); s.mote.push(g); }
  s.t0 = title(s.layer, 'Nabi ﷺ bersabda:', 262, 56); s.spans = arLines(s.layer, [HADB[0].slice(0, 6), HADB[0].slice(6), HADB[1]], 355, 128, 88);
  s.src = chip(s.layer, 'Sahih Muslim 2594', 765);
  const rev = HADB.flat().map((_, i) => i < 8 ? 63.9 + i * .13 : 68.6 + (i - 8) * .13), c0 = new THREE.Color(0xa86e3c), c1 = new THREE.Color(0xc88a4e), c2 = new THREE.Color(0x6e6864), d0 = new THREE.Color(0x8a5630), d2 = new THREE.Color(0x565254);
  s.update = t => {
    const grow = p(t, 66.6, 68.5), rem = eio(p(t, 71.2, 72.4)), dull = eio(p(t, 71.5, 72.6));
    s.v.forEach(o => { const k = clamp((grow * 1.15 - o.dl) / .62) * (1 - rem); o.m.geometry.setDrawRange(0, Math.floor(k * o.n / 30) * 30); });
    s.lf.forEach(o => { const k = eback(clamp((grow * 1.2 - o.at) / .16)) * (grow * 1.2 > o.at ? 1 : 0) * clamp((1 - rem) * 1.6 - o.at * .6); o.l.scale.copy(o.l.userData.s).multiplyScalar(Math.max(.001, k)); });
    s.wm.color.lerpColors(c0, c1, eio(grow)).lerp(c2, dull); s.wm2.color.lerpColors(d0, d2, dull);
    s.cr.forEach(o => { const k = p(t, o.t, o.t + .1); o.b.visible = k > 0; });
    const inn = eio(p(t, 64.2, 67.2)), out = eio(p(t, 69.1, 71.6)), x = lerp(-3.6, 0, inn) + 4.2 * out, on = inn * (1 - p(t, 71.2, 72));
    s.orb.position.set(x, -1.28 + Math.sin(t * 1.3) * .15 + 1.2 * out, 1.4); s.orb.material.opacity = on * (.9 - .6 * eio(grow)); s.beam.position.copy(s.orb.position).setZ(.8); s.beam.material.opacity = on * .32; s.beam.scale.setScalar(5 + .3 * Math.sin(t * 3)); s.pl.position.copy(s.orb.position); s.pl.intensity = (7 - 3.5 * eio(grow)) * on;
    s.li.hemi.intensity = lerp(1.1, .95, dull); s.li.dir.intensity = lerp(2, .9, dull);
    const r = rng(8); s.mote.forEach((g, i) => { const ph = (t * .3 + r()) % 1, a = r() * 6.28, R = .6 + r() * 1.2; g.position.set(x + Math.cos(a) * R, -1.28 + Math.sin(a) * R + ph, 1); g.material.opacity = Math.sin(ph * Math.PI) * .7 * on; });
    G.rotation.y = Math.sin((t - 61.6) * .35) * .13; G.rotation.x = -.05;
    karaoke(s.spans, t, rev, [[0, 5, 64.3, 66.68], [6, 7, 66.7, 68.7], [8, 11, 68.74, 70.85], [12, 13, 70.9, 72.9]], [[7, 67.66], [13, 71.8]]);
    fx(s.t0, ...rise(t, 61.9)); fx(s.src, vis(t, 64.6));
  };
}

// Babak 6 — Qarib: pangkin bawah pokok (73.05 – 87.6)
function buildS6() {
  const s = addScene(73.05, 87.6), sc = s.scene;
  s.bg = skyBg(0x5aa0d8, 0xbfe0e8, 0xf6e2b0, { midPos: .42, vig: .4 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff4e0, ground: 0x6a7a50, hemi: 1.8, dirCol: 0xffe6b8, dirI: 2.4, dir: [-4, 7, 6] });
  const g = new THREE.Mesh(jitter(new THREE.PlaneGeometry(50, 40, 34, 26), .16, 6), M(0x7cb860)); g.rotation.x = -Math.PI / 2; g.position.y = -.04; sc.add(g);
  const pt = new THREE.Mesh(jitter(new THREE.PlaneGeometry(26, 1.8, 26, 2), .05, 7), M(0xe0c48c)); pt.rotation.x = -Math.PI / 2; pt.position.set(0, .05, 3.0); sc.add(pt);
  for (let i = 0; i < 6; i++) { const h = mound(60 + i, i % 2 ? 0x5a9a5c : 0x6aa860, 4, 2 + (i % 3) * .5, 2); h.position.set(-10 + i * 4, -.2, -13); sc.add(h); }
  [[-4.2, -7, 0x8a3f48], [4.6, -7.5, 0x3a6a86]].forEach(([x, z, c], i) => { const h = kampungHouse(i, c); h.scale.setScalar(1.3); h.position.set(x, 0, z); sc.add(h); });
  [[-5, -5], [5.6, -4.5], [2.6, -9], [-1.8, -9.5]].forEach(([x, z], i) => { const m = i % 2 ? palm(12 + i, 1.8) : tree(12 + i, 1.8); m.position.set(x, 0, z); sc.add(m); });
  // big tree behind the pangkin
  const bark = M(0x7a5232); const tr = new THREE.Mesh(jitter(new THREE.CylinderGeometry(.32, .52, 4.6, 7, 3), .1, 3), bark); tr.position.set(-.2, 2.3, -1.5); sc.add(tr);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(.09, .16, 2.4, 6), bark); br.position.set(.75, 4.15, -1.0); br.rotation.set(.5, 0, -1.25); sc.add(br);
  s.leaf = [[-1.7, 5.3, 1.35], [-.2, 6.1, 1.7], [1.6, 5.5, 1.4], [.7, 5.1, 1.0], [-1, 5, 1.1]].map(([x, y, k], i) => { const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(k, 1), .3, 40 + i), M([0x5fae4e, 0x4c9a42, 0x6ab858][i % 3])); m.position.set(x, y, -1.5 + (i % 2) * .4); sc.add(m); return m; });
  // pangkin
  const bam = M(0xd9b46a), bam2 = M(0xb98f4a); for (let i = 0; i < 9; i++) sc.add(box(3.9, .09, .14, i % 2 ? bam : bam2, 0, .62, -.72 + i * .16)); for (const x of [-1.75, 1.75]) for (const z of [-.6, .45]) sc.add(box(.15, .62, .15, bam2, x, .3, z));
  s.ch = makeChar('main'); s.jr = makeChar('jiran'); s.k1 = makeChar('kid'); s.k2 = tudung(makeChar('adik'), 0xf6e0c0); s.at = whiteBeard(makeChar('atuk')); for (const c of [s.ch, s.jr, s.k1, s.k2, s.at]) sc.add(c.root);
  s.k1.root.scale.setScalar(.64); s.k2.root.scale.setScalar(.58);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, 1.1, 8), bark); log.rotation.z = Math.PI / 2; log.position.set(-2.72, .28, -1.7); sc.add(log);
  s.draw = new THREE.Mesh(new THREE.PlaneGeometry(.62, .46), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x333333, map: canvasTex(256, 190, (g, w, h) => { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#7cb860'; g.fillRect(0, 140, w, 50); g.fillStyle = '#ffc845'; g.beginPath(); g.arc(210, 42, 24, 0, 7); g.fill(); g.fillStyle = '#5aa3e0'; g.fillRect(70, 90, 90, 62); g.beginPath(); g.fillStyle = '#e3ad3e'; g.arc(115, 90, 36, Math.PI, 0); g.fill(); g.fillStyle = '#8a5a34'; g.fillRect(104, 120, 22, 32); g.strokeStyle = '#d0483c'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); }) })); sc.add(s.draw);
  s.lan = hang(sc, 1.35, 4.2, -.35, 3, .5, .85); s.halo = glow(0xffd890, 7); s.halo.position.set(0, 2, -.5); sc.add(s.halo);
  s.lv = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(.07, 0), M(i % 2 ? 0x8ac860 : 0xd9c850)); sc.add(m); s.lv.push(m); }
  s.head = sifat(s, 'قَرِيب', 'Qarib', 'Mudah didekati', 74.18, 85.2);
  s.t2 = title(s.layer, 'Agama terasa <em>dekat.</em>', 330, 84);
  const walkTo = (ch, t, a, b, A, B2, ry0, ph) => { const k = p(t, a, b); ch.root.position.lerpVectors(A, B2, k); return k > 0 && k < 1; };
  s.update = t => {
    setCam(s, t, [[73.05, .1, 2.5, 7.6, .1, 2.35, 0], [76.0, .1, 2.6, 8.0, .1, 2.4, 0], [77.4, .2, 2.7, 9.0, .15, 2.5, 0], [78.7, .2, 2.7, 9.2, .15, 2.5, 0], [80.0, .1, 2.8, 10.2, 0, 2.6, 0], [81.4, 0, 2.8, 10.4, -.2, 2.6, 0], [82.4, -.2, 3.0, 12.4, -.45, 2.7, 0], [85.2, 0, 3.0, 11.6, 0, 2.7, 0], [87.6, 0, 3.0, 11.0, 0, 2.7, 0]]);
    s.leaf.forEach((m, i) => { m.rotation.z = Math.sin(t * .9 + i) * .03; }); const r = rng(2); s.lv.forEach((m, i) => { const ph = (t * .12 + r()) % 1, x = -2.5 + r() * 5; m.position.set(x + Math.sin(t * 1.2 + i) * .4, 5 - ph * 5, -.6 + r() * 1.8); m.rotation.set(t * 2 + i, t + i, 0); });
    // neighbour
    { const j = p(t, 75.4, 77.2), sit = eio(p(t, 77.2, 77.8)), wv = eio(p(t, 75.6, 76.0)) * (1 - eio(p(t, 77.0, 77.4)));
      s.jr.root.position.set(lerp(4.4, 1.12, j), .02, lerp(2.4, lerp(1.1, .12, sit), j)); s.jr.root.rotation.y = lerp(lerp(-1.3, 2.9, 0), -.35, eio(p(t, 77.0, 77.6)));
      const b = blend(blend(idle(t, 1), walk(t, 1.25), j > 0 && j < 1 ? 1 : 0), { ...SIT, neckY: -.25 }, sit); s.jr.setPose({ ...b, rHand: lerpA(b.rHand, [-.5, 1.05 + Math.sin(t * 11) * .06, .2], wv), rPole: lerpA(b.rPole || [-.4, 0, -1], [-1, -.5, 0], wv) }); }
    // children with a drawing
    [[s.k1, .5, 1.3, 0, 78.3], [s.k2, 1.42, 1.6, 1, 78.5]].forEach(([k, x, z, i, a]) => { const q = p(t, a, a + 1.4); k.root.position.set(lerp(4.2 + i * .6, x, q), .05 + (q >= 1 ? Math.abs(Math.sin(t * 5 + i * 1.5)) * .06 * (1 - p(t, 81.5, 83)) : 0), lerp(2.7, z, q)); k.root.rotation.y = lerp(-1.4, i ? -2.0 : -2.35, eio(p(t, a + 1.1, a + 1.6)));
      const b = blend(idle(t, i), walk(t, 1.9, i), q > 0 && q < 1 ? 1 : 0); const sh = i ? 0 : eio(p(t, a + 1.0, a + 1.5)); k.setPose({ ...b, neckX: -.22 * p(t, a + 1.2, a + 1.6), lHand: lerpA(b.lHand, [.24, .62, .46], sh), rHand: lerpA(b.rHand, [-.24, .62, .46], sh), lPole: [1, -.6, 0], rPole: [-1, -.6, 0] }); k.root.updateMatrixWorld(true); });
    const h1 = wpos(s.k1.arms.l.hand), h2 = wpos(s.k1.arms.r.hand); s.draw.position.copy(h1).add(h2).multiplyScalar(.5).add(V(0, .16, 0)); s.draw.rotation.set(-.15, s.k1.root.rotation.y + Math.PI * 0 , 0); s.draw.visible = t > 78.3;
    // old man alone, then invited
    { const up = eio(p(t, 83.0, 83.4)), q = p(t, 83.3, 84.8), sit = 1 - up + eio(p(t, 84.8, 85.3)); const A = V(-2.72, .02, -1.55);
      s.at.root.position.set(lerp(A.x, -1.12, q), .02, q < 1 ? lerp(A.z, 1.0, Math.min(1, q * 1.2)) : lerp(1.0, .12, eio(p(t, 84.8, 85.3)))); s.at.root.rotation.y = lerp(lerp(-.35, 1.0, up), .35, eio(p(t, 84.6, 85.1)));
      const sad = 1 - eio(p(t, 82.5, 83.0)); s.at.setPose(blend(blend(idle(t, 3), walk(t, 1.0), q > 0 && q < 1 ? 1 : 0), { ...SIT, spineX: .05 + .28 * sad, neckX: .4 * sad, neckY: .3 * (1 - sad) }, clamp(sit))); }
    // main: greets each one, pats the empty space
    { const nb = eio(p(t, 75.6, 76.2)) * (1 - eio(p(t, 78.6, 79.2))), kd = eio(p(t, 78.8, 79.4)) * (1 - eio(p(t, 81.4, 81.9))), om = eio(p(t, 81.5, 82.0)), pat = om * (1 - eio(p(t, 83.2, 83.7))), wel = eio(p(t, 76.0, 76.4)) * (1 - eio(p(t, 77.6, 78)));
      s.ch.root.position.set(0, .02, .1); s.ch.root.rotation.y = .3 * nb + .35 * kd - .4 * om * (1 - .5 * p(t, 85.4, 86.2));
      const b = { ...SIT, neckX: .04 + .16 * kd + Math.sin(t * 2.2) * .03, neckY: .4 * nb + .1 * kd - .45 * om, spineX: .03 + .1 * kd, spineZ: .1 * pat };
      s.ch.setPose({ ...b, lHand: lerpA(b.lHand, [.4, .72, .4], wel), rHand: lerpA(b.rHand, [-.72, -.0 + Math.max(0, Math.sin((t - 82) * 9)) * .16, .12], pat), rPole: lerpA([-1, -.4, -.4], [-1, .4, -.6], pat) }); }
    const on = lit(t, LIT[2]); setLant(s.lan, on, t, 2.6, 9); s.halo.material.opacity = .3 * clamp(on);
    s.head(t); fx(s.t2, ...rise(t, 85.42));
  };
}

// Babak 7 — Sahl: tiga simpulan (87.6 – 98.5)
function hand3(side) { // forearm reaching in from one side, palm at the origin
  const g = new THREE.Group(), sk = M(0xf1c29a), sl = M(0xf7f5ef);
  const palm3 = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 1), sk); palm3.scale.set(1.1, .8, .7); g.add(palm3);
  s4(g, sk, side); const wr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .13, .4, 8), sk); wr.rotation.z = Math.PI / 2; wr.position.x = side * .3; g.add(wr);
  const sv = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, 3, 9), sl); sv.rotation.z = side * Math.PI / 2; sv.position.x = side * 1.95; g.add(sv); const cf = new THREE.Mesh(new THREE.CylinderGeometry(.215, .215, .09, 9), M(0xd8d4c8)); cf.rotation.z = Math.PI / 2; cf.position.x = side * .5; g.add(cf); return g;
}
function s4(g, sk, side) { for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .17, 2, 6), sk); f.position.set(-side * .2, .1 - i * .07, .07); f.rotation.z = Math.PI / 2 + side * .15 * (i - 1.5); g.add(f); } const th = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .13, 2, 6), sk); th.position.set(-side * .06, .17, .1); th.rotation.z = side * .7; g.add(th); }
function buildS7() {
  const s = addScene(87.6, 98.5), sc = s.scene;
  s.bg = skyBg(0x1c2a68, 0x4a4a98, 0xc8829a, { paper: .14, vig: .7, midPos: .4 }); sc.add(s.bg.mesh);
  s.L0 = lights(sc, { sky: 0xe8e4ff, ground: 0x6a4a5a, hemi: 1.7, dirCol: 0xffe6c0, dirI: 2.4, dir: [-3, 5, 6] });
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0); s.stars = stars(sc, 40, 77); clearText(s.stars, s.camera, 180, 600);
  const tex = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#d8ac66'; g.fillRect(0, 0, w, h); g.strokeStyle = '#94682e'; g.lineWidth = 9; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 64); g.stroke(); } }); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(60, 2);
  s.rope = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ map: tex })); s.rope.frustumCulled = false; sc.add(s.rope);
  s.KY = [.62, -.38, -1.38]; sc.add(box(5, .17, .2, M(0x7a5232), 0, 1.33, 0), box(.26, .24, .26, M(0xb98f4a), 0, 1.33, 0)); s.KT = [94.3, 95.98, 97.4];
  s.hl = hand3(-1); s.hr = hand3(1); sc.add(s.hl, s.hr);
  s.labs = ['Jual beli', 'Hutang', 'Minta tolong'].map(n => el(s.layer, n, 'cloudlab', { fontSize: '38px', padding: '8px 26px' }));
  s.lan = hang(sc, 0, -2.1, 0, 4, .05, .95); s.halo = glow(0xffd890, 6); s.halo.position.set(0, -2.5, -.5); sc.add(s.halo);
  s.spk = []; for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.045, 0), basicM(i % 2 ? 0xffe08a : 0xffffff)); sc.add(m); s.spk.push(m); }
  s.head = sifat(s, 'سَهْل', 'Sahl', 'Mudah dan memudahkan', 88.75, 98.45);
  const knot = (v, e, out) => { // long trefoil, v in [-2, 2]; e = 0 tight, 1 straight
    const w = 1 - Math.pow(Math.abs(v) / 2, 6), lo = 1 + Math.sin(clamp(e) * Math.PI) * .55, k = 1 - eio(clamp((e - .25) / .75));
    const kx = (v ** 4 - 4 * v * v) * .15 + .3, ky = (v ** 3 - 3 * v) * .135, kz = Math.sin(v * 2.3) * .17; // ends sit on the axis
    out.set(kx * w * k * lo, lerp(-v * .2, ky * lo * -1, k * Math.min(1, w * 1.6)), kz * w * k * 1.2); return out;
  };
  s.update = t => {
    const e = s.KT.map(a => p(t, a - .15, a + .6)), pts = [V(0, 1.4, 0), V(0, 1.2, 0)], q = V(0, 0, 0), done = eio(p(t, 98.0, 98.4));
    const jig = i => { const a = p(t, s.KT[i] - .9, s.KT[i]); return a > 0 && a < 1 ? Math.sin(t * 34) * .025 * a : 0; };
    s.KY.forEach((y, i) => { if (e[i] >= 1) { pts.push(V(0, y + .3, 0), V(0, y, 0), V(0, y - .3, 0)); } else for (let j = 0; j <= 22; j++) { knot(-2 + j / 22 * 4, e[i], q); pts.push(V(q.x + jig(i), y + q.y, q.z)); } });
    pts.push(V(0, -1.95, 0), V(0, -2.15, 0));
    pts.forEach(v => { v.x += Math.sin(t * 1.3 + v.y) * .03 * (1 - done); });
    s.rope.geometry.dispose(); s.rope.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, .085, 7);
    const cur = t < s.KT[0] + .75 ? 0 : t < s.KT[1] + .7 ? 1 : 2, inn = eio(p(t, 92.0, 93.2)) * (1 - eio(p(t, 98.0, 98.5)));
    const y = path3(t, [[92, s.KY[0]], [94.95, s.KY[0]], [95.4, s.KY[1]], [96.55, s.KY[1]], [97.0, s.KY[2]], [98.5, s.KY[2]]])[0], pull = Math.sin(clamp(e[cur]) * Math.PI * .5) * (1 - p(t, s.KT[cur] + .6, s.KT[cur] + .8)), wig = Math.sin(t * 13) * .04 * (1 - pull);
    const X = lerp(3.6, .42, inn) + pull * .4;
    s.hl.position.set(-X, y - .16 + wig, .32); s.hr.position.set(X + .05, y - .1 - wig, .34); s.hl.rotation.z = .16 + wig; s.hr.rotation.z = -.2 + wig;
    s.labs.forEach((l, i) => { const g = t >= s.KT[i]; l.style.background = g ? '#1f9a4a' : ''; l.style.color = g ? '#fff' : ''; tag(l, V(i === 1 ? -1.2 : 1.2, s.KY[i] + .36, .3), s.camera, pop(t, 90.0 + i * .35, .4) * (g ? 1 + .15 * Math.sin(p(t, s.KT[i], s.KT[i] + .4) * Math.PI) : 1)); });
    const r = rng(5); s.spk.forEach((m, i) => { const k = i % 3, a = p(t, s.KT[k] + .35, s.KT[k] + 1.1), an = r() * 6.28, d = .4 + r() * .9; m.visible = a > 0 && a < 1; m.position.set(Math.cos(an) * d * eo(a), s.KY[k] + Math.sin(an) * d * eo(a), .5); m.scale.setScalar(Math.max(.01, 1 - a)); m.rotation.set(t * 5, t * 4, 0); });
    for (const m of s.stars) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0);
    const on = lit(t, LIT[3]); setLant(s.lan, on, t, 2.8, 12); s.halo.material.opacity = .4 * clamp(on);
    s.head(t);
  };
}
// Babak 8 — Doa Nabi untuk yang bertolak ansur: gerai pasar (98.5 – 107.25), tiga potongan
const HADC = [['رَحِمَ', 'اللَّهُ', 'رَجُلًا', 'سَمْحًا'], ['إِذَا', 'بَاعَ', 'وَإِذَا', 'اشْتَرَى', 'وَإِذَا', 'اقْتَضَى']];
function buildS8() {
  const s = addScene(98.5, 107.25), sc = s.scene; s.A = sc; s.C = new THREE.Scene();
  s.bg = skyBg(0x6ab0dc, 0xd8e6d8, 0xf8d69a, { midPos: .42, vig: .45 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff4e0, ground: 0x8a7050, hemi: 1.9, dirCol: 0xffe2a8, dirI: 2.4, dir: [-4, 6, 6] });
  const g = new THREE.Mesh(jitter(new THREE.PlaneGeometry(40, 30, 26, 20), .08, 6), M(0xd8bc8c)); g.rotation.x = -Math.PI / 2; g.position.y = -.03; sc.add(g);
  const fr = M(0x8a5a34), fr2 = M(0x6e4426), fc = [0xe05a3a, 0xffb52e, 0x7cb860, 0xf2d060];
  const stall = (x, z, c, k) => { const q = new THREE.Group(); q.add(box(3.6, .95, 1.1, fr, 0, .47, 0), box(3.8, .08, 1.3, fr2, 0, .98, 0)); for (const a of [-1.75, 1.75]) q.add(box(.1, 3.6, .1, fr2, a, 1.8, -.5)); for (let i = 0; i < 8; i++) { const b = box(.49, .06, 1.9, M(i % 2 ? 0xf6f1e4 : c), -1.72 + i * .49, 3.55, .15); b.rotation.x = .3; q.add(b); } q.position.set(x, 0, z); q.scale.setScalar(k); sc.add(q); return q; };
  stall(-4.3, -5.5, 0xc0504a, 1.1); stall(3.8, -6.0, 0x3b6fb0, 1.1); const S = stall(0, 0, 0x2f9a45, 1);
  const fruit = (x, y, z, c, r = .13) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M(c)); m.position.set(x, y, z); return m; };
  const r = rng(12); for (let c = 0; c < 3; c++) { const x = -1.2 + c * 1.02; const cr = box(.92, .2, .8, M(0xc08a50), x, 1.13, -.05); cr.rotation.x = .18; S.add(cr); for (let i = 0; i < 16; i++) S.add(fruit(x - .32 + (i % 4) * .21, 1.27 + (i > 11 ? .12 : 0) + r() * .03 - Math.floor(i % 12 / 4) * .04, -.29 + Math.floor(i % 12 / 4) * .22, fc[c])); }
  for (let i = 0; i < 2; i++) { const c = makeChar(i ? 'jiran' : 'makcik'); if (!i) tudung(c, 0xe0b0c0); c.root.position.set(i ? 3.3 : -3.2, 0, -3.8); c.root.rotation.y = i ? 2.7 : .4; sc.add(c.root); (s.ex ??= []).push(c); }
  s.sl = makeChar('main'); s.sl.root.position.set(-.4, 0, -.95); s.by = makeChar('pembeli'); s.by.root.position.set(1.85, 0, 1.5); sc.add(s.sl.root, s.by.root);
  s.bag = new THREE.Group(); const bg = new THREE.Mesh(jitter(new THREE.CylinderGeometry(.27, .22, .46, 7), .03, 2), M(0xc9a06a)); bg.position.y = .23; s.bag.add(bg); for (let i = 0; i < 5; i++) s.bag.add(fruit(Math.cos(i * 1.26) * .12, .48, Math.sin(i * 1.26) * .12, fc[1], .1)); s.bag.position.set(.92, 1.02, .85); sc.add(s.bag);
  s.ff = [0, 1, 2, 3, 4].map(i => { const m = fruit(0, 0, 0, fc[1], .11); sc.add(m); return m; });
  s.note = new THREE.Mesh(new THREE.BoxGeometry(.42, .02, .22), M(0x5aa0d8, { emissive: 0x0a2030 })); sc.add(s.note);
  // shot C: the debt book, from above
  { const c = s.C; const b = skyBg(0x5a3a28, 0x7a5236, 0x5a3a28, { vig: .8, paper: .2 }); c.add(b.mesh); lights(c, { sky: 0xfff4e4, ground: 0x6a5040, hemi: 1.9, dirCol: 0xffeccc, dirI: 1.8, dir: [-3, 5, 7] });
    c.add(box(3.9, 4.6, .14, M(0x3b5a8a), 0, -1.38, -.1));
    s.pg = canvasTex(900, 1080, () => {}); const pl = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4.32, .08), [M(0xeee4cc), M(0xeee4cc), M(0xeee4cc), M(0xeee4cc), new THREE.MeshLambertMaterial({ map: s.pg }), M(0xeee4cc)]); pl.position.set(0, -1.38, .02); c.add(pl);
    s.hd = hand3(1); c.add(s.hd); s.pen = new THREE.Group(); const pn = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .9, 6), M(0xe05a3a)); pn.position.y = .55; const tp = new THREE.Mesh(new THREE.ConeGeometry(.045, .14, 6), M(0x2a2018)); tp.rotation.x = Math.PI; tp.position.y = .04; s.pen.add(pn, tp); c.add(s.pen); }
  const cc = document.createElement('div');
  s.sh = el(s.layer, '', '', { position: 'absolute', left: 0, right: 0, top: 0, height: '800px', background: 'linear-gradient(180deg, rgba(14,14,50,.86) 0%, rgba(14,14,50,.68) 65%, rgba(14,14,50,0) 100%)' });
  s.t0 = title(s.layer, 'Doa Nabi ﷺ', 262, 54); s.spans = arLines(s.layer, HADC, 335, 140, 84); s.src = chip(s.layer, 'Sahih al-Bukhari 2076', 622);
  s.tg = [['Menjual', 103.2, 104.5], ['Membeli', 104.5, 105.68], ['Menuntut hak', 105.68, 107.25]].map(([n, a, b]) => [el(s.layer, n, 'cloudlab', { ...GOLDTAG, fontSize: '40px', left: '540px', top: '735px' }), a, b]);
  const rev = HADC.flat().map((_, i) => 98.9 + i * .14);
  const page = t => { const g = s.pg.userData.canvas.getContext('2d'); g.fillStyle = '#fbf3de'; g.fillRect(0, 0, 900, 1080); g.strokeStyle = '#b8cbe0'; g.lineWidth = 3; for (let y = 315; y < 1050; y += 130) { g.beginPath(); g.moveTo(40, y); g.lineTo(860, y); g.stroke(); }
    g.fillStyle = '#3b2391'; g.font = '800 78px Poppins'; g.textAlign = 'center'; g.fillText('Buku Hutang', 450, 130); g.textAlign = 'left'; g.fillStyle = '#34315a'; g.font = '700 84px Caveat'; g.fillText('Pak Mat', 70, 290); g.fillText('RM50', 620, 290); g.font = '700 74px Caveat'; g.fillText('Bayar sebelum:', 70, 425);
    const er = p(t, 105.75, 106.2), wr = p(t, 106.25, 106.95); g.font = '700 110px Caveat'; g.fillStyle = '#c03a2a'; g.fillText('1 Januari', 130, 560); g.fillStyle = '#fbf3de'; g.fillRect(110, 460, 400 * er, 125); if (er > 0) { g.fillStyle = 'rgba(190,150,140,.25)'; g.fillRect(120, 480, 370 * er, 80); }
    if (wr > 0) { g.save(); g.beginPath(); g.rect(110, 430, 480 * wr, 180); g.clip(); g.fillStyle = '#1f8a40'; g.fillText('1 Jun', 140, 560); g.restore(); } s.pg.needsUpdate = true; return [er, wr]; };
  s.update = t => {
    const C = t >= 105.68, Bc = t >= 104.5 && !C; s.scene = C ? s.C : s.A;
    if (C) { const [er, wr] = page(t); s.camera.position.set(0, 0, lerp(10.2, 9.7, p(t, 105.68, 107.25))); s.camera.lookAt(0, 0, 0); s.camera.updateMatrixWorld();
      const px = er < 1 ? 110 + 400 * er : 140 + 260 * wr, X = (px / 900 - .5) * 3.6, Y = -1.38 - (530 / 1080 - .5) * 4.32 + (er < 1 ? Math.sin(t * 40) * .07 : Math.sin(t * 26) * .08); s.pen.position.set(X, Y, .12); s.pen.rotation.set(.5, 0, er < 1 ? 2.6 : -.6); if (er < 1) s.pen.position.add(V(.4, .75, 0)).add(V(-.4, -.75, 0)); s.hd.position.set(X + .42, Y + .12 - .35 * 0, .4); s.hd.rotation.z = -.5;
    } else {
      const gv = p(t, 102.3, 104.3), scoop = V(.45 + .1 * Math.sin(t), 1.5, .2), over = V(.7, 1.95, .5); const hk = eio(p(t, 101.6, 102.4)) * (1 - eio(p(t, 102.7, 103.0))) , to = eio(p(t, 102.7, 103.3)) * (1 - eio(p(t, 103.9, 104.3)));
      const b = { ...idle(t), neckX: .15, neckY: .3 }; s.sl.root.rotation.y = .35;
      const tgt = V(0, 1.5, .15).lerp(over, to); reach(s.sl, b, { l: tgt, r: V(-.7, 1.1, -.1) }, 1); if (hk + to < .01) reach(s.sl, b, { l: V(.1, 1.12, -.1), r: V(-.7, 1.1, -.1) }, 1);
      const h = wpos(s.sl.arms.l.hand); s.ff.forEach((m, i) => { const f = p(t, 103.35 + i * .07, 103.75 + i * .07), a = i * 1.26; m.visible = t > 102.2 && t < 104.5; const st = h.clone().add(V(Math.cos(a) * .1, .12 + (i === 4 ? .1 : 0), Math.sin(a) * .1)); m.position.copy(st).lerp(V(.92 + Math.cos(a) * .1, 1.6, .85 + Math.sin(a) * .1), f * f); });
      const pay = Bc ? eio(p(t, 104.5, 105.1)) : 0; s.by.root.rotation.y = -2.45; const bb = { ...idle(t, 2), neckX: .1 }; const nt = V(.95, 1.35, 1.0).lerp(V(.45, 1.5, .5), pay); reach(s.by, bb, { l: V(1.5, 1.3, .8), r: Bc ? nt : V(1.2, 1.0, 1.3) }, Bc ? 1 : .6);
      if (Bc) reach(s.sl, b, { l: V(.3, 1.5, .25).lerp(V(.36, 1.5, .4), pay), r: V(-.7, 1.1, -.1) }, 1);
      s.note.visible = Bc; const nh = wpos(s.by.arms.r.hand); s.note.position.copy(nh).add(V(-.12, .06, -.12)); s.note.rotation.set(0, .8, .1);
      s.ex.forEach((c, i) => c.setPose(idle(t, i)));
      if (Bc) setCam(s, t, [[104.5, .8, 2.7, 7.6, .85, 2.25, 0], [105.68, .8, 2.7, 7.0, .85, 2.2, 0]]); else setCam(s, t, [[98.5, -.6, 3.2, 11.2, .1, 2.5, 0], [102.2, .5, 2.9, 10.2, .6, 2.4, 0], [104.5, .7, 2.9, 9.4, .75, 2.35, 0]]);
    }
    karaoke(s.spans, t, rev, [[0, 1, 98.94, 101.7], [2, 3, 101.72, 103.35], [4, 5, 103.38, 104.5], [6, 7, 104.54, 105.68], [8, 9, 105.7, 107.25]], [[5, 103.74], [7, 104.86], [9, 106.14]]);
    fx(s.t0, ...rise(t, 98.7)); fx(s.src, vis(t, 99.6)); s.tg.forEach(([e, a, b]) => tag2(e, pop(t, a, .3) * (t < b ? 1 : 0)));
  };
}
const tag2 = (e, a) => { e.dataset.base = 'translate(-50%,-50%)'; fx(e, a, 0, .6 + .4 * clamp(a)); };

// Babak 9 — Surah Ali Imran 3:159 (107.25 – 118.4). Teks sahaja; ayat tidak bergerak.
function buildS9() {
  const s = addScene(107.25, 118.4), sc = s.scene; s.bg = paperBg(sc); lights(sc, {});
  s.stars = stars(sc, 60, 21); s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0); clearText(s.stars, s.camera, 230, 1330, 20, 1060);
  s.g = glow(0xffd890, 12); s.g.position.set(0, 1.4, -4); sc.add(s.g);
  s.chip = chip(s.layer, 'Surah Ali Imran 3:159', 300);
  s.ay = el(s.layer, 'فَبِمَا رَحْمَةٍ مِّنَ ٱللَّهِ <span class="a">لِنتَ لَهُمْ</span><br>وَلَوْ كُنتَ فَظًّا غَلِيظَ ٱلْقَلْبِ<br><span class="b">لَٱنفَضُّوا۟</span> مِنْ حَوْلِكَ', 'ayat ar', { top: '385px' });
  s.a = s.ay.querySelector('.a'); s.b = s.ay.querySelector('.b');
  s.tr = el(s.layer, '“Maka dengan sebab rahmat dari Allah, <span class="a">engkau telah bersikap lemah-lembut kepada mereka</span>, dan kalaulah engkau bersikap kasar lagi keras hati, <span class="b">tentulah mereka lari dari kelilingmu</span>.”', 'trans', { top: '985px', fontSize: '43px', left: '80px', right: '80px', fontWeight: 600, color: '#fff' });
  s.ta = s.tr.querySelector('.a'); s.tb = s.tr.querySelector('.b');
  s.update = t => {
    const o = clamp((t - 107.6) / .6); s.ay.style.opacity = o; fx(s.chip, vis(t, 107.5)); s.tr.style.opacity = clamp((t - 108.3) / .5);
    const A = t >= 108.62, B = t >= 116.72; for (const e of [s.a, s.ta]) e.style.color = A ? '#ff8a2a' : ''; for (const e of [s.b, s.tb]) e.style.color = B ? '#ff8a2a' : '';
    s.g.material.opacity = .22 + .05 * Math.sin(t * .8); for (const m of s.stars) m.rotation.set(t * m.userData.sp * 2, t * m.userData.sp * 3, 0);
  };
}

// Babak 10 — Tanya diri di depan pintu (118.4 – 132.5)
function buildS10() {
  const s = addScene(118.4, 132.5), sc = s.scene;
  s.bg = skyBg(NIGHT.top, NIGHT.mid, NIGHT.bot, { vig: .7 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xb4c0f0, ground: 0x3a3448, hemi: 1.5, dirCol: 0xc0ccff, dirI: 1.3, dir: [-3, 5, 6] });
  const w1 = M(0x7d5a52), w2 = M(0x70504a), dk = M(0x3a2a2c), fr = M(0x9a6a40);
  // plank wall with a window opening x[.05,2.05] y[1.35,3.45]
  for (let i = 0; i < 18; i++) { const x = -4.4 + i * .6, m = i % 2 ? w1 : w2; if (x > 0 && x < 2.1) sc.add(box(.6, 1.4, .16, m, x, .65, 0), box(.6, 5, .16, m, x, 5.9, 0)); else sc.add(box(.6, 9, .16, m, x, 4.2, 0)); }
  const X = 1.0, YW = 2.4; sc.add(box(2.4, .16, .3, fr, X, 1.32, .08), box(2.4, .16, .3, fr, X, 3.48, .08), box(.16, 2.3, .3, fr, X - 1.12, YW, .08), box(.16, 2.3, .3, fr, X + 1.12, YW, .08));
  for (const d of [-1, 1]) { const sh = box(.75, 2.1, .08, M(0x4f7f78), X + d * 1.5, YW, .16); sh.rotation.y = d * .35; sc.add(sh); }
  sc.add(box(1.5, 3.2, .12, dk, -1.2, 1.55, .06), box(1.26, 2.95, .14, M(0x8a4a34), -1.2, 1.5, .09)); for (const y of [.8, 2.1]) sc.add(box(.9, .95, .04, M(0x7a3e2c), -1.2, y, .18)); s.kn = new THREE.Mesh(new THREE.IcosahedronGeometry(.09, 1), M(0xe3ad3e, { emissive: 0x3a2400 })); s.kn.position.set(-.7, 1.42, .24); sc.add(s.kn);
  sc.add(box(9, .3, 4, M(0x5a4038), 0, -.15, 1.6), box(9, .12, 1.8, M(0x7d3540), 0, 5.0, .7));
  // room behind the window
  s.rm = new THREE.Group(); sc.add(s.rm); s.wl = basicM(0xf0be74); s.rm.add(box(5, 4, .1, s.wl, X, 2.2, -3.2)); s.rl = new THREE.PointLight(0xffd080, 14, 9, 1); s.rl.position.set(X, 3.2, -1.2); sc.add(s.rl);
  s.g1 = new THREE.Group(); s.g2 = new THREE.Group(); s.g3 = new THREE.Group(); s.rm.add(s.g1, s.g2, s.g3);
  s.kid = makeChar('kid'); s.kid.root.scale.setScalar(.78); s.g1.add(s.kid.root, box(1.0, 1.35, .3, M(0x3f8f86), X + .62, 1.0, -1.25), box(1.0, .3, .9, M(0x4fa096), X + .62, .8, -1.0), box(.9, .7, .05, M(0x5a86c8), X - .55, 3.0, -3.1));
  s.pt = canvasTex(420, 640, () => {}); s.g2.add(box(1.36, 2.02, .1, M(0x23233a), X, YW, -.5)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.88), basicM(0xffffff, { map: s.pt })); scr.position.set(X, YW, -.44); s.g2.add(scr);
  const sky = box(5, 4, .1, basicM(0x2a3c7c), X, 2.2, -3.1); s.sky3 = sky; s.g3.add(sky); s.nb = makeChar('jiran'); s.nb.root.position.set(X + .1, .35, -1.75); s.g3.add(s.nb.root); for (let i = 0; i < 9; i++) s.g3.add(box(.16, 1.35, .06, M(0xe8dcc0), X - 1.2 + i * .3, 1.35, -1.1)); s.g3.add(box(3, .1, .08, M(0xd0c0a0), X, 1.75, -1.06)); const tr = pine(4, 1.7, 0x2c5a54); tr.position.set(X - .95, .4, -2.6); s.g3.add(tr);
  s.dim = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), basicM(0x0c1030, { transparent: true, opacity: 0, depthWrite: false })); s.dim.position.set(X, YW, -.02); sc.add(s.dim);
  s.wg = glow(0xffcf80, 5); s.wg.position.set(X, YW, .4); sc.add(s.wg); s.out = new THREE.PointLight(0xffcf80, 6, 7, 1.2); s.out.position.set(X, YW, 1.6); sc.add(s.out);
  s.ch = makeChar('main'); sc.add(s.ch.root);
  s.t0 = title(s.layer, 'Tanya diri <em>dengan jujur</em>', 300, 76);
  s.q = [['Tenang', 'takut?', 121.9, 125.2, 123.4, 124.32], ['Melembutkan', 'melukakan?', 125.3, 128.8, 126.02, 127.66], ['Memudahkan', 'menyusahkan?', 128.88, 132.6, 129.46, 131.24]].map(([a, b, t0, t1, ta, tb]) => { const e = title(s.layer, `<span class="a">${a}</span><br><span style="font-size:52px;font-weight:600">atau</span> <span class="b">${b}</span>`, 270, 84); return { e, a: e.querySelector('.a'), b: e.querySelector('.b'), t0, t1, ta, tb }; });
  const phone = t => { const g = s.pt.userData.canvas.getContext('2d'); g.fillStyle = '#e8ecfa'; g.fillRect(0, 0, 420, 640); g.fillStyle = '#3b2391'; g.fillRect(0, 0, 420, 78); g.fillStyle = '#fff'; g.font = '800 36px Poppins'; g.textAlign = 'left'; g.fillText('Mesej', 26, 52);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(20, 110, 300, 120, 24); g.fill(); g.fillStyle = '#34315a'; g.font = '600 31px Poppins'; g.fillText('Maaf, saya', 42, 160); g.fillText('tersilap tadi.', 42, 204);
    const bad = t >= 127.6, L1 = bad ? ['Awak memang', 'selalu salah!'] : ['Tak apa. Kita', 'cuba sama-sama.'], n = L1[0].length + L1[1].length, k = bad ? p(t, 127.6, 128.05) * (1 - p(t, 128.25, 128.75)) : p(t, 125.7, 127.0), c = Math.round(n * k);
    g.fillStyle = bad ? '#ffd9d2' : '#d8f5dc'; g.beginPath(); g.roundRect(60, 440, 344, 140, 24); g.fill(); g.strokeStyle = bad ? '#e05a3a' : '#2f9a45'; g.lineWidth = 5; g.stroke(); g.fillStyle = bad ? '#b03020' : '#1f6a34'; g.font = '600 31px Poppins'; const a = L1[0].slice(0, c), b = L1[1].slice(0, Math.max(0, c - L1[0].length)); g.fillText(a, 82, 496); g.fillText(b, 82, 546); if (Math.sin(t * 9) > 0) { const w = b ? g.measureText(b).width : g.measureText(a).width; g.fillRect(86 + w, b ? 518 : 468, 4, 34); } s.pt.needsUpdate = true; };
  s.update = t => {
    setCam(s, t, [[118.4, -.5, 2.5, 10.4, -.2, 2.55, 0], [121.6, .15, 2.6, 10.8, .17, 2.55, 0], [132.5, .2, 2.6, 10.4, .22, 2.55, 0]]);
    const w = p(t, 118.2, 120.0), wk = 1 - p(t, 119.75, 120.05); s.ch.root.position.set(lerp(-1.6, -1.25, w), 0, lerp(3.4, 1.05, w)); s.ch.root.rotation.y = 3.0; const pause = eio(p(t, 120.2, 120.9)), lk = eio(p(t, 121.6, 122.2));
    const b = blend({ ...idle(t), neckX: .12 + .12 * pause }, walk(t, .9), wk); reach(s.ch, { ...b, neckY: -.75 * lk, neckX: lerp(b.neckX || 0, .02, lk), spineY: -.15 * lk, rPole: [-1, -.5, 0] }, { r: V(-.72, 1.45, .36) }, pause);
    const i = t < 125.25 ? 0 : t < 128.84 ? 1 : 2, q = s.q[i]; s.g1.visible = i === 0; s.g2.visible = i === 1; s.g3.visible = i === 2;
    const dark = eio(p(t, q.tb, q.tb + .3)), sw = Math.max(...[125.25, 128.84].map(a => 1 - clamp(Math.abs(t - a) / .22))); // dips while the vignette changes
    s.dim.material.opacity = Math.max(.52 * dark, sw); s.wg.material.opacity = .38 * (1 - .85 * dark) * (1 - sw); s.out.intensity = 7 * (1 - .85 * dark); s.rl.intensity = 6 * (1 - .5 * dark);
    if (i === 0) { const run = eo(p(t, 122.3, 123.6)), hide = eio(p(t, 124.3, 124.75)); s.kid.root.position.set(lerp(lerp(X - 1.9, X - .3, run), X + .62, hide), .35 - .1 * hide + Math.abs(Math.sin(t * 8)) * .1 * (1 - hide) * run, lerp(-1.1, -1.75, hide)); s.kid.root.rotation.y = lerp(1.1, 0, run); const up = run * (1 - hide); const a = blend(walk(t, 1.6), idle(t), run); s.kid.setPose({ ...a, hipY: a.hipY - .35 * hide, lFoot: hide > .5 ? [.13, -.6, .1] : a.lFoot, rFoot: hide > .5 ? [-.13, -.6, .1] : a.rFoot, lHand: lerpA(a.lHand, [.5, 1.1 + Math.sin(t * 12) * .08, .25], up), rHand: lerpA(a.rHand, [-.5, 1.1 - Math.sin(t * 12) * .08, .25], up), lPole: [1, -.4, 0], rPole: [-1, -.4, 0], neckX: .15 * hide }); }
    if (i === 1) phone(t);
    if (i === 2) { const ask = eio(p(t, 129.2, 129.7)), go = eio(p(t, 131.2, 131.9)); const a = idle(t); s.nb.root.position.x = X + .1 + .35 * go; s.nb.root.rotation.y = 1.7 * go; s.nb.setPose({ ...a, neckX: .35 * go, rHand: lerpA(a.rHand, [-.42, 1.0 + Math.sin(t * 8) * .06, .3], ask * (1 - go)), lHand: lerpA(a.lHand, [.2, .5, .42], ask * (1 - go)), rPole: [-1, -.5, 0], lPole: [1, -.6, 0] }); }
    fx(s.t0, ...rise(t, 119.4, 121.8)); for (const o of s.q) { fx(o.e, ...rise(t, o.t0, o.t1)); o.a.style.color = t >= o.ta ? (t < o.tb ? '#ffc845' : '#fff') : '#fff'; o.b.style.opacity = clamp((t - o.tb + .5) / .3) * .75 + .25; o.b.style.color = t >= o.tb ? '#9fb4ff' : '#fff'; }
  };
}

// Babak 11 + 12 — satu shot: beranda, jalan bercahaya, Masjid Saujana Impian, infaq (132.5 – end)
function buildS11() {
  const s = addScene(132.5, DURATION + 1), sc = s.scene;
  s.bg = skyBg(NIGHT.top, NIGHT.mid, NIGHT.bot, { midPos: .48, vig: .55, paper: .08 }); sc.add(s.bg.mesh);
  s.li = lights(sc, { sky: 0x9fb0ec, ground: 0x262a40, hemi: 1.5, dirCol: 0xb4c4ff, dirI: 1.3, dir: [-4, 5, 7] });
  s.W = berandaWorld(sc, true); s.stars = stars(sc, 46, 5, [30, 6]); s.stars.forEach((m, i) => { m.position.y += 9; m.position.z -= 5; if (i > 22) m.position.set(34, 5 + (i % 9), -12 + (i - 22) * 1.1); });
  s.mn = moon(sc, 3.1, 10.3, -12);
  // pools of light under the seven pelita
  s.pool = LX.map(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: glow(0xffffff, 1).material.map, color: 0xffb850, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .14, LANE); sc.add(m); return m; });
  // MSI at the end of the lane, facing back towards the house
  const MX = 27; s.mos = msiMosque(); s.mos.scale.setScalar(1.35); s.mos.position.set(MX, .02, LANE); s.mos.rotation.y = -Math.PI / 2; sc.add(s.mos);
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, .1, 14), M(0xb8a48c)); plaza.position.set(MX, .02, LANE); sc.add(plaza);
  [[20, -2.6, 0], [20.5, 5.8, 1], [15, -1.6, 1], [15.5, 5.2, 0], [11.5, 4.9, 1], [23.5, -4.4, 1], [24, 7.8, 0], [31, -5, 1], [31, 8.4, 1], [12.5, -2.2, 0]].forEach(([x, z, k], i) => { const m = k ? palm(300 + i, 1.5) : tree(300 + i, 1.7, 0x4c8a56); m.position.set(x, 0, z); sc.add(m); });
  for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.24, 0), .05, 600 + i), M(i % 2 ? 0xe0567a : 0x5fae4e)); b.position.set(12 + Math.floor(i / 2) * 1.8, .16, LANE + (i % 2 ? 1.75 : -1.75)); sc.add(b); }
  for (let i = 0; i < 5; i++) { const h = mound(190 + i, 0x3a4470, 5, 3.2, 5); h.position.set(44, 0, -14 + i * 8); sc.add(h); }
  // light running along the lane
  s.edge = []; for (let i = 0; i < 40; i++) { const g = glow(0xffd070, .55); g.position.set(8.6 + Math.floor(i / 2) * .62, .16, LANE + (i % 2 ? 1.12 : -1.12)); sc.add(g); s.edge.push(g); }
  s.flow = []; for (let i = 0; i < 46; i++) { const g = glow(i % 2 ? 0xfff0a0 : 0xffc860, .5); g.userData = { ph: i / 46, o: Math.sin(i * 7.3) * .8 }; sc.add(g); s.flow.push(g); }
  s.ch = makeChar('main'); sc.add(s.ch.root); s.wl = new THREE.PointLight(0xffc870, 0, 8, 1); sc.add(s.wl);
  // tabung infaq
  const logoTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b2391'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.fillText('TABUNG', w / 2, 120); const im = IMG.logo, iw = 440, ih = iw * im.height / im.width; g.drawImage(im, (w - iw) / 2, 160, iw, ih); g.fillStyle = '#2f9a45'; g.font = '800 64px Poppins'; g.fillText('INFAQ', w / 2, 470); });
  s.tab = new THREE.Group(); const gold = M(0xe3ad3e, { emissive: 0x3a2000 }); s.tab.add(box(1.3, 1.5, 1.0, M(0x2f9a45), 0, .75, 0)); const front = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshLambertMaterial({ map: logoTex, emissive: 0x222222 })); front.position.set(0, .78, .505); s.tab.add(front, box(1.4, .12, 1.1, gold, 0, 1.52, 0), box(1.4, .1, 1.1, gold, 0, .05, 0), box(.6, .04, .1, M(0x111111), 0, 1.59, 0));
  const X1 = 17.2; s.tab.position.set(X1 + .75, .05, LANE + 1.0); s.tab.rotation.y = -Math.PI / 2 - .25; sc.add(s.tab);
  const face = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#fff0a8'); gr.addColorStop(1, '#d99a22'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#b07a10'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.translate(128, 134); g.fillStyle = '#8a5a00'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RM1', 0, 0); });
  const fm = new THREE.MeshLambertMaterial({ map: face, emissive: 0x2a1800 }); s.coin = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .06, 14), [gold, fm, fm]); sc.add(s.coin); s.cg = glow(0xffe08a, 1.5); sc.add(s.cg);
  s.fp = []; for (let i = 0; i < 34; i++) { const g = glow(i % 2 ? 0xfff0a0 : 0xb8ffc0, .5); g.userData.ph = i / 34; sc.add(g); s.fp.push(g); }
  s.dg = glow(0xffd070, 6); s.dg.position.set(MX - .6, 4.9, LANE); sc.add(s.dg);
  // DOM
  s.labs = ['Solat', 'Puasa', 'Sedekah', ...NAMES].map((n, i) => el(s.layer, n, 'cloudlab', i < 3 ? GOLDTAG : { ...GOLDTAG, background: '#1f9a4a', color: '#fff', fontSize: '27px' }));
  s.t1 = title(s.layer, 'Solat · Puasa · Sedekah', 270, 64); s.t2 = title(s.layer, '+ <em>Akhlak yang lembut</em>', 355, 64);
  s.t3 = title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 280, 58); s.t4 = title(s.layer, 'Jom infaq serendah <em>RM1</em>', 290, 70);
  s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.92) 0%, rgba(30,16,80,.86) 55%, rgba(20,60,40,.9) 100%)' });
  s.ctaT = el(s.layer, 'Infaq <em>RM1</em> untuk<br>Masjid Saujana Impian (MSI)', 'title', { top: '235px', fontSize: '60px' });
  s.qr = el(s.layer, `<img src="${A}qr_phone.png" style="height:780px;display:block">`, '', { position: 'absolute', left: '50%', top: '430px', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,.45))' }); s.qr.dataset.base = 'translateX(-50%)';
  s.acct = el(s.layer, `<div style="font-size:28px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div>
    <div style="font-size:58px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.15">1209 201 000 4744</div>
    <div style="font-size:28px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>`, 'card', { left: '130px', right: '130px', top: '1235px', padding: '18px 10px', textAlign: 'center' });
  s.end = el(s.layer, 'Sedikit dari kita, <em>besar manfaatnya</em><br>untuk rumah Allah.', 'title', { top: '1500px', fontSize: '50px' });
  const X0 = -.55, T0 = 135.0, T1 = 146.0, on4 = [136.5, 136.98, 137.45, 137.9];
  s.update = t => {
    const wk = p(t, T0, T0 + .4) * (1 - p(t, T1 - .35, T1)), u = clamp((t - T0) / (T1 - T0)), x = lerp(X0, X1 - .35, u), face1 = eio(p(t, T0 - .5, T0 + .1)), dawn = eio(p(t, 139.5, 146.5));
    s.W.L.forEach((l, i) => setLant(l, 1, t, 2.1, 14)); s.pool.forEach((m, i) => { m.material.opacity = .5 + .05 * Math.sin(t * 5 + i); });
    s.bg.mix(NIGHT, DAWN, dawn); s.li.hemi.intensity = lerp(1.5, 2.0, dawn); s.li.hemi.color.setHex(0x9fb0ec).lerp(new THREE.Color(0xffe8cc), dawn); s.li.dir.color.setHex(0xb4c4ff).lerp(new THREE.Color(0xffd8a8), dawn); s.li.dir.intensity = lerp(1.3, 2.4, dawn);
    s.stars.forEach(m => { m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0); m.scale.setScalar(Math.max(.001, 1 - dawn)); }); s.mn.forEach(m => { m.visible = t < 142; });
    // coin
    const top = s.tab.localToWorld(V(0, 1.62, 0)), above = top.clone().add(V(0, .4, 0)), d0 = 147.1, d1 = 147.45, rc = eio(p(t, 146.1, 146.7)) * (1 - eio(p(t, 147.6, 148.1)));
    s.ch.root.position.set(x, .08, LANE - .05); s.ch.root.rotation.y = lerp(.35, Math.PI / 2, face1) - .35 * rc;
    const b = blend({ ...idle(t), neckX: -.08 }, walk(t, 1.55), wk); reach(s.ch, blend(b, DOA, eio(p(t, 147.9, 148.5))), { r: above }, rc);
    const h = wpos(s.ch.arms.r.hand), f = p(t, d0, d1); s.coin.visible = t > 146.0 && t < d1 + .03; s.coin.position.copy(h).add(V(0, .16, 0)); if (t >= d0) s.coin.position.copy(above).lerp(top, f * f); s.coin.rotation.set(0, t * 2.4, Math.PI / 2); s.coin.scale.setScalar(Math.max(.001, eo(p(t, 146.0, 146.4)))); s.cg.position.copy(s.coin.position); s.cg.material.opacity = s.coin.visible ? .8 : 0;
    const dome = V(MX - .6, 4.7, LANE), ctl = V(20.5, 5.6, LANE + .6), arc = bez(top, ctl, dome), fo = vis(t, d1, 999, .4); for (const g of s.fp) { const ph = (g.userData.ph + (t - d1) * .5) % 1; g.position.copy(arc(clamp(ph))); g.material.opacity = t > d1 ? fo * Math.sin(ph * Math.PI) : 0; }
    const li = .35 * eio(p(t, 141, 145)) + .65 * eo(p(t, d1 + .3, d1 + 1.3)); s.dg.material.opacity = li * .85; s.dg.scale.setScalar(5 + li * 3); for (const w of s.mos.userData.wins) w.material.emissive.setRGB(.9 * li, .65 * li, .2 * li);
    // lane light grows from the house towards the mosque
    const adv = lerp(0, 1, eio(p(t, 138.4, 144.5))); s.edge.forEach((g, i) => { const k = Math.floor(i / 2) / 20; g.material.opacity = clamp((adv * 1.2 - k) / .1) * (.6 + .15 * Math.sin(t * 4 + i)); });
    s.flow.forEach(g => { const ph = (g.userData.ph + t * .07) % 1, X = lerp(-1, 21, ph); g.position.set(X, .2 + Math.sin(ph * 40 + t) * .06, LANE + g.userData.o * (1 - .4 * ph)); g.material.opacity = (X < 8.6 ? .5 : clamp((adv * 13 - (X - 8.6)) / 1.5) * .8) * p(t, 134.4, 136); });
    s.wl.position.set(x - .6, 2.2, LANE + 1.6); s.wl.intensity = 5 * face1;
    // camera: front of the veranda, pans along the lamps, then swings in behind him
    const pan = eio(p(t, 135.2, 137.4)), sw = eio(p(t, 138.3, 141.2)), z = eio(p(t, 143.5, 146.5));
    const pa = V(lerp(0, 6.0, pan), 2.95, 11.4), la = V(lerp(0, 6.0, pan), 3.0, 0), pb = V(x - lerp(6.6, 7.6, z), lerp(3.7, 3.3, z), LANE + lerp(1.5, .55, z)), lb = V(x + 5, lerp(2.7, 3.2, z), LANE + .15);
    // orbit: interpolate angle and radius around the walker so the camera never cuts through him
    const A = pa.clone().sub(V(x, 0, LANE)), B = pb.clone().sub(V(x, 0, LANE)); const a0 = Math.atan2(A.z, A.x), a1 = Math.atan2(B.z, B.x), an = lerp(a0, a1, sw), R = lerp(Math.hypot(A.x, A.z), Math.hypot(B.x, B.z), sw);
    s.camera.position.set(x + Math.cos(an) * R, lerp(A.y, B.y, sw), LANE + Math.sin(an) * R); s.camera.lookAt(la.lerp(lb, sw)); s.camera.updateMatrixWorld();
    s.labs.forEach((e, i) => tag(e, V(LX[i], LY - 1.2, LZ + .2), s.camera, i < 3 ? pop(t, [132.8, 133.55, 134.15][i], .4) * (1 - p(t, 135.7, 136.1)) : pop(t, on4[i - 3], .4) * (1 - p(t, 138.8, 139.2))));
    fx(s.t1, ...rise(t, 132.9, 142.1)); fx(s.t2, ...rise(t, 137.86, 142.1)); fx(s.t3, ...rise(t, 142.5, 146.1)); fx(s.t4, ...rise(t, 146.2, 148.75));
    const C0 = 148.7; s.dim.style.opacity = vis(t, C0, 999, .45); fx(s.ctaT, ...rise(t, C0 + .1)); fx(s.qr, vis(t, C0 + .2, 999, .4), (1 - eo(p(t, C0 + .2, C0 + .8))) * 60); fx(s.acct, ...rise(t, C0 + .45)); fx(s.end, ...rise(t, 150.2));
  };
}

// ======================================================================
// HUD: the four pelita light up as each sifat is covered
const hud = document.getElementById('hud');
hud.innerHTML = NAMES.map(() => `<svg viewBox="0 0 58 84"><circle class="g" cx="29" cy="50" r="34" fill="url(#hg)"/><path d="M29 2v8" stroke="#e8d8b0" stroke-width="4"/><path d="M9 28L29 10l20 18z" fill="#d9a441"/><rect x="13" y="28" width="32" height="38" rx="3" class="b"/><path class="f" d="M29 34c8 9 9 14 9 18a9 9 0 0 1-18 0c0-4 1-9 9-18z" fill="#fff0b0"/><rect x="9" y="66" width="40" height="9" rx="3" fill="#d9a441"/></svg>`).join('') + '<svg style="width:0;height:0;position:absolute"><defs><radialGradient id="hg"><stop offset="0" stop-color="#ffb347" stop-opacity=".9"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs></svg>';
const hudL = [...hud.querySelectorAll('svg')].slice(0, 4).map(e => ({ e, g: e.querySelector('.g'), b: e.querySelector('.b'), f: e.querySelector('.f') }));
function updateHud(t) {
  const o = Math.max(vis(t, 38.7, 107.2), vis(t, 118.8, 132.4)); hud.style.opacity = o; hud.style.visibility = o > .001 ? 'visible' : 'hidden';
  hudL.forEach((h, i) => { const on = t >= LIT[i], k = p(t, LIT[i], LIT[i] + .5); h.g.style.opacity = on ? .9 : 0; h.f.style.opacity = on ? 1 : 0; h.b.setAttribute('fill', on ? '#ff9a2a' : '#2a2f5c'); h.b.setAttribute('stroke', on ? '#ffe0a0' : '#8088b8'); h.b.setAttribute('stroke-width', 2); h.e.style.transform = `scale(${1 + .45 * Math.sin(k * Math.PI)})`; });
}

// ======================================================================
// captions + transitions
const capEl = document.getElementById('cap');
const CAP_OFF = [[148.7, 999]];
let capIdx = -1;
function updateCaptions(t) {
  let g = -1;
  for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const off = CAP_OFF.some(([a, b]) => t >= a && t < b);
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1];
  const show = cur && !off && t < cur.e + .7 && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0;
  if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  const spans = capEl.children;
  cur.w.forEach((w, i) => spans[i].classList.toggle('on', t >= w[0] - .03));
  const a = clamp((t - cur.s + .05) / .15);
  capEl.style.transform = `translateY(${(1 - a) * 12}px)`;
}
const wipe = document.getElementById('wipe');
export const WIPES = [17.85, 38.3, 52.45, 61.6, 73.05, 87.6, 98.5, 107.25, 118.4, 132.5];
function updateWipe(t) {
  const w = WIPES.find(b => Math.abs(t - b) < .32);
  if (w === undefined) { wipe.style.display = 'none'; return; }
  wipe.style.display = 'block';
  const k = (t - w + .32) / .64;
  wipe.style.transform = `translateY(${lerp(1920, -2700, eio(k))}px) skewY(-8deg)`;
}
const fade = document.getElementById('fade');
function updateFade(t) {
  fade.style.opacity = Math.max(1 - p(t, 0, .35), p(t, DURATION - .6, DURATION));
}

function renderAt(t) {
  const s = scenes.find(x => t >= x.start && t < x.end) || scenes[scenes.length - 1];
  for (const o of scenes) o.layer.style.display = o === s ? 'block' : 'none';
  s.update(t);
  if (s.pre) s.pre(t);
  renderer.render(s.scene, s.camera);
  updateCaptions(t); updateWipe(t); updateFade(t); updateHud(t);
}

async function init() {
  await Promise.all([
    loadImg('logo', 'logo.png'),
    ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri', '700 50px Caveat'].map(f => document.fonts.load(f, 'Aaعسر')),
  ]);
  await document.fonts.ready;
  buildS1(); buildS2(); buildS3(); buildS4(); buildS5(); buildS6(); buildS7(); buildS8(); buildS9(); buildS10(); buildS11();
  for (const s of scenes) { s.update(s.start + .01); renderer.compile(s.scene, s.camera); }
  renderAt(0);
}
window.DURATION = DURATION;
window.renderAt = renderAt;
window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) {
  window.ready.then(() => {
    const audio = new Audio('../out/audio_mix.m4a');
    let t0 = null;
    document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
    const loop = () => { const t = t0 === null ? 0 : (performance.now() - t0) / 1000; renderAt(t % DURATION); requestAnimationFrame(loop); };
    loop();
  });
}
