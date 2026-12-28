// Props of EP26: three layers of soil with day signs, the open field, the empty well, the caravan as shadows, the stone stairs with two rails,
// the empty hall with a round window, glowing footprints. Low-poly, pure functions of their inputs.
// Nabi Yusuf and the Prophet are never shown: the well is empty, the bucket is empty, the caravan is camels only, the hall holds shadows only.
import { THREE, M, jitter, rng, glow, canvasTex, box, rock, clamp, lerp, p, eio, eo } from '../../src/lib.js';
import { makeChar } from '../../src/char.js';
import { V, basic } from '../../ep8/src/kit.js';
import { mesh, cyl } from '../../ep9/src/props.js';
import { telefon } from '../../ep10/src/benda.js';
import { gl } from '../../ep20/src/benda.js';
import { siluet } from '../../ep24/src/benda.js';
import { telaga, timba, tali, R as RP } from '../../ep18/src/benda.js';
export { timba, tali, RP };

const add = o => ({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, ...o });
const O3 = new THREE.Object3D(), C = new THREE.Color();

// every triangle gets its own shade of the palette, so large faces still read as low-poly soil or stone
export function warnaMuka(geo, pal, seed, spread = .16) {
  const g = geo.index ? geo.toNonIndexed() : geo, r = rng(seed), n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) { C.setHex(pal[Math.floor(r() * pal.length)]).multiplyScalar(1 - spread / 2 + r() * spread); for (let j = 0; j < 3; j++) col.set([C.r, C.g, C.b], (i + j) * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
const VC = (o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...o });

// ---------------------------------------------------------------- signs: day on one side, the word of the hadith on the other
const INK = '#3b2391', MERAH = '#d8333f', HIJAU = '#2f9a45', EMAS = '#ffc845';
const IKON = { // drawn in a box of 100 x 100 around the origin
  telefon(c) { c.fillStyle = INK; c.beginPath(); c.roundRect(-30, -46, 60, 92, 12); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-23, -36, 46, 72, 5); c.fill(); c.fillStyle = MERAH; c.fillRect(-6, -20, 12, 38); c.fillRect(-19, -7, 38, 12); },
  surat(c) { c.fillStyle = INK; c.beginPath(); c.roundRect(-46, -32, 92, 64, 8); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-39, -25, 78, 50, 4); c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-38, -22); c.lineTo(0, 8); c.lineTo(38, -22); c.stroke(); },
  beg(c) { c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(0, -32, 13, Math.PI, 0); c.stroke(); c.fillStyle = INK; c.beginPath(); c.roundRect(-34, -34, 68, 78, [26, 26, 10, 10]); c.fill(); c.fillStyle = '#ff9a3c'; c.beginPath(); c.roundRect(-26, -26, 52, 62, [20, 20, 5, 5]); c.fill(); c.fillStyle = INK; c.beginPath(); c.roundRect(-20, 6, 40, 26, 6); c.fill(); c.fillStyle = '#ffd9a0'; c.fillRect(-13, 12, 26, 14); },
  tubuh(c) { c.fillStyle = INK; c.beginPath(); c.arc(0, -28, 17, 0, 7); c.fill(); c.beginPath(); c.moveTo(-32, 46); c.lineTo(-30, 12); c.quadraticCurveTo(-28, -6, 0, -6); c.quadraticCurveTo(28, -6, 30, 12); c.lineTo(32, 46); c.fill(); },
  harta(c) { c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 45, 0, 7); c.fill(); c.fillStyle = '#fff3cc'; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill(); c.fillStyle = INK; c.font = '800 38px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RM', 0, 3); },
  anak(c) { c.fillStyle = INK; c.beginPath(); c.arc(-14, -24, 14, 0, 7); c.fill(); c.beginPath(); c.moveTo(-40, 46); c.quadraticCurveTo(-40, -4, -14, -4); c.quadraticCurveTo(12, -4, 12, 46); c.fill(); c.beginPath(); c.arc(28, 6, 10, 0, 7); c.fill(); c.beginPath(); c.moveTo(14, 46); c.quadraticCurveTo(14, 20, 28, 20); c.quadraticCurveTo(44, 20, 44, 46); c.fill(); },
};
export const PW = 1.5, PH = .37;
function texPapan(txt, ikon, emas) {
  return canvasTex(1000, Math.round(1000 * PH / PW), (c, w, h) => {
    const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, emas ? '#ffe08a' : '#fffaf0'); l.addColorStop(1, emas ? '#ffb92e' : '#efe4cf'); c.fillStyle = l; c.fillRect(0, 0, w, h);
    c.strokeStyle = emas ? '#fff6d8' : '#c9a468'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12);
    c.save(); c.translate(142, h / 2); c.scale(1.86, 1.86); IKON[ikon](c); c.restore();
    c.fillStyle = INK; c.font = '800 154px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 612, h / 2 + 12);
  });
}
export function papan(a, ia, b, ib) { // set(flip 0..1, glow 0..1)
  const g = new THREE.Group(), q = new THREE.Group(), wd = M(0x7a5232), ma = new THREE.MeshLambertMaterial({ map: texPapan(a, ia, false), emissive: 0xffffff }), mb = new THREE.MeshLambertMaterial({ map: texPapan(b, ib, true), emissive: 0xffffff }); ma.emissiveMap = ma.map; mb.emissiveMap = mb.map;
  const pl = () => new THREE.PlaneGeometry(PW, PH); q.add(box(PW + .07, PH + .07, .05, wd), mesh(pl(), ma, 0, 0, .028)); const bk = mesh(pl().rotateX(Math.PI), mb, 0, 0, -.028); q.add(bk);
  const h = gl(0xffc860, 1, 0, 0, -.12, 0); h.scale.set(PW * 2.1, PH * 4.2, 1); g.add(h, q); g.q = q;
  g.set = (flip, lit) => { q.rotation.x = Math.PI * flip; q.position.z = .2 * Math.sin(Math.PI * flip); ma.emissiveIntensity = .34 + .3 * lit; mb.emissiveIntensity = .5 + .25 * lit; h.material.opacity = .75 * lit; h.visible = lit > .005; }; g.set(0, 0); return g;
}

