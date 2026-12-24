// Objects of EP12: the block of ice, dial scale, stall, drain, seedling, glass cups, water. All low-poly, all pure functions of their inputs.
import { THREE, M, box, rng, jitter, canvasTex, clamp, lerp, glow, eio } from '../../src/lib.js';
import { mesh, cyl } from '../../ep9/src/props.js';
import { V, basic } from '../../ep8/src/kit.js';
const lathe = (pts, n, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n), m);
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// ---------------------------------------------------------------- ice: faceted, see-through, bright at the edges
export function aisMat(alpha = .5, side = THREE.FrontSide) {
  return new THREE.ShaderMaterial({ transparent: true, side, depthWrite: side === THREE.FrontSide, uniforms: { L: { value: V(-.4, .8, .45) }, warm: { value: V(1, 1, 1) }, a: { value: alpha } },
    vertexShader: 'varying vec3 vP; void main(){ vec4 q = modelViewMatrix * vec4(position, 1.); vP = q.xyz; gl_Position = projectionMatrix * q; }',
    fragmentShader: `uniform vec3 L, warm; uniform float a; varying vec3 vP; void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))), v = normalize(-vP), l = normalize(L);
      float f = pow(1. - abs(dot(n, v)), 2.2), d = max(dot(n, l), 0.), s = pow(max(dot(n, normalize(l + v)), 0.), 26.);
      vec3 c = mix(vec3(.36, .67, .86), vec3(.93, .985, 1.), clamp(f * .75 + d * .6, 0., 1.)) * mix(vec3(1.), warm, .55) + s * .55; gl_FragColor = vec4(c, clamp(a + .4 * f + .22 * d + s * .5, 0., 1.)); }` });
}
export function ais() { // base on y = 0; set(k): 1 = whole block 1.04 x .74 x .72, 0 = gone
  const g = new THREE.Group(), geo = jitter(new THREE.BoxGeometry(1, 1, 1, 5, 4, 4), .05, 12), P = geo.attributes.position, n = P.count, A = new Float32Array(P.array), B = new Float32Array(n * 3), r = rng(9), seen = new Map();
  for (let i = 0; i < n; i++) { const v = V(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]), key = v.toArray().map(x => x.toFixed(3)).join(), m = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)), e = v.clone().multiplyScalar(.5 / v.length()); if (!seen.has(key)) seen.set(key, .86 + r() * .3); const q = seen.get(key); v.multiplyScalar(1 - .055 * clamp((v.length() - .62) / .2)); v.toArray(A, i * 3); e.multiplyScalar(q); e.toArray(B, i * 3); }
  const out = aisMat(.42), back = aisMat(.25, THREE.BackSide), b = mesh(geo, back), f = mesh(geo, out), core = mesh(jitter(new THREE.IcosahedronGeometry(.3, 1), .16, 31), new THREE.MeshBasicMaterial({ color: 0xf2fbff, transparent: true, opacity: .34, depthWrite: false })); b.renderOrder = 1; core.renderOrder = 2; f.renderOrder = 4;
  const bub = [...Array(16)].map((_, i) => { const q = mesh(new THREE.IcosahedronGeometry(.004 + r() * .009, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75, depthWrite: false })); q.userData.p = [(r() - .5) * .8, .15 + r() * .7, (r() - .5) * .7]; q.renderOrder = 2; g.add(q); return q; });
  g.add(b, core, f); g.mats = [out, back];
  g.set = k => { g.visible = k > .02; if (!g.visible) return; const m = ss((1 - k) * 1.25) * .9, sx = lerp(.22, 1.04, k ** .75), sy = lerp(.1, .74, k ** .9), sz = lerp(.2, .72, k ** .7); g.size = [sx, sy, sz]; let lo = 9; for (let i = 0; i < n; i++) { const y = lerp(A[i * 3 + 1], B[i * 3 + 1], m); if (y < lo) lo = y; } for (let i = 0; i < n; i++) P.setXYZ(i, lerp(A[i * 3], B[i * 3], m) * sx, (lerp(A[i * 3 + 1], B[i * 3 + 1], m) - lo) * sy, lerp(A[i * 3 + 2], B[i * 3 + 2], m) * sz); P.needsUpdate = true; geo.computeBoundingSphere(); core.position.set(.02 * sx, sy * .48, 0); core.scale.set(sx * .95, sy * .95, sz * .95); bub.forEach(q => q.position.set(q.userData.p[0] * sx, q.userData.p[1] * sy, q.userData.p[2] * sz)); };
  g.set(1); return g;
}
// years frozen inside the ice; set(alpha, t)
export function tahun() {
  const g = new THREE.Group(); const L = [['2026', .02, .2, .05, .33], ['2016', -.17, .42, -.02, .24], ['2006', .19, .47, -.04, .2]].map(([s, x, y, z, h], i) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(512, 220, c => { c.font = '800 170px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2a1a7a'; c.fillText(s, 256, 118); }), transparent: true, depthWrite: false, depthTest: false })); q.scale.set(h * 2.327 * .6, h * .6, 1); q.userData = { x, y, z, o: [1, .8, .55][i] }; q.renderOrder = 5; g.add(q); return q; });
  g.set = (a, t, sx, sy) => { g.visible = a > .01; L.forEach((q, i) => { const u = q.userData; q.position.set(u.x * sx * 1.5 + Math.sin(t * .9 + i * 2) * .006, u.y * sy * 1.45 + Math.sin(t * 1.1 + i) * .006, u.z); q.material.opacity = a * u.o; }); }; return g;
}

