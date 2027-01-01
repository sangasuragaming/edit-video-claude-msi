// Small builders shared by the sets of EP43
import { THREE, M, box, rng, jitter, clamp } from '../../src/lib.js';
import { V, basic } from '../../ep8/src/kit.js';
import { mesh, cyl } from '../../ep9/src/props.js';
import { gl } from '../../ep20/src/benda.js';
import { bakar as bakar36 } from '../../ep36/src/benda.js';
import { pasangInst } from '../../ep30/src/benda.js';
import { awanan } from '../../ep30/src/langit.js';
import { gugus } from '../../ep40/src/alam.js';
export { THREE, M, box, rng, jitter, clamp, V, basic, mesh, cyl, gl, pasangInst, awanan, gugus };
const C = new THREE.Color();
// bakes a still group into one mesh. The grounds keep the colours of their triangles, so they stay meshes of their own
export const bakar = (root, o) => { const G = []; root.traverse(m => { if (m.userData.tanah) G.push(m); }); G.forEach(m => m.removeFromParent()); const g = new THREE.Group(); g.add(bakar36(root, o), ...G); return g; };
export const noC = m => { m.traverse(o => { o.userData.noCast = true; }); return m; };
// faceted ground: every triangle has its own colour. y(x, z) height, warna(x, z, random) colour
export function tanah({ w, d, nx, nz, cx = 0, cz = 0, y = () => 0, warna, jit = .3, seed = 1 }) {
  const r = rng(seed), q = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2).toNonIndexed(), P = q.attributes.position, K = new Float32Array(P.count * 3), J = new Map(), ax = w / nx * jit, az = d / nz * jit;
  for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(3) + ',' + P.getZ(i).toFixed(3); if (!J.has(k)) J.set(k, [(r() - .5) * ax, (r() - .5) * az]); const [a, b] = J.get(k), x = P.getX(i) + a + cx, z = P.getZ(i) + b + cz; P.setXYZ(i, x, y(x, z), z); }
  for (let i = 0; i < P.count; i += 3) { const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3; C.setHex(warna(x, z, r())); for (let j = 0; j < 3; j++) K.set([C.r, C.g, C.b], (i + j) * 3); }
  q.setAttribute('color', new THREE.BufferAttribute(K, 3)); q.computeVertexNormals(); const m = mesh(q, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); m.receiveShadow = true; m.userData.noCast = m.userData.tanah = true; return m;
}
export const pilih = L => (x, z, r) => L[Math.floor(r * L.length) % L.length];
export const bukit = (x, z, a, h, c, y = -1, seed = 0) => { const m = mesh(jitter(new THREE.IcosahedronGeometry(1, 2), .11, Math.round(x * 7 + z * 3 + 50 + seed)), M(c)); m.scale.set(a, h, a * .6); m.position.set(x, y, z); return m; };
// blades of grass as one instanced mesh. di(r) gives [x, y, z] or null
export function rumput(n, di, cols, seed = 3, s0 = .5, s1 = .8) {
  const r = rng(seed), G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute([-.03, 0, 0, .03, 0, 0, .02, .30, .05, .02, 0, .03, .06, 0, -.02, .13, .22, -.02, -.02, 0, -.03, -.06, 0, .02, -.12, .24, .03], 3)); G.computeVertexNormals();
  const q = pasangInst(G, M(0xffffff, { side: THREE.DoubleSide }), n); for (let i = 0, a = 0; i < n && a < n * 20; a++) { const v = di(r); if (!v) continue; const s = s0 + r() * s1; q.taruh(i, v[0], v[1], v[2], s, 0, r() * 6.28, 0, s * (.8 + r() * .7)); q.setColorAt(i, C.setHex(cols[i % cols.length])); i++; } q.userData.noCast = true; return q;
}
export const pokok = (n, h, cols = [0x4a9444, 0x5fa84c, 0x3d8440], batang = 0x7a5638) => { const q = new THREE.Group(), r = rng(n * 7); q.add(cyl(.10, .17, h * .55, M(batang), 0, h * .27, 0, 7)); for (let i = 0; i < 6; i++) { const a = i * 1.05, e = h * (.19 + r() * .08); q.add(mesh(jitter(new THREE.IcosahedronGeometry(e, 1), .18, n * 20 + i), M(cols[i % 3]), i ? Math.cos(a) * h * .19 : 0, h * .70 + (i ? r() * .3 : h * .16), i ? Math.sin(a) * h * .19 : 0)); } return q; };
export const semak = (n, s, cols, bunga) => { const q = new THREE.Group(), r = rng(n + 5); for (let i = 0; i < 5; i++) { const a = i * 1.3 + n, e = .28 + r() * .16; q.add(mesh(jitter(new THREE.IcosahedronGeometry(e, 1), .10, n * 10 + i), M(cols[i % cols.length]), Math.cos(a) * (i ? .34 : 0), e * .75 + (i ? 0 : .22), Math.sin(a) * (i ? .34 : 0))); } if (bunga) for (let i = 0; i < 9; i++) { const a = r() * 6.28; q.add(mesh(new THREE.IcosahedronGeometry(.065, 0), M(bunga, { emissive: new THREE.Color(bunga).multiplyScalar(.25) }), Math.cos(a) * .52, .30 + r() * .50, Math.sin(a) * .52)); } q.scale.setScalar(s); return q; };
// gable roof along x: width w, height h, depth d, base at y = 0
export const bumbung = (w, h, d, m) => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath(); return mesh(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2), m); };
// a loft: rows of points with the same number of points in each. tutup: close the two ends
export function kulit(rows, m, tutup = true) {
  const n = rows[0].length, P = [], tri = (a, b, c) => P.push(...a, ...b, ...c); for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = rows[k][i], b = rows[k][j], c = rows[k + 1][i], d = rows[k + 1][j]; tri(a, b, c); tri(b, d, c); }
  if (tutup) for (const [R, f] of [[rows[0], 1], [rows[rows.length - 1], 0]]) { const c = R.reduce((s, q) => s.map((v, i) => v + q[i] / n), [0, 0, 0]); for (let i = 0; i < n; i++) { const j = (i + 1) % n; f ? tri(c, R[j], R[i]) : tri(c, R[i], R[j]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, m);
}
// ring of n points around a centre: a = half size sideways, b = half size upwards, in the plane across z (or across x)
export const gelang = (c, a, b, n = 8, sumbu = 'z', pangkat = 1) => [...Array(n)].map((_, i) => { const w = i / n * Math.PI * 2, s = v => Math.sign(v) * Math.abs(v) ** pangkat, u = s(Math.cos(w)) * a, v = s(Math.sin(w)) * b; return sumbu === 'z' ? [c[0] + u, c[1] + v, c[2]] : [c[0], c[1] + v, c[2] - u]; });
