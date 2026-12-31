// EP41: the terrace house at night (babak 1, 2, 15, 16 and the beginning of 17): a corridor with the bedroom door at its end, the dining table with the food cover,
// the wall with the prayer mat and the small box, and the front door. Also the four things of babak 3, which are the same things as in the house.
// 1 unit is about 60 cm, the size of the series character. No face is modelled.
import { THREE, M, W, H, box, lerp, clamp, p, eio, rng, glow, canvasTex, jitter } from '../../src/lib.js';
import { V, basic } from '../../ep8/src/kit.js';
import { mesh, cyl, doorLeaf } from '../../ep9/src/props.js';
import { gl } from '../../ep20/src/benda.js';
import { bakar } from '../../ep36/src/benda.js';
import { tudungSaji } from '../../ep31/src/benda.js';
import { sejadah, jamDinding } from '../../ep37/src/benda.js';
import { tabung } from '../../ep28/src/benda.js';

const PI = Math.PI, lathe = (pts, n, m) => mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n), m);
export const tambah = o => ({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, ...o });
export const noC = m => { m.traverse(o => { o.userData.noCast = true; }); return m; };
export const bayang = g => { g.traverse(o => { if (o.isMesh && !o.userData.noCast) o.castShadow = o.receiveShadow = true; }); return g; };

// ================================================================ measures
export const LR = { x0: -1.5, x1: 1.5, z: -6.6 }, HR = 5.0;           // corridor: left, right, end wall; height of the rooms
export const PB = { x: -.34, w: 1.56, h: 3.35, z: -6.6 };             // the bedroom door
export const PD = { x: 0, w: 2.5, h: 3.7, z: 9.6 };                   // the front door
export const MJ = { x: .15, y: 1.30, z: 3.5, w: 2.9, d: 1.75 };       // the dining table
export const X0 = -4.4, X1 = 4.4;                                     // the dining room
export const TS = V(-.42, MJ.y, 3.42), CWN = V(.98, MJ.y, 3.62), SJD = V(3.62, 0, .85), TBG = V(3.72, 1.66, 4.35);

