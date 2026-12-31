// EP40: the dining table (babak 1, 2, 10, 16, 17 and the beginning of 18) and the pictures on the phone's screen.
// The kitchen is EP37's, at night. New here: our own chair, the cup with its steam, motes in the air, the wall behind our chair, the chat screens.
// The chat app is invented; what the forwarded message says stays blurred, only its instruction can be read. No figure is shown, only one hand.
import { THREE, M, box, lerp, clamp, p, eio, rng, glow } from '../../src/lib.js';
import { V } from '../../ep8/src/kit.js';
import { mesh, cyl } from '../../ep9/src/props.js';
import { gl } from '../../ep20/src/benda.js';
import { dapur, cawan, YM } from '../../ep37/src/benda.js';
import { bakar, kabur, kertasDinding } from '../../ep36/src/benda.js';
export { YM };

// ---------------------------------------------------------------- our chair: a tall back to lean on
function kerusiKita() {
  const g = new THREE.Group(), a = M(0xc98248), b = M(0x93592f), c = M(0x3b7f8c), c2 = M(0x4c98a4);
  g.add(box(1.62, .15, 1.5, a, 0, 1.45, 0), box(1.42, .16, 1.3, c, 0, 1.60, 0), box(1.28, .06, 1.16, c2, 0, 1.70, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(.16, 1.45, .16, b, x * .68, .72, z * .62));
  for (const x of [-1, 1]) { g.add(box(.17, 2.75, .16, a, x * .70, 2.82, -.66)); g.add(mesh(new THREE.IcosahedronGeometry(.13, 1), M(0xe3ad3e, { emissive: 0x2a1a00 }), x * .70, 4.26, -.66)); }
  g.add(box(1.5, .46, .13, a, 0, 3.92, -.66), box(1.36, .15, .11, a, 0, 2.10, -.66)); for (const x of [-.42, -.14, .14, .42]) g.add(box(.15, 1.62, .08, b, x, 2.95, -.66)); return g;
}
// ---------------------------------------------------------------- the wall behind it: a low cupboard, three frames without pictures of anyone, a plant
function dindingDepan() {
  const g = new THREE.Group(), w = M(0x9296da), tr = M(0xf5e6c6), k = M(0x9a6238), k2 = M(0xb47748), em = M(0xe3ad3e, { emissive: 0x2a1a00 }), z = 7.6;
  g.add(box(13.4, 9.4, .3, w, -.8, 4.7, z + .15), box(13.4, 3.0, .08, M(0x3f9a92), -.8, 1.5, z - .02), box(13.4, .14, .14, tr, -.8, 3.06, z - .06));
  g.add(box(4.2, 2.5, 1.2, k, 2.2, 1.25, z - .7), box(4.4, .14, 1.36, k2, 2.2, 2.56, z - .7)); for (const x of [-1.32, 0, 1.32]) g.add(box(1.2, 2.0, .08, k2, 2.2 + x, 1.25, z - 1.33), mesh(new THREE.IcosahedronGeometry(.07, 1), em, 2.2 + x + .4, 1.4, z - 1.4));
  for (const [x, y, a, b, c] of [[-2.9, 5.6, 1.5, 1.9, 0x2f8a6a], [-1.0, 5.3, 1.3, 1.3, 0xe0a05a], [1.2, 5.9, 1.9, 1.4, 0x5a6ac0]]) { g.add(box(a + .22, b + .22, .10, k, x, y, z - .05), box(a, b, .12, tr, x, y, z - .06), box(a - .34, b - .34, .13, M(c), x, y, z - .07)); const s = mesh(new THREE.OctahedronGeometry(.28, 0), em, x, y, z - .14); s.scale.z = .3; g.add(s); }
  g.add(cyl(.34, .24, .5, M(0xd87a4a), 3.5, 2.88, z - .75, 9)); for (let i = 0; i < 10; i++) { const a = i * .7, l = mesh(new THREE.ConeGeometry(.11, 1.05, 4).translate(0, .52, 0), M(i % 2 ? 0x4a9450 : 0x63b45e), 3.5, 3.08, z - .75); l.rotation.set(Math.cos(a) * .5, 0, Math.sin(a) * .5); g.add(l); } return g;
}
// ---------------------------------------------------------------- the whole set. set({ jam: time that can stop, kerusi: our chair and its wall })
export function mejaMakan() {
  const g = new THREE.Group(), d = g.d = dapur(); g.add(d); for (const m of [d.mt, d.lt, d.lp]) m.userData.u.uBasah.value = 0;
  const cw = g.cw = cawan(0xfff2dc, 0xffc845, .26); cw.scale.setScalar(1.05); cw.position.set(.50, YM, -.42); cw.rotation.y = -.5; g.add(cw); const pr = cyl(.40, .28, .05, M(0xfbf2e0), .50, YM + .026, -.42, 18); g.add(pr);
  // steam: soft low puffs that rise from the cup
  const r = rng(40); g.w = [...Array(18)].map((_, i) => { const q = glow(0xffeeda, 1, false); q.u = [(i + r() * .5) / 18, r(), r()]; q.renderOrder = 7; q.material.depthTest = true; g.add(q); return q; });
  g.m = [...Array(46)].map(() => { const q = gl(0xffe2ae, .018 + r() * .026, 0, 0, 0, 0); q.u = [(r() - .5) * 2.6, r(), -1.2 + r() * 3.4, r() * 6.28]; q.renderOrder = 8; g.add(q); return q; });
  g.kk = new THREE.Group(); const k = kerusiKita(); k.rotation.y = Math.PI - .10; k.position.set(.02, 0, 3.55); const kk = bakar(new THREE.Group().add(k)), dd = bakar(new THREE.Group().add(dindingDepan())); dd.castShadow = false; g.kk.add(kk, dd); g.add(g.kk);
  g.sorot = new THREE.PointLight(0xffd49a, 0, 7, 1.0); g.sorot.position.set(.2, 5.4, 1.9); g.add(g.sorot);
  const pinggan = new THREE.Group(); pinggan.add(cyl(.46, .30, .06, M(0xfbf6ea), 0, .03, 0, 20), cyl(.33, .33, .02, M(0xe9dcc2), 0, .065, 0, 20)); for (const [x, z, a] of [[-.10, .02, .3], [.13, -.05, 1.2], [.02, .14, 2.2]]) { const b = mesh(new THREE.CylinderGeometry(.12, .13, .055, 12), M(0xd8944a), x, .10, z); b.rotation.set(.1, a, .06); pinggan.add(b); } pinggan.position.set(-1.02, YM, -.30); const pb = bakar(new THREE.Group().add(pinggan)); g.add(pb);
  g.set = ({ jam = 0, kerusi = 0, sorot = 0 }) => { d.set({ lampu: 1, luar: 0, solat: .55, t: jam }); d.PL.intensity = 15; g.kk.visible = kerusi > 0; g.sorot.intensity = 9 * sorot;
    g.w.forEach(q => { const [a, b, c] = q.u, u = (a + jam * .13) % 1, y = u; q.position.set(cw.position.x + (b - .5) * .13 + .075 * Math.sin(y * 5.2 + jam * .5 + c * 1.6) * (.3 + y), YM + .54 + .98 * y, cw.position.z + (c - .5) * .10); q.scale.setScalar(.15 + .30 * y); q.material.opacity = .62 * Math.sin(Math.PI * Math.min(1, u * 1.04)) ** .8; });
    g.m.forEach(q => { const [x, y, z, f] = q.u, u = (y + jam * .02) % 1; q.position.set(x + .08 * Math.sin(jam * .5 + f), YM + .1 + 2.1 * u, z + .06 * Math.sin(jam * .4 + f * 2)); q.material.opacity = .75 * Math.sin(Math.PI * u) * (.55 + .45 * Math.sin(jam * 1.4 + f)); }); }; return g;
}

// ================================================================ the screen of the phone, 1000 x 2050
const F = (w, s) => `${w} ${s}px Poppins`, bulat = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function keluarga(c, x, y, r) { c.fillStyle = '#ffc845'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = '#3b2391'; for (const [dx, dy, k] of [[-.42, .10, .26], [.42, .10, .26], [0, -.06, .33]]) { c.fillStyle = dx ? '#6a4fd0' : '#3b2391'; c.beginPath(); c.arc(x + dx * r, y + dy * r - k * r * .55, k * r * .72, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + dx * r, y + dy * r + k * r * 1.55, k * r * 1.35, k * r * 1.45, 0, Math.PI, 0); c.fill(); } c.restore(); } // three round heads: the sign of the group
export const uiNotis = k => (c, w, h) => { // the phone rings: a notice of the group comes down over the wallpaper
  kertasDinding(c, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = F(800, 230); c.fillText('8:47', w / 2, 360); const e = 1 - (1 - clamp(k)) ** 3, y = lerp(-520, 640, e); c.fillStyle = `rgba(16,12,52,${.45 * e})`; c.fillRect(0, 0, w, h); c.save(); c.shadowColor = 'rgba(8,6,40,.6)'; c.shadowBlur = 50; c.shadowOffsetY = 18; c.fillStyle = '#fff'; bulat(c, 46, y, w - 92, 470, 74); c.fill(); c.restore();
  keluarga(c, 170, y + 128, 82); c.textAlign = 'left'; c.fillStyle = '#2b1a5c'; c.font = F(800, 100); c.fillText('Keluarga', 290, y + 116); c.fillStyle = '#ff4a38'; c.beginPath(); c.arc(w - 128, y + 112, 38, 0, 7); c.fill(); kabur(c, 92, y + 262, w - 190, 150, 2, 17);
};
const BARIS = [['“Sebarkan', 'kepada'], ['10', 'orang.', 'Jangan'], ['biar', 'ia', 'berhenti'], ['di', 'tangan', 'anda.”']];
const kepala = (c, w) => { c.fillStyle = '#3b2391'; c.fillRect(0, 0, w, 268); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = F(800, 44); c.fillText('8:47', 70, 60); c.fillRect(w - 150, 44, 62, 30); c.fillRect(w - 82, 52, 7, 14); keluarga(c, 142, 174, 66); c.fillStyle = '#fff'; c.font = F(800, 84); c.fillText('Keluarga', 236, 178); c.strokeStyle = '#cfc6f4'; c.lineWidth = 9; c.lineCap = 'round'; for (const y of [150, 178, 206]) { c.beginPath(); c.moveTo(w - 118, y); c.lineTo(w - 70, y); c.stroke(); } };
const latar = (c, w, h) => { c.fillStyle = '#e9e4f7'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(122,88,204,.09)'; for (let i = 0; i < 60; i++) { c.save(); c.translate((i % 6) * 190 + 40 * (Math.floor(i / 6) % 2), Math.floor(i / 6) * 205 + 260); c.rotate(.78); c.fillRect(-20, -20, 40, 40); c.restore(); } };
const butang = (c, w, y, tekan, kuning) => { const z = 1 - .035 * tekan; c.save(); c.translate(w / 2, y); c.scale(z, z); c.shadowColor = kuning ? 'rgba(255,176,32,.9)' : 'rgba(47,154,69,.85)'; c.shadowBlur = 34 + 50 * tekan; c.fillStyle = kuning ? '#ffc845' : '#2f9a45'; bulat(c, -430, -112, 860, 224, 112); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; if (tekan > .01) { c.fillStyle = `rgba(255,255,255,${.34 * tekan})`; bulat(c, -430, -112, 860, 224, 112); c.fill(); } c.fillStyle = kuning ? '#2b1a5c' : '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = F(800, 116); c.fillText('Hantar', -356, 10); c.restore(); };
// kata: how many words of the instruction have been spoken; tekan: the button
export const uiMesej = ({ kata = 99, tekan = 0, masuk = 1 }) => (c, w, h) => {
  latar(c, w, h); kepala(c, w); c.save(); const e = 1 - (1 - clamp(masuk)) ** 3; c.globalAlpha = clamp(masuk * 2); c.translate(48, 318 + 90 * (1 - e)); c.shadowColor = 'rgba(30,20,80,.28)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = '#fff'; bulat(c, 0, 0, 904, 1010, [18, 62, 62, 62]); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0;
  c.strokeStyle = c.fillStyle = '#7a6fb0'; c.lineWidth = 9; c.lineJoin = c.lineCap = 'round'; for (const q of [0, 26]) { c.beginPath(); c.moveTo(48 + q, 52); c.lineTo(74 + q, 76); c.lineTo(48 + q, 100); c.stroke(); } c.font = F(600, 52); c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('Diteruskan berkali-kali', 130, 80); kabur(c, 50, 160, 716, 300, 5, 17, '#5a5480');
  c.font = F(800, 83); let n = 0; BARIS.forEach((L, i) => { let x = 48; const y = 566 + i * 116; L.forEach(s => { const on = n < kata, cur = n === kata - 1; const lw = c.measureText(s).width; if (cur && kata <= 11) { c.fillStyle = '#ffd766'; bulat(c, x - 11, y - 54, lw + 22, 104, 24); c.fill(); } c.fillStyle = on ? '#c22a2a' : '#2b1a5c'; c.fillText(s, x, y + 6); x += lw + 24; n++; }); }); c.restore(); butang(c, w, 1492, tekan, false);
};
// babak 18: something good to send. The sign of the mosque, nothing to read but the button
export const uiBaik = ({ tekan = 0, logo }) => (c, w, h) => { latar(c, w, h); kepala(c, w); c.save(); c.shadowColor = 'rgba(30,20,80,.28)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = '#fff'; bulat(c, 48, 318, 904, 1010, [18, 62, 62, 62]); c.fill(); c.restore(); const g = c.createLinearGradient(0, 360, 0, 1290); g.addColorStop(0, '#f7b27a'); g.addColorStop(.55, '#ffe0a8'); g.addColorStop(1, '#fff6e2'); c.fillStyle = g; bulat(c, 88, 358, 824, 930, 44); c.fill(); if (logo) { const z = 700 / logo.width; c.drawImage(logo, 150, 823 - logo.height * z / 2, 700, logo.height * z); } butang(c, w, 1492, tekan, true); };
void p; void eio; void V;
