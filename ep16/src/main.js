// Tadabbur Surah Az-Zumar 53 — EP16 Masjid Saujana Impian
// One night, one road: the person who turns away from the gate in babak 1 walks back in through it in babak 9. Seen from behind or from the side; no face is modelled.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, vis, rng, camera, lights, glow, canvasTex, skyBg, palm, tree, box, el, fx, rise, M, rain } from '../../src/lib.js';
import { STAND, walk, blend } from '../../src/char.js';
import { CAPTIONS, SCENES, DURATION } from './captions.js';
import { A1, A2, A3 } from './ayat.js';
import * as HD from '../../ep7/src/hand.js';
import { layers, chip, title, V, bez, msiMosque, basic, panel, aim, pin } from '../../ep8/src/kit.js';
import { mesh, shadows } from '../../ep9/src/props.js';
import { rm1 } from '../../ep13/src/benda.js';
import * as O from './benda.js';
const { mix, makeHand } = HD, BAJU = { sleeve: O.BAJU, cuff: 0x5f7ba0, sleeveAt: -.42, skin: 0xf1c29a };

const at = (k, word, n = 0) => { const q = CAPTIONS.filter(c => c.k === k).flatMap(c => c.w).filter(w => w[2].toLowerCase().replace('“', '').startsWith(word.toLowerCase())); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n][0]; };
const end = (k, word, n = 0) => CAPTIONS.filter(c => c.k === k).flatMap(c => c.w).filter(w => w[2].toLowerCase().startsWith(word.toLowerCase()))[n][1];
const st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
const B = [0, 0, st(2) - .65, st(3) - .55, st(4) - .3, st(5) - .45, st(6) - .5, st(7) - .55, st(8) - .6, st(9) - .7, DURATION + 1];
const GEL = end(5, 'pendosa') + 1.15, RAK = B[9] + 2.75, TAB = RAK + 1.95; // dark screen of babak 5; shoe rack and tabung of babak 9
export const CUE = { B, tarik: end(1, 'benci') + .15, luar: at(1, 'Dia') - .1, pusing: at(1, 'dosanya') + .3, henti: B[5] + .7, luntur: end(5, 'pendosa') + .05, gelap: GEL, seru: at(5, 'wahai', 1) - .05, naik: at(6, 'Ia') - .3, reda: B[8] + .3, pintu: B[9] + .75, rak: RAK, letak: RAK + 1.0, tab: TAB, rm: at(9, 'RM1') + .1, qr: at(9, 'untuk') + .25 };
window.CUE = CUE;
const A = '../../assets/img/', canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
const IMG = {}, loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; });
const cam = camera(40);
const view = (x, c = cam) => { c.position.set(x[0], x[1], x[2]); c.fov = x[6]; c.updateProjectionMatrix(); c.lookAt(x[3], x[4], x[5]); c.updateMatrixWorld(true); };
const place = (h, sz, f, q, node, off, pt) => { h.root.visible = true; h.root.scale.setScalar(sz); aim(h, f, q); pin(h, node, off, pt); };
const mixA = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), F = {};
const noCast = sc => sc.traverse(q => { if (q.isMesh && (q.material.transparent || q.userData.noCast)) { q.castShadow = false; } });

