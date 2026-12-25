// Tadabbur Surah Al-Baqarah 186 — EP15 Masjid Saujana Impian
// One room, one prayer mat, from the dark of night to Subuh. The person is seen only from behind; no face is modelled.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, vis, rng, camera, lights, glow, canvasTex, skyBg, palm, tree, box, el, fx, rise, M } from '../../src/lib.js';
import { STAND, walk, blend } from '../../src/char.js';
import { CAPTIONS, SCENES, DURATION, ENV } from './captions.js';
import { A1, A2, A3, DEKAT } from './ayat.js';
import * as HD from '../../ep7/src/hand.js';
import { layers, chip, title, V, bez, msiMosque, basic, panel, aim, pin } from '../../ep8/src/kit.js';
import { mesh, parent, shadows } from '../../ep9/src/props.js';
import { rm1 } from '../../ep13/src/benda.js';
import * as O from './benda.js';
const { mix, makeHand } = HD, { DOOR } = O, BAJU = { sleeve: 0xf7f5ef, cuff: 0xd9d4c6, sleeveAt: -.42, skin: 0xf1c29a };

const at = (k, word, n = 0) => { const q = CAPTIONS.filter(c => c.k === k).flatMap(c => c.w).filter(w => w[2].toLowerCase().replace('“', '').startsWith(word.toLowerCase())); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n][0]; };
const end = (k, word, n = 0) => CAPTIONS.filter(c => c.k === k).flatMap(c => c.w).filter(w => w[2].toLowerCase().startsWith(word.toLowerCase()))[n][1];
const st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
const B = [0, 0, st(2) - 1.0, st(3) - 1.0, st(4) - .65, st(5) - .55, st(6) - .75, st(7) - .5, st(8) - .7, st(9) - .6, st(10) - .5, DURATION + 1];
const TAB = at(10, 'Jom') - .35; // babak 10: from the path to the tabung
export const CUE = { B, senyap: [end(1, 'dengar') + .08, at(1, 'Siapa') - .06], kad: [B[6] + .15, B[6] + 1.15, B[6] + 2.15], qul: at(6, 'katakanlah') - .05, kad4: B[7] + .1, dekat: at(7, 'Aku') - .08, bangun: B[9] + 1.1, jalan: [B[9] + 2.9, B[9] + 4.6], pintu: B[9] + 5.0, tab: TAB, rm: at(10, 'RM1') + .1, qr: at(10, 'untuk') + .2 };
window.CUE = CUE;
const A = '../../assets/img/', canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
const IMG = {}, loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; });
const cam = camera(40), camL = camera(40), camR = camera(40); camL.aspect = camR.aspect = W / 2 / H;
const view = (x, c = cam) => { c.position.set(x[0], x[1], x[2]); c.fov = x[6]; c.updateProjectionMatrix(); c.lookAt(x[3], x[4], x[5]); c.updateMatrixWorld(true); };
const place = (h, sz, f, q, node, off, pt) => { h.root.visible = true; h.root.scale.setScalar(sz); aim(h, f, q); pin(h, node, off, pt); };
const mixA = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), F = {};
const noCast = sc => sc.traverse(q => { if (q.isMesh && (q.material.transparent || q.userData.noCast)) { q.castShadow = false; } });