// ---------------------------------------------------------------- dial scale; tray top at y = .56. jarum(0..1)
export function timbang() {
  const g = new THREE.Group(), bl = M(0x5a4fc0), dk = M(0x3b2f91), st = M(0xd4dbe6), face = canvasTex(512, 512, c => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i <= 50; i++) { c.save(); c.rotate((-140 + i * 5.6) * Math.PI / 180); c.fillStyle = '#3b2391'; const b = i % 5 === 0; c.fillRect(b ? -4 : -2, -232, b ? 8 : 4, b ? 40 : 22); c.restore(); } c.fillStyle = '#3b2391'; c.font = '800 54px Poppins'; for (let i = 0; i <= 10; i += 2) { const a = (-140 + i * 28) * Math.PI / 180; c.fillText(i, Math.sin(a) * 158, -Math.cos(a) * 158); } c.fillStyle = '#2f9a45'; c.font = '800 44px Poppins'; c.fillText('kg', 0, 130); });
  g.add(box(.62, .06, .46, dk, 0, .03, 0), box(.5, .4, .36, bl, 0, .25, 0)); const nk = cyl(.07, .1, .1, st, 0, .49, 0, 8); g.add(nk);
  const rim = mesh(new THREE.TorusGeometry(.2, .022, 8, 26), M(0xe3ad3e, { emissive: 0x3a2400 }), 0, .26, .19), f = mesh(new THREE.CircleGeometry(.2, 32), new THREE.MeshLambertMaterial({ map: face, emissive: 0x3a3630 }), 0, .26, .186); g.add(rim, f);
  const nd = new THREE.Group(); nd.position.set(0, .26, .2); const tri = mesh(new THREE.ConeGeometry(.014, .19, 4), M(0xe0402e, { emissive: 0x601408 }), 0, .07, 0); nd.add(tri); g.add(nd); const cp = cyl(.022, .022, .03, M(0xe0402e), 0, .26, .205, 10); cp.rotation.x = Math.PI / 2; g.add(cp);
  g.tray = new THREE.Group(); g.tray.position.y = .54; g.add(g.tray); g.tray.add(box(1.16, .03, .74, st, 0, 0, .05)); for (const [w, d, x, z] of [[1.2, .03, 0, -.33], [.03, .76, -.59, .05], [.03, .76, .59, .05]]) g.tray.add(box(w, .07, d, M(0xb4bece), x, .025, z)); g.tray.add(box(1.2, .022, .04, M(0xb4bece), 0, .006, .43));
  g.jarum = k => { nd.rotation.z = -(-140 + 280 * k) * Math.PI / 180; }; return g;
}

