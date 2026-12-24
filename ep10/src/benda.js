// Objects of EP10: five things on the bund (babak 3), the phone (babak 1, 12), straw (babak 6), a torso without head (babak 10).
import { THREE, M, W, H, box, rng, jitter, canvasTex, clamp, lerp } from '../../src/lib.js';
import { mesh, cyl } from '../../ep9/src/props.js';
import { V } from '../../ep8/src/kit.js';
const lathe = (pts, n, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n), m);
const gold = () => M(0xe8b03a, { emissive: 0x4a2c00 });

export function gasing() { // Malay spinning top
  const g = new THREE.Group(), sp = new THREE.Group(); sp.add(lathe([[0, -.02], [.03, .02], [.05, .07], [.2, .13], [.26, .2], [.26, .27], [.18, .31], [.08, .34], [.06, .42], [.08, .46], [0, .5]], 12, M(0xb5502e)), lathe([[.262, .2], [.275, .235], [.262, .27]], 12, gold()));
  for (let i = 0; i < 4; i++) { const q = box(.07, .012, .035, M(0xffe2a0), Math.cos(i * 1.57) * .15, .322, Math.sin(i * 1.57) * .15); q.rotation.y = -i * 1.57; sp.add(q); } g.add(sp); g.userData.tick = t => { sp.rotation.y = t * 17; g.rotation.set(Math.sin(t * 3.1) * .09, 0, Math.cos(t * 3.1) * .09); }; return g;
}
export function telefonKecil() {
  const g = new THREE.Group(), tx = canvasTex(256, 512, (c, w, h) => { const l = c.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#6a3fd8'); l.addColorStop(1, '#ff7ab0'); c.fillStyle = l; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, 74, 0, 7); c.fill(); c.fillStyle = '#6a3fd8'; c.beginPath(); c.moveTo(106, 212); c.lineTo(176, 256); c.lineTo(106, 300); c.fill(); });
  g.add(box(.29, .54, .045, M(0x1c1a2c), 0, .27, 0), mesh(new THREE.PlaneGeometry(.255, .5), new THREE.MeshBasicMaterial({ map: tx }), 0, .27, .024)); g.userData.base = [-.14, -.16, 0]; return g;
}
export function cincin() {
  const g = new THREE.Group(), r = mesh(new THREE.TorusGeometry(.165, .032, 8, 22), gold(), 0, .19, 0), gem = mesh(new THREE.OctahedronGeometry(.1, 0), M(0x7fe0ff, { emissive: 0x2a6a90 }), 0, .45, 0); gem.scale.set(1, .95, 1); g.add(r, lathe([[.03, 0], [.085, .06]], 6, gold()), gem); g.children[1].position.y = .35; g.userData.tick = t => { g.rotation.y = Math.sin(t * 1.2) * .5; }; return g;
}
export function piala() {
  const g = new THREE.Group(), y = gold(); g.add(box(.26, .1, .26, M(0x3a2a22), 0, .05, 0), lathe([[.1, .1], [.05, .14], [.035, .2], [.06, .25], [.15, .31], [.19, .42], [.2, .56], [.17, .56], [.14, .4], [0, .33]], 12, y)); for (const x of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(.085, .02, 6, 12), y, x * .21, .45, 0); g.add(h); } g.userData.tick = t => { g.rotation.y = Math.sin(t * .8) * .25; }; return g;
}
export function kunciKasut() { // house key with a little house tag, and a pair of child's shoes
  const g = new THREE.Group(), k = new THREE.Group(), s = M(0xd8dde8, { emissive: 0x20242c }); k.add(mesh(new THREE.TorusGeometry(.085, .026, 6, 14), s, 0, .4, 0), box(.045, .3, .035, s, 0, .19, 0), box(.09, .035, .035, s, .05, .07, 0), box(.07, .035, .035, s, .045, .14, 0));
  const hs = new THREE.Group(); hs.add(box(.13, .11, .05, M(0xf4e2c0), 0, .055, 0)); const rf = mesh(new THREE.CylinderGeometry(.0, .115, .09, 4), M(0xc8503a), 0, .155, 0); rf.scale.z = .5; rf.rotation.y = Math.PI / 4; hs.add(rf); hs.position.set(-.13, .19, .03); k.add(hs, box(.012, .16, .012, s, -.1, .39, .02)); k.position.set(-.1, 0, 0); g.add(k);
  for (const x of [.1, .24]) { const c = new THREE.Group(), red = M(0xe8604a), wh = M(0xfff6e4); const b = mesh(jitter(new THREE.IcosahedronGeometry(.075, 1), .008, 4), red, 0, .055, .05); b.scale.set(.82, .75, 1.15); c.add(b, box(.105, .1, .1, red, 0, .07, -.05), box(.12, .026, .25, wh, 0, .013, 0), box(.07, .012, .02, wh, 0, .118, .015)); c.position.set(x, 0, .1); c.rotation.y = .12; g.add(c); } return g;
}
// particles that carry an object away as dust
export function debu(n, col, seed) {
  const r = rng(seed), g = new THREE.Group(), l = [...Array(n)].map(() => { const m = mesh(new THREE.TetrahedronGeometry(.018 + r() * .026), new THREE.MeshLambertMaterial({ color: new THREE.Color(col).multiplyScalar(.8 + r() * .5), transparent: true, flatShading: true })); m.userData = { x: (r() - .5) * .42, y: r() * .5, z: (r() - .5) * .2, a: r(), b: r(), c: r() }; g.add(m); return m; });
  return { g, set(k) { g.visible = k > 0 && k < 1; l.forEach(m => { const u = m.userData, q = clamp((k - u.a * .35) / .65), e = q * q; m.position.set(u.x + e * (1.0 + u.b * 1.5), u.y + e * (.25 + u.c * .8) - q * .12, u.z + e * (u.c - .5)); m.rotation.set(q * 7 * u.b, q * 9 * u.c, 0); m.material.opacity = q > 0 ? (1 - q) * Math.min(1, q * 8) : 0; }); } };
}
export function fade(g, a, grey) { g.visible = a > .01; g.traverse(o => { if (!o.isMesh) return; const m = o.material; if (!m.userData.c) m.userData.c = m.color.clone(); m.transparent = a < 1; m.opacity = a; m.color.copy(m.userData.c).lerp(new THREE.Color(0xb8a888), grey); }); }

// ---------------------------------------------------------------- the phone. Screen canvas 1000 x 2050
export function rr(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
export function telefon(tex) {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(1.08, 2.13, .14), { depth: .07, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 6 }), M(0x23213a)); body.position.z = -.085; const sg = new THREE.ShapeGeometry(rr(1, 2.05, .11), 6), P = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) + .5, P.getY(i) / 2.05 + .5);
  const scr = mesh(sg, new THREE.MeshBasicMaterial({ map: tex }), 0, 0, .004); g.add(body, scr, box(.02, .22, .03, M(0x3a3858), .555, .35, -.04), box(.02, .3, .03, M(0x3a3858), -.555, .4, -.04)); g.userData.screen = scr; return g;
}
export function heart(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s * 1.05, x, y - s * .35); c.bezierCurveTo(x + s * .8, y - s * 1.05, x + s * 1.5, y - s * .1, x, y + s * .9); c.fill(); }