// ---------------------------------------------------------------- babak 1, first shot: a hand that almost touches the gate
const LANGIT = [0x0a1238, 0x1b2a68, 0x54508c];
function buildTangan() {
  const s = F.h = { sc: new THREE.Scene() }, sc = s.sc; sc.add(skyBg(...LANGIT, { vig: .5 }).mesh); sc.add(O.bintang(120, 9)); s.L = lights(sc, { sky: 0x93a0e8, ground: 0x4a3a40, hemi: .8, dirCol: 0xffc680, dirI: 2.6, dir: [-2.4, 3.5, -3.2] }); s.f = new THREE.DirectionalLight(0xffd2b0, 1.5); s.f.position.set(2, 3, 6); sc.add(s.f); sc.fog = new THREE.Fog(0x2a2f66, 14, 60);
  const k = O.masjid(); k.g.children.forEach(q => { q.visible = q === k.m || q.isSprite || (q.isMesh && q.geometry.type === 'PlaneGeometry') || q.type === 'Group' && q.position.z < -2; }); k.g.position.set(-.3, -2.6, -6.5); sc.add(k.g, mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), M(0x35604e), 0, -2.65, -30));
  const iron = M(0x2c6a52, { emissive: 0x06201a }), gold = M(0xe3ad3e, { emissive: 0x4a2c04 }); s.bar = new THREE.Group(); sc.add(s.bar); for (let i = -4; i <= 4; i++) s.bar.add(box(.15, 9, .15, iron, i * .82, 0, 0), box(.27, .16, .27, gold, i * .82, 2.95, 0)); for (const y of [3.4, -1.4]) s.bar.add(box(9, .24, .2, iron, 0, y, 0)); for (let i = -4; i < 4; i++) { const q = mesh(new THREE.TorusGeometry(.27, .05, 5, 10), gold, (i + .5) * .82, 3.82, 0); s.bar.add(q); } s.bar.add(box(9, .14, .2, iron, 0, 4.2, 0));
  s.r = makeHand({ ...BAJU, mirror: true }); sc.add(s.r.root); shadows(sc, s.L.dir, 5, 2048); noCast(sc);
  s.draw = t => { const T = CUE.tarik, reach = eio(p(t, -1.9, 2.6)), near = eio(p(t, 2.7, T)), bk = eio(p(t, T, T + .95)), sh = .016 * Math.sin(t * 13) * vis(t, 2.4, T + .4, .8, .4);
    const REACH = { c: [[.12, .22, .16], [.08, .2, .14], [.14, .24, .16], [.22, .3, .2]], thd: HD.TH.open, sp: .09 }, CURL = { c: [[.7, .95, .6], [.75, 1.0, .6], [.8, 1.0, .6], [.85, 1.0, .6]], thd: HD.CUP.thd, sp: .02 };
    s.r.pose(mix(REACH, CURL, eio(p(t, T - .05, T + .55)))); const at_ = V(lerp(1.5, .16, reach) + sh, lerp(.3, 1.75, reach), lerp(2.6, .62, reach) - .3 * near).lerp(V(1.0, .55, 2.5), bk); place(s.r, .92, [-.2, .86, -.46 + .2 * bk], [.12, -.45, -.88], s.r.fingers[1].c, V(0, .22, 0), at_);
    view(mixA([.25, 1.7, 7.4, .05, 1.35, -.4, 40], [.1, 1.65, 6.7, .05, 1.35, -.4, 40], p(t, 0, CUE.luar))); return [[sc, cam]]; };
}
// ---------------------------------------------------------------- the night outside: the gate, the road, the rain. Babak 1 (second shot) to 9 (first shot)
const TUNDUK = { ...STAND, spineX: .14, neckX: .46, lHand: [.4, -.1, .1], rHand: [-.4, -.1, .1] }, ZJ = 41, KM = 2.2;
function buildMalam() {
  const s = F.j = { sc: new THREE.Scene() }, sc = s.sc; s.bg = skyBg(...LANGIT, { vig: .35 }); sc.add(s.bg.mesh); sc.fog = new THREE.Fog(0x2c3370, 16, 88); s.star = O.bintang(260); sc.add(s.star);
  s.L = lights(sc, { sky: 0x93a4f0, ground: 0x3a4050, hemi: 1.15, dirCol: 0xa9baff, dirI: 1.1, dir: [5, 9, 4] }); s.pts = [0, 1].map(() => { const q = new THREE.PointLight(0xffb860, 0, 9.6, 1.1); sc.add(q); return q; }); s.pm = new THREE.PointLight(0xffc070, 60, 34, 1.4); sc.add(s.pm);
  sc.add(mesh(new THREE.PlaneGeometry(260, 300).rotateX(-Math.PI / 2), M(0x356650), 0, -.06, 30)); s.k = O.masjid(); s.r = O.jalan(); s.x = O.jalanX(KM); s.c = O.orang(); sc.add(s.k.g, s.r, s.x.g, s.c.root); shadows(sc, s.L.dir, 9, 2048); noCast(sc); s.L.dir.shadow.camera.far = 60; sc.add(s.L.dir.target);
  s.hj = rain(620, [-5, 5, -.1, 8.5, -8, 8], 7, { len: .42, speed: 8.5, slant: .05, opacity: .5, color: 0xc4d4ff }); sc.add(s.hj); s.rh = O.rahmat(); sc.add(s.rh.g); s.by = O.bayang(); sc.add(s.by);
  // o: { k: mosque z, x: side road, r: long road, gate, wet: rain 0..1 }
  s.base = (o, f) => { s.k.g.visible = o.k !== undefined; s.k.g.position.set(o.kx || 0, 0, o.k || 0); s.k.gate(o.gate ?? .1); s.pm.position.set(o.kx || 0, 3.4, (o.k || 0) - 6); s.pm.intensity = s.k.g.visible ? 26 : 0; s.r.visible = !!o.r; s.x.g.visible = !!o.x; s.x.d.visible = o.x === 2; s.rh.g.visible = false; s.by.visible = false; s.hj.visible = (o.wet || 0) > .01; s.hj.material.opacity = .5 * (o.wet || 0); s.hj.position.set(f.x, 0, f.z); if (s.hj.visible) s.hj.userData.update(o.t); s.star.position.copy(f); s.star.userData.m.opacity = (1 - .85 * (o.wet || 0)) * (o.star ?? .9); s.star.visible = o.star !== 0;
    const near = [...O.LZ.keys()].sort((a, b) => Math.abs(O.LZ[a] - f.z) - Math.abs(O.LZ[b] - f.z)); s.pts.forEach((q, i) => { const n = near[i], sd = n % 2 ? 1 : -1; if (o.r) { q.position.set(-sd * 1.45, 3.6, O.LZ[n]); q.intensity = 15; } else { q.position.set((o.x === 2 ? -6.5 - 5.2 * Math.max(0, Math.round((-6.5 - f.x) / 5.2)) : 0) + i * .01, 3.4, o.x === 2 ? KM - 1.3 : 1.2); q.intensity = i ? 0 : 13; } });
    s.L.hemi.intensity = 1.15 * (o.amb ?? 1); s.L.dir.position.set(f.x + 5, 9, f.z + 4); s.L.dir.target.position.copy(f); };
  s.orang = (P, x, z, ry) => { s.c.root.position.set(x, .03, z); s.c.root.rotation.y = ry; s.c.setPose(P); };
  const GC = [2.5, 2.15, 8.4, -.15, 1.85, -1.5, 40]; // the gate in babak 1 and again in babak 9
  s.draw1 = t => { const T = CUE.luar, P0 = CUE.pusing, dn = eio(p(t, T + .1, T + .95)), tn = eio(p(t, P0, P0 + .8)), go = Math.max(0, t - P0 - .55), g = clamp(go / .4); let P = blend(STAND, TUNDUK, dn); P.spineX += .008 * Math.sin(t * 1.7); if (go > 0) P = blend(P, { ...walk(go, 1.1), neckX: .4, spineX: .12 }, g); const x = .1 - 1.15 * (go - .2 * g * (2 - g));
    const f = V(x, 0, 1.15); s.base({ t, k: 0, x: 1 }, f); s.orang(P, x, 1.15 + .3 * tn, Math.PI + tn * Math.PI / 2); view(mixA(GC, [2.3, 2.1, 8.7, -.45, 1.8, -1.5, 40], eio(p(t, T, B[2])))); return [[sc, cam]]; };
  // babak 2: he walks in profile; the lit mosque behind him sinks into the distance
  s.draw2 = t => { const u = t - B[2], x = -7.2 - 1.2 * u, z = KM + .1, f = V(x, 0, z), q = eio(p(t, B[2] - .8, B[3] + .3)), kz = lerp(-9, -62, q); s.base({ t, k: kz, kx: x + 1.35 + .085 * -kz, x: 2 }, f); s.orang({ ...walk(u + 3, 1.15), neckX: .38, spineX: .12 }, x, z, -Math.PI / 2); view([x + .55, 1.75, z + 7.6, x + .45, 1.85, 0, 40]); return [[sc, cam]]; };
  // babak 3-5: behind him on the long road into the dark; the rain starts softly in babak 4, he stops in babak 5
  const zAt = t => { const T = CUE.henti, v = .98, d = .9; const a = Math.min(t, T - d) - B[3], b = clamp((t - T + d) / d); return 27 + v * (a + d * (b - b * b / 2)); }, wet = t => .75 * eio(p(t, st(4) - .1, st(4) + 3.5)) + .25 * eio(p(t, B[5], B[5] + 1.2));
  s.draw3 = t => { const T = CUE.henti, z = zAt(t), f = V(0, 0, z), w = 1 - eio(p(t, T - .7, T + .15)); s.base({ t, r: 1, wet: wet(t), amb: .92 }, f); s.orang(blend({ ...TUNDUK, spineX: .1 + .008 * Math.sin(t * 1.7), neckX: lerp(.42, .3, eio(p(t, T + .4, T + 1.6))) }, { ...walk(t - B[3], .95), neckX: .36, spineX: .1 }, w), 0, z, 0); const u = eio(p(t, B[5] - .1, B[5] + 1.4)); view(mixA([.5, 2.55, z - 6.9, .1, 2.35, z + 2, 40], [.35, 2.0, z - 5.9, .05, 1.95, z + 2, 40], u)); return [[sc, cam]]; };
  // babak 6: from above. The shadow at his feet keeps its size; the glowing rain fills the whole village
  const ZA = 51;
  s.draw6 = t => { const N = CUE.naik, up = eio(p(t, N - .4, at(6, 'daripada') + .3)), h = lerp(6.0, 31, up), R = lerp(1.2, 30, eio(p(t, at(6, 'Tetapi') - 1.2, at(6, 'daripada')))), k = eio(p(t, B[6], B[6] + .8)), f = V(0, 0, ZA); s.base({ t, r: 1, star: 0, amb: lerp(.95, 1.5, eio(p(t, at(6, 'Tetapi') - .8, at(6, 'luas')))) }, f); sc.fog.near = 60; sc.fog.far = 200; s.rh.g.position.copy(f); s.rh.set(t, R, .35 * k + .65 * eio(p(t, at(6, 'Tetapi') - 1.2, at(6, 'lebih')))); s.by.visible = true; s.by.position.set(0, .12, ZA + .5); s.orang({ ...TUNDUK, neckX: .3 }, 0, ZA, 0); view([0, h, ZA - lerp(5.6, 12, up), 0, lerp(.7, 0, up), ZA + lerp(.2, 1.5, up), 40]); const r = [[sc, cam]]; return r; };
  // babak 7-8: he turns round to the light of the mosque and walks to it; the rain stops
  const Z7 = 47, GO = B[8] + .2, z8 = t => { const g = Math.max(0, t - GO), b = clamp(g / .5); return Z7 - 1.3 * (g - .25 * b * (2 - b)); };
  s.draw7 = t => { const tn = eio(p(t, B[7] + .5, B[7] + 2.4)), z = z8(t), go = Math.max(0, t - GO), w = clamp(go / .5), rd = 1 - eio(p(t, CUE.reda, CUE.reda + 2.6)), u = eio(p(t, B[8] - .3, B[8] + 2.2)), kz = lerp(8, 17, p(t, B[8], B[9])); const f = V(-.55, 0, z); s.base({ t, r: 1, k: kz, wet: rd, amb: lerp(1, 1.15, u) }, f); s.r.children.forEach(q => { q.visible = q.position.z > kz + 4; });
    s.orang(blend({ ...STAND, neckX: lerp(.36, .02, tn), spineX: .03 + .008 * Math.sin(t * 1.7) }, walk(go, 1.2), w), -.55, z, lerp(Math.PI / 2, Math.PI, tn)); view(mixA([.35, 1.75, z + 9.2, .25, 3.5, z, 40], [.45, 2.1, z + 6.6, .1, 2.35, z, 40], u)); return [[sc, cam]]; };
  // babak 9: the gate of babak 1, and this time he goes in
  s.draw9 = t => { const u = t - B[9], O_ = CUE.pintu, op = eio(p(t, O_, O_ + 1.0)), z = 2.75 - 1.75 * u + .75 * eio(p(t, O_ - .15, O_ + .75)), f = V(0, 0, z), h = vis(t, O_ - .4, O_ + .9, .35, .4); let P = walk(u, 1.6); if (h > 0) P = blend(P, { ...P, rHand: [-.2, .42, .62], rPole: [-1, -.6, -.4], lHand: [.2, .42, .62], lPole: [1, -.6, -.4] }, h); s.base({ t, k: 0, x: 1, gate: lerp(.1, 1, op) }, f); s.orang(P, 0, z, Math.PI); view(mixA(GC, [1.5, 2.2, 7.4, .0, 2.05, -3, 40], eio(p(t, B[9], RAK)))); return [[sc, cam]]; };
}
// ---------------------------------------------------------------- babak 9: shoes on the rack, then RM1 into the tabung
function buildRak() {
  const s = F.r = { sc: new THREE.Scene() }, sc = s.sc; sc.add(skyBg(...LANGIT, { vig: .4 }).mesh); s.L = lights(sc, { sky: 0xb0b8f0, ground: 0x6a5040, hemi: 1.1, dirCol: 0xffd090, dirI: 2.5, dir: [-2, 4.5, 8] });
  const a = [0xd8c6a4, 0xc6b491].map(c => M(c)); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) sc.add(box(1.2, .1, 1.2, a[(i + j) % 2], -4.8 + i * 1.2, -.05, -1.5 + j * 1.2)); const w = M(0xf0c98d), tr = M(0xfff3dc), tq = M(0x5aa3a0); sc.add(box(14, 9, .3, w, 0, 4.5, -1.1), box(14, .5, .4, tr, 0, .25, -1.05), box(14, .5, .36, tq, 0, 4.35, -1.02), box(14, .12, .42, M(0xe3ad3e), 0, 4.66, -1.02), box(14, .12, .42, M(0xe3ad3e), 0, 4.04, -1.02));
  for (const x of [-1.3, 1.3]) sc.add(box(1.5, 2.6, .2, tr, x, 6.4, -.98), box(1.2, 2.3, .24, basic(0xffdf94), x, 6.4, -.97), box(.07, 2.3, .3, tr, x, 6.4, -.96), box(1.2, .07, .3, tr, x, 6.4, -.96)); sc.add(O.gl(0xffc060, 8, 0, 6.3, -.3, .4));
  s.rk = O.rak(); sc.add(s.rk.g); s.sd = O.sandal(0x1e1a1a, 0x4a4a55); s.sd.rotation.y = Math.PI; sc.add(s.sd); s.h = makeHand({ ...BAJU, sleeveAt: -.34 }); sc.add(s.h.root); shadows(sc, s.L.dir, 6, 2048); noCast(sc);
  s.draw = t => { const D = CUE.letak, sl = s.rk.slot, inn = eio(p(t, RAK - .35, D)), out = eio(p(t, D + .22, D + 1.0)), q = V(1.5, .9, 3.0).multiplyScalar(1 - inn).add(sl); q.y += .12 * (1 - p(t, D - .15, D)); s.sd.position.copy(q); s.h.pose(mix(HD.PINCH, HD.HALF, eio(p(t, D + .02, D + .3)))); place(s.h, .62, [-.42, -.1, -.9], [-.1, -.98, .1], s.h.fingers[1].c, V(0, .1, .1), q.clone().add(V(.02, .22, .3)).add(V(1.6, .9, 3.2).multiplyScalar(out))); view(mixA([.55, 2.6, 7.2, .3, 1.95, 0, 40], [.5, 2.35, 6.3, .35, 1.8, 0, 40], p(t, RAK, TAB))); return [[sc, cam]]; };
}
const CLIP = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); renderer.localClippingEnabled = true;
function buildMasjid() {
  const s = F.m = { sc: new THREE.Scene() }, sc = s.sc; s.bg = skyBg(...LANGIT, { midPos: .52, vig: .4 }); sc.add(s.bg.mesh); sc.fog = new THREE.Fog(0x2c3370, 30, 120); s.L = lights(sc, { sky: 0xa8b4f4, ground: 0x5a5060, hemi: 1.05, dirCol: 0xffcf90, dirI: 1.9, dir: [-5, 8.5, 9] });
  sc.add(mesh(new THREE.PlaneGeometry(240, 320).rotateX(-Math.PI / 2), M(0x356650), 0, -.08, -20)); for (let i = 0; i < 18; i++) sc.add(box(2.1, .08, .86, M(i % 2 ? 0xe0dad0 : 0xcfc8c0), 0, -.05, 1.6 + i * .9)); s.mosque = msiMosque(); s.mosque.position.set(0, 0, -1.6); s.mosque.traverse(q => { if (q.isMesh) { q.material = q.material.clone(); q.material.emissive.copy(q.material.color).multiplyScalar(.18); } }); sc.add(s.mosque);
  s.mdoor = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * .3, .3, 1.46); g.add(box(.3, .85, .05, M(0x6a3f24), -sd * .15, .42, 0), box(.05, .12, .07, M(0xe3ad3e), -sd * .25, .42, .02)); s.mosque.add(g); return g; }); s.mosque.add(mesh(new THREE.PlaneGeometry(.6, .85), basic(0xffe6a0), 0, .725, 1.43)); s.mgl = glow(0xffd070, 2.4); s.mgl.position.set(0, .75, 1.9); s.mosque.add(s.mgl);
  for (const [x, z, i] of [[-4.2, -1, 0], [4.3, -.6, 1], [-4.0, 2.2, 2], [4.2, 2.4, 3], [-7, -5, 1], [7, -5, 0]]) { const q = i % 2 ? palm(500 + i, 1.35) : tree(500 + i, 1.3); q.position.set(x, 0, z); sc.add(q); } const r = rng(17); for (let i = 0; i < 16; i++) { const q = i % 3 ? tree(600 + i, 1.4 + r() * .6, 0x4a8a5a) : palm(600 + i, 1.7); q.position.set((i % 2 ? 1 : -1) * (6 + r() * 9), 0, -6 + i * 1.1); sc.add(q); } sc.add(O.bintang(200, 12), O.gl(0xffc060, 11, 0, 2.4, 1.2, .45));
  const logo = canvasTex(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#3b2391'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.fillText('TABUNG', w / 2, 120); const im = IMG.logo, iw = 440, ih = iw * im.height / im.width; g.drawImage(im, (w - iw) / 2, 160, iw, ih); g.fillStyle = '#2f9a45'; g.font = '800 64px Poppins'; g.fillText('INFAQ', w / 2, 470); }), green = M(0x2f9a45), gd = M(0xe3ad3e, { emissive: 0x3a2000 }); s.tab = new THREE.Group(); s.tab.add(box(1.3, 1.5, 1.0, green, 0, .75, 0), mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshLambertMaterial({ map: logo }), 0, .78, .505), box(1.4, .12, 1.1, gd, 0, 1.52, 0), box(1.4, .1, 1.1, gd, 0, .05, 0), box(.7, .04, .14, M(0x111111), 0, 1.59, 0)); s.tab.position.set(-.6, 0, 4.2); s.tab.rotation.y = .12; sc.add(s.tab);
  s.nt = rm1(); s.h = makeHand({ ...BAJU, sleeveAt: -.28 }); sc.add(s.nt, s.h.root); s.flow = [...Array(34)].map((_, i) => { const g = glow(i % 2 ? 0xfff0a0 : 0xb8ffc0, .4); g.material.fog = false; sc.add(g); return g; }); s.dg = glow(0xffd070, 5); s.dg.position.set(0, 3.5, -1.4); sc.add(s.dg);
  shadows(sc, s.L.dir, 6, 2048); noCast(sc); s.L.dir.target.position.set(0, .5, 3); sc.add(s.L.dir.target);
  s.draw = t => {
    const D = CUE.rm, up = eio(p(t, D + .35, D + 2.0)); view(mixA([.1, 2.35, 10.6, .0, 1.95, 4.0, 40], [0, 4.3, 15.4, 0, 1.75, 1.4, 40], up));
    const top = V(0, 1.6, 0); s.tab.updateMatrixWorld(true); s.tab.localToWorld(top); const hv = eio(p(t, D - 1.4, D - .3)), dn = eio(p(t, D - .28, D + .12)), out = eio(p(t, D + .4, D + 1.2)), nt = top.clone().add(V(lerp(1.9, 0, hv), lerp(1.35, .78, hv) - .62 * dn, .0)); s.h.pose(mix(HD.PINCH, HD.HALF, eio(p(t, D + .15, D + .4)))); place(s.h, .86, [-.74, -.5, -.42], [-.45, -.35, -.8], s.h.fingers[0].c, V(0, .12, .13), nt.clone().add(V(.2 + out * 3.4, .54 + out * .9, .05))); s.h.root.visible = hv > 0;
    const fall = eio(p(t, D + .1, D + .5)); s.nt.visible = hv > 0 && fall < 1; s.nt.position.copy(nt).add(V(0, -.85 * fall, 0)); s.nt.rotation.set(0, .12, .06 * (1 - dn)); s.nt.material.forEach(m => { m.clippingPlanes = [CLIP]; }); CLIP.constant = -(top.y - .02);
    const fl = vis(t, D + .4, 1e9, .3), P = bez(top, V(1.8, 5.2, 2.2), V(0, 3.4, -1.4)); s.flow.forEach((g, i) => { const ph = (i / 34 + (t - D) * .5) % 1; g.visible = fl > 0; if (!g.visible) return; g.position.copy(P(ph < 0 ? 0 : ph)); g.material.opacity = fl * Math.sin(ph * Math.PI); }); const lit = lerp(.45, 1, eo(p(t, D + .4, D + 1.3))), o = eio(p(t, D + .4, D + 1.4)); s.dg.material.opacity = lerp(.35, .85, lit); s.dg.scale.setScalar(lerp(5, 6.5, lit)); s.mdoor[0].rotation.y = -o * 1.7; s.mdoor[1].rotation.y = o * 1.7; s.mgl.material.opacity = .4 + .5 * o; for (const q of s.mosque.userData.wins) q.material.emissive.setRGB(.9 * lit, .65 * lit, .2 * lit); return [[sc, cam]];
  };
}

