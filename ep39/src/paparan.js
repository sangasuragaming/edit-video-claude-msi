// The thread of EP39: one numeric display. Two cells of seven faceted bars that hang in the sky: 10 · 9 · 8 · 7, then — —, and at the end 3 · 2 · 1 in a warm colour.
import { THREE, clamp, lerp, p, eo, eback, glow } from '../../src/lib.js';

const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' };
const LET = { a: [0, 1, 0], g: [0, 0, 0], d: [0, -1, 0], f: [-.5, .5, 1], b: [.5, .5, 1], e: [-.5, -.5, 1], c: [.5, -.5, 1] };
const bar = () => { const L = .47, T = .135, s = new THREE.Shape([[-L, 0], [-L + T, T], [L - T, T], [L, 0], [L - T, -T], [-L + T, -T]].map(q => new THREE.Vector2(...q))); const g = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelThickness: .05, bevelSize: .035, bevelOffset: -.035, bevelSegments: 1 }); g.translate(0, 0, -.08); return g; };
const susun = s => s.length === 2 ? { x: [-.80, .80], a: [1, 1] } : { x: [-.80, s === '1' ? -.42 : 0], a: [0, 1] };
export function paparan() {
  const g = new THREE.Group(), B = bar(), C = new THREE.Color(), D = new THREE.Color();
  g.sel = [0, 1].map(() => { const c = new THREE.Group(); c.b = {}; for (const k in LET) { const m = new THREE.Mesh(B, new THREE.MeshLambertMaterial({ color: 0x20285e, flatShading: true, transparent: true, fog: false })); m.position.set(LET[k][0], LET[k][1], 0); m.rotation.z = LET[k][2] ? Math.PI / 2 : 0; m.userData.noCast = true; c.add(m); c.b[k] = m; } g.add(c); return c; });
  const hl = (s, o) => { const q = glow(0xffffff, s); q.material.fog = false; q.position.z = o; q.renderOrder = -2; g.add(q); return q; }; g.h = [hl(6.4, -.7), hl(3.6, -.6)];
  // K: [time, what it shows, colour, brightness][]; hantu: how much of the dark bars can be seen
  g.set = (t, K, hantu = 1, malap = 1) => {
    let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const [T, s1, c1, h1] = K[i], [, s0, c0, h0] = K[i - 1] ?? K[i], k = K[i - 1] ? eo(p(t, T, T + .20)) : 1, P0 = susun(s0), P1 = susun(s1), z0 = s0.padStart(2, ' '), z1 = s1.padStart(2, ' '); C.setHex(c0).lerp(D.setHex(c1), k); const h = lerp(h0, h1, k) * malap; let n = 0;
    g.sel.forEach((c, j) => { c.position.x = lerp(P0.x[j], P1.x[j], P0.a[j] * P1.a[j] ? k : 1); const a = lerp(P0.a[j], P1.a[j], k); for (const q in LET) { const m = c.b[q], v = lerp(+SEG[z0[j]].includes(q), +SEG[z1[j]].includes(q), k); n += v; m.material.emissive.copy(C).multiplyScalar(.06 + 1.05 * v * h); m.material.color.setHex(0x20285e).lerp(C, v * h * .55); m.material.opacity = Math.max(v * clamp(h * 1.4 + .25), .26 * a * hantu); m.visible = m.material.opacity > .01; m.position.z = .10 * v; } });
    g.pukul = 1 + (i ? .16 * (1 - eo(p(t, T, T + .45))) : 0); g.h.forEach((q, j) => { q.material.color.copy(C); q.material.opacity = (j ? .30 : .34) * h * clamp(n / 5, .12, 1) * (1 + .5 * (i ? 1 - p(t, T, T + .5) : 0)); q.position.x = s1.length === 2 ? 0 : lerp(0, 0, k); }); return h;
  };
  return g;
}
// the same digits drawn on a canvas, for the screens of the phones
export function lukisAngka(c, s, x, y, h, warna) {
  const w = h * .5, W = s.length === 2 ? w * 1.6 : 0; c.lineCap = 'round'; c.lineWidth = h * .115; c.strokeStyle = warna; [...s].forEach((q, i) => { const X = x + (s.length === 2 ? (i ? .8 : -.8) * w : s === '1' ? -.4 * w : 0); for (const k of SEG[q]) { const [a, b, v] = LET[k], cx = X + a * w, cy = y - b * h / 2, e = v ? h * .5 * .36 : w * .36; c.beginPath(); v ? (c.moveTo(cx, cy - e), c.lineTo(cx, cy + e)) : (c.moveTo(cx - e, cy), c.lineTo(cx + e, cy)); c.stroke(); } }); void W;
}
void eback;