// ================================================================ the four things
// a steam of soft puffs; set(t, k)
export function wap(n, r0, tinggi, seed = 3) {
  const r = rng(seed), g = new THREE.Group(), L = [...Array(n)].map((_, i) => { const q = glow(0xfff2e2, 1, false); q.u = [(i + r() * .5) / n, r(), r()]; q.renderOrder = 7; g.add(q); return q; });
  g.set = (t, k = 1) => { g.visible = k > .01; L.forEach(q => { const [a, b, c] = q.u, y = (a + t * .16) % 1; q.position.set((b - .5) * r0 * 1.4 + r0 * .5 * Math.sin(y * 5.2 + t * .5 + c * 6) * (.3 + y), tinggi * y, (c - .5) * r0); q.scale.setScalar(r0 * (.7 + 1.5 * y)); q.material.opacity = .42 * k * Math.sin(PI * Math.min(1, y * 1.04)) ** .8; }); }; return g;
}
// rice on a plate with two small dishes, under the woven cover. set({ angkat: 0 covered .. 1 lifted, t, wap })
export function hidangan() {
  const g = new THREE.Group(), pt = M(0xfaf6ee, { side: THREE.DoubleSide }), br = M(0x3f6fc0), isi = new THREE.Group();
  isi.add(lathe([[0, .012], [.20, .016], [.27, .035], [.36, .085], [.36, .10], [.26, .05], [0, .035]], 18, pt), mesh(new THREE.TorusGeometry(.355, .012, 5, 22).rotateX(PI / 2), br, 0, .095, 0));
  const ns = mesh(jitter(new THREE.SphereGeometry(.24, 11, 6, 0, 7, 0, PI / 2), .03, 5), M(0xfffaf0, { emissive: 0x3a342c }), 0, .04, 0); ns.scale.y = .95; isi.add(ns);
  for (const [x, z, c, d] of [[-.46, .20, 0xd8582c, 0x9a3414], [.42, .27, 0x5fa84c, 0x3f7f38]]) { isi.add(lathe([[0, .01], [.12, .01], [.17, .06], [.19, .12], [.175, .12], [.15, .06], [0, .04]], 14, pt).translateX(x).translateZ(z)); for (let i = 0; i < 6; i++) { const a = i * 1.05; isi.add(mesh(new THREE.IcosahedronGeometry(.055, 0), M(i % 2 ? c : d), x + Math.cos(a) * .085, .10 + (i % 3) * .015, z + Math.sin(a) * .085)); } }
  isi.scale.set(.84, 1, .84); g.add(bayang(isi)); g.tutup = new THREE.Group(); const t1 = tudungSaji(.78); t1.scale.y = .92; t1.position.y = .30; t1.castShadow = true; const kn = mesh(new THREE.IcosahedronGeometry(.075, 1), M(0xe2402e, { emissive: 0x3a0800 }), 0, .62, 0), rm = mesh(new THREE.TorusGeometry(.775, .026, 5, 26).rotateX(PI / 2), M(0xc98a3a), 0, .02, 0); g.tutup.add(t1, kn, rm); g.add(g.tutup);
  g.wp = wap(16, .26, 1.45, 8); g.wp.position.y = .22; g.add(g.wp); g.kemuncak = V(0, .70, 0);
  g.set = ({ angkat = 0, t = 0, asap = angkat }) => { const e = angkat; g.tutup.position.set(-1.02 * e, .52 * e + .35 * Math.sin(PI * e), .20 * e); g.tutup.rotation.z = .50 * e; g.wp.set(t, asap); }; g.set({}); return g;
}
// the prayer mat over a low wooden stand
export function sejadahSidai() {
  const g = new THREE.Group(), kd = new THREE.Group(), k = M(0x9a6238), k2 = M(0x7c4c2c), tx = sejadah().children[0].material[2].map, w = 1.02, h = 1.62;
  for (const s of [-1, 1]) { kd.add(box(.075, 1.86, .085, k, s * .62, .93, 0), box(.09, .08, .62, k2, s * .62, .04, 0), mesh(new THREE.IcosahedronGeometry(.07, 1), M(0xe3ad3e), s * .62, 1.90, 0)); } const rl = cyl(.045, .045, 1.24, k2, 0, 1.76, 0, 8); rl.rotation.z = PI / 2; kd.add(rl, box(1.2, .06, .06, k2, 0, .28, 0)); g.add(bakar(kd));
  const q = new THREE.PlaneGeometry(w, h, 1, 12), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) + h / 2; P.setXYZ(i, P.getX(i), y, .075 + .028 * Math.sin(y * 4.2 + P.getX(i) * 2)); } q.computeVertexNormals(); g.mt = new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .10 }); const a = mesh(q, g.mt, 0, 1.80 - h, 0); a.castShadow = a.receiveShadow = true; g.add(a);
  const bl = mesh(new THREE.PlaneGeometry(w, .9), M(0x1f7049, { side: THREE.DoubleSide }), 0, 1.35, -.07); g.add(bl); const lp = mesh(new THREE.CylinderGeometry(.078, .078, w, 9, 1, true, 0, PI).rotateZ(PI / 2).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x1f7049, side: THREE.DoubleSide, flatShading: true }), 0, 1.775, 0); g.add(lp);
  const fr = M(0xf1e2b8); for (let i = 0; i < 13; i++) g.add(box(.028, .11, .012, fr, -w / 2 + .04 + i * (w - .08) / 12, 1.80 - h - .05, .075)); return g;
}
export function tabungKecil(IMG) { const g = tabung(IMG); g.scale.setScalar(.40); const o = new THREE.Group(); o.add(bayang(g)); const em = M(0xf0b838, { emissive: 0x4a2a00 }), rm = M(0xd2952a, { emissive: 0x2a1600 }); o.sy = [...Array(3)].map((_, i) => { const c = new THREE.Group(); c.add(mesh(new THREE.CylinderGeometry(.075, .075, .02, 14), rm), mesh(new THREE.CylinderGeometry(.056, .056, .026, 14), em)); c.rotation.x = PI / 2; o.add(c); return c; }); // coins that drop into the slot: jatuh(0..1)
  o.jatuh = k => o.sy.forEach((c, i) => { const u = clamp(k * 3 - i), y = lerp(1.45, .60, u * u); c.visible = u > 0 && u < 1; c.position.set(0, y, 0); c.rotation.z = u * 3; }); o.jatuh(0); return o; }
