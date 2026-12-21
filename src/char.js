// Rigged low-poly character: baju Melayu + kain pelikat + songkok/kopiah.
// Arms and legs are posed with 2-bone IK from hand/foot targets, so every pose is a set of points.
import { THREE, M } from './lib.js';

const DOWN = new THREE.Vector3(0, -1, 0);
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion();

function plaid(base, dark, light) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.globalAlpha = .55; g.fillStyle = dark;
  for (let i = 0; i < 256; i += 64) { g.fillRect(i + 8, 0, 22, 256); g.fillRect(0, i + 8, 256, 22); }
  g.globalAlpha = .8; g.fillStyle = light;
  for (let i = 0; i < 256; i += 64) { g.fillRect(i + 44, 0, 4, 256); g.fillRect(0, i + 44, 256, 4); }
  g.globalAlpha = .35; g.fillStyle = dark;
  for (let i = 0; i < 256; i += 32) { g.fillRect(i + 26, 0, 2, 256); g.fillRect(0, i + 26, 256, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
// cylinder hanging down from its pivot
function limb(rt, rb, h, mat, seg = 8) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(0, -h / 2, 0); return new THREE.Mesh(g, mat);
}

// two-bone IK in the parent space of `a`
function ik2(a, b, la, lb, target, pole) {
  const S = a.position, d = _v.copy(target).sub(S);
  const dist = Math.min(Math.max(d.length(), .02), la + lb - 1e-4); d.normalize();
  const cosA = (la * la + dist * dist - lb * lb) / (2 * la * dist), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const pp = _w.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
  const eDir = new THREE.Vector3().copy(d).multiplyScalar(cosA).addScaledVector(pp, sinA).normalize();
  a.quaternion.setFromUnitVectors(DOWN, eDir);
  const E = new THREE.Vector3().copy(S).addScaledVector(eDir, la);
  const fd = new THREE.Vector3().copy(target).sub(E).normalize().applyQuaternion(_q.copy(a.quaternion).invert());
  b.quaternion.setFromUnitVectors(DOWN, fd);
}

export const PRESETS = {
  main: { baju: 0xf7f5ef, kain: ['#7d2228', '#3b0d10', '#e2b06a'], cap: 'songkok' },
  ustaz: { baju: 0x2f8a5a, kain: ['#2b2f4a', '#12142a', '#c9b98a'], cap: 'songkok', band: true },
  kid: { baju: 0x8fc6f0, kain: ['#2f7a45', '#143a22', '#e6e0a0'], cap: 'kopiah' },
};

export function makeChar(preset = 'main') {
  const C = PRESETS[preset];
  const root = new THREE.Group();
  const kainM = new THREE.MeshLambertMaterial({ map: plaid(...C.kain), flatShading: true });
  const bajuM = M(C.baju), skinM = M(0xf1c29a), sandal = M(0x1e1a1a), hairM = M(0x2a1d15), capM = M(0x161616);
  const hips = new THREE.Group(); hips.position.y = 1.05; root.add(hips);
  const pel = new THREE.Mesh(new THREE.CylinderGeometry(.33, .345, .34, 10), kainM); pel.position.y = -.07; hips.add(pel);
  const legs = {};
  for (const [k, s] of [['l', 1], ['r', -1]]) {
    const hip = new THREE.Group(); hip.position.set(s * .12, 0, 0); hips.add(hip);
    const th = limb(.2, .205, .54, kainM); th.material.map.repeat.set(1, 1); hip.add(th);
    const knee = new THREE.Group(); knee.position.y = -.5; hip.add(knee);
    const sh = limb(.205, .235, .43, kainM); knee.add(sh);
    const foot = new THREE.Group(); foot.position.y = -.48; knee.add(foot);
    const ank = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .1, 6), skinM); ank.position.y = .02; foot.add(ank);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(.19, .05, .34), sandal); sole.position.set(0, -.035, .07); foot.add(sole);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(.15, .07, .28), skinM); ft.position.set(0, .01, .08); foot.add(ft);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(.17, .05, .07), sandal); strap.position.set(0, .04, .12); foot.add(strap);
    legs[k] = { hip, knee, foot };
  }
  const spine = new THREE.Group(); hips.add(spine);
  const tg = new THREE.CylinderGeometry(.3, .38, .95, 8); tg.translate(0, .31, 0);
  const torso = new THREE.Mesh(tg, bajuM); torso.scale.z = .8; spine.add(torso);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.14, .17, .12, 8), bajuM); collar.position.y = .82; spine.add(collar);
  const btnM = M(0xd9a441, { emissive: 0x3a2400 });
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.028, 0), btnM); b.position.set(0, .72 - i * .13, .245 + i * .012); spine.add(b); }
  const plk = new THREE.Mesh(new THREE.BoxGeometry(.07, .36, .02), M(new THREE.Color(C.baju).multiplyScalar(.9).getHex())); plk.position.set(0, .6, .25); spine.add(plk);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(.16, .14, .02), M(new THREE.Color(C.baju).multiplyScalar(.93).getHex())); pocket.position.set(.16, .5, .265); spine.add(pocket);
  const arms = {};
  for (const [k, s] of [['l', 1], ['r', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * .36, .66, 0); spine.add(sh);
    sh.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 1), bajuM));
    sh.add(limb(.105, .09, .4, bajuM, 7));
    const el = new THREE.Group(); el.position.y = -.38; sh.add(el);
    el.add(limb(.09, .085, .3, bajuM, 7));
    const cuff = limb(.088, .088, .04, M(new THREE.Color(C.baju).multiplyScalar(.88).getHex()), 7); cuff.position.y = -.27; el.add(cuff);
    const hand = new THREE.Mesh(new THREE.IcosahedronGeometry(.085, 1), skinM); hand.position.y = -.37; hand.scale.set(1, 1.1, .8); el.add(hand);
    arms[k] = { sh, el, hand };
  }
  const neck = new THREE.Group(); neck.position.y = .8; spine.add(neck);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .12, 7), skinM); nk.position.y = .04; neck.add(nk);
  const head = new THREE.Group(); head.position.y = .38; neck.add(head);
  const hd = new THREE.Mesh(new THREE.IcosahedronGeometry(.37, 3), new THREE.MeshLambertMaterial({ color: 0xf1c29a })); hd.scale.set(1, 1.02, .95); head.add(hd);
  const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 2), hairM); hair.position.set(0, .02, -.06); head.add(hair);
  for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.IcosahedronGeometry(.075, 1), skinM); e.position.set(s * .36, -.02, -.01); e.scale.set(.6, 1, .8); head.add(e); }
  if (C.cap === 'songkok') {
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, .27, 14), capM); sk.position.y = .27; sk.scale.z = .9; sk.rotation.x = -.06; head.add(sk);
    if (C.band) { const bd = new THREE.Mesh(new THREE.CylinderGeometry(.325, .325, .06, 14), M(0xd9a441)); bd.position.y = .19; bd.scale.z = .9; head.add(bd); }
  } else {
    const kp = new THREE.Mesh(new THREE.SphereGeometry(.345, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2.3), M(0xf4f1ea)); kp.position.y = .1; kp.rotation.x = -.1; head.add(kp);
  }

  const P = (a) => new THREE.Vector3(...a);
  function setPose(p) {
    p = { ...STAND, ...p };
    hips.position.set(p.hipX || 0, p.hipY, p.hipZ || 0);
    hips.rotation.set(0, p.hipRY || 0, 0);
    spine.rotation.set(p.spineX || 0, p.spineY || 0, p.spineZ || 0);
    neck.rotation.set(p.neckX || 0, p.neckY || 0, p.neckZ || 0);
    ik2(arms.l.sh, arms.l.el, .38, .37, P(p.lHand), P(p.lPole || [.4, 0, -1]));
    ik2(arms.r.sh, arms.r.el, .38, .37, P(p.rHand), P(p.rPole || [-.4, 0, -1]));
    for (const k of ['l', 'r']) {
      const L = legs[k];
      ik2(L.hip, L.knee, .5, .48, P(p[k + 'Foot']), P(p[k + 'LegPole'] || [0, 0, 1]));
      L.foot.quaternion.copy(L.hip.quaternion).multiply(L.knee.quaternion).invert();
    }
  }
  setPose({});
  return { root, hips, spine, neck, head, arms, legs, setPose };
}

