// Props of EP15: the room, the prayer mat, the lamp, the whisper line, the ayah cards. Low-poly, pure functions of their inputs.
import { THREE, M, jitter, rng, glow, canvasTex, box, clamp, palm, tree, el } from '../../src/lib.js';
import { V, basic, msiMosque } from '../../ep8/src/kit.js';
import { mesh, cyl, windowSky, doorLeaf } from '../../ep9/src/props.js';
import { TANYA, QUL, SAAL } from './ayat.js';

export const DOOR = { x: 1.15, w: 1.2, h: 3.0, z: -3 }, LAMP = V(-1.55, 1.3, -2.15);
export function sejadah() {
  const t = canvasTex(550, 1050, (g, w, h) => {
    g.fillStyle = '#1f6b45'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e3ad3e'; g.lineWidth = 16; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 5; g.strokeRect(62, 62, w - 124, h - 124);
    g.fillStyle = '#17543a'; g.beginPath(); g.moveTo(110, h - 110); g.lineTo(110, 420); g.quadraticCurveTo(120, 250, w / 2, 130); g.quadraticCurveTo(w - 120, 250, w - 110, 420); g.lineTo(w - 110, h - 110); g.closePath(); g.fill(); g.strokeStyle = '#f1d08a'; g.lineWidth = 9; g.stroke();
    g.fillStyle = '#e3ad3e'; for (let i = 0; i < 8; i++) { g.save(); g.translate(w / 2, 420); g.rotate(i * Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(22, -52); g.lineTo(0, -92); g.lineTo(-22, -52); g.fill(); g.restore(); }
    for (let i = 0; i < 6; i++) { g.save(); g.translate(150 + i * 50, h - 84); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); }
  });
  const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(1.25, .035, 2.4), [0, 1, 2, 3, 4, 5].map(i => i === 2 ? new THREE.MeshLambertMaterial({ map: t }) : M(0x17543a))));
  for (const z of [-1.24, 1.24]) for (let i = 0; i < 16; i++) g.add(box(.03, .02, .1, M(0xf1e2b8), -.58 + i * .0775, 0, z)); return g;
}
export function lampu() { // small bedside lamp on a low table; set(0..1)
  const g = new THREE.Group(), wood = M(0x7a4a2c); g.add(box(.95, .07, .7, wood, 0, .62, 0)); for (const x of [-.4, .4]) for (const z of [-.28, .28]) g.add(box(.07, .6, .07, M(0x64391f), x, .3, z));
  const sh = new THREE.MeshLambertMaterial({ color: 0xffdf9a, emissive: 0xffb050, flatShading: true, side: THREE.DoubleSide }); const shade = mesh(new THREE.CylinderGeometry(.13, .3, .36, 10, 1, true), sh, 0, 1.2, 0); g.add(cyl(.13, .16, .06, M(0xb98a3a), 0, .69, 0), cyl(.03, .03, .34, M(0xb98a3a), 0, .88, 0), shade);
  // a closed mushaf on its stand
  const q = new THREE.Group(); q.add(box(.3, .06, .22, M(0x1f7a4a), 0, .03, 0), box(.28, .035, .2, M(0xfff3d6), 0, .03, .012), box(.12, .062, .1, M(0xe3ad3e), 0, .032, 0)); q.position.set(.3, .66, .1); q.rotation.y = -.3; g.add(q);
  const gl = glow(0xffb860, 2.6); gl.position.set(0, 1.2, .1); g.add(gl); shade.userData.noCast = true;
  return { g, shade, set(k) { sh.emissiveIntensity = .15 + .85 * k; gl.material.opacity = .75 * k; gl.scale.setScalar(1.6 + 1.5 * k); } };
}
export function bilik() {
  const g = new THREE.Group(), r = rng(3), wall = M(0x6f7fb8), low = M(0x4f6a94), rail = M(0xe8d6b0), W2 = 3.3, HZ = 4.7, { x, w, h, z } = DOOR;
  const pl = [0x9a6540, 0x8f5c39, 0xa56e47].map(c => M(c)); for (let i = 0; i < 17; i++) g.add(box(.4, .08, 12.6, pl[i % 3], -3.2 + i * .405, -.04, 3.2));
  const dinding = (x0, x1, y0, y1, m) => g.add(box(x1 - x0, y1 - y0, .16, m, (x0 + x1) / 2, (y0 + y1) / 2, z - .08)); const L = x - w / 2, R = x + w / 2;
  dinding(-W2, L, 1.05, HZ, wall); dinding(R, W2, 1.05, HZ, wall); dinding(L, R, h, HZ, wall); dinding(-W2, L, 0, 1.05, low); dinding(R, W2, 0, 1.05, low);
  for (const [a, b] of [[-W2, L - .1], [R + .1, W2]]) g.add(box(b - a, .08, .06, rail, (a + b) / 2, 1.07, z + .03), box(b - a, .18, .06, rail, (a + b) / 2, .09, z + .03));
  for (const s of [-1, 1]) g.add(box(.16, HZ, 13, M(0x6577ae), s * W2, HZ / 2, 3.2)); g.add(box(6.8, .16, 13, M(0x59658f), 0, HZ, 3.2));
  g.add(box(.12, h + .12, .26, rail, L - .06, h / 2, z - .05), box(.12, h + .12, .26, rail, R + .06, h / 2, z - .05), box(w + .36, .14, .28, rail, x, h + .07, z - .05));
  const door = doorLeaf(w - .03, h - .03, 0x9a5f36, -1); door.position.set(R - .015, 0, z - .06); g.add(door);
  const win = windowSky(1.35, 1.45); win.g.position.set(-1.0, 2.75, z + .06); g.add(win.g);
  const kain = M(0xb86a5a); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const c = mesh(jitter(new THREE.BoxGeometry(.17, 1.95, .09, 1, 5, 1), .03, 20 + i + s), kain, -1.0 + s * (.98 - i * .12), 2.72, z + .24 - (i % 2) * .05); g.add(c); } g.add(box(2.4, .06, .06, M(0xe3ad3e), -1.0, 3.72, z + .26));
  const lp = lampu(); lp.g.position.set(LAMP.x, 0, LAMP.z); g.add(lp.g); const sj = sejadah(); sj.position.set(0, .018, -.95); g.add(sj);
  return { g, door, win, lp };
}
// outside the door: path to the mosque at subuh. Emissive colours, so that the lamp in the room does not have to light it.
export function luar() {
  const g = new THREE.Group(), E = (c, k = .5) => M(c, { emissive: new THREE.Color(c).multiplyScalar(k).getHex() });
  g.add(mesh(new THREE.PlaneGeometry(120, 90).rotateX(-Math.PI / 2), E(0x3f6a5a, .4), 0, -.1, -48.3)); for (let i = 0; i < 26; i++) g.add(box(1.7, .08, .74, E(i % 2 ? 0xb9b6b4 : 0xa5a4aa, .42), DOOR.x, -.05, -3.6 - i * .8));
  const m = msiMosque(); m.scale.setScalar(1.75); m.position.set(DOOR.x, -.05, -28); m.traverse(q => { if (q.isMesh && !m.userData.wins.includes(q)) { q.material = q.material.clone(); q.material.emissive.copy(q.material.color).multiplyScalar(.12); } }); m.userData.wins.forEach(q => q.material.emissive.setRGB(.95, .68, .25)); g.add(m);
  const lit = glow(0xffd080, 7); lit.material.opacity = .28; lit.position.set(DOOR.x, 1.8, -23); g.add(lit); const r = rng(8);
  for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, q = i % 3 === 1 ? palm(40 + i, 1.5) : tree(40 + i, 1.5 + r() * .5, 0x4a8a5a); q.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive.copy(o.material.color).multiplyScalar(.4); } }); q.position.set(DOOR.x + s * (2.3 + r() * 1.2 + (i > 9 ? 4 : 0)), 0, -5.5 - (i >> 1) * 2.5); g.add(q); }
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, z = -6 - (i >> 1) * 4.4; g.add(box(.07, 1.7, .07, E(0x3b3560, .4), DOOR.x + s * 1.15, .85, z), box(.22, .26, .22, basic(0xffdf90), DOOR.x + s * 1.15, 1.8, z)); const q = glow(0xffc060, 1.5); q.position.set(DOOR.x + s * 1.15, 1.8, z); g.add(q); }
  return g;
}
// the whispered voice as a line of light; set(amplitude, t, opacity)
export function garis(w = 3.2, n = 150) {
  const g = new THREE.Group(), strip = (th, mat) => { const b = new THREE.BufferGeometry(), a = new Float32Array(n * 6), id = []; for (let i = 0; i < n - 1; i++) { const k = i * 2; id.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } b.setAttribute('position', new THREE.BufferAttribute(a, 3)); b.setIndex(id); const m = new THREE.Mesh(b, mat); m.frustumCulled = false; m.renderOrder = 9; g.add(m); return { a, b, th, mat }; };
  const o = { transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }, L = [strip(.075, basic(0xffa030, { ...o, blending: THREE.AdditiveBlending })), strip(.03, basic(0xffb84a, { ...o })), strip(.012, basic(0xfff4d0, { ...o }))];
  return { g, set(A, t, op) { const Y = i => { const u = i / (n - 1) * 2 - 1, wd = Math.exp(-((u * 1.7) ** 4)); return A * wd * (.55 * Math.sin(u * 19 - t * 9) + .3 * Math.sin(u * 33 + t * 13) + .2 * Math.sin(u * 52 - t * 21)); };
    for (const s of L) { for (let i = 0; i < n; i++) { const u = i / (n - 1), x = (u - .5) * w, y = Y(i), dy = (Y(i + .5) - Y(i - .5)) / (w / (n - 1)), h = s.th / 2 * Math.min(3, Math.hypot(1, dy)) * Math.min(1, u * 8, (1 - u) * 8); s.a.set([x, y + h, 0, x, y - h, 0], i * 6); } s.b.attributes.position.needsUpdate = true; s.mat.opacity = op * (s === L[0] ? .28 : s === L[1] ? .8 : 1); } g.visible = op > .01; } };
}
// ayah card on two cords. The left compartment holds "qul"; on the 2:186 card it is empty
export const KW = 2.06, KH = .57;
const FW = 1760, FH = 487, BX = [54, 54, 470, FH - 108];
function muka(ref, ar, kosong) {
  return canvasTex(FW, FH, g => {
    g.fillStyle = '#fbf3df'; g.fillRect(0, 0, FW, FH); g.strokeStyle = '#d9a441'; g.lineWidth = 14; g.strokeRect(22, 22, FW - 44, FH - 44);
    g.textAlign = 'center'; g.fillStyle = '#2b1f6b'; g.direction = 'rtl'; let fs = 138; g.font = `700 ${fs}px Amiri`; const mw = 1040; const m = g.measureText(ar).width; if (m > mw) { fs *= mw / m; g.font = `700 ${fs}px Amiri`; } g.fillText(ar, 1140, 284);
    g.direction = 'ltr'; g.font = '800 62px Poppins'; g.fillStyle = '#2f9a45'; g.fillText('Al-Baqarah ' + ref, 1140, 412);
    g.lineWidth = kosong ? 9 : 6; g.strokeStyle = kosong ? '#b9a884' : '#d8cba8'; g.setLineDash(kosong ? [30, 22] : []); g.beginPath(); g.roundRect(...BX, 40); if (!kosong) { g.fillStyle = '#efe4c6'; g.fill(); } g.stroke(); g.setLineDash([]); if (!kosong) qul(g, '#b8ab8c');
  });
}
function qul(g, c) { const cx = BX[0] + BX[2] / 2; g.fillStyle = c; g.textAlign = 'center'; g.direction = 'rtl'; g.font = '700 180px Amiri'; g.fillText(QUL, cx, 272); g.direction = 'ltr'; g.font = '800 62px Poppins'; g.fillText('Katakanlah', cx, 394); }
export function kad(i) {
  const g = new THREE.Group(), [ref, ar] = i < 3 ? TANYA[i] : ['2:186', SAAL]; g.add(box(KW + .05, KH + .05, .05, M(0xb98a3a, { emissive: 0x4a3410 }), 0, 0, -.03)); const f = mesh(new THREE.PlaneGeometry(KW, KH), basic(0xffffff, { map: muka(ref, ar, i === 3) }), 0, 0, .002); g.add(f);
  const on = mesh(new THREE.PlaneGeometry(KW, KH), basic(0xffffff, { transparent: true, opacity: 0, map: canvasTex(FW, FH, q => { q.beginPath(); q.roundRect(...BX, 40); q.fillStyle = i === 3 ? 'rgba(255,200,69,.35)' : '#f08a1c'; q.fill(); if (i < 3) qul(q, '#ffffff'); }) }), 0, 0, .006), gl = glow(0xffb040, 1.7); gl.position.set(-KW / 2 + (BX[0] + BX[2] / 2) / FW * KW, 0, .05); g.add(on, gl);
  const cords = [-.7, .7].map(x => { const c = box(.012, 1, .012, M(0xe8d6b0, { emissive: 0x5a4a30 }), x, 0, -.045); g.add(c); return c; });
  return { g, set(k, len) { on.material.opacity = clamp(k); gl.material.opacity = .5 * k; cords.forEach(c => { c.scale.y = len; c.position.y = KH / 2 + len / 2; }); }, dim(k) { f.material.color.setScalar(k); } };
}