export function duaCawan() {
  const g = new THREE.Group(), pr = M(0xfff6e6, { side: THREE.DoubleSide }), teh = M(0xb8551c, { emissive: 0x4a1c04 }); g.w = [];
  for (const [x, z, a, c] of [[-.27, .05, .5, 0xe2742e], [.27, -.05, 2.7, 0x2f8f86]]) { const k = new THREE.Group(), jl = M(c); k.add(lathe([[0, 0], [.12, 0], [.21, .035], [.215, .045], [.12, .02], [0, .02]], 16, pr), lathe([[0, .03], [.075, .03], [.105, .06], [.135, .27], [.12, .27], [.092, .07], [0, .06]], 14, pr), mesh(new THREE.CylinderGeometry(.131, .122, .06, 14, 1, true), jl, 0, .20, 0), mesh(new THREE.CircleGeometry(.119, 14).rotateX(-PI / 2), teh, 0, .235, 0)); const h = mesh(new THREE.TorusGeometry(.062, .017, 6, 11, PI * 1.1), pr, .128, .155, 0); h.rotation.z = -PI / 2 - .15; k.add(h); k.rotation.y = a; k.position.set(x, 0, z); g.add(bayang(k)); const w = wap(9, .11, .72, 20 + g.w.length); w.position.set(x, .28, z); g.add(w); g.w.push(w); }
  g.set = (t, k = 1) => g.w.forEach(w => w.set(t, k)); g.set(0); return g;
}
export function senduk() { const g = new THREE.Group(), k = M(0xb47748), a = mesh(new THREE.SphereGeometry(.105, 9, 6), k, 0, .60, .01); a.scale.set(1, 1.35, .38); g.add(cyl(.024, .030, .62, M(0x9a6238), 0, .22, 0, 7), a); return bayang(g); } // held at the origin, the spoon upwards

// ================================================================ a picture frame that hangs on a nail. Local +Z looks into the room; the pivot is the nail
export function bingkai(w, h, tex, col = 0x9a6238) {
  const g = new THREE.Group(), k = M(col), m = .075 * Math.max(w, h) + .03, t = new THREE.Group(), y = -.16 - h / 2; for (const s of [-1, 1]) { t.add(box(m, h + 2 * m, .08, k, s * (w / 2 + m / 2), y, .05), box(w, m, .08, k, 0, y + s * (h / 2 + m / 2), .05)); const l = box(.012, .30 + w * .1, .012, M(0x3a2a2a), s * w * .20, -.06, .02); l.rotation.z = s * 1.02; t.add(l); }
  const em = M(0xe3ad3e, { emissive: 0x2a1a00 }), a = bakar(t); g.add(a, mesh(new THREE.PlaneGeometry(w + .02, h + .02), new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .28 }), 0, y, .035), mesh(new THREE.IcosahedronGeometry(.03, 1), em, 0, .02, .03)); g.tengah = V(0, y, .05); g.m = m; return g;
}

// ================================================================ the chairs of the dining table: the seat looks along +Z
function kerusi() { const g = new THREE.Group(), a = M(0xc98248), b = M(0x93592f), c = M(0x3b8f8c), c2 = M(0x4ca4a0); g.add(box(.84, .08, .78, a, 0, .76, 0), box(.74, .07, .68, c, 0, .83, 0), box(.66, .03, .60, c2, 0, .87, 0)); for (const x of [-1, 1]) { for (const z of [-1, 1]) g.add(box(.085, .76, .085, b, x * .355, .38, z * .32)); g.add(box(.09, .96, .085, a, x * .365, 1.30, -.345), mesh(new THREE.IcosahedronGeometry(.060, 1), M(0xe3ad3e), x * .365, 1.80, -.345)); } g.add(box(.78, .20, .07, a, 0, 1.64, -.345), box(.70, .07, .06, a, 0, 1.08, -.345)); for (const x of [-.21, 0, .21]) g.add(box(.08, .46, .04, b, x, 1.32, -.345)); return bakar(g); }

