// The orange line of EP43. One line from the first picture to the last: it never breaks, not even where the picture changes.
// It is built in the space of the camera, so between two pictures it can go from its place in one to its place in the other while the pictures dissolve behind it.
// A state is { P: points in the world, R: radius, B: brightness 0..1 of every point }.
import { THREE, clamp, lerp, p, eio, W, H } from '../../src/lib.js';
import { SUARA } from './suara.js';
export const NG = 380, SEG = 6, TAU = Math.PI * 2;
export const had = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return x - Math.floor(x); };
// loudness of the voice at time t, 0..1; voL is the same, smoothed
export const vo = t => { const x = clamp(t * 60, 0, SUARA.length - 1.001), i = Math.floor(x); return lerp(SUARA[i], SUARA[i + 1], x - i); };
export const voL = (t, w = .12) => { let s = 0; for (let i = -4; i <= 4; i++) s += vo(t + i * w / 4); return s / 9; };
// shapes along the line, x = place on the line counted in waves
export const tajam = (x, t, laju = 13) => { const i = Math.floor(x), f = x - i, q = Math.floor(t * laju), k = t * laju - q, h = lerp(had(i, q), had(i, q + 1), k); return (i & 1 ? -1 : 1) * (1 - Math.abs(2 * f - 1)) * (.28 + .72 * h); };
export const lembut = (x, t, v = .55) => .86 * Math.sin(TAU * (x - v * t)) + .14 * Math.sin(TAU * (2.13 * x - v * 1.4 * t) + 1.3);
export const sampul = (u, a, b, w) => { const s = x => { x = clamp(x); return x * x * (3 - 2 * x); }; return s((u - a) / w) * s((b - u) / w); }; // 1 between a and b, soft at both ends
// kuasa > 1: more points at the beginning, for a path that starts near the camera and ends far away
export const lintasan = (pts, n = NG, teg = .5, kuasa = 1) => { const c = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)), false, 'catmullrom', teg); c.arcLengthDivisions = 1200; const o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = c.getPointAt((i / (n - 1)) ** kuasa); o.set([v.x, v.y, v.z], i * 3); } return o; };
export const keadaan = (r = .05) => { const s = { P: new Float32Array(NG * 3), R: new Float32Array(NG).fill(r), B: new Float32Array(NG) }; return s; };
export const isi = (s, f) => { for (let i = 0; i < NG; i++) f(i / (NG - 1), i, s); return s; };
export const letakTitik = (s, i, x, y, z, r, b) => { s.P[i * 3] = x; s.P[i * 3 + 1] = y; s.P[i * 3 + 2] = z; if (r !== undefined) s.R[i] = r; if (b !== undefined) s.B[i] = b; };
export const campurG = (a, b, k, o) => { for (let i = 0; i < NG * 3; i++) o.P[i] = lerp(a.P[i], b.P[i], k); for (let i = 0; i < NG; i++) { o.R[i] = lerp(a.R[i], b.R[i], k); o.B[i] = lerp(a.B[i], b.B[i], k); } return o; };
export const salinG = (a, o) => { o.P.set(a.P); o.R.set(a.R); o.B.set(a.B); return o; };
// from the world into the space of a camera
export const kePandangan = (s, cam, o) => { const m = cam.matrixWorldInverse.elements; for (let i = 0; i < NG; i++) { const x = s.P[i * 3], y = s.P[i * 3 + 1], z = s.P[i * 3 + 2]; o.P[i * 3] = m[0] * x + m[4] * y + m[8] * z + m[12]; o.P[i * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; o.P[i * 3 + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]; } o.R.set(s.R); o.B.set(s.B); return o; };

export function garisBaru() {
  const g = new THREE.Group(); g.matrixAutoUpdate = false; g.userData.noCast = true;
  // the body: six flat sides, lit in the space of the camera so that it looks the same in every picture
  const nv = NG * SEG, pos = new Float32Array(nv * 3), br = new Float32Array(nv), ix = []; for (let i = 0; i < NG - 1; i++) for (let j = 0; j < SEG; j++) { const a = i * SEG + j, b = i * SEG + (j + 1) % SEG; ix.push(a, a + SEG, b, b, a + SEG, b + SEG); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(pos, 3)); q.setAttribute('b', new THREE.BufferAttribute(br, 1)); q.setIndex(ix);
  const UT = { terang: { value: 1 }, malap: { value: 0 } };
  const badan = new THREE.Mesh(q, new THREE.ShaderMaterial({ uniforms: UT, side: THREE.DoubleSide, transparent: true, vertexShader: 'attribute float b; varying float vB; varying vec3 vP; void main(){ vB = b; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float terang, malap; varying float vB; varying vec3 vP; void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); if (n.z < 0.) n = -n; float d = dot(n, normalize(vec3(-.35, .80, .55))); vec3 c = mix(vec3(.80, .24, .02), vec3(1., .52, .08), smoothstep(-.35, .35, d)); c = mix(c, vec3(1., .74, .30), smoothstep(.45, .98, d)); c = mix(c, vec3(1., .84, .46), clamp(vB, 0., 1.) * .62); gl_FragColor = vec4(c * mix(1., .55, malap), 1.); }' })); badan.renderOrder = 6; badan.frustumCulled = false; badan.userData.noCast = true;
  // the light around it: soft round spots along the line, evenly spaced as the camera sees them. Where the line folds over itself they are dimmer, so the light never burns out
  const MS = 900, gp = new Float32Array(MS * 12), ge = new Float32Array(MS * 8), gb = new Float32Array(MS * 4), gi = [], SP = new Float32Array(MS * 5); for (let i = 0; i < MS; i++) { const o = i * 4; gi.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); ge.set([-1, -1, 1, -1, -1, 1, 1, 1], i * 8); }
  const hq = new THREE.BufferGeometry(); hq.setAttribute('position', new THREE.BufferAttribute(gp, 3)); hq.setAttribute('e', new THREE.BufferAttribute(ge, 2)); hq.setAttribute('b', new THREE.BufferAttribute(gb, 1)); hq.setIndex(gi);
  const UH = { k: { value: .5 } }, halo = new THREE.Mesh(hq, new THREE.ShaderMaterial({ uniforms: UH, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec2 e; attribute float b; varying vec2 vE; varying float vB; void main(){ vE = e; vB = b; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float k; varying vec2 vE; varying float vB; void main(){ float d = max(0., 1. - dot(vE, vE)); gl_FragColor = vec4(vec3(1., .46, .10) * k * d * d * vB, 1.); }' })); halo.frustumCulled = false; halo.renderOrder = 5; halo.userData.noCast = true;
  const cahaya = (s, h, lebar) => {
    let n = 0, sisa = 0; for (let i = 0; i < NG - 1 && n < MS; i++) { const o = i * 3, z0 = -s.P[o + 2], z1 = -s.P[o + 5]; if (z0 < .12 || z1 < .12) continue; const x0 = s.P[o] / z0, y0 = s.P[o + 1] / z0, x1 = s.P[o + 3] / z1, y1 = s.P[o + 4] / z1, L = Math.hypot(x1 - x0, y1 - y0), rg = (s.R[i] + s.R[i + 1]) * .5 * lebar * (1 + .25 * (s.B[i] + s.B[i + 1])), st = .4 * rg / ((z0 + z1) / 2); if (Math.max(Math.abs(x0), Math.abs(y0)) > 1.4) { sisa = 0; continue; }
      let d = sisa; for (; d < L && n < MS; d += st) { const u = d / L, z = lerp(z0, z1, u), q = n++ * 5; SP[q] = lerp(x0, x1, u); SP[q + 1] = lerp(y0, y1, u); SP[q + 2] = z; SP[q + 3] = rg / z; SP[q + 4] = lerp(s.B[i], s.B[i + 1], u); } sisa = Math.max(0, d - L); }
    for (let i = 0; i < n; i++) { const q = i * 5, x = SP[q], y = SP[q + 1], z = SP[q + 2], w = SP[q + 3]; let c = 0; for (let j = 0; j < n; j++) { const dx = (SP[j * 5] - x) / w, dy = (SP[j * 5 + 1] - y) / w, v = 1 - (dx * dx + dy * dy); if (v > 0) c += v * v; }
      const near = Math.max(.12, z - w * z * 1.1), k = (.42 + .95 * SP[q + 4]) * .375 / Math.max(1, c / 2.67); for (let j = 0; j < 4; j++) { gp[(i * 4 + j) * 3] = (x + (j & 1 ? w : -w)) * near; gp[(i * 4 + j) * 3 + 1] = (y + (j > 1 ? w : -w)) * near; gp[(i * 4 + j) * 3 + 2] = -near; gb[i * 4 + j] = k; } }
    hq.setDrawRange(0, n * 6); hq.attributes.position.needsUpdate = hq.attributes.b.needsUpdate = true; UH.k.value = h;
  };
  g.add(badan, halo); g.halo = halo; g.badan = badan;
  const T = new THREE.Vector3(), N = new THREE.Vector3(), Bn = new THREE.Vector3(), T0 = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), S = new THREE.Vector3(), cs = [...Array(SEG)].map((_, j) => [Math.cos((j + .5) / SEG * TAU), Math.sin((j + .5) / SEG * TAU)]);
  // s: a state in the space of the camera; h: strength of the light; lebar: width of the light
  g.set = (s, h = .5, lebar = 5.6) => {
    N.set(0, 0, 1);
    for (let i = 0; i < NG; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(NG - 1, i + 1); a.fromArray(s.P, i0 * 3); b.fromArray(s.P, i * 3); c.fromArray(s.P, i1 * 3); T.subVectors(c, a); if (T.lengthSq() < 1e-12) T.copy(T0); T.normalize();
      // the side stays turned to the camera as far as it can: no twist between two pictures
      S.set(-b.x, -b.y, -b.z).normalize(); N.copy(S).addScaledVector(T, -S.dot(T)); if (N.lengthSq() < 1e-4) N.set(0, 1, 0).addScaledVector(T, -T.y); N.normalize(); Bn.crossVectors(T, N).normalize();
      // corners keep their thickness
      let m = 1; if (i && i < NG - 1) { a.subVectors(b, a).normalize(); c.sub(b).normalize(); m = Math.min(1.7, 1 / Math.max(.35, Math.sqrt(.5 + .5 * a.dot(c)))); } T0.copy(T);
      const r = s.R[i], wb = s.B[i]; for (let j = 0; j < SEG; j++) { const [x, y] = cs[j], o = (i * SEG + j) * 3; pos[o] = b.x + r * (x * m * Bn.x + y * N.x); pos[o + 1] = b.y + r * (x * m * Bn.y + y * N.y); pos[o + 2] = b.z + r * (x * m * Bn.z + y * N.z); br[i * SEG + j] = wb; }
    }
    q.attributes.position.needsUpdate = q.attributes.b.needsUpdate = true; cahaya(s, h, lebar);
  };
  g.tempat = cam => { g.matrix.copy(cam.matrixWorld); g.matrixWorldNeedsUpdate = true; }; // stand in front of this camera, inside its scene
  return g;
}
void p; void eio; void W; void H;
