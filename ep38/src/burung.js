// The bird of EP38: a low-poly swallow whose wings really open and close, feather by feather. One description of the wing (buluSayap) is shared by
// the 3D bird, the swimmer's lines over it (babak 9) and the blue drawing (babak 11). Everything is a pure function of its inputs.
import { THREE, M, clamp, lerp, rng } from '../../src/lib.js';
import { mesh } from '../../ep9/src/props.js';

const DEG = Math.PI / 180, halus = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
// ================================================================ the wing in its own plane: a forward, b outwards. f: 0 spread .. 1 folded
const PJ = [.22, .30, .24], SD = [[14, 80], [-24, -78], [16, 86]]; // three bones: length; angle turned back from “straight out”, spread and folded
export function tulangSayap(f) { let a = .10, b = .08; const P = [[a, b]]; PJ.forEach((l, i) => { const q = lerp(SD[i][0], SD[i][1], f) * DEG; a -= Math.sin(q) * l; b += Math.cos(q) * l; P.push([a, b]); }); return P; } // shoulder, elbow, wrist, tip of the hand
const di = (A, B, u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
// feathers: { a, b root, q angle back from outwards, L length, w width, h height over the wing, jenis }
export function buluSayap(f) {
  const [S, E, W, T] = tulangSayap(f), R = [], add = (r, q0, q1, L, w, h, jenis, i) => R.push({ a: r[0], b: r[1], q: lerp(q0, q1, f) * DEG, L, w, h, jenis, i });
  for (let i = 0; i < 9; i++) { const u = i / 8; add(di(W, T, u), lerp(80, 20, u ** .85), lerp(91, 85, u), lerp(.42, .78, u ** .8), lerp(.105, .078, u), .002 * i, 'primer', i); }
  for (let i = 0; i < 8; i++) { const u = i / 8; add(di(E, W, u), lerp(94, 82, u), lerp(94, 90, u), lerp(.36, .42, u), .10, -.002 * (8 - i), 'sekunder', i); }
  for (let i = 0; i < 3; i++) { const u = i / 3; add(di(S, E, u), 97, 95, .33 + .02 * i, .11, -.018 - .002 * (3 - i), 'tersier', i); }
  for (let i = 0; i < 8; i++) { const u = i / 7; add(di(W, T, u), lerp(80, 26, u), lerp(91, 86, u), lerp(.21, .26, u), .072, .014, 'litup', i); }
  for (let i = 0; i < 9; i++) { const u = i / 8; add(u < .4 ? di(S, E, u / .4) : di(E, W, (u - .4) / .6), lerp(97, 82, u), 93, .20, .088, .016, 'litup', i + 8); }
  for (let i = 0; i < 13; i++) { const u = i / 12, r = u < .3 ? di(S, E, u / .3) : u < .68 ? di(E, W, (u - .3) / .38) : di(W, T, (u - .68) / .32); add([r[0] + .025, r[1]], lerp(98, 40, u), 93, .115, .080, .030, 'kecil', i); }
  for (let i = 0; i < 11; i++) { const u = i / 10, r = u < .3 ? di(S, E, u / .3) : u < .68 ? di(E, W, (u - .3) / .38) : di(W, T, (u - .68) / .32); add([r[0] + .02, r[1]], lerp(98, 42, u), 93, .19, .095, -.028, 'bawah', i); } // the lining under the wing
  return R;
}
export const ekorBulu = sp => [-3.5, -2.5, -1.5, -.5, .5, 1.5, 2.5, 3.5].map((k, i) => ({ a: -.40, b: k * .012, q: (90 - k * 5.6 * sp) * DEG, L: lerp(.30, .66, (Math.abs(k) / 3.5) ** 2.2), w: .085, h: -.004 * Math.abs(k), jenis: 'ekor', i }));
// the outline of one feather, root to tip and back: [a, b][]
const TEPI = [[0, .22], [.55, .5], [.86, .40], [1, 0], [.88, -.34], [.5, -.5], [0, -.22]];
export const garisBulu = q => { const c = Math.cos(q.q), s = Math.sin(q.q); return TEPI.map(([u, v]) => { const l = u * q.L, w = v * q.w; return [q.a - s * l + c * w, q.b + c * l + s * w]; }); };
// how a flat wing bends when it beats: A1 at the shoulder, A2 at the tip (radians). Returns (a, b, h, side) -> [x, y, z]
export function lengkung(A1, A2) {
  const n = 36, d = 1.8 / n, Y = [0], Z = [0], Q = [A1]; for (let i = 1; i <= n; i++) { const q = lerp(A1, A2, halus(.22, 1.05, i * d)); Q.push(q); Y.push(Y[i - 1] + Math.sin(q) * d); Z.push(Z[i - 1] + Math.cos(q) * d); }
  return (a, b, h, sisi) => { const u = clamp(b / d, 0, n - .001), i = Math.floor(u), k = u - i, q = lerp(Q[i], Q[i + 1], k); return [a, .045 + lerp(Y[i], Y[i + 1], k) + h * Math.cos(q), sisi * (lerp(Z[i], Z[i + 1], k) - h * Math.sin(q))]; };
}
const WR = { primer: [0x27305a, 0x323d6e], sekunder: [0x2b376a, 0x36447c], tersier: [0x2f4488, 0x385098], litup: [0x2f56a8, 0x3a66bf], kecil: [0x3f72d0, 0x4a80de], bawah: [0xe6d8c4, 0xd6c6b0], ekor: [0x27305a, 0x35407a] };
const TRI = (() => { const s0 = [0, 0, 1], s1 = [.55, 0, 1], tp = [1, 0, 0], T = []; for (const k of [1, -1]) { const e = [[0, .22 * k, 0], [.55, .5 * k, 0], [.86, .38 * k, 0]]; T.push([s0, e[0], e[1]], [s0, e[1], s1], [s1, e[1], e[2]], [s1, e[2], tp]); } return T; })();
function geoBulu(n) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 72), 3)); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 72), 3)); return q; }
function warnaBulu(q, L, seed) { const K = q.attributes.color.array, c = new THREE.Color(), r = rng(seed); let k = 0; L.forEach((b, i) => { const w = WR[b.jenis][i % 2], t = .92 + .16 * r(); TRI.forEach((_, j) => { c.setHex(w).multiplyScalar(t * (j < 4 ? 1.10 : .90) * (j % 4 > 1 ? 1.12 : 1)); for (let v = 0; v < 3; v++) { K[k++] = c.r; K[k++] = c.g; K[k++] = c.b; } }); }); }
function isiBulu(q, L, f3, sisi) { const P = q.attributes.position.array; let k = 0; for (const b of L) { const c = Math.cos(b.q), s = Math.sin(b.q); for (const T of TRI) for (const [u, v, r] of T) { const l = u * b.L, w = v * b.w, o = f3(b.a - s * l + c * w, Math.max(0, b.b + c * l + s * w), b.h + r * .010, sisi); P[k++] = o[0]; P[k++] = o[1]; P[k++] = o[2]; } } q.attributes.position.needsUpdate = true; q.computeVertexNormals(); }