// ---------------------------------------------------------------- a stalk of ripe rice / dry straw
export function tangkai(n = 9, col = 0xe8bc50, len = 1.5) {
  const g = new THREE.Group(), st = M(0xb99a4a), gr = M(col, { emissive: 0x2a1a00 }), cu = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.02, len * .5, 0), V(.1, len * .85, 0), V(.32, len, .02), V(.52, len * .9, .03)]); g.add(mesh(new THREE.TubeGeometry(cu, 14, .016, 4), st));
  for (let i = 0; i < n * 2; i++) { const p = cu.getPoint(.62 + .38 * i / (n * 2 - 1)), q = mesh(new THREE.OctahedronGeometry(.052, 0), gr, p.x + (i % 2 ? .04 : -.03), p.y + (i % 2 ? .035 : -.045), p.z + ((i % 3) - 1) * .045); q.scale.set(.8, 1.35, .8); q.rotation.z = -.9; g.add(q); }
  const lf = new THREE.BufferGeometry(); lf.setAttribute('position', new THREE.Float32BufferAttribute([0, len * .35, 0, .05, len * .42, 0, -.42, len * .72, .06, 0, len * .35, 0, -.42, len * .72, .06, -.02, len * .43, 0], 3)); lf.computeVertexNormals(); g.add(mesh(lf, M(0xc0a850, { side: THREE.DoubleSide }))); return g;
}
export function ikat(n, seed) { const r = rng(seed), g = new THREE.Group(); for (let i = 0; i < n; i++) { const q = tangkai(6, i % 2 ? 0xecc058 : 0xd8a840, 1.2 + r() * .3); q.rotation.set((r() - .5) * .25, r() * 6.28, (r() - .5) * .5); g.add(q); } return g; }

// torso in a plain shirt, shirt only: no neck or head is modelled
export function badan(col = 0x5a62b8) {
  const g = new THREE.Group(), cl = M(col), dk = M(new THREE.Color(col).multiplyScalar(.82).getHex());
  const sec = [[-4.4, 1.75, .95], [-2.6, 1.68, .95], [-1.0, 1.78, 1.0], [.4, 1.95, 1.0], [1.3, 2.0, .92], [1.8, 1.72, .78], [2.12, 1.1, .6], [2.3, .62, .5]], n = 16, pos = [], idx = []; sec.forEach(([y, w, d]) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, c = Math.cos(a), s = Math.sin(a); pos.push(Math.sign(c) * Math.abs(c) ** .8 * w, y, Math.sign(s) * Math.abs(s) ** .85 * d); } }); for (let k = 0; k < sec.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); g.add(mesh(jitter(q.toNonIndexed(), .02, 3), new THREE.MeshLambertMaterial({ color: col, flatShading: true, side: THREE.DoubleSide })));
  g.add(box(.2, 6.4, .05, dk, 0, -1.2, .99)); for (let i = 0; i < 3; i++) g.add(mesh(new THREE.IcosahedronGeometry(.045, 1), M(0xffd977, { emissive: 0x4a3000 }), 0, -1.35 - i * .52, 1.03));
  for (const x of [-1, 1]) { const a = mesh(new THREE.CapsuleGeometry(.58, 2.6, 4, 10), cl, x * 2.1, -.05, -.05); a.rotation.z = x * .13; g.add(a); } return g;
}