// ---------------------------------------------------------------- water
export const airMat = (o = .85) => new THREE.MeshLambertMaterial({ color: 0x9fdcf6, emissive: 0x1f5a78, transparent: true, opacity: o, flatShading: true, depthWrite: false });
const jalur = () => { const t = canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#8fd0ee'; c.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 22; i++) { c.fillStyle = ['#d8f4ff', '#ffffff', '#6bbce2'][i % 3]; c.globalAlpha = .75; c.fillRect(r() * w, r() * h, 12 + r() * 34, 2 + r() * 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// a stream along points; flat > 0 squashes it onto the table. set(head 0..1, tail 0..1, t)
export function aliran(pts, r, flat = 0, n = 40, speed = 1.4) {
  const cu = new THREE.CatmullRomCurve3(pts.map(q => V(...q))), geo = new THREE.TubeGeometry(cu, n, r, 7), P = geo.attributes.position, y0 = pts[0][1], tx = jalur(), len = cu.getLength(); tx.repeat.set(len * 1.6, 1);
  if (flat) for (let i = 0; i < P.count; i++) { const k = Math.floor(i / 8), wob = 1 + .28 * Math.sin(k * 1.3) + .16 * Math.sin(k * 2.9), c = cu.getPointAt(k / n); P.setXYZ(i, c.x + (P.getX(i) - c.x) * wob, y0 + (P.getY(i) - c.y) * flat, c.z + (P.getZ(i) - c.z) * wob); } geo.computeVertexNormals();
  const m = mesh(geo, new THREE.MeshLambertMaterial({ map: tx, emissive: 0x2a5a70, transparent: true, opacity: .9, depthWrite: false })), per = 7 * 6; m.renderOrder = 3; m.frustumCulled = false;
  m.set = (h, tl, t) => { const a = Math.round(clamp(tl) * n), b = Math.round(clamp(h) * n); m.visible = b > a; geo.setDrawRange(a * per, (b - a) * per); tx.offset.x = -t * speed; }; return m;
}
export function titis() { // one drop at a time: hangs from `a`, falls to height yb, leaves a ring. T = moment of impact
  const g = new THREE.Group(), d = lathe([[0, 0], [.022, .008], [.032, .026], [.026, .05], [.01, .08], [0, .1]], 9, aisMat(.85)), rg = mesh(new THREE.RingGeometry(.8, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); d.renderOrder = 6; rg.renderOrder = 4; const sp = [...Array(5)].map((_, i) => { const q = mesh(new THREE.OctahedronGeometry(.011), new THREE.MeshBasicMaterial({ color: 0xe8f8ff })); g.add(q); return q; }); g.add(d, rg);
  g.set = (t, T, a, yb, s = 1) => { const f = Math.sqrt(2 * Math.max(.02, a.y - yb) / 9), u = t - (T - f), w = t - T, hang = clamp((u + .8) / .8); d.visible = hang > 0 && w < 0; if (d.visible) { const y = u > 0 ? a.y - 4.5 * u * u : a.y; d.position.set(a.x, y - .1 * s * (u > 0 ? 1 : hang), a.z); d.scale.set(s * hang, s * (u > 0 ? 1.15 : hang), s * hang); }
    rg.visible = w >= 0 && w < .5; if (rg.visible) { rg.position.set(a.x, yb + .006, a.z); rg.scale.setScalar(s * (.03 + .16 * Math.sqrt(w / .5))); rg.material.opacity = .85 * (1 - w / .5); } sp.forEach((q, i) => { q.visible = w >= 0 && w < .26; const an = i * 1.257 + .4; q.scale.setScalar(s); q.position.set(a.x + Math.cos(an) * w * .5 * s, yb + s * (1.1 * w - 4.4 * w * w), a.z + Math.sin(an) * w * .5 * s); }); }; return g;
}
export function lopak(R = .3, seed = 4) { const q = new THREE.CylinderGeometry(R, R * 1.05, .012, 18, 1), Q = q.attributes.position, r = rng(seed), k = [...Array(18)].map(() => .84 + r() * .3); for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), z = Q.getZ(i), j = Math.round((Math.atan2(z, x) / 6.2832 + 1) * 18) % 18; Q.setX(i, x * k[j]); Q.setZ(i, z * k[j]); } q.computeVertexNormals(); const m = mesh(q, airMat(.72)); m.scale.y = .5; m.renderOrder = 2; return m; }

