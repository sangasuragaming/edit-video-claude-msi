// Objects of EP11: the two lines, the aeroplane, cabin, map, mushaf on its rehal, the earth, radar, footprints.
import { THREE, M, W, H, box, rng, jitter, canvasTex, clamp, lerp, glow, cloud } from '../../src/lib.js';
import { mesh, cyl } from '../../ep9/src/props.js';
import { V, basic } from '../../ep8/src/kit.js';
import { rr } from '../../ep10/src/benda.js';
import { LAND } from './dunia.js';
export const PUTIH = 0xffffff, JINGGA = 0xff8a2a;

// ---------------------------------------------------------------- the glowing line that carries the story. set(points, width, normal, opacity)
let HALO;
const haloTex = () => HALO ||= canvasTex(4, 128, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#000'); l.addColorStop(.3, '#1c1c1c'); l.addColorStop(.5, '#fff'); l.addColorStop(.7, '#1c1c1c'); l.addColorStop(1, '#000'); g.fillStyle = l; g.fillRect(0, 0, w, h); });
export function garis(color, n = 2, halo = 8, ha = .55) {
  const g = new THREE.Group(), mk = mat => { const q = new THREE.BufferGeometry(), idx = [], uv = new Float32Array(n * 4); for (let i = 0; i < n; i++) { uv[i * 4 + 1] = 0; uv[i * 4 + 3] = 1; if (i < n - 1) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); q.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); q.setIndex(idx); const m = new THREE.Mesh(q, mat); m.frustumCulled = false; g.add(m); return m; };
  const hl = mk(new THREE.MeshBasicMaterial({ color: color === PUTIH ? 0xa8ccff : 0xff7a1a, map: haloTex(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })), co = mk(new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  hl.renderOrder = 5; co.renderOrder = 6; const d = V(0, 0, 0), s = V(0, 0, 0);
  const put = (m, P, w, nr) => { const a = m.geometry.attributes.position; for (let i = 0; i < n; i++) { d.copy(P[Math.min(n - 1, i + 1)]).sub(P[Math.max(0, i - 1)]); s.crossVectors(d, nr).normalize().multiplyScalar(w / 2); a.setXYZ(i * 2, P[i].x + s.x, P[i].y + s.y, P[i].z + s.z); a.setXYZ(i * 2 + 1, P[i].x - s.x, P[i].y - s.y, P[i].z - s.z); } a.needsUpdate = true; };
  g.set = (P, w, nr = V(0, 1, 0), o = 1) => { g.visible = o > .003; if (!g.visible) return; put(co, P, w, nr); put(hl, P, w * halo, nr); co.material.opacity = o; hl.material.opacity = o * ha; };
  return g;
}

// ---------------------------------------------------------------- aeroplane, no airline livery. Nose towards -Z, 3.2 long
export function kapal() {
  const g = new THREE.Group(), wh = M(0xf2f4fa), gr = M(0xc4cce0), dk = M(0x2a3050), sh = pts => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); return s; };
  const flat = (pts, d, m, y) => { const q = new THREE.ExtrudeGeometry(sh(pts), { depth: d, bevelEnabled: false }); q.rotateX(-Math.PI / 2); return mesh(q, m, 0, y, 0); }, both = (a, b, c, d) => [[0, a[1]], [b[0], b[1]], [c[0], c[1]], [d[0], d[1]], [0, d[1]], [-d[0], d[1]], [-c[0], c[1]], [-b[0], b[1]]];
  const f = mesh(new THREE.LatheGeometry([[0, -1.7], [.05, -1.66], [.12, -1.35], [.19, -.95], [.225, -.4], [.225, .85], [.205, 1.15], [.15, 1.4], [.075, 1.54], [0, 1.58]].map(q => new THREE.Vector2(...q)), 10), wh); f.rotation.x = -Math.PI / 2; g.add(f);
  g.add(flat(both([0, -.5], [1.85, .62], [1.85, .86], [.42, .45]), .045, gr, -.1), flat(both([0, 1.0], [.68, 1.5], [.68, 1.66], [.16, 1.52]), .035, gr, .06));
  const fin = new THREE.Shape(); [[-.95, 0], [-1.5, .62], [-1.68, .62], [-1.6, 0]].forEach(([x, y], i) => i ? fin.lineTo(x, y) : fin.moveTo(x, y)); const fg = new THREE.ExtrudeGeometry(fin, { depth: .04, bevelEnabled: false }); fg.rotateY(Math.PI / 2); g.add(mesh(fg, gr, -.02, .12, 0));
  g.fire = []; for (const s of [-1, 1]) { const e = cyl(.095, .085, .42, wh, s * .66, -.2, .02, 9), i = cyl(.07, .07, .02, dk, s * .66, -.2, -.2, 9); e.rotation.x = i.rotation.x = -Math.PI / 2; g.add(e, i); const q = glow(0xffa860, .5); q.position.set(s * .66, -.2, .3); g.add(q); g.fire.push(q); for (let k = 0; k < 12; k++) g.add(box(.012, .035, .045, basic(0xffe2a0), s * .222, .05, -.85 + k * .14)); }
  g.add(box(.2, .06, .1, dk, 0, .13, -1.27)); g.nav = [[0xff4040, -1.85, .72], [0x40ff70, 1.85, .72], [0xffffff, 0, 1.7]].map(([c, x, z]) => { const q = glow(c, .4); q.position.set(x, -.04, z); g.add(q); return q; });
  g.tick = (t, boost = 0) => { g.nav.forEach((q, i) => { q.material.opacity = i < 2 ? .85 : ((t * 1.1) % 1 < .12 ? 1 : .1); }); g.fire.forEach(q => { q.scale.setScalar(.35 + boost * 1.25 + boost * .12 * Math.sin(t * 40)); q.material.opacity = .35 + .6 * boost; }); }; return g;
}
export function awan(n, area, seed, col = 0x7f8fc4) { // looping cloud field: set(distance travelled, opacity)
  const r = rng(seed), g = new THREE.Group(), l = [...Array(n)].map((_, i) => { const c = cloud(seed + i, col, 4 + Math.floor(r() * 3)); c.userData.mat.transparent = true; c.userData.p = [lerp(area[0], area[1], r()), lerp(area[2], area[3], r()), r()]; c.scale.setScalar(area[6] * (.7 + r() * .9)); c.scale.y *= .5; c.rotation.y = r() * .8 - .4; g.add(c); return c; }), L = area[5] - area[4];
  g.set = (d, o = 1) => { g.visible = o > .01; l.forEach(c => { const [x, y, q] = c.userData.p, z = (q * L + d) % L, e = Math.min(1, z / (L * .12), (L - z) / (L * .06)); c.position.set(x, y, area[4] + z); c.userData.mat.opacity = o * clamp(e); }); }; return g;
}

