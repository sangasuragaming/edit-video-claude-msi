// Props of EP16: the person, the mosque behind its gate, the night road, rain seen from the side and from above, the shoe rack.
// Low-poly, pure functions of their inputs.
import { THREE, M, jitter, rng, glow, canvasTex, box, palm, tree, hip } from '../../src/lib.js';
import { makeChar, PRESETS } from '../../src/char.js';
import { V, basic, msiMosque } from '../../ep8/src/kit.js';
import { mesh, cyl } from '../../ep9/src/props.js';

export const BAJU = 0x7c9cc4;
PRESETS.ep16 = { baju: BAJU, kain: ['#2f3550', '#1b1f34', '#8a93b8'], cap: 'none' };
// The same person in babak 1 and babak 9: plain shirt, no songkok. No face is modelled.
export function orang() {
  const c = makeChar('ep16'); c.head.children[c.head.children.length - 1].visible = false; const h = M(0x2a1d15);
  const cap = mesh(jitter(new THREE.SphereGeometry(.395, 11, 6, 0, Math.PI * 2, 0, Math.PI / 1.9), .035, 5), h, 0, .05, -.035); cap.rotation.x = -.38; c.head.add(cap); return c;
}
const nf = g => { g.material.fog = false; return g; };
export const gl = (col, size, x, y, z, op = 1) => { const g = nf(glow(col, size)); g.position.set(x, y, z); g.material.opacity = op; g.userData.op = op; return g; };
// pool of light on the ground
let POOL; const poolTex = () => POOL || (POOL = glow(0xffffff, 1).material.map);
export const pool = (col, r, x, y, z, op) => { const m = mesh(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), basic(col, { map: poolTex(), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), x, y, z); m.userData.op = op; return m; };