// ---------------------------------------------------------------- babak 1 (and the left half of babak 8): two raised hands
function buildTadah() {
  const s = F.h = { sc: new THREE.Scene() }, sc = s.sc; s.bg = skyBg(0x080a20, 0x171640, 0x2a1c30, { vig: .7 }); sc.add(s.bg.mesh); s.L = lights(sc, { sky: 0x8a96d8, ground: 0x3a2a30, hemi: .42, dirCol: 0xffb765, dirI: 2.0, dir: [-3.6, 4.0, 1.5] }); s.f = new THREE.DirectionalLight(0x8090e0, .4); s.f.position.set(2, 3, 5); sc.add(s.f);
  const fl = [0x9a6540, 0x8f5c39, 0xa56e47].map(c => M(c)); for (let i = 0; i < 24; i++) sc.add(box(.62, .06, 16, fl[i % 3], -7.2 + i * .63, -1.35, -3)); const sj = O.sejadah(); sj.scale.setScalar(2.5); sj.position.set(0, -1.3, -1.9); sc.add(sj);
  s.gl = glow(0xffa848, 6); s.gl.position.set(-2.5, 3.1, -5.5); s.gl2 = glow(0xffe0a0, 2.0); s.gl2.position.copy(s.gl.position); sc.add(s.gl, s.gl2); s.lp = O.lampu(); s.lp.g.scale.setScalar(2.1); s.lp.g.position.set(-1.75, -1.32, -5.2); s.lp.g.rotation.y = .25; sc.add(s.lp.g, box(16, 9, .2, M(0x34407a), 0, 3.0, -7), box(16, 2.2, .24, M(0x26365c), 0, -.3, -7)); s.gl.position.set(-1.75, 1.3, -4.9); s.gl2.visible = false; s.pt = new THREE.PointLight(0xffb45c, 9, 9, 1.3); s.pt.position.set(-1.65, 1.3, -4.6); sc.add(s.pt);
  s.r = makeHand(BAJU); s.l = makeHand({ ...BAJU, mirror: true }); sc.add(s.r.root, s.l.root); shadows(sc, s.L.dir, 5, 2048); s.w = O.garis(3.0); s.w.g.position.set(0, 1.5, .55); sc.add(s.w.g);
  s.pose = (t, k = 1) => { const br = Math.sin(t * 1.5) * .012; const P = { c: [[.2, .26, .2], [.22, .28, .2], [.25, .3, .22], [.3, .34, .24]], thd: HD.CUP.thd, sp: .02 }; for (const [h, x] of [[s.r, 1], [s.l, -1]]) { h.pose(P); place(h, .84, [-.13 * x, .74, -.66], [-.3 * x, .62, .72], h.wrist, V(0, .5, 0), V(.46 * x, -.02 + br, .1)); } s.L.dir.intensity = 2.3 * k; s.gl.material.opacity = .45 * k; s.pt.intensity = 9 * k; s.lp.set(k); };
  s.draw = t => { s.pose(t, eo(p(t, -.2, 1.2)) * (1 + .03 * Math.sin(t * 7))); view(mixA([0, 2.05, 5.6, 0, .92, -.6, 40], [0, 2.0, 5.0, 0, .92, -.6, 40], eio(p(t, 0, B[2]))));
    const [q0, q1] = CUE.senyap, i = t * 30, a = ENV[Math.max(0, Math.floor(i))] || 0, b = ENV[Math.max(0, Math.floor(i) + 1)] || 0, e = lerp(a, b, i % 1), k = (1 - eo(p(t, at(1, 'doa') + .25, q0 - .1))) * .94 + .06; const Am = t < q0 ? .5 * (.12 + .88 * Math.sqrt(e)) * k : .03 * (1 - p(t, q0, q0 + .12)); s.w.set(Am, t, eo(p(t, .05, .5)) * lerp(1, .55, p(t, q0, q0 + .3)) * (1 - p(t, B[2] - .5, B[2]))); return [[sc, cam]]; };
  s.draw8 = t => { s.pose(t, 1.1); s.w.set(0, t, 0); view(mixA([0, 2.1, 6.6, 0, .75, -.6, 46], [0, 2.05, 6.2, 0, .75, -.6, 46], p(t, B[8], B[9])), camL); return [sc, camL]; };
}
// ---------------------------------------------------------------- the room: babak 2-9 and the first half of 10
const DUDUK = { hipY: .42, spineX: .3, neckX: .3, lFoot: [.13, -.335, -.22], rFoot: [-.13, -.335, -.22], lLegPole: [.12, .25, 1], rLegPole: [-.12, .25, 1], lHand: [.2, .02, .4], rHand: [-.2, .02, .4], lPole: [1, 0, -.6], rPole: [-1, 0, -.6] };
const TADAH = { ...DUDUK, spineX: .1, neckX: .12, lHand: [.15, .5, .44], rHand: [-.15, .5, .44], lPole: [1, -.8, -.4], rPole: [-1, -.8, -.4] };
const SEPARUH = { hipY: .72, spineX: .5, neckX: .1, lFoot: [.13, -.62, .16], rFoot: [-.13, -.635, -.34], lHand: [.26, .0, .5], rHand: [-.26, .0, .5], lPole: [1, 0, -.6], rPole: [-1, 0, -.6] };
const QIAM = { ...STAND, neckX: .28, lHand: [-.03, .38, .37], rHand: [.05, .44, .4], lPole: [1, -.5, -.5], rPole: [-1, -.5, -.5] };
const CAMP = [0, 2.75, 7.6, 0, 2.5, -1, 40]; // behind the ayah panel and the cards
function buildBilik() {
  const s = F.b = { sc: new THREE.Scene() }, sc = s.sc; s.bg = skyBg(0x070c2c, 0x152050, 0x2a3670, { vig: .3 }); sc.add(s.bg.mesh); s.r = O.bilik(); s.o = O.luar(); sc.add(s.r.g, s.o); s.L = lights(sc, { sky: 0x8f9ee8, ground: 0x3a3048, hemi: .7, dirCol: 0x8fa2ff, dirI: .35, dir: [2.5, 5, 9] });
  s.pt = new THREE.PointLight(0xffb45c, 10, 14, 1.35); s.pt.position.copy(O.LAMP).add(V(.1, .12, .15)); sc.add(s.pt); s.c = parent('main'); sc.add(s.c.root); { let km; s.c.hips.traverse(q => { if (!km && q.isMesh && q.material.map) km = q.material; }); s.lap = mesh(new THREE.IcosahedronGeometry(.42, 2), km); s.lap.position.set(0, -.06, .08); s.c.hips.add(s.lap); } s.k = [0, 1, 2, 3].map(O.kad); s.k.forEach(q => sc.add(q.g));
  sc.traverse(m => { if (m.isMesh && m.material.isMeshLambertMaterial) m.castShadow = m.receiveShadow = true; }); s.o.traverse(m => { m.castShadow = m.receiveShadow = false; }); s.r.lp.g.traverse(m => { m.castShadow = false; }); s.k.forEach(q => q.g.traverse(m => { m.castShadow = m.receiveShadow = false; }));
  s.pt.castShadow = true; s.pt.shadow.mapSize.set(1024, 1024); s.pt.shadow.bias = -.004; s.pt.shadow.normalBias = .05; s.pt.shadow.radius = 4; s.pt.shadow.camera.near = .12;
  const cN = new THREE.Color(0x8f9ee8), cS = new THREE.Color(0xa8c4ff);
  s.base = (lamp, subuh = 0, pintu = 0) => { s.pt.intensity = 10 * lamp; s.r.lp.set(lamp); s.r.win.set(.68 * subuh); s.L.hemi.color.copy(cN).lerp(cS, subuh); s.L.hemi.intensity = .5 + .28 * lamp + .75 * subuh; s.L.dir.intensity = .3 + .45 * subuh; s.bg.mix({ top: 0x070c2c, mid: 0x152050, bot: 0x2a3670 }, { top: 0x1c3884, mid: 0x5a86cc, bot: 0xffd9a8 }, subuh); s.r.door.rotation.y = -1.75 * pintu; s.o.visible = pintu > 0; s.k.forEach(q => { q.g.visible = false; }); };
  s.orang = (P, x = 0, z = -.55, ry = Math.PI) => { s.c.root.visible = true; s.c.root.position.set(x, .03, z); s.c.root.rotation.y = ry; s.c.setPose(P); const d = clamp((.85 - P.hipY) / .3); s.lap.visible = d > 0; s.lap.scale.set(1.08, .72, 1.12).multiplyScalar(.75 + .25 * d); };
  const nafas = (P, t) => ({ ...P, spineX: P.spineX + .012 * Math.sin(t * 1.7) });
  s.draw2 = t => { const u = eio(p(t, B[2] - .2, B[3] + .3)); s.base(lerp(.42, .5, u)); s.orang(nafas(DUDUK, t)); view(mixA([.75, 1.75, 2.9, 0, 1.0, -.7, 38], CAMP, u)); return [[sc, cam]]; };
  // the lamp grows a little in babak 4; the head and hands come up while "apabila dia berdoa kepada-Ku" is read
  const terang = t => lerp(lerp(.5, .85, eio(p(t, st(4), en(4)))), 1, eio(p(t, st(5), en(5)))), angkat = t => .3 * eio(p(t, at(3, 'Aku', 1), en(3) + .3)) + .7 * eio(p(t, at(4, 'apabila') - .2, at(4, 'kepada-Ku')));
  s.draw3 = t => { s.base(terang(t)); s.orang(nafas(blend(DUDUK, TADAH, angkat(t)), t)); view(mixA(CAMP, [0, 2.75, 7.25, 0, 2.5, -1, 40], p(t, B[3], B[6]))); return [[sc, cam]]; };
  const Y = [3.6, 2.98, 2.36], CX = 1.25, turun = (q, t, T, y0, y1, d = .8) => { const u = p(t, T, T + d), e = eo(u), sw = Math.sin((t - T) * 5) * .05 * Math.exp(-Math.max(0, t - T) * 1.6) * (u > 0 ? 1 : 0); q.g.position.set(0, lerp(y0, y1, e), CX); q.g.rotation.x = sw; };
  s.draw6 = t => { s.base(1); s.orang(nafas(TADAH, t)); view([0, 2.75, 7.25, 0, 2.5, -1, 40]); s.k.slice(0, 3).forEach((q, i) => { const T = CUE.kad[i]; q.g.visible = t > T; turun(q, t, T, i ? Y[i - 1] : 5.6, Y[i]); q.g.position.z -= i * .07; q.set(eo(p(t, CUE.qul + i * .16, CUE.qul + i * .16 + .3)), i ? .3 : 3); }); return [[sc, cam]]; };
  s.draw7 = t => { const D = CUE.dekat, up = eio(p(t, B[7] - .1, B[7] + .75)), dk = eio(p(t, D - .1, D + .7)); s.base(lerp(1, 1.25, dk)); s.orang(nafas(TADAH, t)); view(mixA([0, 2.75, 7.25, 0, 2.5, -1, 40], [0, 2.7, 6.9, 0, 2.45, -1, 40], p(t, B[7], B[8]))); s.k.slice(0, 3).forEach((q, i) => { q.g.visible = up < 1; q.g.position.set(0, Y[i] + 3.6 * up, CX - i * .07); q.g.rotation.x = 0; q.set(1 - up, i ? .3 : 3); }); const q = s.k[3]; q.g.visible = t > CUE.kad4 && dk < 1; turun(q, t, CUE.kad4 + .3, 6, 3.1, 1.0); q.g.position.y += 3 * dk; q.set(0, 3); return [[sc, cam]]; };
  s.draw8 = t => { s.base(1.1); s.orang({ ...QIAM, spineX: .03 + .008 * Math.sin(t * 1.7) }, 0, -.4); view(mixA([2.15, 2.2, 4.6, .0, 1.62, -.5, 44], [2.0, 2.15, 4.3, .0, 1.62, -.5, 44], p(t, B[8], B[9])), camR); return [sc, camR]; };
  // babak 9: rises, walks to the door, opens it; babak 10: walks out, the camera follows him through the door
  const CAM9 = [.3, 2.3, 7.0, .3, 1.95, -1.5, 40], DX = 1.0, DZ = -2.28;
  s.draw9 = t => {
    const sb = eio(p(t, B[9] - .2, B[9] + 2.6)), R = CUE.bangun, [w0, w1] = CUE.jalan, P0 = CUE.pintu, op = eio(p(t, P0, P0 + 1.5)), go = Math.max(0, t - B[10] + .15), out = eio(p(t, B[10] - .1, B[10] + 2.6)); s.base(lerp(1, .55, sb), sb, op);
    const u = p(t, R, R + 1.75), up = u < .5 ? blend(TADAH, SEPARUH, eio(u * 2)) : blend(SEPARUH, STAND, eio(u * 2 - 1)); let P = up, x = 0, z = -.55, ry = Math.PI; const k = p(t, w0, w1), wk = eio(k) * .35 + k * .65, tn = eio(p(t, w0 - .35, w0 + .3)) * (1 - eio(p(t, w1 - .45, w1 + .1)));
    if (t > w0 - .35) { x = lerp(0, DX, wk); z = lerp(-.55, DZ, wk); ry = Math.PI - .52 * tn; P = blend(STAND, walk(t - w0, 1.15), vis(t, w0 - .1, w1 + .25, .3, .35)); }
    // the left hand (world -x side when seen from behind) pushes the door
    const h = eio(p(t, w1 - .05, P0 - .05)) * (1 - eio(p(t, P0 + .5, P0 + 1.2))), re = p(t, P0, P0 + .5); if (h > 0) P = blend(P, { ...P, lHand: [.3, .36, .55 + .14 * re], lPole: [1, -.6, -.4], spineX: .08 }, h);
    if (go > 0) { const g = clamp(go / .5); z = DZ - 2.1 * (go - .25 * g * (2 - g)); x = lerp(DX, DOOR.x, clamp(go / 1.2)); P = blend(STAND, walk(go, 1.9), g); }
    s.orang(P, x, z, ry); const E = [DOOR.x, 2.15, lerp(1.0, -2.2, eio(p(t, B[10] + 1.2, TAB + .8))), DOOR.x, 2.55, -28, 40]; view(mixA(CAM9, E, out)); if (cam.position.z < -2) s.L.dir.intensity *= 1.5; return [[sc, cam]]; };
}
// ---------------------------------------------------------------- babak 10, second half: Masjid Saujana Impian at Subuh, RM1 into the tabung
const CLIP = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); renderer.localClippingEnabled = true;
function buildMasjid() {
  const s = F.m = { sc: new THREE.Scene() }, sc = s.sc; s.bg = skyBg(0x1c3884, 0x6f94d2, 0xffd2a0, { midPos: .52, vig: .4 }); sc.add(s.bg.mesh); sc.fog = new THREE.Fog(0xb8b4d0, 40, 170); s.L = lights(sc, { sky: 0xd8e4ff, ground: 0x6a6a6a, hemi: 1.45, dirCol: 0xffd2a0, dirI: 2.0, dir: [-5, 8.5, 9] });
  sc.add(mesh(new THREE.PlaneGeometry(240, 320).rotateX(-Math.PI / 2), M(0x4f8a5c), 0, -.08, -20)); for (let i = 0; i < 18; i++) sc.add(box(2.1, .08, .86, M(i % 2 ? 0xe0dad0 : 0xcfc8c0), 0, -.05, 1.6 + i * .9)); s.mosque = msiMosque(); s.mosque.position.set(0, 0, -1.6); sc.add(s.mosque);
  s.mdoor = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * .3, .3, 1.46); g.add(box(.3, .85, .05, M(0x6a3f24), -sd * .15, .42, 0), box(.05, .12, .07, M(0xe3ad3e), -sd * .25, .42, .02)); s.mosque.add(g); return g; }); s.mosque.add(mesh(new THREE.PlaneGeometry(.6, .85), basic(0xffe6a0), 0, .725, 1.43)); s.mgl = glow(0xffd070, 2.4); s.mgl.position.set(0, .75, 1.9); s.mosque.add(s.mgl);
  for (const [x, z, i] of [[-4.2, -1, 0], [4.3, -.6, 1], [-4.0, 2.2, 2], [4.2, 2.4, 3], [-7, -5, 1], [7, -5, 0]]) { const q = i % 2 ? palm(500 + i, 1.35) : tree(500 + i, 1.3); q.position.set(x, 0, z); sc.add(q); } const r = rng(17); for (let i = 0; i < 16; i++) { const q = i % 3 ? tree(600 + i, 1.4 + r() * .6, 0x4a8a5a) : palm(600 + i, 1.7); q.position.set((i % 2 ? 1 : -1) * (6 + r() * 9), 0, -6 + i * 1.1); sc.add(q); } s.sun = glow(0xffd8a8, 60); s.sun.position.set(0, 2, -90); s.sun.material.fog = false; s.sun.material.opacity = .55; sc.add(s.sun);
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
function ayah(k, words, no, hl, mk, size) { // the same panel frame in babak 3-5; only its contents change
  const s = addScene(k, F.b.draw3); s.ch = chip(s.layer, 'Surah Al-Baqarah 2:186', TOP - 86); s.ch.style.fontSize = '40px'; s.pan = oren(panel(s, [[words, no]], TOP, hl, mk, size)); const e = s.pan.e; Object.assign(e.style, { height: MINH + 'px', boxSizing: 'border-box', padding: '34px 40px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }); e.querySelector('.mk').style.fontSize = '47px'; e.querySelector('hr').style.cssText = 'width:80%;margin:20px auto 30px';
  const isi = [...e.children]; s.update = t => { const T = B[k] + (k === 3 ? .2 : 0), o = k === 3 ? vis(t, T, 1e9, .45) : 1, off = k === 5 ? 1 - p(t, B[6] - .35, B[6] - .02) : 1; fx(e, o * off, k === 3 ? (1 - eo(p(t, T, T + .6))) * 30 : 0); fx(s.ch, o * off); s.pan.upd(t); const c = (k === 3 ? 1 : p(t, B[k], B[k] + .25)) * (k === 5 ? 1 : 1 - p(t, B[k + 1] - .25, B[k + 1])); isi.forEach(q => { q.style.opacity = c; });
    e.querySelectorAll('.mk > span').forEach((q, i) => { if (mk[i][2] && t >= mk[i][1] - .05) q.style.color = OR; }); }; return s;
}
function buildText() {
  { const s = addScene(1, F.h.draw); s.a = shade(title(s.layer, 'Bisikkan <em>satu doa.</em>', 290, 96)); s.b = shade(title(s.layer, 'Siapa yang <em>dengar?</em>', 290, 88)); s.update = t => { fx(s.a, ...rise(t, .1, CUE.senyap[0] + .1)); fx(s.b, ...rise(t, at(1, 'Siapa') - .08, B[2] + .05)); }; }
  { const s = addScene(2, F.b.draw2); s.a = shade(title(s.layer, 'Untuk yang rasa doanya<br><em>tidak didengar</em>', 280, 72)); s.update = t => fx(s.a, ...rise(t, st(2) - .1, B[3] - .05)); }
  ayah(3, A1, null, [[0, 4, 5, at(3, 'Aku', 1) - .05]], [['“Dan apabila hamba-hamba-Ku bertanya kepadamu tentang Aku,', st(3)], ['maka sesungguhnya', at(3, 'maka')], ['Aku dekat.”', at(3, 'Aku', 1), 1]], 112);
  ayah(4, A2, null, [[0, 0, 0, st(4) - .05]], [['“Aku memperkenankan', st(4), 1], ['doa orang yang berdoa,', at(4, 'doa')], ['apabila dia berdoa kepada-Ku.”', at(4, 'apabila')]], 112);
  ayah(5, A3, 186, [[0, 0, 1, at(5, 'menyahut') - .05]], [['“Maka hendaklah mereka', st(5)], ['menyahut seruan-Ku', at(5, 'menyahut'), 1], ['dan beriman kepada-Ku,', at(5, 'dan')], ['supaya mereka mendapat petunjuk.”', at(5, 'supaya')]], 104);
  { const s = addScene(6, F.b.draw6); s.a = shade(title(s.layer, 'Mereka bertanya…', 214, 58)); s.b = shade(title(s.layer, '<em>“Katakanlah”</em>', 277, 70)); s.update = t => { fx(s.a, ...rise(t, B[6] + .2, B[7] - .05)); fx(s.b, ...rise(t, CUE.qul, B[7] - .05)); }; }
  { const s = addScene(7, F.b.draw7), D = CUE.dekat; s.a = shade(title(s.layer, 'Tiada <em>“katakanlah”</em>', 280, 84)); s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 45% at 50% 42%, rgba(8,10,40,.88) 0%, rgba(8,10,40,.62) 60%, rgba(8,10,40,.12) 100%)' }); s.w = el(s.layer, DEKAT, 'word', { top: '500px', fontSize: '190px' }); s.b = shade(title(s.layer, 'AKU DEKAT', 790, 164)); s.b.style.letterSpacing = '2px'; s.b.style.whiteSpace = 'nowrap'; s.b.style.left = s.b.style.right = '0'; s.c = chip(s.layer, 'Surah Al-Baqarah 2:186', 1010); s.c.style.fontSize = '40px';
    s.update = t => { fx(s.a, ...rise(t, at(7, 'tiada') - .1, D - .02)); s.dim.style.opacity = vis(t, D - .1, B[8] + .3, .5, .3); const o = vis(t, D, B[8], .3, .25), k = 1 + .05 * eo(p(t, D, B[8])); fx(s.w, o, 0, k); fx(s.b, o, 0, k); fx(s.c, vis(t, D + .35, B[8], .3, .25)); }; }
  { const s = addScene(8, t => [[...F.h.draw8(t), 0], [...F.b.draw8(t), 1]]); s.ln = el(s.layer, '', '', { position: 'absolute', left: '535px', width: '10px', top: 0, bottom: 0, background: '#ffc845' }); s.a = shade(title(s.layer, 'Doa itu <em>dua hala</em>', 270, 92));
    s.ic = el(s.layer, '<svg viewBox="0 0 120 120" width="150" height="150"><circle cx="60" cy="60" r="56" fill="#3b2391" stroke="#ffc845" stroke-width="6"/><g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M32 47H86M73 33l14 14-14 14" /><path d="M88 75H34M47 61L33 75l14 14"/></g></svg>', '', { position: 'absolute', left: '465px', top: '845px' });
    s.l = [['Kita berdoa', 270], ['Kita menyahut', 810]].map(([h, x]) => { const e = el(s.layer, h, 'lay', { fontSize: '48px', left: x + 'px', top: '1290px' }); e.dataset.base = 'translateX(-50%)'; return e; });
    s.update = t => { const z = B[9] - .1; fx(s.a, ...rise(t, st(8) - .1, z)); fx(s.l[0], vis(t, B[8] + .35, z), 0, 1); fx(s.l[1], vis(t, at(8, 'dua') - .05, z), 0, 1); fx(s.ic, vis(t, at(8, 'dua') - .05, z), 0, 1); }; }
  { const s = addScene(9, F.b.draw9); s.a = shade(title(s.layer, 'Seruan Allah yang mana<br>kita mahu <em>sahut hari ini?</em>', 270, 66)); s.update = t => fx(s.a, ...rise(t, at(9, 'seruan') - .1, B[10] - .02)); }
  { const s = addScene(10, t => t < TAB ? F.b.draw9(t) : F.m.draw(t)); s.t = shade(title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 262, 66)); s.tb = shade(title(s.layer, 'Infaq serendah <em>RM1</em>', 270, 84)); s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.92) 0%, rgba(30,16,80,.86) 55%, rgba(20,60,40,.9) 100%)' }); s.ctaT = el(s.layer, 'Infaq serendah <em>RM1</em><br>Masjid Saujana Impian (MSI)', 'title', { top: '235px', fontSize: '60px' });
    s.qr = el(s.layer, `<img src="${A}qr_phone.png" style="height:780px;display:block">`, '', { position: 'absolute', left: '50%', top: '430px', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,.45))' }); s.qr.dataset.base = 'translateX(-50%)';
    s.acct = el(s.layer, `<div style="font-size:28px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:58px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.15">1209 201 000 4744</div><div style="font-size:28px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>`, 'card', { left: '130px', right: '130px', top: '1235px', padding: '18px 10px', textAlign: 'center' }); s.end = el(s.layer, 'Sedikit dari kita, <em>besar manfaatnya</em><br>untuk rumah Allah.', 'title', { top: '1500px', fontSize: '50px' });
    s.update = t => { const C0 = CUE.qr; fx(s.t, ...rise(t, st(10), TAB - .05)); fx(s.tb, ...rise(t, TAB + .25, C0 + .1)); s.dim.style.opacity = vis(t, C0, 999, .45); fx(s.ctaT, ...rise(t, C0 + .1)); fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60); fx(s.acct, ...rise(t, C0 + .6)); fx(s.end, ...rise(t, at(10, 'Sedikit'))); }; }
}