// ---------------------------------------------------------------- glass cup, base on y = 0, r .115, h .28. set(fill, glow, tilt of the surface x, z)
export const CR = .115, CH = .28;
export function cawan() {
  const g = new THREE.Group(), gm = () => new THREE.MeshLambertMaterial({ color: 0xdff2ff, emissive: 0x20404e, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false, flatShading: true }), wall = mesh(new THREE.CylinderGeometry(CR, CR * .82, CH, 12, 1, true), gm(), 0, CH / 2, 0), bs = cyl(CR * .82, CR * .8, .025, gm(), 0, .013, 0, 12), rim = mesh(new THREE.TorusGeometry(CR, .0075, 6, 24).rotateX(Math.PI / 2), M(0xffffff, { emissive: 0x7a8a98 }), 0, CH, 0), br = mesh(new THREE.TorusGeometry(CR * .81, .006, 6, 20).rotateX(Math.PI / 2), M(0xe8f6ff, { emissive: 0x5a7080 }), 0, .008, 0);
  const geo = new THREE.CylinderGeometry(CR * .95, CR * .8, 1, 12), P = geo.attributes.position, wm = airMat(.8), w = mesh(geo, wm), top = mesh(new THREE.CircleGeometry(CR * .94, 14).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xe2f8ff, emissive: 0x3a7a94, transparent: true, opacity: .92, depthWrite: false })), gl = glow(0xffe49a, .9), Y = [...Array(P.count)].map((_, i) => P.getY(i)); w.renderOrder = 7; top.renderOrder = 8; wall.renderOrder = 9; gl.position.y = CH * .5; gl.renderOrder = 6; g.add(w, top, gl, bs, wall, rim, br);
  const wt = top.geometry.attributes.position, c0 = new THREE.Color(0x9fdcf6), c1 = new THREE.Color(0xffd24a), e0 = new THREE.Color(0x1f5a78), e1 = new THREE.Color(0xe89a10), TX = [...Array(wt.count)].map((_, i) => [wt.getX(i), wt.getZ(i)]);
  g.set = (fill, gw = 0, tx = 0, tz = 0) => { const h = fill * CH * .8, on = fill > .015; w.visible = top.visible = on; const s = r => lerp(.8, .95, clamp(h / CH)) * CR; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, Y[i] > 0 ? .025 + h + (x * tx + z * tz) : .025); } P.needsUpdate = true; for (let i = 0; i < wt.count; i++) wt.setY(i, .027 + h + TX[i][0] * tx + TX[i][1] * tz); wt.needsUpdate = true; const q = lerp(.84, 1, clamp(h / CH)); w.scale.set(q, 1, q); top.scale.set(q, 1, q);
    wm.color.copy(c0).lerp(c1, gw * .9); wm.opacity = .8 + .15 * gw; wm.emissive.copy(e0).lerp(e1, gw * .8); top.material.emissive.setHex(0x3a7a94).lerp(e1, gw * .5); gl.material.opacity = .6 * gw; gl.scale.setScalar(.55 + .45 * gw); }; g.set(0); return g;
}

