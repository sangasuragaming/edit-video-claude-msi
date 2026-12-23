// Series helpers taken over from ep7/src/main.js (mosque, ayah panel, coin, hand aiming), plus the EP8 batch builder.
import { THREE, W, H, clamp, lerp, p, eio, rng, M, jitter, lights, hip, box, project, el, fx } from '../../src/lib.js';
export const layers = document.getElementById('layers');
export const chip = (parent, text, top) => { const e = el(parent, text, 'chip', { top: top + 'px' }); e.dataset.base = 'translateX(-50%)'; return e; };
export const title = (parent, html, top, size) => el(parent, html, 'title', { top: top + 'px', ...(size ? { fontSize: size + 'px' } : {}) });
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const bez = (a, c, b) => u => { const q = 1 - u; return V(q * q * a.x + 2 * q * u * c.x + u * u * b.x, q * q * a.y + 2 * q * u * c.y + u * u * b.y, q * q * a.z + 2 * q * u * c.z + u * u * b.z); };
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
export const src2 = (s, html, top) => { const e = el(s.layer, html, 'src2', { top: top + 'px' }); e.dataset.base = 'translateX(-50%)'; return e; };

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
export const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
export const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
// full Arabic panel, complete from the first frame; words only change colour. rows: [words, ayah number|null][]
// hl: [row, from, to, tStart][] stay gold once lit; mk: [html, tStart][]
export function panel(s, rows, top, hl, mk, size = 80, minH = 0) {
  const e = el(s.layer, '', 'ayp', { top: top + 'px', minHeight: minH + 'px' });
  const words = rows.map(([ws, n]) => {
    const a = el(e, '', 'ay', { fontSize: size + 'px', lineHeight: '1.9' });
    const sp = ws.map((w, i) => { const q = document.createElement('span'); q.textContent = w; a.append(q, i < ws.length - 1 ? ' ' : '\u00a0'); return q; });
    if (n) { const no = document.createElement('span'); no.className = 'no'; no.textContent = `﴿${AR(n)}﴾`; a.append(no); } return sp;
  });
  e.appendChild(document.createElement('hr'));
  const m = el(e, mk.map(x => `<span>${x[0]}</span>`).join(' '), 'mk', { fontSize: '40px' }), ms = [...m.children];
  return { e, upd(t) {
    words.forEach((r, n) => r.forEach((q, i) => { q.style.color = hl.some(([a, i0, i1, t0]) => a === n && i >= i0 && i <= i1 && t >= t0) ? '#ffc845' : '#ffffff'; }));
    ms.forEach((q, i) => { const on = t >= mk[i][1] - .05; const cur = on && (i === mk.length - 1 || t < mk[i + 1][1] - .05); q.style.color = cur ? '#ffd977' : on ? '#ffffff' : ''; });
  } };
}
// point a hand: fingers along f, palm facing q
export const _m = new THREE.Matrix4();
export function aim(h, f, q) { const y = V(...f).normalize(), z = V(...q); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V(0, 0, 0).crossVectors(y, z); h.root.quaternion.setFromRotationMatrix(_m.makeBasis(x, y, z)); }
// move the hand so that a node of it (e.g. a fingertip) sits at a world point
export const _w = V(0, 0, 0);
export function pin(h, node, off, pt) { h.root.updateMatrixWorld(true); _w.copy(off); node.localToWorld(_w); h.root.position.add(pt.clone().sub(_w)); h.root.updateMatrixWorld(true); }
export function coin(r = .2, face) {
  const g = new THREE.Group(), gold = M(0xf0b838, { emissive: 0x4a2a00 }), rim = M(0xd2952a, { emissive: 0x2a1600 });
  if (face) { const fm = new THREE.MeshLambertMaterial({ map: face, emissive: 0x2a1800 }); g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * .22, 16), [rim, fm, fm])); return g; }
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * .22, 12), rim), new THREE.Mesh(new THREE.CylinderGeometry(r * .78, r * .78, r * .26, 12), gold)); return g;
}
export const smooth = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const k = eio(p(t, keys[i - 1][0], keys[i][0])), a = keys[i - 1][1], b = keys[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k); } return keys[keys.length - 1][1]; };

// Static boxes collected per material and drawn as instances (the kampung house is a few hundred planks).
export class Batch {
  constructor(parent) { this.g = new THREE.Group(); parent.add(this.g); this.m = new Map(); this.o = new THREE.Object3D(); }
  add(mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { const o = this.o; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(w, h, d); o.updateMatrix(); if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(o.matrix.clone()); return this; }
  done(geo = new THREE.BoxGeometry(1, 1, 1)) { for (const [mat, l] of this.m) { const q = new THREE.InstancedMesh(geo, mat, l.length); l.forEach((x, i) => q.setMatrixAt(i, x)); q.frustumCulled = false; this.g.add(q); } return this.g; }
}