// ---------------------------------------------------------------- map seen from high above
export function peta(seed) {
  const g = new THREE.Group(), r = rng(seed); g.add(mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), M(0x16306a), 0, -5.2, -8));
  const blob = (R, s, c, y, x, z) => { const n = 13, sp = new THREE.Shape(), q = rng(s); for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = R * (.62 + q() * .55); i ? sp.lineTo(Math.cos(a) * k, Math.sin(a) * k * 1.25) : sp.moveTo(Math.cos(a) * k, Math.sin(a) * k * 1.25); } const e = new THREE.ExtrudeGeometry(sp, { depth: .25, bevelEnabled: false }); e.rotateX(-Math.PI / 2); return mesh(e, c, x, y, z); };
  [[-8.2, -13, 4.6], [7.6, -19, 4.2], [8.4, -1, 3.4], [-8.6, 3.5, 3.6], [-3.6, -23, 2.6], [4.6, 7.5, 2.2], [-4.4, -4.6, 1.1], [4.9, -10.2, 1.2]].forEach(([x, z, R], i) => { g.add(blob(R * 1.13, 60 + i, M(0x2b5f94), -5.25, x, z), blob(R, 60 + i, M(0x2f7a55), -5.05, x, z)); if (R > 2) g.add(blob(R * .55, 80 + i, M(0x4a9a5e), -4.9, x + (r() - .5), z)); for (let k = 0; k < R * 5; k++) { const q = glow(0xffd98a, .3 + r() * .3), a = r() * 6.28, d = Math.sqrt(r()) * R * .6; q.position.set(x + Math.cos(a) * d, -4.4, z + Math.sin(a) * d); g.add(q); } });
  g.grid = new THREE.MeshBasicMaterial({ color: 0x9cc0ff, transparent: true, opacity: 0, depthWrite: false }); for (let i = -9; i <= 9; i++) g.add(box(.035, .01, 80, g.grid, i * 3.2, -4.3, -8), box(80, .01, .035, g.grid, 0, -4.3, -8 + i * 3.2)); return g;
}