// ======================================================================
// On-screen text (wording of the storyboard)
const scenes = [], OR = '#ff9a3c';
function addScene(k, draw) { const s = { k, start: B[k], end: B[k + 1], draw }; s.layer = el(layers, '', 'layer'); scenes.push(s); s.update = () => {}; return s; }
const shade = (e, c = '10,12,40') => { e.style.textShadow = `0 4px 0 rgba(${c},.75), 0 0 18px rgba(${c},.55), 0 6px 30px rgba(${c},.9)`; e.style.webkitTextStroke = `8px rgba(${c},.85)`; return e; };
const oren = q => { const u = q.upd; q.upd = t => { u(t); q.e.querySelectorAll('.ay span:not(.no)').forEach(x => { if (x.style.color === 'rgb(255, 200, 69)') x.style.color = OR; }); }; return q; };
const TOP = 336, MINH = 730;
function ayah(k, draw, sura, words, no, hl, mk, size, y0, y1) { // full Arabic from the first frame to the last; only colours change
  const s = addScene(k, draw), top = k === 7 ? 310 : TOP; s.ch = chip(s.layer, sura, top - 86); s.ch.style.fontSize = '40px'; s.pan = oren(panel(s, [[words, no]], top, hl, mk, size)); const e = s.pan.e; Object.assign(e.style, { height: (k === 7 ? 700 : MINH) + 'px', boxSizing: 'border-box', padding: '26px 34px 34px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }); e.querySelector('.mk').style.fontSize = k === 7 ? '54px' : '44px'; e.querySelector('.ay').style.lineHeight = '1.8'; e.querySelector('hr').style.cssText = 'width:80%;margin:16px auto 26px';
  const isi = [...e.children]; s.update = t => { const i0 = k !== 4, o1 = k !== 3, o = (i0 ? vis(t, B[k] + .02, 1e9, .35) : 1) * (o1 ? 1 - p(t, B[k + 1] - .3, B[k + 1] - .02) : 1); fx(e, o, i0 ? (1 - eo(p(t, B[k], B[k] + .5))) * 24 : 0); fx(s.ch, o); s.pan.upd(t); const c = (i0 ? 1 : p(t, B[k], B[k] + .2)) * (o1 ? 1 : 1 - p(t, B[k + 1] - .2, B[k + 1])); isi.forEach(q => { q.style.opacity = c; });
    e.querySelectorAll('.mk > span').forEach((q, i) => { if (mk[i][2] && t >= mk[i][1] - .05) q.style.color = OR; }); }; return s;
}
// babak 5: a word painted on the picture that the rain washes away, column by column
function luntur(s, text, top, size) {
  const c = document.createElement('canvas'), w = 1080, h = 720; c.width = w; c.height = h; Object.assign(c.style, { position: 'absolute', left: 0, top: top + 'px' }); s.layer.appendChild(c); const g = c.getContext('2d'), src = document.createElement('canvas'); src.width = w; src.height = 230; const q = src.getContext('2d'); q.font = `800 ${size}px Poppins`; q.textAlign = 'center'; q.lineJoin = 'round'; q.strokeStyle = 'rgba(12,14,44,.7)'; q.lineWidth = 12; q.strokeText(text, w / 2, 150); q.fillStyle = '#aab2d6'; q.fillText(text, w / 2, 150);
  const r = rng(8), n = w / 4, base = [...Array(28)].map(() => r()), rate = [...Array(n)].map((_, i) => { const x = i / n * 27, a = x | 0, f = x - a; return .35 + .75 * lerp(base[a], base[Math.min(27, a + 1)], f) + .25 * r(); });
  return (k, op) => { c.style.opacity = op; c.style.visibility = op > .001 ? 'visible' : 'hidden'; if (op <= .001) return; g.clearRect(0, 0, w, h); if (k <= 0) { g.globalAlpha = 1; g.drawImage(src, 0, 0); return; } for (let i = 0; i < n; i++) { const u = clamp(k * (1.0 + rate[i])), d = u * u * 330 * rate[i], st_ = 1 + u * u * 1.5 * rate[i]; g.globalAlpha = Math.max(0, 1 - u * 1.02) ** 1.1; g.drawImage(src, i * 4, 0, 4, 230, i * 4, d * .5, 4, 230 * st_); } };
}
function buildText() {
  { const s = addScene(1, t => t < CUE.luar ? F.h.draw(t) : F.j.draw1(t)); s.a = shade(title(s.layer, 'Bukan kerana <em>benci.</em>', 290, 88)); s.b = shade(title(s.layer, 'Dia <em>malu</em> dengan<br>dosanya.', 270, 92)); s.update = t => { fx(s.a, ...rise(t, at(1, 'bukan') - .08, CUE.luar)); fx(s.b, ...rise(t, at(1, 'Dia') - .06, B[2] - .02)); }; }
  { const s = addScene(2, F.j.draw2); s.a = shade(title(s.layer, '<em>Terlalu jauh</em><br>daripada Allah?', 280, 92)); s.update = t => fx(s.a, ...rise(t, at(2, 'terlalu') - .1, B[3] - .02)); }
  ayah(3, F.j.draw3, 'Surah Az-Zumar 39:53', A1, null, [[0, 6, 7, at(3, 'janganlah') - .05]], [['“Katakanlah, wahai <span style="white-space:nowrap">hamba-hamba-Ku</span>', at(3, 'Katakanlah')], ['yang telah melampaui batas terhadap diri sendiri,', at(3, 'yang')], ['janganlah kamu berputus asa', at(3, 'janganlah'), 1], ['daripada rahmat Allah.”', at(3, 'daripada')]], 86);
  ayah(4, F.j.draw3, 'Surah Az-Zumar 39:53', A2, 53, [[0, 4, 4, at(4, 'semua') - .05]], [['“Sesungguhnya Allah mengampunkan', st(4)], ['semua dosa.', at(4, 'semua'), 1], ['Sesungguhnya Dialah Yang Maha Pengampun, Maha Penyayang.”', at(4, 'Sesungguhnya', 1)]], 92);
  { const s = addScene(5, F.j.draw3), T = at(5, 'wahai') - .1; s.a = shade(title(s.layer, 'Bukan', 290, 84)); s.w = luntur(s, '“wahai pendosa”', 370, 104); s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 95% 50% at 50% 48%, #101644 0%, #070a24 70%, #04060f 100%)' }); s.b = el(s.layer, 'WAHAI<br><em>HAMBA-HAMBA-KU</em>', 'title', { top: '800px', left: '0', right: '0', fontSize: '98px', lineHeight: '1.25', whiteSpace: 'nowrap', letterSpacing: '-1px' }); s.b.style.webkitTextStroke = '0'; s.b.style.textShadow = '0 0 60px rgba(255,190,80,.5), 0 6px 26px rgba(0,0,0,.6)';
    s.update = t => { const L = CUE.luntur, Z = B[6]; fx(s.a, ...rise(t, at(5, 'tidak') - .08, L + 1.0)); s.w(p(t, L, L + 1.7), .82 * p(t, T, T + .5)); s.dim.style.opacity = p(t, GEL - .55, GEL); const D = CUE.seru; fx(s.b, vis(t, D, Z - .02, .5, .3), 0, .97 + .05 * eo(p(t, D, Z))); }; }
  { const s = addScene(6, F.j.draw6); s.l = [['Dosa <em>diakui</em>', at(6, 'mengakui') - .1, 250, 78], ['Putus asa <em>dilarang</em>', at(6, 'Tetapi') - .05, 346, 78], ['Rahmat <em>lebih luas</em>', at(6, 'lebih') - .1, 442, 100]].map(([h, a, y, z]) => [shade(title(s.layer, h, y, z)), a]); s.update = t => s.l.forEach(([e, a]) => fx(e, ...rise(t, a, B[7] - .02))); }
  ayah(7, F.j.draw7, 'Surah Az-Zumar 39:54', A3, 54, [[0, 0, 2, at(7, 'kembalilah') - .05]], [['“Kembalilah kepada Tuhanmu…”', at(7, 'kembalilah'), 1]], 88);
  { const s = addScene(8, F.j.draw7); s.a = shade(title(s.layer, 'Dosa apa yang kita mahu<br><em>bawa pulang</em> kepada-Nya,<br><em>dengan harapan?</em>', 262, 66)); s.update = t => fx(s.a, ...rise(t, at(8, 'dosa') - .1, B[9] - .02)); }
  { const s = addScene(9, t => t < RAK ? F.j.draw9(t) : t < TAB ? F.r.draw(t) : F.m.draw(t)); s.t = shade(title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 262, 66)); s.tb = shade(title(s.layer, 'Infaq serendah <em>RM1</em>', 270, 84)); s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.92) 0%, rgba(30,16,80,.86) 55%, rgba(20,60,40,.9) 100%)' }); s.ctaT = el(s.layer, 'Infaq serendah <em>RM1</em><br>Masjid Saujana Impian (MSI)', 'title', { top: '235px', fontSize: '60px' });
    s.qr = el(s.layer, `<img src="${A}qr_phone.png" style="height:780px;display:block">`, '', { position: 'absolute', left: '50%', top: '430px', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,.45))' }); s.qr.dataset.base = 'translateX(-50%)';
    s.acct = el(s.layer, `<div style="font-size:28px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:58px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.15">1209 201 000 4744</div><div style="font-size:28px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>`, 'card', { left: '130px', right: '130px', top: '1235px', padding: '18px 10px', textAlign: 'center' }); s.end = el(s.layer, 'Sedikit dari kita, <em>besar manfaatnya</em><br>untuk rumah Allah.', 'title', { top: '1500px', fontSize: '50px' });
    s.update = t => { const C0 = CUE.qr; fx(s.t, ...rise(t, st(9), at(9, 'infaq') - .2)); fx(s.tb, ...rise(t, at(9, 'infaq') - .1, C0 + .1)); s.dim.style.opacity = vis(t, C0, 999, .45); fx(s.ctaT, ...rise(t, C0 + .1)); fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60); fx(s.acct, ...rise(t, C0 + .6)); fx(s.end, ...rise(t, at(9, 'Sedikit'))); }; }
}

