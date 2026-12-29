// The family of EP31: ayah, his wife, nenek, the eldest and adik. The rigged body of the series with new clothes; no face is modelled.
import { THREE, M, jitter, lerp } from '../../src/lib.js';
import { makeChar, PRESETS } from '../../src/char.js';
import { mesh, cyl } from '../../ep9/src/props.js';

export const BAJU_AYAH = { sleeve: 0x2f8f86, cuff: 0x237068 };
const polos = c => [c, c, c];
Object.assign(PRESETS, {
  ayah31: { baju: BAJU_AYAH.sleeve, kain: ['#7d2228', '#3b0d10', '#e2b06a'], cap: 'songkok' },
  sulung31: { baju: 0x4f8fe4, kain: polos('#38406e'), cap: 'kopiah' },
  adik31: { baju: 0xffcc40, kain: polos('#f5b52e'), cap: 'kopiah' },
});
const SANDAL = 0x1e1a1a;
const kakiAyam = c => c.root.traverse(o => { if (o.isMesh && o.material.color?.getHex() === SANDAL) o.visible = false; });
const topi = c => c.head.children[c.head.children.length - 1];
const rambut = (seed, col = 0x2a1d15) => { const q = mesh(jitter(new THREE.SphereGeometry(.395, 11, 6, 0, Math.PI * 2, 0, Math.PI / 1.9).rotateY(.37), .035, seed), M(col), 0, .05, -.035); q.rotation.x = -.38; return q; };

export function ayah(songkok = false, sandal = false) {
  const c = makeChar('ayah31'); if (!sandal) kakiAyam(c);
  c.hips.add(mesh(new THREE.CylinderGeometry(.37, .415, .44, 10), M(BAJU_AYAH.sleeve), 0, -.03, 0));
  if (!songkok) { topi(c).visible = false; c.head.add(rambut(6)); }
  return c;
}
export function budak(pre, s, sandal = false) { // two children: 'sulung31' and 'adik31'
  const c = makeChar(pre); if (!sandal) kakiAyam(c); topi(c).visible = false; c.head.add(rambut(pre === 'adik31' ? 11 : 8, 0x241812));
  if (pre === 'adik31') { // a tuft of hair that never lies flat: he is recognised by it in every scene
    for (const [x, z, r] of [[0, -.02, .1], [.07, .05, -.5], [-.06, .03, .6]]) { const q = mesh(new THREE.ConeGeometry(.055, .24, 4), M(0x241812), x, .5, z); q.rotation.z = r; c.head.add(q); }
    c.head.scale.setScalar(1.18);
  } else c.head.scale.setScalar(1.06);
  c.root.scale.setScalar(s); return c;
}
// long dress and headscarf over the rigged body. duduk: a lap instead of the standing skirt; simpuh: sitting on the prayer mat
export function wanita(dress, veil, bentuk = 'tegak') {
  PRESETS.wanita31 = { baju: dress, kain: polos('#444444'), cap: 'kopiah' };
  const c = makeChar('wanita31'), dr = M(dress), v = M(veil, { side: THREE.DoubleSide }); c.legs.l.hip.visible = c.legs.r.hip.visible = false; c.hips.children[0].visible = false;
  c.head.children.slice(1).forEach(q => { q.visible = false; }); c.spine.children.filter(q => q.isMesh).slice(2).forEach(q => { q.visible = false; });
  if (bentuk === 'tegak') c.hips.add(mesh(jitter(new THREE.CylinderGeometry(.37, .6, 1.0, 11, 3), .03, 5), dr, 0, -.5, 0));
  if (bentuk === 'duduk') { const a = mesh(jitter(new THREE.CylinderGeometry(.36, .37, .9, 9, 2).scale(1.12, 1, .68), .03, 7), dr, 0, -.05, .3); a.rotation.x = Math.PI / 2; c.hips.add(a, mesh(jitter(new THREE.CylinderGeometry(.36, .46, .56, 9, 2), .03, 8), dr, 0, -.34, .62), mesh(new THREE.IcosahedronGeometry(.38, 1), dr, 0, -.02, 0)); }
  if (bentuk === 'simpuh') { const a = mesh(jitter(new THREE.SphereGeometry(.62, 11, 6, 0, 7, 0, 1.75), .04, 9), dr, 0, -.36, .1); a.scale.set(1.05, .78, 1.12); c.hips.add(a); }
  const hd = mesh(jitter(new THREE.IcosahedronGeometry(.43, 1), .02, 4), v, 0, .03, -.1); hd.scale.set(1, 1.07, .98);
  const jt = mesh(jitter(new THREE.LatheGeometry([[.4, .1], [.425, -.1], [.45, -.3], [.53, -.56]].map(q => new THREE.Vector2(...q)), 11, .95, Math.PI * 2 - 1.9), .02, 12), v, 0, 0, -.07); c.head.add(hd, jt);
  const cp = mesh(jitter(new THREE.LatheGeometry([[.6, .1], [.575, .26], [.53, .46], [.46, .62], [.36, .76], [.3, .92], [.31, 1.06]].map(q => new THREE.Vector2(...q)), 13), .025, 9), v); cp.scale.z = .84; cp.position.z = -.02; c.spine.add(cp); return c;
}
export const isteri = bentuk => wanita(0x8a4a78, 0xf0a0b0, bentuk);
export const nenek = (bentuk, telekung = false) => { const c = telekung ? wanita(0xe9e6f4, 0xf6f3fb, bentuk) : wanita(0x5f8f5a, 0xf3e4c4, bentuk); c.root.scale.setScalar(.93); return c; };
export function tongkat() { // origin at the grip
  const s = new THREE.Group(), w = M(0x8a5230); s.add(cyl(.034, .026, 1.2, w, 0, -.6, 0, 6)); const k = mesh(new THREE.TorusGeometry(.095, .034, 5, 8, Math.PI), w, 0, 0, .095); k.rotation.y = Math.PI / 2; s.add(k); return s;
}
// ---------------------------------------------------------------- poses
export const DUDUK = { hipY: .64, spineX: .14, lFoot: [.17, -.56, .46], rFoot: [-.17, -.56, .46], lLegPole: [.2, .3, 1], rLegPole: [-.2, .3, 1], lHand: [.25, .3, .55], rHand: [-.25, .3, .55], lPole: [1, -.6, -.3], rPole: [-1, -.6, -.3] };
const _t = new THREE.Vector3();
// put hands on points of the world: capai(c, pose, { l, r })
export function capai(c, pose, { l, r }) {
  c.setPose(pose); c.root.updateMatrixWorld(true); const q = { ...pose };
  if (l) q.lHand = c.spine.worldToLocal(_t.copy(l)).toArray(); if (r) q.rHand = c.spine.worldToLocal(_t.copy(r)).toArray(); c.setPose(q); c.root.updateMatrixWorld(true);
}
export const campur = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