// ---------------------------------------------------------------- seedling in a clay pot; set(0 = drooping sprout .. 1 = fresh with new leaves, sway)
export function pokok() {
  const g = new THREE.Group(), clay = M(0xc06a3e), st = M(0x5a8a3a); g.add(cyl(.2, .14, .28, clay, 0, .14, 0, 10), cyl(.225, .225, .07, M(0xd07a4a), 0, .29, 0, 10), cyl(.195, .195, .02, M(0x4a2f20), 0, .322, 0, 10)); g.wet = mesh(new THREE.CircleGeometry(.15, 12).rotateX(-Math.PI / 2), airMat(.6), 0, .336, 0); g.add(g.wet);
  const stem = new THREE.Group(); stem.position.y = .32; g.add(stem); const seg = [...Array(5)].map((_, i) => { const q = cyl(.014 - i * .0015, .017 - i * .0015, .15, st, 0, .075, 0, 5), s = new THREE.Group(); s.add(q); if (i) s.position.y = .145; return s; }); seg.reduce((a, s) => { a.add(s); return s; }, stem);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .075, .11, .03, 0, .13, -.012, 0, 0, 0, 0, .13, -.012, -.075, .11, .03, .075, .11, .03, 0, .28, .02, 0, .13, -.012, 0, .13, -.012, 0, .28, .02, -.075, .11, .03], 3)); lg.computeVertexNormals();
  const A = new THREE.Color(0xa8a850), Bc = new THREE.Color(0x4fae4a), N = new THREE.Color(0x9fe06a), L = [...Array(13)].map((_, i) => { const m = mesh(lg, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, flatShading: true })), h = new THREE.Group(); h.add(m); h.position.y = .03 + (i * .37 % 1) * .11; h.rotation.y = i * 2.4; seg[Math.min(4, Math.floor(i / 2.6))].add(h); h.userData = { m, i, T: i < 5 ? 0 : .12 + (i - 5) * .1 }; return h; });
  g.set = (k, sway = 0) => { stem.scale.setScalar(lerp(.72, 1.25, k)); seg.forEach((s, i) => { s.rotation.z = lerp(.2, .02, ss(k * 1.6)) * (i ? 1 : .3) + sway * (.4 + i * .3); s.scale.y = i > 2 ? lerp(.55, 1, k) : 1; }); L.forEach(h => { const u = h.userData, a = u.T ? ss((k - u.T) / .18) : 1; u.m.visible = a > .01; u.m.scale.setScalar(a * lerp(.62, 1, k)); u.m.rotation.x = lerp(1.95, .95, ss(k * 1.5)); u.m.material.color.copy(A).lerp(u.i > 8 ? N : Bc, ss(k * 2.2)); }); }; g.set(0); return g;
}