// ======================================================================
// captions, transitions
const capEl = document.getElementById('cap'), fadeEl = document.getElementById('fade'); fadeEl.style.background = '#04060f';
const CAP_OFF = [[0, at(1, 'Perlahan') - .1], [at(1, 'Siapa') - .1, B[2]], [B[2], B[6]], [CUE.dekat - .05, B[8]], [B[8], B[9]], [CUE.qr, 999]]; let capIdx = -1; // the title or the ayah panel already shows these words
function updateCaptions(t) {
  let g = -1; for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1], show = cur && !CAP_OFF.some(([a, b]) => t >= a && t < b) && t < cur.e + .7 && t < B[cur.k + 1] - .1 && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0; if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  cur.w.forEach((w, i) => capEl.children[i].classList.toggle('on', t >= w[0] - .03)); capEl.style.transform = `translateY(${(1 - clamp((t - cur.s + .05) / .15)) * 12}px)`;
}
const DIPS = [[B[2], .4], [B[8], .25], [B[9], .3], [TAB, .25]]; // babak 2-7 and 9-10 run on in the same room without a cut
function renderAt(t) {
  const s = scenes.find(q => t >= q.start && t < q.end) || scenes[scenes.length - 1]; for (const q of scenes) q.layer.style.display = q === s ? 'block' : 'none';
  const list = s.draw(t); s.update(t); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear();
  list.forEach(([sc, c, side]) => { if (side !== undefined) { renderer.setViewport(side * W / 2, 0, W / 2, H); renderer.setScissor(side * W / 2, 0, W / 2, H); renderer.setScissorTest(true); } renderer.render(sc, c); }); updateCaptions(t);
  fadeEl.style.opacity = Math.max(DIPS.reduce((a, [q, d]) => Math.max(a, 1 - Math.abs(t - q) / d), 0), p(t, DURATION - .5, DURATION));
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسرﷺ'))]); await document.fonts.ready;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; buildTadah(); buildBilik(); buildMasjid(); buildText(); document.querySelectorAll('.ay, .ar, .word').forEach(e => { e.lang = 'ar'; }); /* the page is lang=ms, which makes Amiri swap the Arabic comma */ renderAt(DURATION - 3); renderAt(0);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) window.ready.then(() => {
  const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
});
