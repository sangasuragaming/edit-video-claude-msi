// The rope with three knots, the thread of EP44. It is one tube along one line of points; every knot is a real overhand knot (a long trefoil), so it can be loose, tight, or come undone.
import { THREE, clamp, lerp } from '../../src/lib.js';
import { V, mesh, gl, M } from '../../ep43/src/kit43.js';
const TAU = Math.PI * 2, sm = x => { const u = clamp(x); return u * u * (3 - 2 * u); };
const NT = 70, NK = 96, NB = 22, NE = 40, N = NT + 3 * NK + 2 * NB + NE, S = 12;
export const RT0 = .050, KETAT = .047, LONGGAR = .098, LEPAS = .34; // radius of the rope; size of a tight and of a loose knot; the length a knot gives back

export function tali() {
  const g = new THREE.Group(), P = new Float32Array(N * 3), pos = new Float32Array(N * S * 3), col = new Float32Array(N * S * 3), idx = [];
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
  const WA = new THREE.Color(0xeecb90), WB = new THREE.Color(0xa8763a);
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.BufferAttribute(col, 3)); q.setIndex(idx); q.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * S * 3).fill(.577), 3));
  const mt = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: 0x3a2408 }), m = new THREE.Mesh(q, mt); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; g.add(m); g.mt = mt;
  const put = (i, x, y, z) => { P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; };
  // o: { atas, y: [3], R: [3], e: [3] (1 a knot, 0 a plain piece of rope), ekor, ayun, t, jatuh: null | (i, n) => [u, x, y, z] }
  g.set = o => {
    const dl = RT0 * 1.08, { atas, y, R, e, ekor, ayun = 0, t = 0, jatuh } = o, h = e.map(k => (1 - sm(k)) * LEPAS / 2);
    const ek = (k, atas_) => atas_ ? sm(e[k] * 1.6) : sm(e[k] * 1.6 - .6), sumbu = (yy, kec = -1) => { let x = 0, z = 0; for (let k = 0; k < 3; k++) { if (k === kec) continue; const d = yy - y[k], f = sm(1 - (Math.abs(d) - h[k]) / (7 * R[k])) * ek(k, d > 0); x += 1.8 * R[k] * f; z += (d > 0 ? dl : -dl) * f; } return [x, z]; };
    let i = 0; const garis = (y0, y1, n) => { for (let j = 0; j < n; j++) { const yy = lerp(y0, y1, j / n), [x, z] = sumbu(yy); put(i++, x, yy, z); } };
    for (let k = 0; k < 3; k++) { garis(k ? y[k - 1] - h[k - 1] : atas, y[k] + h[k], k ? NB : NT);
      for (let j = 0; j < NK; j++) { const u = j / NK, a = u * TAU, r = R[k], c = sm(e[k] * 1.6 - .6 * u), K = [r * ((2 + Math.cos(3 * a)) * Math.cos(2 * a) - 1.2), y[k] - r * (2 + Math.cos(3 * a)) * Math.sin(2 * a), r * 1.05 * Math.sin(3 * a) + dl * Math.cos(a / 2)]; const yy = lerp(y[k] + LEPAS * (.5 - u), K[1], c), [x0, z0] = sumbu(yy, k); put(i++, x0 + K[0] * c, yy, z0 + K[2] * c); } }
    const y9 = y[2] - h[2], n9 = i; garis(y9, y9 - ekor, NE);
    for (let j = 0; j < N; j++) { const d = atas - P[j * 3 + 1]; P[j * 3] += ayun * d * d * Math.sin(t * 1.3) + .010 * d * Math.sin(t * .9 + d * 1.4); P[j * 3 + 2] += .6 * ayun * d * d * Math.sin(t * 1.05 + 1); if (j > n9) P[j * 3] += .05 * ((j - n9) / NE) ** 2; }
    if (jatuh) for (let j = 0; j < N; j++) { const [u, x, yy, z] = jatuh(j, N); if (u <= 0) continue; const a = sm(u); P[j * 3] = lerp(P[j * 3], x, a); P[j * 3 + 2] = lerp(P[j * 3 + 2], z, a); P[j * 3 + 1] = lerp(P[j * 3 + 1], yy, u * u); }
    // tube: the frame is carried along the line, the cross-section has three strands that turn
    let nx = 0, ny = 0, nz = 1, sj = 0; for (let j = 0; j < N; j++) { if (j) sj += Math.hypot(P[j * 3] - P[j * 3 - 3], P[j * 3 + 1] - P[j * 3 - 2], P[j * 3 + 2] - P[j * 3 - 1]); const fz = sj * 15; const a = Math.max(0, j - 1) * 3, b = Math.min(N - 1, j + 1) * 3; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; const m_ = Math.hypot(nx, ny, nz) || 1; nx /= m_; ny /= m_; nz /= m_; const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx, hujung = j > N - 4 ? .5 + .5 * (N - 1 - j) / 3 : 1;
      for (let s = 0; s < S; s++) { const w = s / S * TAU, r = RT0 * hujung * (1 + .16 * Math.cos(3 * w - fz)), l_ = (.5 + .5 * Math.cos(3 * w - fz)) ** .7, c = Math.cos(w) * r, v = Math.sin(w) * r, k = (j * S + s) * 3; pos[k] = P[j * 3] + nx * c + bx * v; pos[k + 1] = P[j * 3 + 1] + ny * c + by * v; pos[k + 2] = P[j * 3 + 2] + nz * c + bz * v; col[k] = lerp(WB.r, WA.r, l_); col[k + 1] = lerp(WB.g, WA.g, l_); col[k + 2] = lerp(WB.b, WA.b, l_); } }
    q.attributes.position.needsUpdate = q.attributes.color.needsUpdate = true; return P;
  };
  return g;
}
// a burst of small lights where a knot comes undone. set(u seconds since, at)
export function percik(n = 26, warna = 0xffd070) {
  const g = new THREE.Group(), L = [...Array(n)].map((_, i) => { const a = i * 2.399, k = .35 + .65 * ((i * .618) % 1), m = mesh(new THREE.OctahedronGeometry(.030 * (.5 + .8 * ((i * .37) % 1)), 0), new THREE.MeshBasicMaterial({ color: i % 3 ? warna : 0xfff3cc, fog: false })); m.userData.noCast = true; m.v = [Math.cos(a) * k, Math.sin(a) * k * .9 + .25, .5 * Math.sin(i * 1.7)]; g.add(m); return m; }), h = gl(0xffc860, 1, 0, 0, .1, 0); g.add(h);
  g.set = (u, x, y, z) => { g.visible = u > 0 && u < 1.3; if (!g.visible) return; g.position.set(x, y, z); L.forEach((m, i) => { const s = 1 - Math.exp(-u * 3.2); m.position.set(m.v[0] * s * .85, m.v[1] * s * .85 - .55 * u * u, m.v[2] * s * .8); m.scale.setScalar(Math.max(.001, 1 - u / 1.25)); m.rotation.set(u * 5 + i, u * 4, 0); }); h.scale.setScalar(.6 + 2.4 * clamp(u * 4)); h.material.opacity = .95 * Math.exp(-u * 3.4); }; return g;
}
void M; void V;