// ---------------------------------------------------------------- the stall. Table top y = 1, x -1..1; drain along z at x 1.15..1.7
export function gerai() {
  const g = new THREE.Group(), w1 = M(0xb07a48), w2 = M(0x9c6a3c), w3 = M(0x84562f), post = M(0x7a4c2c);
  for (let i = 0; i < 5; i++) g.add(box(2.0, .07, .262, [w1, w2, M(0xba8450)][i % 3], 0, .965, -.46 + i * .268)); g.add(box(2.0, .1, .04, w3, 0, .9, .74), box(.04, .1, 1.3, w3, 1.0, .9, .08), box(.04, .1, 1.3, w3, -1.0, .9, .08)); for (const x of [-.88, .88]) for (const z of [-.48, .64]) g.add(box(.1, .92, .1, w3, x, .46, z)); g.add(box(1.8, .06, .9, w2, 0, .3, .08));
  for (const x of [-1.72, 1.9]) for (const z of [-1.0, 1.25]) { const q = box(.09, z < 0 ? 3.25 : 2.75, .09, post, x, z < 0 ? 1.62 : 1.37, z); if (x > 0 && z > 0) g.tiang = q; g.add(q); } g.add(box(3.8, .08, .08, post, .09, 2.72, 1.25), box(3.8, .08, .08, post, .09, 3.22, -1.0));
  for (let i = 0; i < 6; i++) g.add(box(3.62, .19, .05, i % 2 ? M(0xc89a62) : M(0xbd8e56), .09, .3 + i * .21, -1.02)); // back boards
  const cr = (x, y, z, c, n) => { const q = new THREE.Group(); q.position.set(x, y, z); q.add(box(.62, .26, .42, w1, 0, .13, 0)); const r = rng(n); for (let i = 0; i < 9; i++) q.add(mesh(new THREE.IcosahedronGeometry(.085, 1), M(c), -.22 + (i % 5) * .11, .29 + (i > 4 ? .07 : 0), -.1 + r() * .22)); return q; }; g.add(cr(-1.1, 0, -.6, 0xf0a030, 1), cr(.45, .33, -.1, 0xe05a3a, 2), cr(-.4, .33, -.1, 0x9ac04a, 3));
  // awning: ten strips and a scalloped edge, moved by the wind
  const N = 10, S = [...Array(N)].map((_, i) => { const geo = new THREE.PlaneGeometry(.39, 1, 1, 9), m = mesh(geo, new THREE.MeshLambertMaterial({ color: i % 2 ? 0xfff3dc : 0x2f9a45, side: THREE.DoubleSide, flatShading: true })); g.add(m); return { geo, i }; });
  g.angin = (t, w = 0) => { for (const { geo, i } of S) { const P = geo.attributes.position; for (let j = 0; j < 10; j++) for (let k = 0; k < 2; k++) { const x = -1.86 + (i + k) * .39, u = j / 7, fl = Math.sin(t * 9 + x * 1.7 - j * .8), a = .012 * Math.sin(t * 1.3 + x) + w * .07 * fl; let y, z; if (j <= 7) { y = lerp(3.3, 2.78, u) - .06 * Math.sin(Math.PI * u) + a * Math.sin(Math.PI * Math.min(1, u * .9 + .08)); z = lerp(-1.15, 1.42, u); } else { const d = j - 7; y = 2.78 - d * .12; z = 1.42 + .01 * d + w * d * (.09 + .07 * fl); } P.setXYZ(j * 2 + k, x, y, z); } P.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); } }; g.angin(0);
  return g;
}
export function longkang() { const g = new THREE.Group(), c = M(0xa9a7a4), d = M(0x7d7b7c); g.add(box(.1, .56, 24, c, 1.12, -.24, -2), box(.1, .56, 24, c, 1.75, -.24, -2), box(.6, .06, 24, d, 1.43, -.5, -2)); for (let i = 0; i < 12; i++) for (const x of [1.12, 1.75]) g.add(box(.115, .01, .02, d, x, .042, -12 + i * 1.7)); const t = jalur(); t.repeat.set(1, 14); t.rotation = 0; g.w = mesh(new THREE.PlaneGeometry(.54, 24).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x4a7a8a, transparent: true, opacity: .85 }), 1.435, -.4, -2); g.add(g.w); return g; }
export function daun(n, seed) { // leaves and dust carried by the wind: set(t, strength)
  const r = rng(seed), g = new THREE.Group(), l = [...Array(n)].map((_, i) => { const m = mesh(new THREE.TetrahedronGeometry(i % 3 ? .02 + r() * .02 : .045), M([0x8aa84a, 0xd8b070, 0xc8803a][i % 3])); m.userData = [r(), r(), r(), 2.2 + r() * 2]; m.scale.y = .4; g.add(m); return m; });
  g.set = (t, w) => { g.visible = w > .02; l.forEach((m, i) => { const [a, b, c, v] = m.userData, x = ((a * 7 + t * v) % 7) - 3.5; m.visible = i / n < w * 1.2; m.position.set(x, .75 + b * 1.7 + Math.sin(t * 5 + i) * .14, -.8 + c * 1.9); m.rotation.set(t * 6 * a, t * 7 * b, i); }); }; return g;
}
export function dompet() { const g = new THREE.Group(), a = M(0x6a3a22), b = M(0x844a2c); g.add(box(.36, .07, .25, a, 0, .035, 0), box(.35, .05, .24, b, 0, .09, 0), box(.09, .055, .1, M(0xe3ad3e, { emissive: 0x3a2400 }), .15, .075, 0), box(.3, .012, .1, M(0x7ab8f0), -.03, .056, .13), box(.24, .012, .1, M(0x8fd08a), .02, .07, .15)); return g; }