export const GW = 1.35; // half width of the gate opening
function bars(w, h, mat, gold) { // iron panel, hinge at x = 0, growing to +x
  const g = new THREE.Group(), n = Math.round(w / .19); g.add(box(w, .07, .06, mat, w / 2, .16, 0), box(w, .07, .06, mat, w / 2, h - .28, 0), box(w, .05, .05, mat, w / 2, h - .5, 0));
  for (let i = 0; i <= n; i++) { const x = i * w / n; g.add(box(i % n ? .038 : .075, h, .045, mat, x, h / 2 + .02, 0), mesh(new THREE.ConeGeometry(.05, .15, 4), gold, x, h + .09, 0)); } return g;
}
// mosque, courtyard, fence and gate; the gate line is z = 0, the courtyard is at -z. gate(0..1) opens the leaves
export function masjid() {
  const g = new THREE.Group(), cream = M(0xe9d9b8, { emissive: 0x2a2212 }), base = M(0xb9a98c), iron = M(0x2c6a52, { emissive: 0x08201a }), gold = M(0xe3ad3e, { emissive: 0x5a3a08 });
  const m = msiMosque(); m.scale.setScalar(2.0); m.position.set(0, 0, -15); m.traverse(q => { if (q.isMesh) { q.material = q.material.clone(); q.material.emissive.copy(q.material.color).multiplyScalar(.2); } }); m.userData.wins.forEach(q => q.material.emissive.setRGB(1, .72, .26)); g.add(m);
  const dr = mesh(new THREE.PlaneGeometry(1.3, 1.75), basic(0xffe9ae, { fog: false }), 0, 1.4, -15 + 2.88); g.add(dr);
  g.add(gl(0xffc060, 19, 0, 4.2, -11, .36), gl(0xffdc90, 5.5, 0, 1.7, -10.6, .8), pool(0xffb850, 11, 0, .06, -6.5, .55));
  const tl = [0xb8ab94, 0xa99d88].map(c => M(c)); for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) g.add(box(1.5, .06, 1.02, tl[(i + j) % 2], -6 + j * 1.5, 0, -.8 - i * 1.02));
  for (const s of [-1, 1]) { // wall, pillars, bars
    for (let i = 0; i < 6; i++) { const x0 = s * (GW + .22 + i * 2.6); g.add(box(.44, 2.25, .44, cream, x0, 1.12, 0), box(.58, .12, .58, base, x0, 2.3, 0), box(.56, .3, .56, base, x0, .15, 0)); if (i < 5) { const p = bars(2.16, 1.45, iron, gold); p.position.set(x0 + (s > 0 ? .22 : -2.38), .52, 0); g.add(p, box(2.16, .55, .3, cream, x0 + s * 1.3, .27, 0)); }
      if (i < 1) g.add(mesh(new THREE.IcosahedronGeometry(.2, 1), basic(0xfff0c0, { fog: false }), x0, 2.56, 0), gl(0xffc870, 2.6, x0, 2.56, .05, .85), pool(0xffb850, 2.6, x0, .07, .9, .5)); }
    for (let i = 0; i < 4; i++) { const q = i % 2 ? tree(710 + i + s, 1.7, 0x3f8a58) : palm(720 + i + s, 1.6); q.position.set(s * (4.4 + i * 2.1), 0, -3.2 - i * 2.4); g.add(q); }
  }
  // a small arch over the opening
  g.add(box(2 * GW + 1.1, .3, .4, cream, 0, 3.05, 0), box(.24, .8, .3, cream, -GW - .22, 2.72, -.02), box(.24, .8, .3, cream, GW + .22, 2.72, -.02)); const rf = hip(2 * GW + 1.6, .55, 1.0, M(0xb4553c, { emissive: 0x2a100a })); rf.position.set(0, 3.2, 0); g.add(rf);
  const L = bars(GW - .02, 1.95, iron, gold), R = bars(GW - .02, 1.95, iron, gold); L.position.set(-GW, .06, 0); R.position.set(GW, .06, 0); R.scale.x = -1; g.add(L, R);
  g.add(box(2 * GW + .4, .05, 9, M(0x8d8578), 0, -.005, 4.6)); // apron from the road to the gate
  return { g, m, gate(k) { L.rotation.y = 1.5 * k; R.rotation.y = -1.5 * k; } };
}
// one lamp post; its head hangs over the road at +dx
function tiang(g, x, z, s) {
  const p = M(0x4a5278), y = 4.0; g.add(box(.11, y, .11, p, x, y / 2, z), box(.9, .08, .08, p, x + s * .42, y, z), box(.42, .1, .24, p, x + s * .85, y - .04, z), box(.34, .05, .18, basic(0xfff0c4, { fog: false }), x + s * .85, y - .11, z), gl(0xffc870, 2.7, x + s * .85, y - .15, z, .75), pool(0xffb860, 3.4, x + s * .95, .07, z, .42));
}
function rumah(seed) { const g = new THREE.Group(), r = rng(seed), w = 3.2 + r(), wall = M([0x6a5a72, 0x5a6484, 0x74604e][seed % 3]); g.add(box(w, 1.8, 2.8, wall, 0, 1.3, 0)); const h = hip(w + .9, 1.3, 3.7, M([0x7a3c38, 0x4a4468, 0x6a4030][seed % 3])); h.position.y = 2.2; g.add(h); for (const x of [-.8, .8]) g.add(box(.5, .6, .06, basic(r() > .4 ? 0xffcf7a : 0x2a3158), x, 1.35, 1.42), box(.06, .6, .5, basic(0xffcf7a), Math.sign(x) * (w / 2 + .01), 1.35, x)); return g; }
// the long road along z, away from the gate. Lamps get sparser, so it runs into the dark
export const LZ = [...Array(12)].map((_, i) => 11 + i * 9);
export function jalan() {
  const g = new THREE.Group(), r = rng(31), a = [0x4a4f72, 0x454a6c].map(c => M(c)), kb = M(0x8086a4), ln = M(0xd8d4c0, { emissive: 0x2a2a2a });
  for (let i = 0; i < 40; i++) g.add(box(3.4, .06, 3.02, a[i % 2], 0, 0, 6.5 + i * 3)); for (const s of [-1, 1]) for (let i = 0; i < 40; i++) g.add(box(.16, .1, 2.9, kb, s * 1.78, .02, 6.5 + i * 3)); for (let i = 0; i < 60; i++) g.add(box(.09, .02, .95, ln, 0, .04, 6 + i * 2));
  LZ.forEach((z, i) => { const s = i % 2 ? 1 : -1; tiang(g, -s * 2.3, z, s); });
  for (let i = 0; i < 64; i++) { const s = i % 2 ? 1 : -1, z = 4 + (i >> 1) * 3.7 + r(), x = s * (3.5 + r() * 2.4 + (i % 4 > 1 ? 3.6 : 0)); const q = i % 5 === 1 ? palm(800 + i, 1.5 + r() * .4) : tree(800 + i, 1.4 + r() * .9, [0x3a7a55, 0x34705a, 0x447f50][i % 3]); q.position.set(x, 0, z); g.add(q); }
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, h = rumah(i); h.position.set(s * (9.5 + r() * 2), 0, 12 + i * 8.5); h.rotation.y = -s * Math.PI / 2 + (r() - .5) * .3; g.add(h); }
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, b = mesh(jitter(new THREE.IcosahedronGeometry(.3 + r() * .25, 0), .12, 900 + i), M(0x3a7a50), s * (2.4 + r() * .7), .12, 6 + i * 1.5 + r()); g.add(b); } return g;
}
// the road along x for babak 2 (side view); the row of trees and lamps slides past
export function jalanX(z = 2.2) {
  const g = new THREE.Group(), r = rng(12), a = [0x4a4f72, 0x454a6c].map(c => M(c)); for (let i = 0; i < 24; i++) g.add(box(3.02, .06, 3.0, a[i % 2], 12 - i * 3, -.02, z)); for (const s of [-1, 1]) g.add(box(72, .1, .15, M(0x8086a4), -22, .02, z + s * 1.55)); for (let i = 0; i < 40; i++) g.add(box(.9, .02, .08, M(0xd8d4c0), 14 - i * 1.9, .02, z));
  const d = new THREE.Group(); g.add(d); for (let i = 0; i < 5; i++) { const q = new THREE.Group(); tiang(q, 0, 0, 1); q.rotation.y = -Math.PI / 2; q.position.set(-6.5 - i * 5.2, 0, z - 2.2); d.add(q); }
  for (let i = 0; i < 22; i++) { const q = mesh(jitter(new THREE.IcosahedronGeometry(.3 + r() * .22, 0), .12, 950 + i), M(0x3a7a50), -5 - i * 1.1 - r(), .1, z - 2.4 - r() * .8); d.add(q); } return { g, d };
}
export function bintang(n, seed = 4) { const r = rng(seed), g = new THREE.Group(), mt = basic(0xffffff, { fog: false, transparent: true }); const o = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.16, 0), mt, n), m = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = .1 + r() * 1.1; m.position.set(Math.cos(a) * Math.cos(e) * 95, Math.sin(e) * 95, Math.sin(a) * Math.cos(e) * 95); m.scale.setScalar(.5 + r() * 1.2); m.updateMatrix(); o.setMatrixAt(i, m.matrix); } o.frustumCulled = false; g.add(o); g.userData.m = mt; return g; }