// ---------- poses (hands in spine space, feet in hips space) ----------
export const STAND = { hipY: 1.05, lHand: [.44, -.09, .06], rHand: [-.44, -.09, .06], lFoot: [.13, -.965, .03], rFoot: [-.13, -.965, .03] };
export function blend(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key] ?? STAND[key] ?? 0, y = b[key] ?? STAND[key] ?? 0;
    o[key] = Array.isArray(x) ? x.map((v, i) => v + (y[i] - v) * k) : x + (y - x) * k;
  }
  return o;
}
export function idle(t, ph = 0) {
  const b = Math.sin(t * 1.8 + ph);
  return { hipY: 1.05 + b * .006, spineX: .02 + b * .01, neckX: b * .02, neckY: Math.sin(t * .6 + ph) * .08,
    lHand: [.44, -.09 + b * .01, .06], rHand: [-.44, -.09 + b * .01, .06] };
}
export function walk(t, speed = 1, ph = 0) {
  const w = t * 5.2 * speed + ph, s = Math.sin(w), c = Math.cos(w);
  return {
    hipY: 1.04 + Math.abs(c) * .035, spineX: .06, spineY: s * .06, neckY: -s * .04,
    lFoot: [.13, -.955 + Math.max(0, -c) * .1, s * .3], rFoot: [-.13, -.955 + Math.max(0, c) * .1, -s * .3],
    lHand: [.44, -.06, -s * .28], rHand: [-.44, -.06, s * .28],
  };
}
export const SIT_PENSIVE = { hipY: .64, spineX: .3, neckX: .12, neckZ: .16, neckY: .1,
  lFoot: [.17, -.56, .5], rFoot: [-.17, -.56, .5], lLegPole: [.2, .3, 1], rLegPole: [-.2, .3, 1],
  rHand: [-.07, .84, .38], rPole: [-.6, -.8, .2], lHand: [.24, .1, .5], lPole: [1, .2, -.3] };
export const READ = { spineX: .05, neckX: .32, lHand: [.19, .36, .42], rHand: [-.19, .36, .42], lPole: [1, -1, -.3], rPole: [-1, -1, -.3] };
export const PRESENT = { spineX: -.02, spineZ: .04, neckX: -.1, neckZ: .06, rHand: [-.36, 1.32, .3], rPole: [-1, -.3, -.6], lHand: [.06, .52, .34], lPole: [1, -.6, 0] };
export const DOA = { spineX: .04, neckX: .22, lHand: [.17, .46, .43], rHand: [-.17, .46, .43], lPole: [1, -1, -.4], rPole: [-1, -1, -.4] };
export const HOLD_UMB = { rHand: [-.14, .52, .42], rPole: [-1, -.7, -.2] };
export const SIT_WRITE = { hipY: .64, spineX: .45, neckX: .35,
  lFoot: [.17, -.56, .5], rFoot: [-.17, -.56, .5], lLegPole: [.2, .3, 1], rLegPole: [-.2, .3, 1] };