// ---------------------------------------------------------------- three layers of soil. Origin at the middle of the underside; front face at z = +D/2
export const LW = 3.0, LH = .46, LD = 1.9, LX = -.05, OX = .56; // width, height, depth, centre; OX: where the man stands
const TANAH = [[0x6a4630, 0x5c3c29, 0x764f36], [0x9a5434, 0x8a492e, 0xa8603c], [0xc08a4e, 0xb27c42, 0xcc985c]];
export const DATA = [['ISNIN', 'telefon', 'TUBUH', 'tubuh'], ['RABU', 'surat', 'HARTA', 'harta'], ['JUMAAT', 'beg', 'ANAK', 'anak']];
export function lapisan(i) {
  const g = new THREE.Group(), r = rng(260 + i), b = new THREE.Group(), geo = (w, h, d, sx, sy, sz, s) => warnaMuka(jitter(new THREE.BoxGeometry(w, h, d, sx, sy, sz), .07, s), TANAH[i], s + 1, .22);
  const sl = mesh(geo(LW, LH, LD, 11, 2, 7, 30 + i), VC(), LX, LH / 2, 0); b.add(sl); g.b = b; g.add(b);
  for (let j = 0; j < 9; j++) { const s = .05 + r() * .07, q = rock(900 + i * 20 + j, s, [0x9a948c, 0x847c78, 0xb0a698][j % 3]); q.position.set(LX - LW / 2 + .2 + r() * (LW - .4), .06 + r() * (LH - .14), LD / 2 - .01); if (Math.abs(q.position.x + .72) < PW / 2 + .08) q.position.x = .16 + r() * 1.1; b.add(q); }
  // the part behind, only used when the layers become steps: a deep block with grass on the tread
  const bk = mesh(geo(LW, LH, 6, 11, 2, 20, 50 + i), VC(), LX, LH / 2, -LD / 2 - 2.9); g.bk = bk; b.add(bk);
  const pn = papan(...DATA[i]); pn.position.set(-.72, LH / 2, LD / 2 + .06); g.pn = pn; b.add(pn);
  const cel = mesh(new THREE.PlaneGeometry(LW + .5, .34), basic(0xffc460, add({ map: canvasTex(8, 128, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#000'); l.addColorStop(.5, '#fff'); l.addColorStop(1, '#000'); c.fillStyle = l; c.fillRect(0, 0, w, h); }), opacity: 0 })), LX, .0, LD / 2 + .075); cel.userData.noCast = true; g.cel = cel; g.add(cel);
  return g;
}
// what each day brings: a ringing phone, a letter, a school bag. Origin on the ground
export function barang() {
  const tx = canvasTex(500, 1025, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#c8323f'); l.addColorStop(1, '#7a1f4a'); c.fillStyle = l; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(250, 330, 140, 0, 7); c.fill(); c.fillStyle = MERAH; c.fillRect(222, 240, 56, 180); c.fillRect(160, 302, 180, 56); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 88px Poppins'; c.fillText('Hospital', 250, 590); c.font = '600 44px Poppins'; c.fillText('Panggilan masuk', 250, 660); for (const [x, k] of [[140, '#ff5a5a'], [360, '#3fd06a']]) { c.fillStyle = k; c.beginPath(); c.arc(x, 860, 64, 0, 7); c.fill(); } });
  const a = new THREE.Group(), ph = telefon(tx); ph.scale.setScalar(.46); ph.position.y = .5; a.add(ph); a.q = ph;
  const sr = canvasTex(900, 600, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d2c4a4'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, 300); c.lineTo(w, 0); c.stroke(); c.fillStyle = INK; c.beginPath(); c.moveTo(130, 420); c.lineTo(230, 355); c.lineTo(330, 420); c.fill(); for (let i = 0; i < 4; i++) c.fillRect(148 + i * 48, 432, 22, 62); c.fillRect(130, 502, 200, 22); c.font = '800 120px Poppins'; c.textBaseline = 'middle'; c.fillText('BANK', 380, 452); c.fillStyle = MERAH; c.beginPath(); c.arc(w / 2, 292, 46, 0, 7); c.fill(); });
  const b = new THREE.Group(), en = new THREE.Group(); en.add(box(1.02, .68, .07, M(0xe6dcc4)), mesh(new THREE.PlaneGeometry(1.0, .667), new THREE.MeshLambertMaterial({ map: sr, emissive: 0xffffff, emissiveMap: sr, emissiveIntensity: .3 }), 0, 0, .037)); en.position.y = .37; b.add(en); b.q = en;
  const c = new THREE.Group(), bg = new THREE.Group(), bl = M(0x2f6fd0, { emissive: 0x0a1c3c }), b2 = M(0x2458ac, { emissive: 0x081630 }), or = M(0xff9a3c, { emissive: 0x4a2408 }), yl = M(0xffd05a, { emissive: 0x4a3408 }); const sh = new THREE.Shape(); sh.moveTo(-.33, 0); sh.lineTo(.33, 0); sh.lineTo(.36, .55); sh.quadraticCurveTo(.3, .86, 0, .88); sh.quadraticCurveTo(-.3, .86, -.36, .55); sh.closePath();
  bg.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1, curveSegments: 4 }), bl, 0, .02, -.18), box(.5, .3, .1, or, 0, .24, .2), box(.52, .07, .12, yl, 0, .38, .2), box(.6, .05, .06, b2, 0, .58, .16), box(.09, .1, .05, yl, 0, .55, .2)); const hd = mesh(new THREE.TorusGeometry(.1, .025, 5, 10, Math.PI), b2, 0, .88, 0); bg.add(hd); for (const s of [-1, 1]) { const st = mesh(new THREE.TorusGeometry(.26, .035, 5, 10, Math.PI), b2, s * .2, .42, -.18); st.rotation.set(0, Math.PI / 2, Math.PI / 2); bg.add(st); } c.add(bg); c.q = bg;
  return [a, b, c];
}
// clods that fall with a layer, bounce once and roll outward. set(t, T, top): T = impact, top = height they land on
export function gumpal(n, i, seed) {
  const r = rng(seed), im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), VC0(), n), S = [...Array(n)].map((_, k) => { im.setColorAt(k, C.setHex(TANAH[i][k % 3])); return [r(), r(), r(), r(), r()]; }); im.frustumCulled = false; im.castShadow = true;
  im.set = (t, T, top) => { im.visible = t > T - .8 && t < T + 2.6; if (!im.visible) return; S.forEach(([a, b, c, d, e], k) => { const hit = T - .1 + .3 * a, u = t - hit, s = (.035 + .075 * d * d) * (1 - p(u, 1.5, 2.3)), x0 = LX + (b - .5) * LW * 1.15, z0 = (c - .35) * LD * .9, dx = (x0 - OX * .3) * (.35 + .5 * e), dz = (.15 + .6 * d) * (z0 > 0 ? 1 : -.6); let x = x0, z = z0, y; if (u < 0) y = top + 14 * u * u + 1.5 * -u; else { const f = Math.min(1, u / .55), q = eo(Math.min(1, u / 1.1)); x += dx * q; z += dz * q; y = Math.max(.03, lerp(top + .03, Math.abs(x - LX) > LW / 2 || z > LD / 2 ? .03 : top + .03, eio(clamp(u / .7)))) + (.18 + .35 * e) * 4 * f * (1 - f); } O3.position.set(x, y, z); O3.rotation.set(a * 6 + t * 3 * (u < .9 ? 1 : 0), b * 6, c * 6); O3.scale.setScalar(Math.max(0, s)); O3.updateMatrix(); im.setMatrixAt(k, O3.matrix); }); im.instanceMatrix.needsUpdate = true; }; return im;
}
function VC0() { return new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }); }
// a thin trickle of soil from above. set(t, from, to, x, z, top, k)
export function curah(n = 90, seed = 5) {
  const r = rng(seed), im = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.035), M(0xc09060), n), S = [...Array(n)].map(() => [r(), r(), r(), r()]); im.frustumCulled = false;
  im.set = (t, a, b, x, z, top, w = .9) => { im.visible = t > a && t < b + 1; if (!im.visible) return; S.forEach(([q, h, d, s], i) => { const T = lerp(a, b, q), u = t - T, y = top + 3.4 - 1.2 * u - 4.2 * u * u; O3.position.set(x + (h - .5) * w, y, z + (d - .5) * .5); O3.scale.setScalar(u < 0 || y < top ? 0 : .6 + s); O3.rotation.set(u * 6, i, u * 4); O3.updateMatrix(); im.setMatrixAt(i, O3.matrix); }); im.instanceMatrix.needsUpdate = true; }; return im;
}
// soft dust. set(k 0..1, colour multiplier)
export function debu(n = 24, seed = 4, col = 0xb08a68) {
  const r = rng(seed), g = new THREE.Group(), L = [...Array(n)].map(() => { const q = glow(col, 1, false); q.material.fog = false; q.u = [r() * 6.283, r(), r(), r()]; g.add(q); return q; });
  g.set = (k, op = .5, sp = 1) => { g.visible = k > 0 && k < 1 && op > 0; if (!g.visible) return; L.forEach(q => { const [a, b, c, d] = q.u, e = eo(clamp(k * 1.25 - d * .2)); q.position.set(Math.cos(a) * (.7 + 1.7 * b) * e * sp, .12 + (.25 + 1.2 * c) * e, .35 + Math.sin(a) * 1.0 * e + .7); q.scale.setScalar(.7 + 2.0 * e * (.6 + .6 * b)); q.material.opacity = op * Math.sin(Math.PI * clamp(.12 + k * .88)) * (1 - k * .25); }); }; return g;
}
// soil on the man's shoulders and cap. On `spine`; set(k): 1 = lies there, falling to 0 = shaken off
export function tanahBahu() {
  const g = new THREE.Group(), r = rng(31), L = [...Array(34)].map((_, i) => { const s = i % 2 ? 1 : -1, q = mesh(new THREE.DodecahedronGeometry(.035 + r() * .05, 0), M(TANAH[i % 3][i % 3])); q.a = V(s * (.1 + r() * .3), .73 + r() * .07, (r() - .5) * .34); if (i > 27) q.a.set((r() - .5) * .3, 1.6 + r() * .03, (r() - .5) * .2); q.v = [s * (.9 + r() * 1.3), 1.0 + r() * 1.4, (r() - .5) * 1.6, r()]; g.add(q); return q; });
  g.set = (t, on, off) => L.forEach((q, i) => { const T = on + i * .012, F = off + q.v[3] * .5, u = Math.max(0, t - F), s = eo(p(t, T, T + .2)) * (1 - p(u, .55, .85)); q.visible = s > .001; q.position.set(q.a.x + q.v[0] * u, q.a.y + q.v[1] * u - 4.6 * u * u, q.a.z + q.v[2] * u); q.rotation.set(u * 9, i, u * 7); q.scale.setScalar(Math.max(.001, s)); }); return g;
}
// small shoots on the treads at sunrise. set(k 0..1). z range per step
export function tunas(steps) {
  const r = rng(12), g = new THREE.Group(), S = []; steps.forEach(([y, z0, z1]) => { for (let i = 0; i < 26; i++) { const x = LX + (r() - .5) * (LW - .25); if (Math.abs(x - OX) < .3 && z1 - z0 < 1) continue; S.push([x, y, lerp(z0, z1, r()), r(), r()]); } }); const im = new THREE.InstancedMesh(new THREE.ConeGeometry(.035, .2, 3).translate(0, .1, 0), VC0(), S.length); S.forEach((_, i) => im.setColorAt(i, C.setHex([0x7cc05a, 0x9ad468, 0x5fae4e][i % 3]))); im.frustumCulled = false; g.add(im);
  g.set = k => { g.visible = k > 0; if (!k) return; S.forEach(([x, y, z, a, b], i) => { const e = eo(clamp(k * 1.7 - a * .7)); O3.position.set(x, y - .01, z); O3.rotation.set((b - .5) * .7, a * 6, (a - .5) * .7); O3.scale.setScalar(Math.max(.001, e * (.6 + .8 * b) * (x < .12 && y < 1.2 ? .5 : 1))); O3.updateMatrix(); im.setMatrixAt(i, O3.matrix); }); im.instanceMatrix.needsUpdate = true; }; return g;
}
// one glowing footprint with a soft column of light; toe towards -z. set(k 0..1, t)
const texTapak = () => canvasTex(128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.shadowColor = '#ffd070'; c.shadowBlur = 16; c.fillStyle = '#fff7d8'; c.beginPath(); c.moveTo(42, 96); c.bezierCurveTo(24, 66, 100, 48, 104, 92); c.bezierCurveTo(108, 130, 86, 150, 90, 184); c.bezierCurveTo(92, 240, 38, 240, 42, 194); c.bezierCurveTo(46, 160, 52, 130, 42, 96); c.fill(); [[96, 38, 13], [74, 32, 9.5], [57, 38, 8.5], [43, 49, 7.5], [33, 62, 6.5]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x, y, r, r * 1.2, 0, 0, 7); c.fill(); }); });
export function tapakCahaya(kiri) {
  const g = new THREE.Group(), a = mesh(new THREE.PlaneGeometry(.36, .72).rotateX(-Math.PI / 2), basic(0xffffff, { map: texTapak(), transparent: true, depthWrite: false, fog: false }), 0, .03, 0); if (kiri) a.scale.x = -1; a.material.side = THREE.DoubleSide; a.renderOrder = 3; const f = mesh(new THREE.PlaneGeometry(1.5, 1.7).rotateX(-Math.PI / 2), basic(0xffb850, add({ map: glow(0xffffff, 1).material.map })), 0, .02, 0); f.renderOrder = 2;
  const cn = mesh(new THREE.CylinderGeometry(.34, .24, 1.5, 14, 1, true), basic(0xffd888, add({ side: THREE.DoubleSide, map: canvasTex(8, 128, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#000'); l.addColorStop(1, '#999'); c.fillStyle = l; c.fillRect(0, 0, w, h); }) })), 0, .76, 0); g.add(f, a, cn); g.traverse(q => { q.userData.noCast = true; });
  g.set = (k, t) => { g.visible = k > 0; a.material.opacity = k; a.scale.y = 1; const e = eo(k); a.scale.set((kiri ? -1 : 1) * lerp(1.7, 1, e), 1, lerp(1.7, 1, e)); f.material.opacity = k * (.62 + .12 * Math.sin(t * 2.4)); cn.material.opacity = .55 * k; cn.scale.y = Math.max(.01, e); }; return g;
}

// ---------------------------------------------------------------- open field: hills, stars, moon, sunrise. set({ night 0..1, sun 0..1 }, t)
export function lapang() {
  const g = new THREE.Group(), r = rng(26); g.add(mesh(warnaMuka(jitter(new THREE.PlaneGeometry(90, 80, 46, 42).rotateX(-Math.PI / 2), .2, 6), [0x7a8a56, 0x72824e, 0x84945c, 0x8a8a5a], 9, .14), VC(), 0, -.12, -30)); g.add(mesh(warnaMuka(new THREE.CircleGeometry(4.6, 22).rotateX(-Math.PI / 2).scale(1.12, 1, 1.75), [0x9a7a56, 0x8e704e, 0xa4845e], 10, .12), VC(), 0, .0, -.2));
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, m = mesh(jitter(new THREE.IcosahedronGeometry(1, 2), .1, 40 + i), M([0x647c54, 0x728a5c, 0x587048][i % 3])); m.scale.set(8 + r() * 6, 1.4 + r() * 1.7, 4); m.position.set(s * (5 + (i >> 1) * 6), -.8, -26 - (i % 3) * 6); g.add(m); }
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, h = 5 + r() * 5, m = mesh(jitter(new THREE.ConeGeometry(1, 1, 7, 3), .16, 70 + i), M([0x7a78a4, 0x6a6a98][i % 2])); m.scale.set(6 + r() * 5, h, 5); m.position.set(s * (7 + (i >> 1) * 7), h / 2 - 1.6, -56); g.add(m); } g.add(box(180, 5, .5, M(0x6a6a98), 0, -.9, -57));
  for (let i = 0; i < 34; i++) { const x = (r() < .5 ? -1 : 1) * (2.3 + r() * 5), z = 4 - r() * 14; if (i % 3) { const m = mesh(new THREE.ConeGeometry(.05, .3 + r() * .25, 3), M(0x7f9a50), x, .1, z); m.rotation.z = (r() - .5) * .5; g.add(m); } else { const m = rock(700 + i, .1 + r() * .16, [0x9a9288, 0x867e78][i % 2]); m.position.set(x, .04, z); g.add(m); } }
  const st = [...Array(110)].map(() => { const e = gl(r() > .3 ? 0xdfe6ff : 0xffe6b0, .5 + r() * .7, (r() - .5) * 62, 7 + r() * 46, -82, 0); e.userData.a = r() * 6; g.add(e); return e; }), mn = [mesh(new THREE.CircleGeometry(1.9, 26), basic(0xfff6dc, { fog: false, transparent: true })), gl(0xbccaff, 14, 0, 0, 0, .5)], sn = [mesh(new THREE.CircleGeometry(3.4, 32), basic(0xfff4d0, { fog: false, transparent: true })), gl(0xffd890, 26, 0, 0, 0, 0), gl(0xff9a50, 64, 0, 0, 0, 0)]; g.add(...mn, ...sn);
  const ray = [...Array(12)].map((_, i) => { const q = mesh(new THREE.PlaneGeometry(2.2, 40).translate(0, 22, 0), basic(0xffe2a0, add({ opacity: 0, side: THREE.DoubleSide, map: canvasTex(32, 256, (c, a, b) => { const l = c.createLinearGradient(0, 0, 0, b); l.addColorStop(0, '#000'); l.addColorStop(1, '#fff'); c.fillStyle = l; c.fillRect(0, 0, a, b); }) }))); g.add(q); return q; });
  g.set = ({ night = 1, sun = 0, moonX = -9, moonY = 30, sunX = 1.2 }, t) => { st.forEach(e => { e.visible = night > .01; e.material.opacity = night * (.5 + .3 * Math.sin(t * 1.3 + e.userData.a)); }); mn.forEach((e, i) => { e.visible = night > .01; e.position.set(moonX, moonY, -78 - i * .5); e.material.opacity = i ? night * .5 : clamp(night * 1.6); }); const y = lerp(-3.5, 8.5, sun); sn.forEach((e, i) => { e.visible = sun > .001; e.position.set(sunX, y, -76 + (i ? -1 - i : 0)); e.material.opacity = [1, .9, .55][i] * clamp(sun * 3); }); ray.forEach((q, i) => { q.visible = sun > .05; q.position.set(sunX, y, -79.5); q.rotation.z = i * Math.PI / 6 + t * .03; q.material.opacity = .15 * eio(clamp(sun * 1.4 - .2)) * (.7 + .3 * Math.sin(t * .9 + i * 2)); }); }; return g;
}

// ---------------------------------------------------------------- the empty well in the desert, without posts or rope. Depth 13, rim at y .9
export function perigi() {
  const w = telaga(13); w.children.slice(3).forEach(q => { q.visible = false; }); const g = new THREE.Group(); g.add(w); g.w = w; return g;
}
// sand around the well in small facets, so the ground reads as low-poly at night too
export function pasir() {
  const q = new THREE.RingGeometry(RP + .5, 26, 44, 20), a = q.attributes.position, r = rng(77); for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), d = Math.hypot(x, y), u = (d - RP - .5) / (25.5 - RP), k = (RP + .5 + (25.5 - RP) * u * u) / d; a.setXY(i, x * k, y * k); a.setZ(i, .012 + (d > RP + 1 ? r() * .1 * Math.min(1, u * 4) : 0)); }
  const g = mesh(warnaMuka(q.rotateX(-Math.PI / 2), [0xe0b478, 0xd4a468, 0xe8c088, 0xca9a62], 78, .2), VC()); g.castShadow = false; return g;
}
// shadows at the rim, seen from below: heads and shoulders leaning in. set(k 0..1 each arrives, turn = drift along the rim)
export function bayangBibir(n, seed, col = 0x080a1c) {
  const g = new THREE.Group(), r = rng(seed), m = basic(col, { fog: false }), L = [...Array(n)].map((_, i) => { const q = new THREE.Group(), s = .85 + r() * .3; q.add(mesh(new THREE.IcosahedronGeometry(.2 * s, 1), m, -.02, 0, 0)); const tb = mesh(new THREE.TorusGeometry(.17 * s, .075 * s, 6, 12), m, .05, .03, 0); tb.rotation.y = Math.PI / 2; const bd = mesh(jitter(new THREE.CylinderGeometry(.2 * s, .5 * s, .75, 8), .04, seed + i), m, .5, 0, 0); bd.rotation.z = Math.PI / 2; bd.scale.z = 1.1; q.add(tb, bd); q.scale.setScalar(1.3); q.a = i / n * 6.283 + (r() - .5) * .5; q.d = r(); g.add(q); return q; });
  g.set = (k, turn, t, dalam = .5) => { g.visible = k > 0; L.forEach((q, i) => { const e = eio(clamp(k * 1.6 - q.d * .6)), a = q.a + turn, R0 = lerp(2.0, dalam + .55 + q.d * .16, e) + .02 * Math.sin(t * 1.7 + i * 2); q.position.set(Math.cos(a) * R0, 1.15 + q.d * .2, Math.sin(a) * R0); q.rotation.y = -a; q.rotation.x = .05 * Math.sin(t * 1.3 + i); }); }; return g;
}
// camel head and neck as a flat shadow over the rim, seen from below. Lies in the XZ plane, neck towards +x
export function bayangUnta(col = 0x080a1c) {
  const s = new THREE.Shape(); [[1.9, -.42], [1.1, -.3], [.62, -.04], [.42, .3], [.2, .38], [-.2, .3], [-.34, .2], [-.36, .06], [-.2, .0], [.1, -.02], [.22, -.2], [.42, -.62], [.9, -.98], [1.9, -1.2]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new THREE.Group(), m = basic(col, { fog: false, side: THREE.DoubleSide }); g.add(mesh(new THREE.ShapeGeometry(s).rotateX(Math.PI / 2), m)); for (const x of [.2, .34]) { const e = mesh(new THREE.ConeGeometry(.06, .2, 4), m, x, 0, .42); e.rotation.x = Math.PI / 2; g.add(e); } return g;
}
// far pyramids, only a hint of the direction of Egypt
export function piramid() { const g = new THREE.Group(); [[-10, -84, 9], [-1, -90, 6.5], [6, -92, 4.6]].forEach(([x, z, h], i) => { const q = new THREE.ConeGeometry(1, 1, 4, 1); q.rotateY(.5 + i * .1); q.translate(0, .5, 0); const m = mesh(q, M([0xc08a78, 0xb48074, 0xaa7a74][i])); m.scale.set(h * 1.05, h, h * 1.05); m.position.set(x, -1, z); g.add(m); }); return g; }

// ---------------------------------------------------------------- stone stairs with two rails. set(left 0..1, right 0..1, t)
export const NT = 13, TW = 3.1, TR = .34, TT = .62; // steps, width, rise, tread
export function tangga() {
  const g = new THREE.Group(), r = rng(9), pal = [0x9a94b4, 0x8c86a8, 0xa8a2c0, 0x807a9c], stg = [];
  for (let i = 0; i < NT; i++) { const h = TR, b = mesh(warnaMuka(jitter(new THREE.BoxGeometry(TW, h + .5, TT + .5, 7, 2, 2), .035, 300 + i), pal, 40 + i, .14), VC(), 0, i * TR + h / 2 - .25, -i * TT - .25); g.add(b); }
  const rail = s => { const L = [], post = M(0x6e6890); for (let i = 0; i <= NT; i++) { const x = s * (TW / 2 - .12), y = i * TR, z = -i * TT + .15; if (i % 2 === 0) { const q = mesh(new THREE.CylinderGeometry(.075, .1, 1.1, 6), post, x, y + .5, z); g.add(q, mesh(new THREE.IcosahedronGeometry(.13, 0), M(0x8a84ac), x, y + 1.12, z)); } if (i < NT) { const m = new THREE.MeshLambertMaterial({ color: 0x8a84a8, emissive: 0xffb43c, emissiveIntensity: 0, flatShading: true }), len = Math.hypot(TR, TT), q = mesh(new THREE.CylinderGeometry(.085, .085, len + .04, 7), m, x, y + 1.12 + TR / 2, z - TT / 2); q.rotation.x = -Math.PI / 2 + Math.atan2(TR, TT); const h = gl(0xffb850, 1.25, x, y + 1.14 + TR / 2, z - TT / 2, 0); g.add(q, h); L.push([m, h]); } } return L; };
  g.L = rail(-1); g.R = rail(1);
  for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1, k = i / 44, m = rock(400 + i, .45 + r() * .7, [0x5a5684, 0x4c4a76, 0x68628e][i % 3]); m.position.set(s * (TW / 2 + .55 + r() * 1.5), k * NT * TR - .5 + r() * .3, .9 - k * NT * TT); g.add(m); if (i % 3 === 0) { const f = mesh(jitter(new THREE.IcosahedronGeometry(.32 + r() * .2, 0), .12, 480 + i), M([0x4a7a5c, 0x3f6c56][i % 2]), m.position.x - s * .2, m.position.y + .55, m.position.z + .2); g.add(f); } }
  g.add(mesh(warnaMuka(jitter(new THREE.PlaneGeometry(30, 14, 16, 8).rotateX(-Math.PI / 2), .15, 3), [0x4a4874, 0x54507e, 0x444270], 8), VC(), 0, -.12, 4));
  g.set = (a, b, t) => { [[g.L, a], [g.R, b]].forEach(([L, k]) => L.forEach(([m, h], i) => { const e = eio(clamp(k * (NT + 3) - i, 0, 3) / 3), w = .85 + .15 * Math.sin(t * 2.2 - i * .7); m.emissiveIntensity = 1.15 * e * w; m.color.setHex(0x8a84a8).lerp(C.setHex(0xffd070), e); h.material.opacity = .5 * e * w; })); }; return g;
}

// ---------------------------------------------------------------- the empty hall. The round window repeats the ring of stones and the circle of sky of the well
export const TJ = V(0, 5.0, -9.2), TJR = 1.5;
export function dewan() {
  const g = new THREE.Group(), r = rng(15), W = 9.4, zb = -9.3, wl = [0xe2c08e, 0xdab582, 0xe8c89a, 0xd4ae7a];
  const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, 11); s.lineTo(-W / 2, 11); s.closePath(); const hl = new THREE.Path(); hl.absarc(TJ.x, TJ.y, TJR, 0, 6.2832, true); s.holes.push(hl); g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false, curveSegments: 14 }), M(0xdcb884), 0, 0, zb - .5));
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, q = mesh(jitter(new THREE.BoxGeometry(.5, .42, .4), .05, 500 + i), M([0xb79a78, 0xa68a6c, 0xc4a884, 0x9a8470][Math.floor(r() * 4)]), TJ.x + Math.cos(a) * (TJR + .16), TJ.y + Math.sin(a) * (TJR + .16), zb + .08); q.rotation.z = a + Math.PI / 2; g.add(q); }
  g.add(box(10, .04, 16, M(0x9a7048), 0, -.09, zb + 7.5)); for (let i = -5; i < 5; i++) for (let j = 0; j < 15; j++) { const q = box(.985, .1, .985, M((i + j) % 2 ? 0xc99a68 : 0xddb684), i + .5, -.05, zb + .5 + j); g.add(q); }
  for (const x of [-1, 1]) g.add(box(.5, 11, 18, M(0xc8a06c), x * (W / 2 + .25), 5.5, zb + 8));
  const st = M(0xe8d0a4), dk = M(0x2f6f8f), rd = M(0xb5503a), gd = M(0xe3ad3e, { emissive: 0x3a2200 }); for (const x of [-1, 1]) for (let j = 0; j < 4; j++) { const q = new THREE.Group(); q.add(cyl(.62, .7, .3, st, 0, .15, 0, 12), cyl(.4, .5, 5.6, st, 0, 3.0, 0, 10), cyl(.52, .5, .22, rd, 0, .95, 0, 10), cyl(.5, .49, .2, dk, 0, 1.2, 0, 10), cyl(.46, .46, .2, gd, 0, 4.7, 0, 10), cyl(.46, .46, .2, dk, 0, 4.95, 0, 10), cyl(.86, .42, .95, rd, 0, 6.2, 0, 10), cyl(.7, .4, .96, gd, 0, 6.21, 0, 10), cyl(.95, .86, .16, st, 0, 6.75, 0, 10), box(1.3, .5, 1.3, st, 0, 7.05, 0)); q.position.set(x * 3.35, 0, zb + 1.3 + j * 3.1); g.add(q); }
  for (const x of [-1, 1]) g.add(box(1.4, .9, 18, M(0xd2aa74), x * 3.35, 7.7, zb + 8)); const bd = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#e8cfa0'; c.fillRect(0, 0, w, h); const K = ['#2f6f8f', '#b5503a', '#e3ad3e']; for (let i = 0; i < 32; i++) { c.fillStyle = K[i % 3]; c.beginPath(); c.moveTo(i * 32, 108); c.lineTo(i * 32 + 16, 24); c.lineTo(i * 32 + 32, 108); c.fill(); } c.fillStyle = '#8a5a34'; c.fillRect(0, 0, w, 10); c.fillRect(0, 116, w, 12); }); g.add(mesh(new THREE.PlaneGeometry(W, .7), new THREE.MeshLambertMaterial({ map: bd }), 0, 2.2, zb + .02)); g.add(mesh(new THREE.PlaneGeometry(W, .7), new THREE.MeshLambertMaterial({ map: bd }), 0, 7.9, zb + .02));
  // daylight through the window: beam and a round patch on the floor
  const a = V(TJ.x, TJ.y, zb), b = V(0, 0, -2.2), d = b.clone().sub(a), bm = mesh(new THREE.CylinderGeometry(TJR * .98, TJR * 1.25, d.length(), 26, 1, true), basic(0xffe6b0, add({ side: THREE.DoubleSide, opacity: .2, map: canvasTex(8, 256, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#fff'); l.addColorStop(1, '#222'); c.fillStyle = l; c.fillRect(0, 0, w, h); }) }))); bm.position.copy(a).addScaledVector(d, .5); bm.quaternion.setFromUnitVectors(V(0, -1, 0), d.clone().normalize()); bm.userData.noCast = true; g.add(bm); g.bm = bm;
  const pt = mesh(new THREE.CircleGeometry(1.6, 30).rotateX(-Math.PI / 2), basic(0xffdf9a, add({ opacity: .34 })), 0, .012, -2.2); pt.scale.z = 1.9; pt.userData.noCast = true; g.add(pt); g.pt = pt; const h = gl(0xffe6b0, 7.5, TJ.x, TJ.y, zb + .4, .55); g.add(h); g.h = h;
  g.d = [...Array(40)].map(() => { const q = gl(0xfff0c8, .07 + r() * .07, 0, 0, 0, 0); q.u = [r(), r() * 6.283, Math.sqrt(r()), r() * 6]; g.add(q); return q; }); g.set = t => { g.d.forEach(q => { const [u, an, rr, ph] = q.u, k = (u + t * .02) % 1, c = a.clone().addScaledVector(d, k); q.position.set(c.x + Math.cos(an + t * .1) * rr * 1.2, c.y + Math.sin(an + t * .1) * rr * 1.1, c.z); q.material.opacity = .8 * Math.sin(Math.PI * k) * (.6 + .4 * Math.sin(t * 1.6 + ph)); }); bm.material.opacity = .19 + .02 * Math.sin(t * .8); }; return g;
}
// men in robes who stand behind the camera: only their shadows reach the floor. set(k 0..1 walk in, t)
export function tetamu() {
  const g = new THREE.Group(), r = rng(11), X = [-1.7, -.82, .1, .98, 1.8]; const L = X.map((x, i) => { const c = makeChar('kid'), tb = mesh(new THREE.TorusGeometry(.31, .11, 6, 14), M(0x222222), 0, .22, -.02); tb.rotation.x = Math.PI / 2 - .15; c.head.add(tb, mesh(new THREE.SphereGeometry(.34, 9, 5, 0, 6.3, 0, 1.6), M(0x222222), 0, .22, -.02)); c.hips.add(mesh(new THREE.CylinderGeometry(.36, .5, 1.05, 10), M(0x222222), 0, -.5, 0)); c.root.scale.setScalar(.92 + r() * .14); c.root.rotation.y = Math.PI; c.d = [x, r() * 1.1, r() * 6]; g.add(c.root); return c; });
  g.set = (k, t) => L.forEach((c, i) => { const [x, z, a] = c.d, w = clamp(k * 1.25 - i * .05), s = Math.sin(w * 26 + a) * (w < 1 ? 1 : 0); c.root.position.set(x, .02 * Math.abs(s), lerp(9, 0, eio(w)) + z); c.setPose({ spineX: .05, spineZ: .02 * Math.sin(t * 1.1 + a), neckX: .1 * (w >= 1 ? 1 : 0), neckY: .22 * Math.sin(t * .7 + a), lHand: [.44, -.08, .06 + .2 * s], rHand: [-.44, -.08, .06 - .2 * s], lFoot: [.13, -.955, .22 * s], rFoot: [-.13, -.955, -.22 * s] }); }); g.L = L; return g;
}
export { siluet };