// ================================================================ a body from rings along x. sec: [x, height of the centre, half height, half width]; warna(x, angle, j, i) -> hex
export function lofX(sec, n, warna, seed = 1, goyang = .04) {
  const P = [], K = [], c = new THREE.Color(), r = rng(seed), G = sec.map(([x, y, a, b]) => [...Array(n)].map((_, i) => { const q = (i + .5) / n * 2 * Math.PI, k = 1 + (r() - .5) * goyang; return [x, y + Math.sin(q) * a * k, Math.cos(q) * b * k]; }));
  const t3 = (a, b, d, j, i) => { const ang = Math.atan2((a[1] + b[1] + d[1]) / 3 - lerp(sec[j][1], sec[j + 1][1], .5), (a[2] + b[2] + d[2]) / 3); c.setHex(warna((a[0] + b[0] + d[0]) / 3, ang, j, i)).multiplyScalar(.95 + r() * .10); for (const v of [a, b, d]) { P.push(...v); K.push(c.r, c.g, c.b); } };
  for (let j = 0; j < sec.length - 1; j++) for (let i = 0; i < n; i++) { const h = (i + 1) % n, a = G[j][i], b = G[j][h], d = G[j + 1][i], e = G[j + 1][h]; if ((i + j) % 2) { t3(a, b, d, j, i); t3(b, e, d, j, i); } else { t3(a, e, d, j, i); t3(a, b, e, j, i); } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); q.computeVertexNormals(); return q;
}
export const BADAN = [[-.47, .02, .030, .030], [-.36, .010, .075, .070], [-.20, -.005, .130, .120], [-.02, -.015, .168, .158], [.14, -.010, .165, .155], [.27, .018, .134, .128], [.37, .050, .132, .128], [.47, .062, .120, .116], [.55, .056, .078, .076], [.60, .048, .034, .034]];
// ================================================================ about 1.1 long, faces +X, wings along Z. set({ A1, A2 bend of the wings, f folded 0..1, ekor 0..1 spread of the tail })
export function burungLayang(o = {}) {
  const g = new THREE.Group(), b = g.b = new THREE.Group(), mt = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: o.sinar ?? 0x10142c, fog: false }); g.add(b); g.mt = mt;
  b.add(mesh(lofX(BADAN, 12, (x, q) => { const s = Math.sin(q); if (x > .50 && s > -.2) return 0xd8683a; if (x > .30) return s > -.02 ? 0x2c4f9e : 0xe07a42; if (x > .23 && s < .1) return 0x2a3f7c; return s > .12 ? 0x3260ba : s > -.18 ? 0x2c4f9e : 0xfbecd2; }, 3), mt));
  const pr = mesh(new THREE.ConeGeometry(.036, .13, 5).rotateZ(-Math.PI / 2), M(0x2a2430, { fog: false }), .655, .040, 0); b.add(pr); for (const s of [-1, 1]) b.add(mesh(new THREE.IcosahedronGeometry(.027, 1), M(0x120e18, { fog: false }), .490, .088, s * .104), mesh(new THREE.IcosahedronGeometry(.009, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), .503, .100, s * .124));
  const L0 = buluSayap(0), E0 = ekorBulu(1); g.w = [-1, 1].map(s => { const q = geoBulu(L0.length); warnaBulu(q, L0, 5); const m = mesh(q, mt); m.frustumCulled = false; m.s = s; b.add(m); return m; }); const qe = geoBulu(E0.length); warnaBulu(qe, E0, 9); const me = mesh(qe, mt); me.frustumCulled = false; b.add(me);
  g.set = ({ A1 = .1, A2 = .05, f = 0, ekor = .7 } = {}) => { const L = buluSayap(f), k = halus(.25, 1, f), F = lengkung(lerp(A1, -.55, k), lerp(A2, -.75, k)); g.w.forEach(m => isiBulu(m.geometry, L, F, m.s)); isiBulu(qe, ekorBulu(ekor), (x, z, h) => [x, .02 + h + (x + .40) * .10, z], 1); { // ekorBulu keeps b signed: fill again without the clamp of the wings
      const P = qe.attributes.position.array; let n = 0; for (const q of ekorBulu(ekor)) { const c = Math.cos(q.q), s = Math.sin(q.q); for (const T of TRI) for (const [u, v, r] of T) { const l = u * q.L, w = v * q.w; P[n++] = q.a - s * l + c * w; P[n++] = .02 + q.h + r * .01 - l * .06; P[n++] = q.b + c * l + s * w; } } qe.computeVertexNormals(); } };
  // a beat: ph phase, amp how wide, f folded; the tip follows the shoulder a little later
  g.kepak = (ph, amp, f = 0, ekor = .7) => { g.set({ A1: .12 + amp * Math.sin(ph), A2: .02 + 1.15 * amp * Math.sin(ph - .85), f, ekor }); b.position.y = -.06 * amp * Math.sin(ph); };
  g.kepak(0, 0); g.traverse(q => { if (q.isMesh) q.castShadow = true; }); return g;
}
// ================================================================ lines of a swimmer's stretched arms over the spread wings (babak 9), in the space of the bird. set(0..1 how far they are drawn, opacity)
export function garisPerenang(A1, A2) {
  const g = new THREE.Group(), F = lengkung(A1, A2), [S, E, W, T] = tulangSayap(0), H = .17, mt = new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, fog: false, depthTest: false }), m2 = new THREE.MeshBasicMaterial({ color: 0x7fd8ff, transparent: true, fog: false, depthTest: false, blending: THREE.AdditiveBlending }); g.L = [];
  const gr = (P, a, b, s, tertutup = false) => { const c = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(...F(x, Math.abs(y), H, y < 0 ? -s : s))), tertutup, 'centripetal'); for (const [r, m] of [[.0125, mt], [.032, m2]]) { const q = new THREE.TubeGeometry(c, 64, r, 6, tertutup), k = mesh(q, m); k.frustumCulled = false; k.renderOrder = 30; k.n = q.index.count; k.a = a; k.b = b; g.add(k); g.L.push(k); } };
  for (const s of [-1, 1]) { gr([[.34, .10], [.26, .20], [.20, .32], [.24, .50], [.285, .66], [.23, .86], [.16, 1.02], [.06, 1.22], [-.05, 1.37]], 0, .8, s); // upper edge of the arm, then the hand
    gr([[-.62, .19], [-.36, .22], [-.12, .22], [-.045, .27], [.0, .42], [.06, .60], [.07, .80], [.02, .98], [-.06, 1.12]], .05, .8, s); // chest, lower edge of the arm
    for (const [p0, p1] of [[[-.05, 1.37], [-.13, 1.47]], [[-.03, 1.28], [-.15, 1.41]], [[-.06, 1.21], [-.18, 1.32]], [[-.08, 1.14], [-.17, 1.22]]]) gr([p0, [lerp(p0[0], p1[0], .5) + .01, lerp(p0[1], p1[1], .5) + .01], p1], .74, 1, s); gr([[.05, 1.0], [-.03, 1.03], [-.12, 1.02]], .72, .95, s); }
  gr([...Array(14)].map((_, i) => { const q = i / 14 * 2 * Math.PI; return [.56 + .235 * Math.cos(q), .185 * Math.sin(q)]; }), 0, .35, 1, true);
  g.set = (k, op = 1) => { g.visible = op > .01; mt.opacity = op; m2.opacity = .30 * op; g.L.forEach(q => { q.geometry.setDrawRange(0, Math.floor(q.n / 36 * clamp((k - q.a) / (q.b - q.a))) * 36); }); }; g.set(1); return g;
}