// ================================================================ light on a floor or in the air: a soft wedge
const BAJI = canvasTex(256, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, half = lerp(.20, .50, v), u = Math.abs(x / w - .5) / half, a = clamp((1 - u) / .28) * (1 - v) ** 1.25; const k = 255 * a * a * (3 - 2 * a), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = k; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); });
export const baji = (w, l, col = 0xffd890) => mesh(new THREE.PlaneGeometry(w, l).translate(0, -l / 2, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: BAJI, color: col, opacity: 0, ...tambah() })); // starts at the origin and runs along +Z

function jubin() { const n = 8, t = canvasTex(1024, 1024, c => { const r = rng(4), s = 128; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? ['#d08f68', '#d69a76'][(i * 3 + j) % 2] : ['#f0dcbc', '#ead2ae'][(i + j * 2) % 2]; c.fillRect(i * s, j * s, s, s); c.fillStyle = `rgba(80,40,60,${.03 + r() * .05})`; c.beginPath(); c.moveTo(i * s, j * s); c.lineTo(i * s + s, j * s); c.lineTo(i * s, j * s + s); c.fill(); c.strokeStyle = 'rgba(86,52,74,.40)'; c.lineWidth = 5; c.strokeRect(i * s, j * s, s, s); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

// ================================================================ the house. potret: textures of the family pictures; set({...}) below
export function rumah(IMG, potret) {
  const g = new THREE.Group(), s = new THREE.Group(), up = M(0x9296da), up2 = M(0x868bd0), jb = M(0x3f9a92), jb2 = M(0x36877f), tr = M(0xf5e6c6), k1 = M(0x9a6238), k2 = M(0x7c4c2c), k3 = M(0xb47748), em = M(0xe3ad3e);
  const D = .24, dz = (x0, x1, z, y0 = 0, y1 = HR, arah = 1) => { if (y0 === 0) { s.add(box(x1 - x0, y1, D, up, (x0 + x1) / 2, y1 / 2, z - arah * D / 2), box(x1 - x0, 1.42, .05, jb, (x0 + x1) / 2, .71, z + arah * .02), box(x1 - x0, .075, .09, tr, (x0 + x1) / 2, 1.45, z + arah * .04), box(x1 - x0, .16, .08, tr, (x0 + x1) / 2, .08, z + arah * .035)); for (let x = x0 + .42; x < x1 - .1; x += .72) s.add(box(.035, 1.20, .06, jb2, x, .78, z + arah * .025)); } else s.add(box(x1 - x0, y1 - y0, D, up, (x0 + x1) / 2, (y0 + y1) / 2, z - arah * D / 2)); };
  const dx = (z0, z1, x, arah) => { s.add(box(D, HR, z1 - z0, up2, x - arah * D / 2, HR / 2, (z0 + z1) / 2), box(.05, 1.42, z1 - z0, jb, x + arah * .02, .71, (z0 + z1) / 2), box(.09, .075, z1 - z0, tr, x + arah * .04, 1.45, (z0 + z1) / 2), box(.08, .16, z1 - z0, tr, x + arah * .035, .08, (z0 + z1) / 2)); for (let z = z0 + .42; z < z1 - .1; z += .72) s.add(box(.06, 1.20, .035, jb2, x + arah * .025, .78, z)); };
  const L = PB.x - PB.w / 2, Q = PB.x + PB.w / 2; dz(LR.x0, L, LR.z); dz(Q, LR.x1, LR.z); dz(L, Q, LR.z, PB.h); dx(LR.z, 0, LR.x0, 1); dx(LR.z, 0, LR.x1, -1); dz(X0, LR.x0, 0); dz(LR.x1, X1, 0); dx(0, PD.z, X0, 1); dx(0, PD.z, X1, -1); s.add(box(LR.x1 - LR.x0 + .5, .5, D, up2, 0, HR - .25, -.12)); for (const x of [LR.x0, LR.x1]) s.add(box(.16, HR - .5, .34, tr, x, (HR - .5) / 2, -.06)); s.add(box(LR.x1 - LR.x0 + .32, .16, .34, tr, 0, HR - .52, -.06));
  for (const x of [L - .07, Q + .07]) s.add(box(.15, PB.h + .08, .34, tr, x, PB.h / 2, LR.z - .08)); s.add(box(PB.w + .44, .16, .36, tr, PB.x, PB.h + .08, LR.z - .08));
  // the wall of the front door
  const a0 = PD.x - PD.w / 2, a1 = PD.x + PD.w / 2; dz(X0, a0, PD.z, 0, HR, -1); dz(a1, X1, PD.z, 0, HR, -1); dz(a0, a1, PD.z, PD.h, HR, -1); for (const x of [a0 - .09, a1 + .09]) s.add(box(.19, PD.h + .1, .38, tr, x, PD.h / 2, PD.z + .06)); s.add(box(PD.w + .56, .20, .40, tr, PD.x, PD.h + .10, PD.z + .06));
  // the bedroom behind the door: a bed, a desk with a lamp, a window
  const kb = M(0x7f88d8), zb = LR.z - 4.2; s.add(box(5, HR, .2, kb, .2, HR / 2, zb), box(.2, HR, 4, M(0x747cc8), -2.2, HR / 2, LR.z - 2.2), box(.2, HR, 4, M(0x747cc8), 2.6, HR / 2, LR.z - 2.2), box(1.7, .5, 2.6, k1, 1.35, .3, zb + 1.5), box(1.6, .28, 2.5, M(0xe8ecff), 1.35, .66, zb + 1.5), box(1.62, .12, 1.7, M(0x3f8fd0), 1.35, .82, zb + 1.95), box(1.1, .22, .55, M(0xffffff), 1.35, .88, zb + .55), box(1.5, .1, .8, k3, -1.2, 1.35, zb + .6), box(.1, 1.3, .7, k2, -1.85, .65, zb + .6), box(.1, 1.3, .7, k2, -.55, .65, zb + .6), box(1.0, .72, .06, M(0xffc845), -1.25, 2.75, zb + .14), box(.86, .58, .07, M(0xe2742e), -1.25, 2.75, zb + .14));
  // dining room: table, sideboard for the small box, wall clock, a plant
  const kt = new THREE.Group(); kt.add(box(MJ.w, .10, MJ.d, k3, 0, MJ.y - .05, 0), box(MJ.w - .3, .16, MJ.d - .3, k2, 0, MJ.y - .18, 0)); for (const x of [-1, 1]) for (const z of [-1, 1]) kt.add(box(.14, MJ.y - .1, .14, k2, x * (MJ.w / 2 - .17), (MJ.y - .1) / 2, z * (MJ.d / 2 - .17))); for (let i = 1; i < 5; i++) kt.add(box(MJ.w - .02, .004, .02, k2, 0, MJ.y + .002, -MJ.d / 2 + i * MJ.d / 5)); kt.position.set(MJ.x, 0, MJ.z); s.add(kt);
  const ln = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#fff3da'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e2742e'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#2f8f86'; for (let i = 0; i < 16; i++) { c.save(); c.translate(32 + i * 30, 34); c.rotate(PI / 4); c.fillRect(-7, -7, 14, 14); c.restore(); c.save(); c.translate(32 + i * 30, h - 34); c.rotate(PI / 4); c.fillRect(-7, -7, 14, 14); c.restore(); } }); const lin = mesh(new THREE.PlaneGeometry(1.95, 1.15).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: ln }), TS.x, MJ.y + .008, TS.z + .02); lin.receiveShadow = true; g.add(lin);
  const al = new THREE.Group(); al.add(box(.80, 1.58, 1.7, k1, 0, .79, 0), box(.90, .08, 1.84, k3, 0, 1.62, 0)); for (const z of [-.42, .42]) al.add(box(.05, 1.25, .74, k3, -.41, .80, z), mesh(new THREE.IcosahedronGeometry(.045, 1), em, -.46, .85, z + (z > 0 ? -.26 : .26))); al.position.set(TBG.x + .22, 0, TBG.z); s.add(al);
  const pb = new THREE.Group(); pb.add(cyl(.17, .12, .30, M(0xd87a4a), 0, .15, 0, 9)); for (let i = 0; i < 10; i++) { const a = i * .7, l = mesh(new THREE.ConeGeometry(.06, .66, 4).translate(0, .33, 0), M(i % 2 ? 0x4a9450 : 0x63b45e), 0, .26, 0); l.rotation.set(Math.cos(a) * .55, 0, Math.sin(a) * .55); pb.add(l); } pb.position.set(TBG.x + .22, 1.66, TBG.z + .62); s.add(pb);
  const kp = box(1.75, .04, 5.2, M(0xa8443a), -.05, .02, -3.3), kp2 = box(1.45, .045, 4.9, M(0xc65a48), -.05, .022, -3.3); s.add(kp, kp2); for (let i = 0; i < 7; i++) { const q = box(.38, .05, .38, M(0xf0c068), -.05, .023, -5.4 + i * .7); q.rotation.y = PI / 4; s.add(q); }
  g.st = bakar(s); g.st.castShadow = false; g.add(g.st); const km = bakar(new THREE.Group().add(kt.clone())); g.add(km); const pg = new THREE.Group(); pg.add(box(X1 - X0 + .5, .1, PD.z, M(0xb9b0e4), 0, HR + .05, PD.z / 2), box(LR.x1 - LR.x0 + .4, .1, -LR.z, M(0xb9b0e4), 0, HR + .05, LR.z / 2), box(5, .1, 4.2, M(0x9aa0e0), .2, HR + .05, LR.z - 2.1), box(5, .1, 4.3, k3, .2, -.05, LR.z - 2.25)); g.add(noC(bakar(pg))); g.children[g.children.length - 1].castShadow = false;
  const tj = jubin(), lt = mesh(new THREE.PlaneGeometry(X1 - X0, PD.z - LR.z).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: tj }), 0, 0, (PD.z + LR.z) / 2); tj.repeat.set((X1 - X0) / 6.4, (PD.z - LR.z) / 6.4); lt.receiveShadow = true; g.add(lt);
  g.jam = jamDinding(.40); g.jam.position.set(X1 - .08, 3.75, 4.35); g.jam.rotation.y = -PI / 2; g.jam.set(9 + 40 / 60); g.add(g.jam);
  // the doors
  const kc = 0xb8703c; g.pb = doorLeaf(PB.w - .04, PB.h - .03, kc, 1); g.pb.position.set(PB.x - PB.w / 2 + .02, .015, LR.z - .10); g.add(bayang(g.pb));
  g.pd = [-1, 1].map(q => { const d = doorLeaf(PD.w / 2 - .02, PD.h - .03, 0x8a5230, -q); d.position.set(PD.x + q * (PD.w / 2 - .01), .015, PD.z + .10); d.rotation.y = 0; g.add(bayang(d)); return d; });
  // the light of the bedroom: the strip under the door, the wedge on the floor, the frame of light when it opens
  g.jalur = mesh(new THREE.PlaneGeometry(PB.w - .06, .075), basic(0xffd27a, tambah()), PB.x, .052, LR.z + .012); g.add(g.jalur); g.sinar = gl(0xffc060, 1, PB.x, .06, LR.z + .1, 0); g.sinar.scale.set(2.6, .8, 1); g.add(g.sinar); g.lantai = baji(3.2, 3.0, 0xffcf80); g.lantai.position.set(PB.x, .058, LR.z + .02); g.add(g.lantai); g.lampuB = new THREE.PointLight(0xffd9a0, 0, 9, 1.1); g.lampuB.position.set(PB.x + .1, 2.4, LR.z - 1.6); g.add(g.lampuB); g.halo = gl(0xffce80, 5, PB.x, 1.9, LR.z - .8, 0); g.add(g.halo);
  // the pictures on the wall, each on its nail
  g.bk = [[.95, 2.98, LR.z + .02, 0, .54, .70, 0, 0xc98a3a], [LR.x0 + .02, 3.05, -4.9, PI / 2, .82, 1.02, 1, 0x7c4c2c], [LR.x0 + .02, 3.20, -2.75, PI / 2, .98, .76, 2, 0x9a6238], [LR.x1 - .02, 3.10, -3.9, -PI / 2, .82, 1.02, 3, 0x7c4c2c], [LR.x1 - .02, 3.00, -1.75, -PI / 2, .70, .88, 4, 0x9a6238]].map(([x, y, z, ry, w, h, i, c], n) => { const f = bingkai(w, h, potret[i], c), a = new THREE.Group(); a.position.set(x, y, z); a.rotation.y = ry; a.add(f); g.add(a); f.fasa = n * .7; f.laju = 8.4 - n * .55; return f; });
  // lamps: a globe in the corridor, the enamel lamp over the table
  g.lk = gl(0xffe0a8, 1.5, 0, HR - .75, -2.4, .9); g.add(cyl(.02, .02, .5, M(0x2a2438), 0, HR - .25, -2.4, 5), mesh(new THREE.IcosahedronGeometry(.20, 1), g.mk = basic(0xfff0c8, { fog: false }), 0, HR - .62, -2.4), g.lk); g.P1 = new THREE.PointLight(0xffd9a0, 0, 11, 1.0); g.P1.position.set(0, HR - 1.0, -2.4); g.add(g.P1);
  const lp = new THREE.Group(), en = M(0x2f9a6a, { side: THREE.DoubleSide, emissive: 0x06281a }); lp.add(cyl(.018, .018, 1.6, M(0x1a1626), 0, 1.05, 0, 4), lathe([[.06, .34], [.11, .30], [.19, .19], [.50, .02], [.53, 0]], 16, en)); g.ml = basic(0xfff3c4, { fog: false }); lp.add(mesh(new THREE.SphereGeometry(.13, 10, 7), g.ml, 0, .05, 0)); lp.position.set(MJ.x, 3.42, MJ.z); g.add(noC(lp)); g.lh = gl(0xffd890, 2.6, MJ.x, 3.42, MJ.z, .5); g.add(g.lh); g.P2 = new THREE.PointLight(0xffd090, 0, 9, .95); g.P2.position.set(MJ.x, 3.1, MJ.z); g.add(g.P2);
  g.kon = mesh(new THREE.CylinderGeometry(.48, 1.75, 2.1, 24, 1, true).translate(0, -1.05, 0), new THREE.ShaderMaterial({ ...tambah({ side: THREE.DoubleSide }), uniforms: { k: { value: .16 } }, vertexShader: 'varying float y; varying vec3 n, e; void main(){ y = uv.y; n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.); e = normalize(-q.xyz); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform float k; varying float y; varying vec3 n, e; void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 1.6); gl_FragColor = vec4(vec3(1., .82, .50) * k * f * y * y, 1.); }' }), MJ.x, 3.42, MJ.z); g.kon.renderOrder = 6; g.add(g.kon);
  // the things of babak 3 at their usual places
  g.hd = hidangan(); g.hd.position.copy(TS); g.add(g.hd); g.sj = sejadahSidai(); g.sj.position.copy(SJD); g.sj.rotation.y = -PI / 4; g.add(g.sj); g.tb = tabungKecil(IMG); g.tb.position.copy(TBG).add(V(-.05, .0, -.12)); g.tb.rotation.y = -PI / 2; g.add(g.tb); g.cw = duaCawan(); g.cw.position.copy(CWN); g.cw.rotation.y = -.25; g.add(g.cw);
  g.sr = [TS.clone().add(V(0, .35, 0)), SJD.clone().add(V(-.12, 1.05, 0)), TBG.clone().add(V(-.12, .34, -.12)), CWN.clone().add(V(0, .18, 0))].map((v, i) => { const a = gl(0xffc65c, [2.7, 2.9, 1.7, 1.7][i], v.x, v.y, v.z, 0); a.renderOrder = 5; g.add(a); return a; });
  // two chairs on the corridor side of the table; tarik: 0 in place .. 1 pulled out
  g.kr = [-1, 1].map(q => { const k = kerusi(); k.rotation.y = -q * PI / 2; g.add(k); return k; });
  // fine dust in the light, and the puff that the slam shakes from the frame
  const r = rng(41); g.hb = [...Array(40)].map(() => { const q = gl(0xffe2ae, .014 + r() * .02, 0, 0, 0, 0); q.u = [(r() - .5) * 2.6, r(), (r() - .5) * 9, r() * 6.28]; g.add(q); return q; }); g.db = [...Array(26)].map((_, i) => { const q = glow(0xd8c8f0, 1, false); q.u = [r(), r(), r(), i % 3]; q.renderOrder = 8; g.add(q); return q; });
  g.set = ({ t = 0, buka = 0, dentum = 99, jalurK = .5, lantaiK = .3, koridor = 1, meja = 1, sorot = [0, 0, 0, 0], angkat = 0, asap = angkat, tarik = 0, depan = 0, syiling = 0 }) => {
    g.pb.rotation.y = buka; const b = clamp(buka / .9); g.jalur.material.opacity = (1 - clamp(buka / .12)) * clamp(jalurK * 1.4); g.jalur.material.color.setHex(0xffd27a).multiplyScalar(.6 + 1.1 * jalurK); g.sinar.material.opacity = .85 * jalurK * (1 - .6 * b); g.lantai.material.opacity = Math.max(lantaiK, .85 * b); g.lantai.scale.set(.75 + .45 * b, 1, .35 + .6 * lantaiK + .9 * b); g.lampuB.intensity = 5 + 6 * b; g.halo.material.opacity = .55 * b;
    g.bk.forEach(f => { const u = dentum - .02; f.rotation.z = u > 0 ? .30 * Math.exp(-u * 1.15) * Math.sin(u * f.laju + f.fasa * .0) * (1 - .25 * f.fasa / 2.8) : 0; });
    g.P1.intensity = 7.5 * koridor; g.mk.color.setHex(0xfff0c8).multiplyScalar(.25 + .75 * koridor); g.lk.material.opacity = .9 * koridor; g.P2.intensity = 9 * meja; g.ml.color.setHex(0xfff3c4).multiplyScalar(.2 + .8 * meja); g.lh.material.opacity = .5 * meja; g.kon.material.uniforms.k.value = .17 * meja;
    g.sr.forEach((a, i) => { a.material.opacity = .62 * sorot[i] * (.88 + .12 * Math.sin(t * 2.2 + i)); a.visible = sorot[i] > .01; }); g.sj.mt.emissiveIntensity = .10 + .55 * sorot[1]; g.hd.set({ angkat, t, asap }); g.cw.set(t, .75); g.tb.jatuh(syiling);
    g.kr.forEach((k, i) => { const q = i ? 1 : -1; k.position.set(MJ.x + q * (.70 + .14 * tarik), 0, MJ.z - MJ.d / 2 - .02 - .62 * tarik); k.rotation.y = q * .42 * tarik; }); g.pd.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * 1.72 * depan; });
    g.hb.forEach(q => { const [x, y, z, f] = q.u, u = (y + t * .018) % 1; q.position.set(x + .1 * Math.sin(t * .5 + f), .3 + 4 * u, z); q.material.opacity = .6 * Math.sin(PI * u) * (.5 + .5 * Math.sin(t * 1.3 + f)) * (z > 0 ? meja : koridor); });
    g.db.forEach(q => { const [a, b_, c, k] = q.u, u = dentum / (1.1 + b_); q.visible = u > 0 && u < 1; if (!q.visible) return; const x = k === 0 ? PB.x - PB.w / 2 : k === 1 ? PB.x + PB.w / 2 : PB.x + (a - .5) * PB.w, y = k === 2 ? PB.h + .05 : a * PB.h; q.position.set(x + (k === 0 ? -1 : k === 1 ? 1 : 0) * .5 * u + (c - .5) * .3 * u, y - .7 * u * u + .1 * u, LR.z + .15 + (.3 + c * .9) * u); q.scale.setScalar(.12 + .55 * u); q.material.opacity = .34 * (1 - u) ** 1.4; });
  }; return g;
}