// glowing rain over the whole village, for the view from above: drops, rings on the ground, a warm light that spreads with radius R
export function rahmat(n = 3600, half = 17, seed = 6) {
  const g = new THREE.Group(), r = rng(seed), S = [...Array(n)].map(() => [(r() * 2 - 1) * half, (r() * 2 - 1) * half * 1.5, r(), .8 + r() * .5]), pos = new Float32Array(n * 6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: 0xffebbe, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), L = new THREE.LineSegments(geo, mat); L.frustumCulled = false; g.add(L);
  const N = 1100, Q = [...Array(N)].map(() => [(r() * 2 - 1) * half, (r() * 2 - 1) * half * 1.5, r(), .5 + r() * .5]), rg = new THREE.InstancedMesh(new THREE.RingGeometry(.84, 1, 14).rotateX(-Math.PI / 2), basic(0xffffff, { transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), N), o = new THREE.Object3D(), c = new THREE.Color(); rg.frustumCulled = false; g.add(rg);
  const wash = pool(0xffb84a, 1, 0, .09, 0, .5); g.add(wash); const TOP = 14;
  return { g, set(t, R, k) { g.visible = k > 0; if (!g.visible) return; mat.opacity = .9 * k;
    S.forEach(([x, z, ph, sp], i) => { const y = TOP - ((ph * TOP + t * 8 * sp) % TOP), on = Math.hypot(x, z) < R ? 1 : 0; pos.set(on ? [x, y, z, x + .03, y + .75, z] : [0, -99, 0, 0, -99, 0], i * 6); }); geo.attributes.position.needsUpdate = true;
    Q.forEach(([x, z, ph, sc], i) => { const u = (ph + t * .9) % 1, on = Math.hypot(x, z) < R; o.position.set(x, .1, z); o.scale.setScalar(on ? .04 + sc * .22 * u : 0.0001); o.updateMatrix(); rg.setMatrixAt(i, o.matrix); rg.setColorAt(i, c.setRGB(1, .78, .4).multiplyScalar((1 - u) * k)); }); rg.instanceMatrix.needsUpdate = true; rg.instanceColor.needsUpdate = true;
    wash.scale.setScalar(Math.max(.01, R * 1.5)); wash.material.opacity = .42 * k; } };
}
// the dark shadow at his feet: it keeps its size, only the picture around it grows
export function bayang() { // soft, irregular, stretched away from him
  const t = canvasTex(256, 512, (g, w, h) => { g.filter = 'blur(13px)'; g.fillStyle = '#fff'; const r = rng(3); g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI * 2, k = 1 + (r() - .5) * .22, x = w / 2 + Math.cos(a) * 88 * k, y = h * .5 + Math.sin(a) * 205 * k; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.fill(); });
  const m = mesh(new THREE.PlaneGeometry(2.3, 4.4).rotateX(-Math.PI / 2), basic(0x02030c, { map: t, transparent: true, opacity: .92, depthWrite: false, fog: false }), 0, .12, 0); m.renderOrder = 5; m.material.color.setHex(0x02030c); return m;
}

export function sandal(col = 0x3a2a20, strap = 0x9a6a3a) { const g = new THREE.Group(); for (const s of [-1, 1]) { const f = new THREE.Group(); f.add(box(.3, .07, .72, M(col), 0, .035, 0), box(.27, .02, .67, M(new THREE.Color(col).multiplyScalar(1.5).getHex()), 0, .08, 0)); for (const q of [-1, 1]) { const b = box(.07, .045, .36, M(strap), q * .07, .115, -.02); b.rotation.set(-.12, q * -.42, 0); f.add(b); } f.position.x = s * .18; g.add(f); } return g; }
// low rack by the steps; slot (1, 1) is the empty one
export function rak() {
  const g = new THREE.Group(), w = M(0xa8713f), w2 = M(0x8a5a32), Y = [.35, 1.35, 2.35]; for (const y of Y) for (let i = 0; i < 3; i++) g.add(box(3.7, .07, .3, i % 2 ? w : w2, 0, y, -.33 + i * .33)); for (const x of [-1.85, 1.85]) for (const z of [-.42, .42]) g.add(box(.12, 3.0, .12, w2, x, 1.5, z)); g.add(box(3.9, .1, 1.15, w, 0, 3.0, 0), box(3.7, 2.9, .05, M(0x9a683c), 0, 1.5, -.5));
  const C = [[0x26262e, 0x6a6a78], [0x7a2a2a, 0xe0b060], [0x2a4a6a, 0xd8e0ea], [0x5a3a24, 0xb98a52], [0x2f6a4a, 0xeadfb8], [0x6a5a7a, 0xf0d0a0]]; let n = 0; Y.forEach((y, j) => { for (let i = 0; i < 4; i++) { if (j === 1 && i === 2) continue; if (j === 2 && i === 3) continue; const s = sandal(...C[n++ % 6]); s.scale.setScalar(.98); s.position.set(-1.36 + i * .9, y + .035, .06); s.rotation.y = Math.PI + (n % 3 - 1) * .07; g.add(s); } });
  return { g, slot: V(-1.36 + 2 * .9, Y[1] + .035, .06) };
}
