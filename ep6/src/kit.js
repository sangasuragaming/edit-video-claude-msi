// EP6 scene kit: series helpers carried over from EP4/EP5 (panels, characters, MSI mosque).
import { THREE, W, H, clamp, lerp, p, eio, eo, pop, vis, rng, M, jitter, camera, lights, glow, canvasTex,
  skyBg, island, tree, pine, palm, rock, hip, box, project, el, fx, rise } from '../../src/lib.js';
import { CAPTIONS, HOLDS } from './captions.js';
import { makeChar as baseChar, PRESETS, blend, idle, walk, DOA } from '../../src/char.js';

export const DURATION = 126;
// source voiceover second -> video second (holds.json adds short pauses)
export const S = x => x + HOLDS.reduce((a, [at, d]) => a + (at <= x ? d : 0), 0);
export const A = '../../assets/img/';
export const canvas = document.getElementById('gl');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
export const layers = document.getElementById('layers');
export const loader = new THREE.TextureLoader();
export const T = {};
export async function loadTex(name, file) { T[name] = await loader.loadAsync(A + file); T[name].colorSpace = THREE.SRGBColorSpace; T[name].anisotropy = 8; }
export const IMG = {};
export function loadImg(name, file) { return new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; }); }


export const scenes = [];
export function addScene(start, end) {
  const s = { start, end, scene: new THREE.Scene(), camera: camera() };
  s.layer = el(layers, '', 'layer'); scenes.push(s); return s;
}
export const chip = (parent, text, top) => { const e = el(parent, text, 'chip', { top: top + 'px' }); e.dataset.base = 'translateX(-50%)'; return e; };
export const title = (parent, html, top, size) => el(parent, html, 'title', { top: top + 'px', ...(size ? { fontSize: size + 'px' } : {}) });
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const bez = (a, c, b) => u => { const q = 1 - u; return V(q * q * a.x + 2 * q * u * c.x + u * u * b.x, q * q * a.y + 2 * q * u * c.y + u * u * b.y, q * q * a.z + 2 * q * u * c.z + u * u * b.z); };
// a soft beam / streak made from a chain of glow sprites
export function chain(sc, n, color, size) {
  const arr = [];
  for (let i = 0; i < n; i++) { const g = glow(color, size); g.material.opacity = 0; sc.add(g); arr.push(g); }
  return { arr, set(P, u0, u1, op) { arr.forEach((g, i) => { const k = i / (n - 1); g.position.copy(P(lerp(u0, u1, k))); g.material.opacity = Math.max(0, op) * (.3 + .7 * k); }); } };
}
export function tag(e, pos, cam, a, dy = 0) {
  if (e.dataset.base === undefined) e.dataset.base = e.classList.contains('bubble') ? 'translate(-50%,-100%)' : 'translate(-50%,-50%)';
  cam.updateMatrixWorld(); const [x, y] = project(pos, cam); e.style.left = x + 'px'; e.style.top = (y + dy) + 'px'; fx(e, a, 0, .6 + .4 * clamp(a));
}
export function stars(sc, n, seed, spread = [8, 13]) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(.04 + r() * .08, 0), M(i % 3 ? 0xffe6a0 : 0x9fd8ff, { emissive: i % 3 ? 0x8a6a20 : 0x2a5a7a }));
    m.position.set((r() - .5) * spread[0], (r() - .5) * spread[1], -4 - r() * 5); m.userData.sp = .1 + r() * .2; sc.add(m); out.push(m);
  }
  return out;
}
export function mound(seed, col, sx, sy, sz) { const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(1, 2), .14, seed), M(col)); m.scale.set(sx, sy, sz); return m; }
export const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
export function kampungHouse(seed, roof) {
  const g = new THREE.Group(), wood = M(0x7a5a48), dark = M(0x3a2a2c), lit = new THREE.MeshBasicMaterial({ color: 0xffcf70 });
  for (const x of [-.8, .8]) for (const z of [-.5, .5]) g.add(box(.12, .6, .12, dark, x, .3, z));
  g.add(box(2, 1.05, 1.3, wood, 0, 1.1, 0), box(.36, .4, .04, lit, -.55, 1.2, .67), box(.36, .4, .04, lit, .55, 1.2, .67), box(.32, .66, .04, dark, 0, 1.0, .67));
  const r = hip(2.5, .9, 1.8, M(roof)); r.position.y = 1.62; g.add(r); return g;
}
export function spin(arr, t) { for (const m of arr) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0); }
export const nightLights = sc => lights(sc, { sky: 0xb4c2f6, ground: 0x34344e, hemi: 1.7, dirCol: 0xffe6c0, dirI: 1.9, dir: [-4, 6, 6] });
export const src2 = (s, html, top) => { const e = el(s.layer, html, 'src2', { top: top + 'px' }); e.dataset.base = 'translateX(-50%)'; return e; };
export function silhouette(root, col = 0x2b2446, em = 0x0c0a1a) {
  const m = new THREE.MeshLambertMaterial({ color: col, emissive: em, flatShading: true });
  root.traverse(o => { if (o.isMesh) o.material = m; }); return m;
}
// pose with one or both hands at world positions, k = 0..1 blend from the pose's own hands
export function reach(ch, pose, tg, k = 1) {
  ch.setPose(pose); ch.root.updateMatrixWorld(true); const q = { ...pose };
  for (const h of ['l', 'r']) if (tg[h]) { const loc = ch.spine.worldToLocal(tg[h].clone()).toArray(); q[h + 'Hand'] = lerpA(pose[h + 'Hand'] ?? (h === 'l' ? [.44, -.09, .06] : [-.44, -.09, .06]), loc, k); }
  ch.setPose(q); ch.root.updateMatrixWorld(true);
}
export const path3 = (t, keys) => { // [[t, v...], ...] eased between keys
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = a === b ? 0 : eio(p(t, a[0], b[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k));
};
export function setCam(s, t, keys) { const [x, y, z, a, b, c] = path3(t, keys); s.camera.position.set(x, y, z); s.camera.lookAt(a, b, c); s.camera.updateMatrixWorld(); }
export function whiteBeard(ch) {
  const m = M(0xe8e6e0); const b = new THREE.Mesh(new THREE.ConeGeometry(.2, .3, 7), m); b.rotation.x = Math.PI - .15; b.scale.set(1, 1, .6); b.position.set(0, -.33, .23); ch.head.add(b);
  ch.head.children[1].material = m; return ch;
}
export const basicM = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
export function makeChar(pre) { const c = baseChar(pre), h = new THREE.Mesh(new THREE.CylinderGeometry(.35, .405, .4, 10), M(PRESETS[pre].baju)); h.position.y = -.06; c.hips.add(h); return c; }
export function clearText(list, cam, y0, y1, x0 = 40, x1 = 1040) { cam.updateMatrixWorld(); for (const m of list) { const [x, y] = project(m.position, cam); if (x > x0 && x < x1 && y > y0 && y < y1) m.visible = false; } }
export const wpos = o => o.getWorldPosition(new THREE.Vector3());
export const SIT = { hipY: .72, spineX: .04, lFoot: [.17, -.6, .5], rFoot: [-.17, -.6, .5], lLegPole: [.2, .3, 1], rLegPole: [-.2, .3, 1], lHand: [.2, .08, .44], rHand: [-.2, .08, .44], lPole: [1, -.4, -.4], rPole: [-1, -.4, -.4] };
export function hand3(side) { // forearm reaching in from one side, palm at the origin
  const g = new THREE.Group(), sk = M(0xf1c29a), sl = M(0xf7f5ef);
  const palm3 = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 1), sk); palm3.scale.set(1.1, .8, .7); g.add(palm3);
  s4(g, sk, side); const wr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .13, .4, 8), sk); wr.rotation.z = Math.PI / 2; wr.position.x = side * .3; g.add(wr);
  const sv = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, 3, 9), sl); sv.rotation.z = side * Math.PI / 2; sv.position.x = side * 1.95; g.add(sv); const cf = new THREE.Mesh(new THREE.CylinderGeometry(.215, .215, .09, 9), M(0xd8d4c8)); cf.rotation.z = Math.PI / 2; cf.position.x = side * .5; g.add(cf); return g;
}
export function clockModel() {
  const g = new THREE.Group(), dark = M(0x2b2446);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .14, 14), M(0xd9a441, { emissive: 0x2a1600 })); rim.rotation.x = Math.PI / 2;
  const f = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .16, 14), M(0xfdf6e4)); f.rotation.x = Math.PI / 2; g.add(rim, f);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = box(.03, i % 3 ? .05 : .09, .02, dark, Math.sin(a) * .35, Math.cos(a) * .35, .09); b.rotation.z = -a; g.add(b); }
  const hand = (w, l, m, z) => { const h = new THREE.Group(); h.add(box(w, l, .02, m, 0, l / 2 - .03, z)); g.add(h); return h; };
  g.userData = { h: hand(.045, .22, dark, .1), m: hand(.032, .32, dark, .12), s: hand(.018, .36, M(0xe0483a, { emissive: 0x500a00 }), .14) }; return g;
}
export function msiMosque() {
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
export { THREE, W, H, clamp, lerp, p, eio, eo, pop, vis, rng, M, jitter, lights, glow, canvasTex, skyBg, island, tree, pine, palm, rock, hip, box, project, el, fx, rise, CAPTIONS, PRESETS, blend, idle, walk, DOA };