// ======================================================================
// captions, transitions
const capEl = document.getElementById('cap'), fadeEl = document.getElementById('fade'); fadeEl.style.background = '#04060f';
const CAP_OFF = [[at(1, 'bukan') - .1, B[2]], [at(2, 'terlalu') - .05, B[3]], [at(3, 'Katakanlah') - .05, B[5]], [at(5, 'wahai') - .1, GEL], [CUE.seru - .05, B[6]], [at(7, 'kembalilah') - .1, B[8]], [CUE.qr, 999]]; let capIdx = -1; // the title or the ayah panel already shows these words
function updateCaptions(t) {
  let g = -1; for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1], show = cur && !CAP_OFF.some(([a, b]) => t >= a && t < b) && t < cur.e + .7 && t < B[cur.k + 1] - .1 && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0; if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  cur.w.forEach((w, i) => capEl.children[i].classList.toggle('on', t >= w[0] - .03)); capEl.style.transform = `translateY(${(1 - clamp((t - cur.s + .05) / .15)) * 12}px)`;
}
const DIPS = [[CUE.luar, .16], [B[2], .3], [B[3], .4], [B[6], .35], [B[7], .35], [B[9], .35], [RAK, .2], [TAB, .2]]; // babak 3-5 and 7-8 run on without a cut
function renderAt(t) {
  const s = scenes.find(q => t >= q.start && t < q.end) || scenes[scenes.length - 1]; for (const q of scenes) q.layer.style.display = q === s ? 'block' : 'none';
  const j = F.j.sc.fog; j.near = 16; j.far = 88; const list = s.draw(t); s.update(t); const bl = 7 * vis(t, B[3] + .1, B[5] + .5, .5, .8); canvas.style.filter = bl > .05 ? `blur(${bl.toFixed(2)}px)` : 'none'; canvas.style.transform = `scale(${1 + bl * .003})`; renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear();
  list.forEach(([sc, c, side]) => { if (side !== undefined) { renderer.setViewport(side * W / 2, 0, W / 2, H); renderer.setScissor(side * W / 2, 0, W / 2, H); renderer.setScissorTest(true); } renderer.render(sc, c); }); updateCaptions(t);
  fadeEl.style.opacity = Math.max(DIPS.reduce((a, [q, d]) => Math.max(a, 1 - Math.abs(t - q) / d), 0), p(t, DURATION - .5, DURATION));
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسرﷺ'))]); await document.fonts.ready;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; buildTangan(); buildMalam(); buildRak(); buildMasjid(); buildText(); document.querySelectorAll('.ay, .ar, .word').forEach(e => { e.lang = 'ar'; }); /* the page is lang=ms, which makes Amiri swap the Arabic comma */ renderAt(DURATION - 3); renderAt(0);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) window.ready.then(() => {
  const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
});
