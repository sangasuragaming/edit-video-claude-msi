// The hero of EP7: a rigged low-poly hand. Fingers point +Y, palm faces +Z, thumb on +X (mirror flips it).
// Pose = { c: [index, middle, ring, pinky], th, sp, ve }; a finger is 0..1 (open..fist) or [mcp, pip, dip] radians.
import { THREE, M, lerp, clamp, jitter } from '../../src/lib.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const FIST = [1.5, 1.72, 1.15], REST = [.1, .14, .08];
const TH = { // thumb segment directions: open, over a fist, hovering/pinch, flat along the palm
  open: [[.72, .62, .32], [.5, .86, .1], [.34, .94, .02]],
  fist: [[.3, .62, .72], [-.52, .55, .66], [-.98, .1, .02]],
  pinch: [[.25, .7, .66], [-.12, .82, .56], [-.2, .92, .34]],
  flat: [[.45, .88, .1], [.1, .99, .1], [0, 1, .05]],
};
function loft(sec, n = 12) { // sec: [y, halfW, halfD, zOff][]
  const pos = [], idx = [];
  sec.forEach(([y, w, d, z = 0]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(Math.sign(c) * Math.abs(c) ** .72 * w, y, z + Math.sign(s) * Math.abs(s) ** .8 * d); } });
  for (let k = 0; k < sec.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
  const top = sec.length * n, L = sec[sec.length - 1], F = sec[0]; pos.push(0, L[0] + .02, L[3] || 0, 0, F[0], F[3] || 0);
  for (let i = 0; i < n; i++) { const a = (sec.length - 1) * n + i, b = (sec.length - 1) * n + (i + 1) % n; idx.push(a, top, b, i, (i + 1) % n, top + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function seg(r0, r1, len, mat) { // phalanx: tapered prism with rounded joint
  const g = new THREE.Group(), c = new THREE.CylinderGeometry(r1, r0, len, 8); c.translate(0, len / 2, 0);
  const j = new THREE.Mesh(new THREE.IcosahedronGeometry(r0 * .93, 2), mat); g.add(new THREE.Mesh(c, mat), j); return g;
}
const F = [ // x, y, segment lengths, radius
  [.345, .95, [.46, .29, .2], .14], [.115, 1.0, [.5, .33, .22], .147], [-.115, .97, [.47, .31, .21], .14], [-.335, .88, [.37, .24, .18], .122]];

export function makeHand(o = {}) {
  const root = new THREE.Group(), flip = new THREE.Group(); root.add(flip); if (o.mirror) flip.scale.x = -1;
  const skin = M(o.skin ?? 0xeeb98e), nail = M(0xf9d9c2), sl = M(o.sleeve ?? 0xf7f5ef), cuff = M(o.cuff ?? 0xd9d4c6), vein = M(0xd3966f);
  // forearm + sleeve hang below the wrist
  const arm = new THREE.Group(); flip.add(arm);
  arm.add(new THREE.Mesh(loft([[-1.7, .36, .33], [-.9, .34, .29], [-.35, .29, .23], [0, .285, .205], [.1, .27, .19]]), skin));
  const s0 = o.sleeveAt ?? -.95; // baju Melayu sleeve
  arm.add(new THREE.Mesh(loft([[s0 - 6, .95, .85], [s0 - 2, .66, .6], [s0, .5, .45], [s0 + .01, .4, .36]]), sl), new THREE.Mesh(loft([[s0 - .2, .545, .49], [s0 + .03, .525, .47], [s0 + .031, .4, .36]]), cuff));
  const wrist = new THREE.Group(); flip.add(wrist);
  wrist.add(new THREE.Mesh(loft([[-.06, .27, .19], [.1, .36, .2, .01], [.32, .455, .215, .02], [.6, .475, .195, .01], [.86, .475, .165], [1.0, .43, .13], [1.05, .34, .08]]), skin));
  const heel = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 1), skin); heel.position.set(-.22, .34, .08); heel.scale.set(1.05, 1.6, .82); wrist.add(heel);
  // veins and tendons, pushed out of the skin by `ve`
  const veins = new THREE.Group(); flip.add(veins);
  const tube = (pts, r, par) => par.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V(...q))), 14, r, 5), vein));
  tube([[.1, -.95, .29], [.13, -.6, .265], [.05, -.3, .235], [.09, .02, .2]], .021, veins);
  tube([[-.12, -.95, .285], [-.07, -.62, .27], [-.14, -.35, .22], [-.1, .02, .2]], .024, veins);
  tube([[-.07, -.62, .27], [.02, -.45, .25], [.05, -.3, .235]], .016, veins);
  tube([[.3, -.9, .13], [.27, -.5, .13], [.24, -.1, .1]], .02, veins);
  const back = new THREE.Group(); wrist.add(back);
  tube([[0, 0, -.19], [.1, .3, -.2], [.05, .55, -.2], [.23, .85, -.165]], .022, back); tube([[.05, .55, -.2], [0, .85, -.17]], .02, back); tube([[-.1, 0, -.18], [-.12, .4, -.21], [-.24, .85, -.16]], .022, back);
  const fingers = F.map(([x, y, L, r]) => {
    const a = seg(r * 1.06, r, L[0], skin), b = seg(r, r * .92, L[1], skin), c = seg(r * .92, r * .8, L[2], skin);
    a.position.set(x, y, .01); b.position.y = L[0]; c.position.y = L[1]; a.add(b); b.add(c);
    const tip = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .8, 2), skin); tip.position.y = L[2]; c.add(tip);
    const n = new THREE.Mesh(new THREE.BoxGeometry(r * .95, r * 1.15, .03), nail); n.position.set(0, L[2] * .86, -r * .77); n.rotation.x = .06; c.add(n);
    wrist.add(a); return { a, b, c, x };
  });
  const TL = [.4, .33, .24], tr = [.175, .155, .138];
  const th = [0, 1, 2].map(i => { const g = seg(tr[i], tr[Math.min(2, i + 1)] * .97, TL[i], skin); wrist.add(g); return g; });
  const tt = new THREE.Mesh(new THREE.IcosahedronGeometry(.133, 2), skin); tt.position.y = TL[2]; th[2].add(tt);
  const tn = new THREE.Mesh(new THREE.BoxGeometry(.13, .15, .03), nail); tn.position.set(0, TL[2] * .8, 0); th[2].add(tn);
  const mound = new THREE.Mesh(new THREE.IcosahedronGeometry(.21, 1), skin); mound.scale.set(1, 1.35, .85); wrist.add(mound);
  const q = new THREE.Quaternion(), tip = V(0, 0, 0);
  function pose(P) {
    const sp = P.sp ?? .06;
    fingers.forEach((f, i) => {
      const c = P.c[i], A = Array.isArray(c) ? c : [0, 1, 2].map(k => lerp(REST[k], FIST[k], c));
      const open = 1 - clamp(A[0] / 1.2); f.a.rotation.set(A[0], 0, -(1.5 - i) * sp * 1.6 * open, 'ZXY'); f.b.rotation.x = A[1]; f.c.rotation.x = A[2];
    });
    const T = P.thd || TH.open, at = V(.27, .17, .08), d = V(0, 0, 0);
    T.forEach((v, i) => {
      d.set(...v).normalize(); th[i].position.copy(at); th[i].quaternion.setFromUnitVectors(UP, d);
      if (!i) { mound.position.copy(at).addScaledVector(d, .14).add(V(-.03, 0, .01)); mound.quaternion.copy(th[0].quaternion); }
      at.addScaledVector(d, TL[i]);
    });
    tip.copy(at);
    // thumb nail sits on the side away from the fingers
    const D = V(...T[2]).normalize(), out = V(.55, 0, P.nz ?? .3); out.addScaledVector(D, -out.dot(D)).normalize().applyQuaternion(q.copy(th[2].quaternion).invert()); tn.position.set(out.x * .125, TL[2] * .85, out.z * .125); tn.rotation.y = Math.atan2(out.x, out.z);
    const k = P.ve ?? 0; veins.scale.set(1, 1, lerp(.86, 1.05, k)); back.scale.set(1, 1, lerp(.85, 1.04, k)); veins.visible = back.visible = k > .02;
  }
  pose(OPEN);
  return { root, flip, arm, wrist, fingers, th, pose, thumbTip: tip };
}
const arr = c => Array.isArray(c) ? c : [0, 1, 2].map(k => lerp(REST[k], FIST[k], c));
export function mix(a, b, k) { // blend two poses
  return { c: a.c.map((x, i) => arr(x).map((v, j) => lerp(v, arr(b.c[i])[j], k))), thd: a.thd.map((d, i) => d.map((v, j) => lerp(v, b.thd[i][j], k))), sp: lerp(a.sp ?? .06, b.sp ?? .06, k), ve: lerp(a.ve ?? 0, b.ve ?? 0, k) };
}
export const OPEN = { c: [0, 0, 0, 0], thd: TH.open, sp: .1 };
export const RELAX = { c: [.16, .2, .25, .3], thd: TH.open, sp: .07 };
export const CUP = { c: [[.32, .42, .3], [.36, .44, .3], [.38, .44, .3], [.42, .46, .3]], thd: [[.5, .7, .5], [.3, .85, .4], [.1, .95, .3]], sp: .01 };
export const HALF = { c: [.44, .46, .48, .52], thd: TH.pinch, sp: .06 };
export const CLAW = { c: [[.35, .9, .6], [.32, .95, .6], [.36, .95, .6], [.42, .9, .6]], thd: [[.6, .6, .5], [.3, .75, .6], [0, .8, .6]], sp: .16 };
export const GRIP = { c: [1, 1, 1, 1], thd: TH.fist, sp: 0, ve: 0 };
export const TIGHT = { c: [[1.56, 1.8, 1.2], [1.56, 1.8, 1.2], [1.56, 1.8, 1.2], [1.56, 1.8, 1.2]], thd: TH.fist, sp: 0, ve: 1 };
export const POINT = { c: [[.12, .16, .1], [1.25, 1.6, 1.0], [1.4, 1.65, 1.0], [1.45, 1.65, 1.0]], thd: [[.3, .7, .6], [-.35, .7, .6], [-.8, .4, .3]], sp: 0 };
export const PINCH = { c: [[.95, .75, .4], [1.0, .8, .45], [1.15, 1.0, .6], [1.25, 1.1, .6]], thd: [[.3, .66, .62], [.06, .7, .7], [-.05, .72, .68]], sp: .02 };
export const FLAT = { c: [0, 0, 0, 0], thd: TH.flat, sp: 0 };
export { TH };
