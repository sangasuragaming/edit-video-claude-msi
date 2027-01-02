// EP48, babak 11: the golden prints come to Masjid Saujana Impian at dawn. The model and the houses around it are the ones of EP45.
import { THREE, M, rng, V, mesh, noC, G, C3, PI, jitter, bakar, jejakCahaya, halus, clamp, lerp } from './jejak.js';
import { modelMSI } from '../../ep30/src/msi.js';
import { kampungMSI } from '../../ep45/src/alam.js';
import { awanan } from '../../ep30/src/langit.js';
import { gugus } from '../../ep43/src/kit43.js';
import { glow } from '../../src/lib.js';
export const PINTU = V(-14, 3, 8.5); // the porch
const ASAL = [[-56, 136], [-49, 119], [-41.5, 106], [-35, 94], [-30, 80], [-26.5, 64], [-24.5, 50], [-23.5, 36], [-21.5, 22], [-16.5, 10]], LALU = [[-92, 214], [-73, 172], ...ASAL];
const jarak = A => A.slice(1).reduce((n, a, i) => n + Math.hypot(a[0] - A[i][0], a[1] - A[i][1]), 0);
export const TAMBAH = jarak(LALU) - jarak(ASAL); // metres of path outside the village of EP45
// more grass on the side of the camera: the village of EP45 is an island, and from above its edge came into the picture
function rumputDepan() {
  const r = rng(22), P = [], K = [], cs = [0x7fb257, 0x86b85e, 0x76a850, 0x8cbc64].map(C3), A0 = PI * .5 - 1.15 + .35, A1 = PI * .5 + 1.15 + .35, NA = 44, NR = 11, J = [...Array(NR + 1)].map((_, i) => [...Array(NA + 1)].map((_, j) => { const a = lerp(A0, A1, (j + (i % 2) * .5) / NA), d = 138 + 15 * i + (r() - .5) * 6; return [Math.cos(a) * d, i < 1 ? -1.1 : -.5, Math.sin(a) * d]; }));
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = J[i][j], b = J[i][j + 1], c = J[i + 1][j], d = J[i + 1][j + 1]; for (const T of i % 2 ? [[a, d, c], [a, b, d]] : [[a, b, c], [b, d, c]]) { const k = cs[Math.floor(r() * 4)]; for (const v of T) { P.push(...v); K.push(k.r, k.g, k.b); } } }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); ge.computeVertexNormals(); const n = ge.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); const g = G(), m = mesh(ge, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; m.userData.noCast = true; g.add(m);
  const s = G(); for (let i = 0, q = 0; q < 34 && i < 600; i++) { const a = lerp(A0, A1, r()), d = 150 + r() * 120, x = Math.cos(a) * d, z = Math.sin(a) * d; if (LALU.some(([u, v], k) => k && [0, .25, .5, .75, 1].some(w => Math.hypot(lerp(u, LALU[k - 1][0], w) - x, lerp(v, LALU[k - 1][1], w) - z) < 17))) continue; const h = 6 + r() * 4; s.add(mesh(new THREE.CylinderGeometry(.35, .6, h * .6, 6), M(0x7a5638), x, h * .22, z)); for (let j = 0; j < 3; j++) s.add(mesh(jitter(new THREE.IcosahedronGeometry(h * (.30 + .06 * r()), 1), .5, q * 3 + j + 400), M([0x4f9a48, 0x62aa54, 0x437f3e][(q + j) % 3]), x + (j - 1) * h * .18, h * .68 + (j === 1 ? h * .16 : 0), z + (r() - .5) * 2)); q++; }
  g.add(bakar(s)); return g;
}
export function masjidSubuh() {
  const g = G(), q = g.q = modelMSI(); q.position.set(8, 0, 8.5); g.add(q); g.kg = kampungMSI(); g.add(g.kg, rumputDepan()); g.kg.cahaya.forEach(([a, b]) => { a.visible = b.visible = false; });
  // the sand path through the grass, as far as the edge of the grounds
  const r = rng(4), c = new THREE.CatmullRomCurve3(LALU.map(a => V(a[0], 0, a[1])), false, 'centripetal'), P = [], K = [], N = 74, uh = (jarak(ASAL) * .60 + TAMBAH) / jarak(LALU), cs = [0xe8c49c, 0xdfb78c, 0xd8ae84].map(C3), at = i => { const u = i / N * uh, a = c.getPointAt(u), d = c.getTangentAt(u), w = 4.3 + .6 * Math.sin(i * 1.9) ; return [[a.x - d.z * w, -.18, a.z + d.x * w], [a.x + d.z * w, -.18, a.z - d.x * w]]; }; for (let i = 0; i < N; i++) { const [a, b] = at(i), [e, f] = at(i + 1); for (const T of [[a, b, e], [b, f, e]]) { const k = cs[Math.floor(r() * 3)]; for (const v of T) { P.push(...v); K.push(k.r, k.g, k.b); } } }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); ge.computeVertexNormals(); const m = mesh(ge, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.userData.noCast = true; g.add(m);
  const T = [-1, 0, 1].map((o, i) => ({ s0: [0, 2.4, 1.2][i], pts: LALU.map(([x, z], j) => { const k = o * lerp(2.7, 1.8, clamp((j - 2) / (ASAL.length - 1))); return [x + k, z + k * .35]; }) })); g.je = jejakCahaya(T, { y: (x, z) => .55, warna: 0xffa826, teras: 0xfff0b8, besar: 3.5, langkah: 3.3, buka: .62, naik: .1, seed: 8 }); g.je.atur({ jauh: [700, 1400], lebar: 12 }); g.add(g.je);
  g.lp = [[-22, 6, 24], [-8, 6, 24], [6, 6, 24], [20, 6, 24], [-40, 5, 6], [-40, 5, -14], [36, 5, 14], [36, 5, -8], [0, 14, 17], [-14, 11, 17], [14, 11, 17]].map(([x, y, z]) => { const a = glow(0xffc860, 9); a.material.fog = false; a.position.set(x, y, z); a.material.opacity = 0; g.add(a); return a; }); g.ph = glow(0xffd07a, 30); g.ph.material.fog = false; g.ph.position.copy(PINTU); g.add(g.ph);
  g.aw = awanan(gugus([[-190, 78, -300, 18], [205, 128, -320, 20], [-40, 168, -360, 16], [330, 50, -140, 18]], .46), 0xffe0d0, 5, 2); g.aw.material.emissive = new THREE.Color(0x8a6a78); g.add(g.aw); g.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); return g;
}