// ---------------------------------------------------------------- cabin wall with round windows, tray table, cup, reading light
const coneTex = () => canvasTex(4, 128, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#fff'); l.addColorStop(.35, '#666'); l.addColorStop(1, '#000'); g.fillStyle = l; g.fillRect(0, 0, w, h); });
export function kabin() {
  const g = new THREE.Group(), wall = M(0x5c6598), trim = M(0x98a0c8), WY = 1.3, sh = new THREE.Shape(); sh.moveTo(-6, -5); sh.lineTo(6, -5); sh.lineTo(6, 6); sh.lineTo(-6, 6); sh.lineTo(-6, -5);
  const ring = (w, h, r, x, y) => { const s = rr(w, h, r), p = s.getPoints(6).map(q => q.set(q.x + x, q.y + y)); return p; }, X = [-2.75, 0, 2.75]; X.forEach(x => sh.holes.push(new THREE.Path(ring(1.25, 1.8, .5, x, WY)))); g.add(mesh(new THREE.ShapeGeometry(sh, 6), wall));
  X.forEach(x => { const o = new THREE.Shape(ring(1.52, 2.07, .62, x, WY)); o.holes.push(new THREE.Path(ring(1.2, 1.75, .48, x, WY))); g.add(mesh(new THREE.ExtrudeGeometry(o, { depth: .1, bevelEnabled: false }), trim)); g.add(box(1.24, .22, .05, M(0xb8bdd4), x, WY + .82, -.03)); });
  g.add(box(12, .1, .16, trim, 0, -.05, .05), box(12, .5, .5, M(0x5a6084), 0, 3.35, .1)); g.add(mesh(new THREE.CylinderGeometry(.16, .16, .06, 12), M(0xd8dcea), .35, 3.07, .28), mesh(new THREE.CircleGeometry(.12, 12).rotateX(Math.PI / 2), basic(0xfff2c8), .35, 3.03, .28));
  // seat in front (right edge) and its tray
  const seat = M(0x34408a), seat2 = M(0x2a3472), b = mesh(new THREE.ExtrudeGeometry(rr(1.0, 4.4, .3), { depth: 2.2, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2, curveSegments: 4 }), seat, 1.95, -.75, .2); b.rotation.z = -.1; g.add(b, box(.1, 1.0, 1.9, M(0xe8eaf4), 1.6, .95, 1.3), box(.12, 1.1, 2.0, seat2, 1.42, -1.55, 1.3));
  const tray = mesh(new THREE.ExtrudeGeometry(rr(2.35, 1.6, .18), { depth: .09, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1, curveSegments: 4 }), M(0xc9cede)); tray.rotation.x = -Math.PI / 2; tray.position.set(.1, -.95, 1.35); g.add(tray, box(.08, .1, 1.5, M(0x8088a8), 1.32, -1.02, 1.35));
  const cup = new THREE.Group(), gl = new THREE.MeshLambertMaterial({ color: 0xdff0ff, transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false }); cup.add(mesh(new THREE.CylinderGeometry(.3, .23, .66, 14, 1, true), gl, 0, .33, 0), mesh(new THREE.CylinderGeometry(.268, .225, .44, 14), new THREE.MeshLambertMaterial({ color: 0x8fd0f4, transparent: true, opacity: .78, emissive: 0x1c4a68 }), 0, .23, 0), mesh(new THREE.CircleGeometry(.268, 20).rotateX(-Math.PI / 2), basic(0xd4f2ff), 0, .452, 0)); const rim = mesh(new THREE.TorusGeometry(.3, .012, 5, 20).rotateX(Math.PI / 2), basic(0xf4fbff), 0, .66, 0); cup.add(rim); cup.position.set(-.25, -.83, 1.45); g.cup = cup;
  const nap = box(.8, .02, .8, M(0xf6f3ea), -.25, -.835, 1.45); nap.rotation.y = .3; g.add(nap, cup);
  g.cone = mesh(new THREE.ConeGeometry(1.25, 3.9, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd9a0, map: coneTex(), transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), .05, 1.08, .9); g.cone.rotation.x = -.3; g.add(g.cone); return g;
}

// ---------------------------------------------------------------- mushaf (page lines only, no text) on a rehal
export const halaman = () => canvasTex(560, 760, (c, w, h) => { c.fillStyle = '#fdf6df'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f8a5a'; c.lineWidth = 16; c.strokeRect(28, 28, w - 56, h - 56); c.strokeStyle = '#d9a441'; c.lineWidth = 7; c.strokeRect(50, 50, w - 100, h - 100); c.fillStyle = '#e9d49a'; c.fillRect(84, 84, w - 168, 62); c.fillStyle = '#a8966c'; for (let i = 0; i < 9; i++) { const q = [1, .96, 1, .9, 1, .97, .93, 1, .7][i], L = (w - 180) * q; c.beginPath(); c.roundRect(w - 90 - L, 184 + i * 56, L, 13, 6); c.fill(); } });
export function mushaf(tex) {
  const g = new THREE.Group(), cov = M(0x1f6a44), pg = M(0xfbf4de, { emissive: 0x3a3420 }), pm = new THREE.MeshLambertMaterial({ map: tex, emissive: 0x3a3420 });
  g.w = [-1, 1].map(s => { const w = new THREE.Group(); w.add(box(1.24, .05, 1.66, cov, s * .62, 0, 0), box(1.17, .1, 1.56, pg, s * .585, .075, 0)); const f = mesh(new THREE.PlaneGeometry(1.15, 1.54).rotateX(-Math.PI / 2), pm, s * .585, .128, 0); w.add(f); g.add(w); return w; });
  g.buka = k => { g.w[0].rotation.z = -lerp(1.45, .3, k); g.w[1].rotation.z = lerp(1.45, .3, k); }; g.buka(1); return g;
}
export function rehal() { const g = new THREE.Group(), a = M(0x8a5530), b = M(0x744526); for (const s of [-1, 1]) { const l = box(.12, 1.75, 1.35, s > 0 ? a : b, s * .1, .62, 0); l.rotation.z = -s * .98; g.add(l); const f = box(.12, .8, 1.35, s > 0 ? b : a, s * .42, .3, 0); f.rotation.z = s * .75; g.add(f); } return g; }

// ---------------------------------------------------------------- the earth: every face knows if it is land; light spreads from one point
export function bumi(R = 1.6) {
  const land = (la, lo) => { const j = clamp(Math.floor((90 - la) / 1.5), 0, 119), i = Math.floor(((lo + 180) / 1.5 + 240) % 240); return (parseInt(LAND[j][i >> 2], 16) >> (3 - i % 4)) & 1; };
  const q = new THREE.IcosahedronGeometry(R, 30), P = q.attributes.position, n = P.count / 3, col = new Float32Array(P.count * 3), F = []; const c = V(0, 0, 0), O = dirOf(21.4, 39.8);
  for (let i = 0; i < n; i++) { c.set(0, 0, 0); for (let k = 0; k < 3; k++) c.add(V(P.getX(i * 3 + k), P.getY(i * 3 + k), P.getZ(i * 3 + k))); c.normalize(); const la = Math.asin(c.y) * 57.2958, lo = Math.atan2(-c.z, c.x) * 57.2958, l = land(la, lo), ice = la < -66 || la > 76; F.push([l ? (ice ? 2 : 1) : 0, Math.acos(clamp(c.dot(O), -1, 1)), Math.sin(i * 127.1) * .5 + .5]); if (l) for (let k = 0; k < 3; k++) P.setXYZ(i * 3 + k, P.getX(i * 3 + k) * 1.008, P.getY(i * 3 + k) * 1.008, P.getZ(i * 3 + k) * 1.008); }
  q.setAttribute('color', new THREE.BufferAttribute(col, 3)); q.computeVertexNormals(); const g = mesh(q, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  const N = [[.012, .03, .11], [.03, .05, .11], [.08, .1, .2]], D = [[.05, .2, .5], [.3, .5, .16], [.85, .9, .95]], E = [1.0, .72, .25];
  g.set = k => { const f = k * 3.5; for (let i = 0; i < n; i++) { const [l, a, r] = F[i], u = clamp((f - a - r * .12) / .55), e = Math.exp(-(((f - a) / .16) ** 2)) * (k > 0 && k < 1 ? .75 : 0); for (let m = 0; m < 3; m++) { let v = lerp(N[l][m], D[l][m] * (.88 + .24 * r) + (l ? .1 : .03) * E[m], u) + e * E[m]; for (let j = 0; j < 3; j++) col[i * 9 + j * 3 + m] = v; } } q.attributes.color.needsUpdate = true; }; return g;
}
export function dirOf(la, lo) { la /= 57.2958; lo /= 57.2958; return V(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)); }

// ---------------------------------------------------------------- radar screen, drawn on a canvas. set(sweep angle, seconds)
export function radar() {
  const g = new THREE.Group(), tx = canvasTex(900, 900, () => {}), scr = mesh(new THREE.CircleGeometry(1.62, 56), basic(0xffffff, { map: tx, transparent: true })), mats = [M(0x3a4468, { transparent: true }), M(0x59658e, { transparent: true })];
  g.add(mesh(new THREE.TorusGeometry(1.72, .15, 8, 32), mats[0]), scr, mesh(new THREE.TorusGeometry(1.6, .03, 6, 40), mats[1], 0, 0, .06)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; g.add(mesh(new THREE.IcosahedronGeometry(.05, 1), mats[1], Math.cos(a) * 1.74, Math.sin(a) * 1.74, .15)); }
  g.fade = o => { g.visible = o > .01; scr.material.opacity = o; mats.forEach(m => { m.opacity = o; }); };
  g.set = (sw, u, hit) => { const c = tx.userData.canvas.getContext('2d'), C = 450; c.fillStyle = '#04201c'; c.fillRect(0, 0, 900, 900); const q = c.createConicGradient(sw, C, C); q.addColorStop(0, 'rgba(70,255,170,0)'); q.addColorStop(.72, 'rgba(70,255,170,0)'); q.addColorStop(.999, 'rgba(90,255,180,.6)'); q.addColorStop(1, 'rgba(70,255,170,0)'); c.fillStyle = q; c.beginPath(); c.arc(C, C, 440, 0, 7); c.fill();
    c.strokeStyle = 'rgba(110,255,190,.4)'; c.lineWidth = 3; for (const r of [110, 220, 330, 435]) { c.beginPath(); c.arc(C, C, r, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(C, 10); c.lineTo(C, 890); c.moveTo(10, C); c.lineTo(890, C); c.stroke(); c.strokeStyle = 'rgba(180,255,220,.95)'; c.lineWidth = 5; c.beginPath(); c.moveTo(C, C); c.lineTo(C + Math.cos(sw) * 438, C + Math.sin(sw) * 438); c.stroke();
    const X = 300; c.shadowColor = '#bcd8ff'; c.shadowBlur = 24; c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(X, 860); c.lineTo(X, 60); c.stroke(); // the true path
    const y = 380 - u * 9, x = 560 + u * 3; c.shadowColor = '#ff7a1a'; c.strokeStyle = 'rgba(255,138,42,.75)'; c.lineWidth = 6; c.setLineDash([16, 16]); c.beginPath(); c.moveTo(X, 860); c.lineTo(x, y); c.stroke(); c.setLineDash([]); c.fillStyle = '#ff8a2a'; c.shadowBlur = 50; c.beginPath(); c.arc(x, y, 21, 0, 7); c.fill(); c.fill(); if (hit >= 0 && hit < 1) { c.lineWidth = 7; c.strokeStyle = `rgba(255,170,90,${1 - hit})`; c.beginPath(); c.arc(x, y, 24 + 95 * hit, 0, 7); c.stroke(); } c.shadowBlur = 0; tx.needsUpdate = true; }; return g;
}
export const tapak = () => canvasTex(128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(96,58,26,.85)'; c.beginPath(); c.moveTo(40, 92); c.bezierCurveTo(20, 60, 104, 40, 108, 88); c.bezierCurveTo(112, 130, 88, 150, 92, 186); c.bezierCurveTo(96, 250, 34, 250, 38, 196); c.bezierCurveTo(42, 160, 50, 130, 40, 92); c.fill(); [[100, 30, 14], [76, 24, 10], [57, 32, 9], [42, 44, 8], [30, 58, 7]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x, y, r, r * 1.25, 0, 0, 7); c.fill(); }); });
export function pasir() { const q = new THREE.PlaneGeometry(26, 60, 40, 90).rotateX(-Math.PI / 2), P = q.attributes.position, r = rng(4); for (let i = 0; i < P.count; i++) P.setY(i, Math.sin(P.getZ(i) * 2.1 + Math.sin(P.getX(i) * .7) * 1.3) * .045 + (r() - .5) * .05); q.computeVertexNormals(); return mesh(q, M(0xe2bd80)); }
export function kayu() { // a clearly crooked branch, upright, about 3.4 tall
  const g = new THREE.Group(), m = M(0x9a6232), cu = new THREE.CatmullRomCurve3([V(.1, -1.7, 0), V(-.02, -.9, 0), V(-.3, -.25, .05), V(.34, .35, 0), V(.12, .95, 0), V(-.16, 1.7, 0)], false, 'catmullrom', .25), t = new THREE.TubeGeometry(cu, 26, .125, 7); g.add(mesh(jitter(t, .045, 8), m)); for (const [k, x] of [[.12, .1], [.38, -.1], [.8, .1]]) { const p = cu.getPoint(k); g.add(mesh(new THREE.IcosahedronGeometry(.075, 0), M(0x7a4a24), p.x + x, p.y, .06)); } const e = [cu.getPoint(0), cu.getPoint(1)]; e.forEach(p => g.add(mesh(new THREE.IcosahedronGeometry(.12, 0), M(0xd8a868), p.x, p.y, 0))); const tw = cyl(.03, .055, .6, m, .42, .75, 0, 5); tw.rotation.z = -.8; g.add(tw); return g;
}
export function lampu() { const g = new THREE.Group(); g.add(cyl(.2, .28, .14, M(0x3a4060), 0, .07, 0, 8)); g.b = mesh(new THREE.IcosahedronGeometry(.17, 1), new THREE.MeshBasicMaterial({ color: 0x555a78, fog: false }), 0, .24, 0); g.g = glow(0xffe6a0, 2); g.g.position.y = .3; g.g.material.fog = false; g.p = mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, .02, 0); g.add(g.b, g.g, g.p); const a = new THREE.Color(0x555a78), b = new THREE.Color(0xfffbe8); g.set = (k, fl = 0) => { g.b.material.color.copy(a).lerp(b, k); g.g.material.opacity = k; g.g.scale.setScalar(1.5 + fl * 2.2); g.p.material.opacity = .3 * k; }; return g; }
