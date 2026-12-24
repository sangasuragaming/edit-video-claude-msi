// Tadabbur Surah Al-Hadid 20-23 — EP10 Masjid Saujana Impian
// One paddy field, one camera position; only the season changes. The camera first walks at "Berlumba-lumbalah".
// No faces; no depiction of paradise, hellfire or the companions.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, pop, vis, rng, camera, lights, glow, canvasTex, skyBg, palm, tree, box, el, fx, rise, M } from '../../src/lib.js';
import { CAPTIONS, SCENES, DURATION } from './captions.js';
import { AYAT } from './ayat.js';
import * as HD from '../../ep7/src/hand.js';
import { layers, chip, title, V, bez, src2, msiMosque, basic, panel, aim, pin, smooth, tag } from '../../ep8/src/kit.js';
import { mesh, cyl, doorLeaf } from '../../ep9/src/props.js';
import { buildSawah, season, mixMood, rice, patch, MOOD, SEASON } from './sawah.js';
import * as O from './benda.js';
const { mix } = HD, SLV = { sleeve: 0x5a64c0, cuff: 0x3f4896 }, makeHand = o => HD.makeHand({ ...SLV, ...o }); // one person, one shirt

const at = (k, word, n = 0) => { const q = CAPTIONS.filter(c => c.k === k).flatMap(c => c.w).filter(w => w[2].toLowerCase().startsWith(word.toLowerCase())); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n][0]; };
const st = k => SCENES[k - 1][0], en = k => SCENES[k - 1][1];
const B = [0, 0, st(2) - .3, st(3) - .45, st(4) - .4, st(5) - .75, st(6) - .4, st(7) - .5, st(8) - .5, st(9) - .6, st(10) - .5, st(11) - .6, st(12) - .5, DURATION + 1];
// a walk: speed v0 -> v1 over d seconds, one footstep every `step` units
const stride = (t0, v0, v1, d, step = 1.25) => { const dist = t => { const u = clamp(t - t0, 0, d); return v0 * u + (v1 - v0) * u * u / (2 * d) + v1 * Math.max(0, t - t0 - d); }, a = (v1 - v0) / d; return { dist, step, steps: end => { const l = []; for (let n = 1; ; n++) { const t = t0 + (-v0 + Math.sqrt(v0 * v0 + 2 * a * n * step)) / a; if (t >= end) return l; l.push(+t.toFixed(3)); } } }; };
const W7 = stride(at(7, 'Berlumba') - .1, .9, 4.6, B[8] - at(7, 'Berlumba')), W11 = stride(at(11, 'Jangan') - .1, 1.0, 7.4, B[12] - at(11, 'Jangan'));
export const CUE = { B, shutter: .18, like: at(1, 'ramai'), low: at(1, 'turunkan') - .05, wind: at(1, 'telefon') + .1, rewind: B[2] + .1, rain: at(2, 'menghijau') - .3,
  item: [at(3, 'permainan'), at(3, 'hiburan'), at(3, 'perhiasan'), at(3, 'bermegah'), at(3, 'harta')], anak: at(3, 'anak'), layu: at(4, 'layu'), kuning: at(4, 'menguning'), hancur: at(4, 'hancur'), dusk: B[5],
  crush: [at(6, 'tanaman'), at(6, 'cepat'), at(6, 'cepat') + .75, at(6, 'cantiknya'), at(6, 'hancur'), at(6, 'hancur') + .7, at(6, 'tumbuhnya')], step7: W7.steps(B[8] - .1), step11: W11.steps(B[12] - .4), thunder: [B[8] + .7, at(8, 'bumi'), at(8, 'menciptakannya') + 1.0], calm: B[9], drop: en(9) + .8,
  chest: at(10, 'musibah') - .1, lift: at(10, 'kebaikan') - .1, scan: st(12) + .95, open: at(12, 'ialah'), qr: at(12, 'untuk') + .05 };
window.CUE = CUE;
const A = '../../assets/img/';
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
const IMG = {};
const loadImg = (name, file) => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; });
const cam = camera(46), cam2 = camera(42); cam2.position.set(0, 0, 9); cam2.updateMatrixWorld(true); // cam2 looks at the foreground (hands, phone): 6.9 units high, 3.9 wide
const view = (c, x) => { c.position.set(x[0], x[1], x[2]); c.fov = x[6]; c.updateProjectionMatrix(); c.lookAt(x[3], x[4], x[5]); c.updateMatrixWorld(true); };
const place = (h, sz, f, q, node, off, pt) => { h.root.scale.setScalar(sz); aim(h, f, q); pin(h, node, off, pt); };
let SW, F = {}; // field; foreground sets by name

// ---------------------------------------------------------------- the field through the episode
const HOME = [0, 2.15, 8, 0, 1.75, -2, 46];
const walkView = (w, t, z0, tilt = 0) => { const d = w.dist(t), ph = d / w.step * Math.PI, a = Math.min(1, d * 1.2); return [Math.sin(ph) * .045 * a, 2.15 + (Math.abs(Math.sin(ph)) - .5) * .075 * a, z0 - d, Math.sin(ph) * .02 * a, 1.75 + tilt, z0 - d - 10, 46]; };
const calm = t => ({ lay: [.03, 0], gust: .3 }), Yk = ['kuning', 'kuning'], Y = season(Yk, 0);
function fieldAt(t, k) {
  if (k === 1) { view(cam, HOME); const w = eo(p(t, CUE.low + .3, CUE.low + 1.2)); return { near: Y, far: Y, md: mixMood('kering', 'kering', 0), wind: { lay: [.1 + .1 * w, 0], gust: .5 + .5 * w }, chaff: w }; }
  if (k <= 5) { // time runs back to green, then forward to straw, on the same frame
    const back = eio(p(t, CUE.rewind, CUE.rewind + 1.9)), x = t < B[4] ? lerp(3, 1, back) : smooth(t, [[B[4], 1], [CUE.layu - .5, 1], [CUE.layu + .5, 2], [CUE.kuning, 2.25], [CUE.kuning + .5, 3], [CUE.hancur, 3.1], [CUE.hancur + 1.3, 4]]);
    const s = season(['muda', 'hijau', 'layu', 'kuning', 'hancur', 'hancur'], x), dry = eio(p(t, CUE.layu - .6, CUE.kuning + .6)), dusk = eio(p(t, B[5] - .7, B[5] + .5)), rn = vis(t, CUE.rain, CUE.layu + .6, 1.0, 2.4) * (1 - .55 * eio(p(t, B[3], B[3] + 2)));
    const md = t < B[3] ? mixMood('kering', 'hujan', eio(p(t, CUE.rewind + .4, CUE.rewind + 2))) : t < CUE.layu - .6 ? mixMood('hujan', 'cerah', .35 * eio(p(t, B[3], B[3] + 2))) : dusk > 0 ? mixMood('kering', 'senja', dusk) : null;
    const up = eio(p(t, B[5] - .5, B[5] + 1.2)); view(cam, [0, 2.15, 8, 0, lerp(1.75, 3.55, up), -2, 46]);
    return { near: s, far: s, md: md || blendMood(dry), wind: { lay: [.04 + .07 * dry, 0], gust: lerp(.35, .6, dry) * (1 - .6 * dusk) }, rain: rn, chaff: .9 * vis(t, CUE.hancur, B[5], .5, .5), split: eio(p(t, B[5] - .1, B[5] + 1.3)) };
  }
  const near = season(['hancur', 'hancur'], 0);
  if (k === 6) { view(cam, [0, 2.15, 8, 0, 1.2, -2, 46]); return { near, far: near, md: mixMood('senja', 'senja', 0), wind: { lay: [.05, 0], gust: .2 } }; }
  if (k === 7) { view(cam, walkView(W7, t, 8, .12)); return { near, far: Y, md: mixMood('fajar', 'fajar', 0), wind: { lay: [.06, 0], gust: .45 }, sun: lerp(.6, 1, p(t, B[7], B[8])) }; }
  if (k === 8 || k === 9 || k === 10) {
    const c = eio(p(t, B[9] - .5, B[9] + 1.8)), g = (.55 + .45 * eio(p(t, B[8], B[8] + 1.6))) * (1 - c), fl = Math.max(0, ...CUE.thunder.slice(0, 3).map(x => { const u = t - x + .55; return u < 0 || u > .5 ? 0 : (u < .09 ? 1 : u < .16 ? .25 : .8 * (1 - (u - .16) / .34)); })) * (1 - c);
    view(cam, [0, 2.15, -14.6, 0, 1.75, -24.6, 46]); return { near, far: { ...Y, dr: lerp(Y.dr, 1.05, 1) }, md: mixMood('ribut', 'reda', c), wind: { lay: [lerp(.42, 1.0, g) * (k === 8 ? 1 : lerp(.42, 1, 1 - c)), .12 * g], gust: .25 + .9 * g }, gale: g, flash: fl * .9, chaff: g * .7 };
  }
  view(cam, walkView(W11, t, 8, .1)); return { near: Y, far: Y, md: mixMood('kering', 'fajar', eio(p(t, B[11] + .3, at(11, 'Berlumbalah')))), wind: { lay: [.08, 0], gust: .5 }, sun: eio(p(t, B[11] + .6, at(11, 'Berlumbalah') + .4)) };
}
function blendMood(k) { return mixMood('cerah', 'kering', k); }
const field = k => ({ draw(t) { const o = fieldAt(t, k); SW.draw(t, o, cam); return [[SW.sc, cam]]; } });

// ---------------------------------------------------------------- five things on the bund (babak 3-4)
function buildItems() {
  const s = F.items = {}, mk = [O.gasing, O.telefonKecil, O.cincin, O.piala, O.kunciKasut], X = [-1.4, -.7, 0, .7, 1.4], col = [0xc87a48, 0x9a6ae0, 0xf0c850, 0xe8b03a, 0xd8a890];
  s.l = mk.map((f, i) => { const g = new THREE.Group(), q = f(); q.position.set(...(q.userData.base ? [0, 0, 0] : [0, 0, 0])); g.add(q); g.scale.setScalar(1.12); g.position.set(X[i], .33, .22); SW.sc.add(g); const sh = mesh(new THREE.CircleGeometry(.24, 14).rotateX(-Math.PI / 2), basic(0x1a2a10, { transparent: true, opacity: .3, depthWrite: false }), X[i], .345, .24); SW.sc.add(sh); const d = O.debu(46, col[i], 40 + i); d.g.position.set(X[i], .36, .3); d.g.scale.setScalar(1.15); SW.sc.add(d.g); return { g, q, sh, d, x: X[i] }; });
  s.set = t => s.l.forEach((o, i) => { const T = CUE.item[i] - .08, a = pop(t, T, .4), off = i * .13, k = p(t, CUE.layu - .1 + off, CUE.hancur + .5 + off * .5), al = 1 - eio(clamp(k * 1.35)), on = t >= T && t < B[5]; o.g.visible = o.sh.visible = on; o.d.g.visible = false; if (!on) return; o.g.scale.setScalar(1.12 * a); o.g.position.y = .33 + .5 * (1 - eo(p(t, T, T + .3))) * .3; o.q.userData.tick?.(t); O.fade(o.g, al, clamp(k * 1.6)); o.sh.material.opacity = .3 * al * clamp(a); o.d.set(k); });
}
// ---------------------------------------------------------------- foreground sets, drawn over the field with their own camera
function fgScene(dir = [-3, 5, 7], sky = 0xfff2e0, hi = 1.5, dc = 0xffe6c0, di = 2.2) { const sc = new THREE.Scene(), L = lights(sc, { sky, ground: 0x7a5a48, hemi: hi, dirCol: dc, dirI: di, dir }); return { sc, L }; }
const HOLD = { c: [[.12, 1.15, 1.0], [.05, 1.12, 1.0], [.1, 1.15, 1.0], [.28, 1.2, 1.0]], thd: [[.86, .35, .36], [.62, .5, .6], [-.1, .95, .25]], sp: .07 };
function holdPhone(s, x, y, rz, rx = 0) { // hand behind, thumb over the right edge, fingertips over the left edge
  s.ph.position.set(x, y, 0); s.ph.rotation.set(rx, 0, rz); s.ph.updateMatrixWorld(true); const g = s.ph, dir = v => V(...v).applyQuaternion(g.quaternion).toArray();
  s.h.pose(HOLD); place(s.h, 2.12, dir([-.86, .5, .02]), dir([.02, .03, 1]), s.h.wrist, V(0, .5, .2), g.localToWorld(V(.1, -.8, -.12)));
}
const PSC = 2.95; // phone scale
function buildPhone() {
  const s = F.phone = fgScene(); s.cv = canvasTex(1000, 2050, () => {}); s.ph = O.telefon(s.cv); s.ph.scale.setScalar(PSC); s.h = makeHand(); s.sc.add(s.ph, s.h.root); s.key = '';
  s.photo = t => { // the picture of two months ago
    const n = Math.round(lerp(312, 1284, eo(p(t, CUE.like - .1, CUE.like + 1.1)))), lk = t >= 2.5, sh = Math.round(100 * (1 - p(t, CUE.shutter, CUE.shutter + .3))) * (t >= CUE.shutter), hs = t >= CUE.like && t < CUE.low + 1 ? Math.round((t - CUE.like) * 30) : -1, key = [n, lk, sh, hs].join(); if (key === s.key) return; s.key = key; const g = s.cv.userData.canvas.getContext('2d'); g.globalAlpha = 1; g.drawImage(IMG.photo, 0, 0, 1000, 2050);
    let l = g.createLinearGradient(0, 0, 0, 330); l.addColorStop(0, 'rgba(10,20,50,.55)'); l.addColorStop(1, 'rgba(10,20,50,0)'); g.fillStyle = l; g.fillRect(0, 0, 1000, 330); l = g.createLinearGradient(0, 900, 0, 1400); l.addColorStop(0, 'rgba(10,20,50,0)'); l.addColorStop(1, 'rgba(10,20,50,.78)'); g.fillStyle = l; g.fillRect(0, 900, 1000, 1150);
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffc845'; g.beginPath(); g.arc(112, 122, 48, 0, 7); g.fill(); g.fillStyle = '#2f9a45'; for (const [x, y, r] of [[98, 126, -.5], [112, 118, 0], [126, 126, .5]]) { g.save(); g.translate(x, y + 18); g.rotate(r); g.beginPath(); g.ellipse(0, -18, 8, 28, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#fff'; g.font = '800 50px Poppins'; g.fillText('Sawah hijau', 186, 102); g.font = '600 34px Poppins'; g.fillStyle = '#dfe8ff'; g.fillText('2 bulan lepas', 186, 152);
    g.fillStyle = lk ? '#ff4a6a' : '#fff'; const b = 1 + .25 * Math.sin(Math.PI * p(t, 2.5, 2.8)); O.heart(g, 262, 1060, 42 * b); g.fillStyle = '#fff'; g.font = '800 56px Poppins'; g.fillText(n.toLocaleString('en-US') + ' suka', 340, 1066);
    if (hs >= 0) { const r = rng(5); for (let i = 0; i < 22; i++) { const x = 160 + r() * 420, d = r() * 1.5, v = r(), z = 20 + r() * 26, u = (t - CUE.like - d) / 1.7; if (u <= 0 || u >= 1) continue; g.globalAlpha = Math.sin(Math.PI * Math.min(1, u * 1.1)) * .95; g.fillStyle = ['#ff4a6a', '#ff7a9a', '#ffc845'][i % 3]; O.heart(g, x + Math.sin(u * 7 + i) * 34, 1030 - u * (480 + 340 * v), z); } g.globalAlpha = 1; }
    if (sh > 0 && sh <= 100) { g.fillStyle = `rgba(255,255,255,${sh / 100})`; g.fillRect(0, 0, 1000, 2050); } s.cv.needsUpdate = true;
  };
  // CTA: the same phone scans the infaq QR code
  s.scan = t => { const u = t - B[12], ok = t >= CUE.scan, key = 'q' + Math.round(u * 30); if (key === s.key) return; s.key = key; const g = s.cv.userData.canvas.getContext('2d'); g.globalAlpha = 1; g.filter = 'blur(14px) brightness(.72)'; g.drawImage(IMG.photo2, -30, -40, 1060, 2130); g.filter = 'none';
    const sw = 560, x0 = 220 + Math.sin(t * 2.3) * 7 * (1 - ok), y0 = 420 + Math.cos(t * 1.9) * 7 * (1 - ok); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x0 - 50, y0 - 160, sw + 100, sw + 300, 40); g.fill(); g.drawImage(IMG.qr, ...QRC, x0, y0, sw, sw); g.fillStyle = '#3b2391'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 58px Poppins'; g.fillText('INFAQ MASJID', x0 + sw / 2, y0 - 84); const iw = 300, ih = iw * IMG.logo.height / IMG.logo.width; g.drawImage(IMG.logo, x0 + (sw - iw) / 2, y0 + sw + 14, iw, Math.min(ih, 116));
    const c = ok ? '#6fe08a' : '#ffc845', m = lerp(56, 26, eo(p(t, B[12] + .5, CUE.scan))), a = x0 - m, b = y0 - m, e = sw + 2 * m; g.strokeStyle = c; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [x, y, i, j] of [[a, b, 1, 1], [a + e, b, -1, 1], [a, b + e, 1, -1], [a + e, b + e, -1, -1]]) { g.beginPath(); g.moveTo(x + i * 90, y); g.lineTo(x, y); g.lineTo(x, y + j * 90); g.stroke(); }
    if (!ok) { const y = y0 + sw * (.5 + .46 * Math.sin(u * 5)); g.fillStyle = 'rgba(255,200,69,.75)'; g.fillRect(x0, y, sw, 8); } else { const k = pop(t, CUE.scan, .35); g.fillStyle = '#2f9a45'; g.beginPath(); g.arc(500, y0 + sw / 2, 96 * k, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 24 * k; g.beginPath(); g.moveTo(500 - 44 * k, y0 + sw / 2 + 2); g.lineTo(500 - 12 * k, y0 + sw / 2 + 34 * k); g.lineTo(500 + 46 * k, y0 + sw / 2 - 34 * k); g.stroke(); } s.cv.needsUpdate = true; };
}
const QRC = [0, 0, 1, 1]; // crop of the QR code inside qr_phone.png, measured at load
function buildStraw() { // babak 6: a hand rubs one dry stalk to powder
  const s = F.straw = fgScene([-4, 4, 6], 0xffe4d0, 1.35, 0xffc088, 2.3); s.h = makeHand(); s.sc.add(s.h.root); s.st = new THREE.Group(); s.sc.add(s.st); s.seg = [...Array(12)].map((_, i) => { const c = cyl(.055, .06, .3, M(i % 2 ? 0xd8b46a : 0xc89c50), 0, 0, 0, 6); s.st.add(c); return c; }); s.ear = O.tangkai(8, 0xc89a48, 1.1); s.sc.add(s.ear);
  s.lf = [0, 1].map(i => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .05, .1, 0, i ? .75 : -.7, .5, .1, 0, 0, 0, i ? .75 : -.7, .5, .1, -.05, .1, 0], 3)); g.computeVertexNormals(); const m = mesh(g, M(0xb98f48, { side: THREE.DoubleSide })); s.sc.add(m); return m; });
  const r = rng(12); s.pw = [...Array(260)].map((_, i) => { const m = mesh(i % 4 ? new THREE.TetrahedronGeometry(.018 + r() * .03) : new THREE.BoxGeometry(.018, .09 + r() * .1, .012), M(i % 3 ? 0xe0bc72 : 0xb98a48)); m.userData = { t: r(), a: (r() - .5), b: (r() - .5), v: r() }; s.sc.add(m); return m; });
  s.draw = t => {
    const T0 = CUE.crush[0], T1 = CUE.crush[6] + .3, k = eio(p(t, T0, T1)), inn = eio(p(t, B[6], B[6] + .8)), rub = vis(t, T0 - .1, T1 + .2, .3, .5), a = Math.sin(t * 9.5) * rub, c = V(.05, -.42 - 2.5 * (1 - inn), 0);
    const P1 = { c: [[.92, .8, .5], [.98, .85, .5], [1.1, .95, .55], [1.25, 1.1, .6]], thd: [[.35, .6, .72], [.08, .72, .7], [-.02, .78, .62]], sp: .03 }, P2 = { c: [[1.05, .95, .6], [1.12, 1.0, .6], [1.25, 1.15, .65], [1.35, 1.2, .7]], thd: [[.3, .66, .7], [-.12, .72, .68], [-.3, .74, .6]], sp: .02 }; s.h.pose(mix(P1, P2, clamp(.5 + .5 * a) * rub + k * .15));
    place(s.h, 1.5, [-.42, .86, .28], [-.62, -.1, .78], s.h.fingers[0].c, V(0, .12, .16), c.clone().add(V(a * .05, a * .03, .02)));
    // the stalk shortens towards the fingertips as it is rubbed away
    const n = s.seg.length; s.st.position.copy(c); s.st.rotation.z = .16 + a * .04; s.seg.forEach((q, i) => { const u = (i - 2.5) * .27, gone = clamp((k * 1.18 - (n - 1 - i) / n) * 7); q.position.set(Math.sin(i * 1.7) * .012, u, 0); q.scale.setScalar(Math.max(.001, 1 - gone)); q.visible = gone < 1; });
    const top = clamp(1 - k * 5); s.ear.visible = top > 0; s.ear.position.copy(c).add(V(-.4, 2.2, 0)); s.ear.rotation.z = .22 + a * .05; s.ear.scale.setScalar(Math.max(.001, top)); s.lf.forEach((m, i) => { const g = clamp(1 - (k - (i ? .45 : .25)) * 6); m.visible = g > 0; m.position.copy(c).add(V(i ? -.02 : -.2, i ? .35 : 1.15, 0)); m.scale.setScalar(Math.max(.001, g)); });
    s.pw.forEach(m => { const u = m.userData, b = lerp(T0 + .1, T1, u.t), q = t - b; m.visible = q > 0 && q < 1.7; if (!m.visible) return; m.position.set(c.x + u.a * .5 + u.a * q * .7 + q * .22, c.y + (1 - u.t) * .5 - .05 - q * (.5 + u.v * .5) - q * q * 1.1, c.z + .22 + u.b * .5 + u.b * q * .4); m.rotation.set(q * 6 * u.v, q * 5, q * 7 * u.a); });
  };
}
function buildPalms() { // babak 9: two open palms, the left empty, the right holding rice
  const s = F.palms = fgScene([-3, 7, 5], 0xf4f0ff, 1.45, 0xffe6bc, 2.3); s.r = makeHand(); s.l = makeHand({ mirror: true }); s.g = O.ikat(9, 6); const loose = new THREE.Group(), r = rng(9); for (let i = 0; i < 34; i++) { const q = mesh(new THREE.OctahedronGeometry(.06, 0), M(i % 2 ? 0xf0c458 : 0xd8a03a)); q.position.set((r() - .5) * .6, r() * .12, (r() - .5) * .5); q.scale.set(.75, .75, 1.4); q.rotation.y = r() * 6; loose.add(q); } s.lo = loose; s.sc.add(s.r.root, s.l.root, s.g, loose); s.drop = new THREE.Group(); s.drop.add(mesh(new THREE.IcosahedronGeometry(.07, 1), M(0xbfe4ff, { emissive: 0x3a6a8a })), mesh(new THREE.ConeGeometry(.06, .18, 8), M(0xbfe4ff, { emissive: 0x3a6a8a }), 0, .1, 0)); s.sc.add(s.drop);
  s.spl = [...Array(9)].map(() => { const m = mesh(new THREE.IcosahedronGeometry(.03, 0), M(0xcfeaff, { emissive: 0x3a6a8a })); s.sc.add(m); return m; });
  s.draw = t => {
    const e = eio(p(t, B[9] + .5, B[9] + 1.6)), br = Math.sin(t * 1.5) * .02, y = lerp(-4.2, -1.42, e) + br; for (const [h, sd] of [[s.r, 1], [s.l, -1]]) { h.pose(mix(HD.CUP, HD.RELAX, sd > 0 ? .1 : .55)); place(h, 1.12, [-sd * .3, .5, -.62], [-sd * .06, .84, .62], h.wrist, V(0, .6, .2), V(sd * .92, y, 0)); }
    const c = V(.9, y + .12, -.05); s.g.position.copy(c).add(V(-.42, .06, .28)); s.g.rotation.set(-.35, 0, -.95 + br); s.g.scale.setScalar(.92); s.lo.position.copy(c).add(V(.0, .02, -.02)); s.lo.rotation.set(.5, 0, 0);
    const f = p(t, CUE.drop - .55, CUE.drop), dx = -.9, dy = y + .1; s.drop.visible = f > 0 && f < 1; s.drop.position.set(dx, lerp(4, dy, f * f), .1); s.spl.forEach((m, i) => { const u = (t - CUE.drop) / .5; m.visible = u > 0 && u < 1; const an = i * .7; m.position.set(dx + Math.cos(an) * u * .3, dy + u * .7 - 1.1 * u * u, .1 + Math.sin(an) * u * .25); });
  };
}
function buildChest() { // babak 10: seen from the front, only the shirt is in frame, no neck or head (the viewer, not Ibnu Abbas)
  const s = F.chest = fgScene([-4, 6, 7], 0xf4f0ff, 1.35, 0xffe2b4, 2.2); s.b = O.badan(0x4c56b0); s.b.scale.set(1.62, 1.75, 1.3); s.b.position.set(0, .25, -1.6); s.sc.add(s.b); s.e = makeHand({ mirror: true }); s.f = makeHand(); s.g = O.ikat(9, 6); s.sc.add(s.e.root, s.f.root, s.g); s.gl = [glow(0xffd98a, 3), glow(0xffd98a, 3)]; s.sc.add(...s.gl);
  s.draw = t => { // person's left hand (screen right) is the empty one; right hand (screen left) holds the rice
    const a = eio(p(t, CUE.chest - .2, CUE.chest + 1.0)), b = eio(p(t, CUE.lift - .2, CUE.lift + .95)), br = Math.sin(t * 1.5) * .02; s.b.position.y = 1.5 + br; const L = (x, y, k) => V(lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k));
    s.e.pose(mix(HD.OPEN, HD.FLAT, a)); const f1 = L([-.16, .95, .22], [-.93, .34, .12], a), q1 = L([-.12, .2, .96], [-.08, -.05, -1], a); place(s.e, .98, f1.toArray(), q1.toArray(), s.e.wrist, V(0, .7, 0), L([.95, -1.15, .7], [.5, .1 + br, -.12], a));
    s.f.pose(mix(HD.GRIP, HD.CUP, .28)); const f2 = L([.3, .92, .25], [.62, .62, .3], b), q2 = L([.2, .1, .95], [.5, -.1, .8], b), P = L([-.95, -1.45, .8], [-1.0, -.35 + br, .62], b); place(s.f, .98, f2.toArray(), q2.toArray(), s.f.wrist, V(0, .7, .1), P); s.g.position.copy(P).add(L([.02, -.55, .28], [-.02, -.55, .28], b)); s.g.rotation.set(lerp(.1, .05, b), 0, lerp(-.02, .18, b)); s.g.scale.setScalar(.98);
    s.gl[0].position.set(.35, .1, .5); s.gl[0].material.opacity = .4 * vis(t, CUE.chest + .8, B[11], .6); s.gl[1].position.copy(P).add(V(.1, .8, .5)); s.gl[1].material.opacity = .4 * vis(t, CUE.lift + .8, B[11], .6); };
}

// ======================================================================
// On-screen text
const ARW = '<svg viewBox="0 0 90 50" style="height:.62em;vertical-align:-.02em"><path d="M6 25H74M54 7L76 25L54 43" fill="none" stroke="#ffc845" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const scenes = [];
function addScene(k, draw) { const s = { k, start: B[k], end: B[k + 1], draw }; s.layer = el(layers, '', 'layer'); scenes.push(s); s.update = () => {}; return s; }
function ayah(k, label, rows, hl, mk, size, draw, a0 = B[k] + .1, b0 = B[k + 1] - .05, lh = 1.9, mkSize = 40, top = 300) {
  const s = addScene(k, draw); s.ch = chip(s.layer, label, top - 76); s.ch.style.fontSize = '34px'; s.pan = panel(s, rows, top, hl, mk, size); s.pan.e.style.paddingTop = '58px'; s.pan.e.querySelectorAll('.ay').forEach(e => { e.style.lineHeight = lh; }); s.pan.e.querySelector('.mk').style.fontSize = mkSize + 'px'; if (!mk.length) { s.pan.e.querySelector('hr').style.display = 'none'; s.pan.e.style.paddingBottom = '10px'; }
  s.update = t => { const o = vis(t, a0, b0, .35, .25); fx(s.pan.e, o); fx(s.ch, o); s.pan.upd(t); s.more?.(t); }; return s;
}
const flow = (s, words, y, size = 44) => { const g = words.map(w => el(s.layer, w, 'lay', { fontSize: size + 'px' })), ar = words.slice(1).map(() => el(s.layer, ARW, 'title', { fontSize: '64px', left: 'auto', right: 'auto', filter: 'drop-shadow(0 3px 3px rgba(60,30,0,.9))' })); return { g, ar }; };
function buildText() {
  const L20 = 'Surah Al-Hadid 57:20';
  { const s = addScene(1, t => { const o = field(1).draw(t); F.phone.photo(t); const q = eio(p(t, CUE.low, CUE.low + 1.05)), z = eio(p(t, at(1, 'Sekarang') - .2, CUE.low)), P = F.phone; P.ph.scale.setScalar(lerp(PSC, PSC * .94, z)); holdPhone(P, lerp(0, .35, q) + Math.sin(t * 1.1) * .012, -.62 + Math.sin(t * 1.4) * .02 - 7.4 * q, lerp(-.015, -.3, q) + Math.sin(t * .9) * .006, -.5 * q); return t < CUE.low + 1.1 ? [...o, [P.sc, cam2]] : o; });
    s.a = chip(s.layer, '2 bulan lepas', 236); s.a.style.fontSize = '46px'; s.b = title(s.layer, 'Hari ini', 300, 128); s.b.style.color = '#ffc845'; s.b.style.textShadow = '0 4px 0 rgba(70,40,0,.75), 0 8px 30px rgba(60,30,0,.7)'; s.update = t => { fx(s.a, ...rise(t, -1, CUE.low + .15)); fx(s.b, vis(t, CUE.low + .75, B[2] - .02, .2, .25), 0, .75 + .25 * pop(t, CUE.low + .75, .4)); }; }
  { const s = addScene(2, field(2).draw); s.a = title(s.layer, 'Indah.', 270, 120); s.b = title(s.layer, 'Tetapi, <em>berapa lama?</em>', 420, 78); s.update = t => { fx(s.a, ...rise(t, at(2, 'Indah') - .08, B[3] - .05)); fx(s.b, ...rise(t, at(2, 'Tetapi') - .08, B[3] - .05)); }; }
  const items = k => t => { F.items.set(t); return field(k).draw(t); };
  { const I = CUE.item, s = ayah(3, L20, [[AYAT['20a'], null]], [[0, 4, 4, I[0]], [0, 5, 5, I[1]], [0, 6, 6, I[2]], [0, 7, 8, I[3]], [0, 9, 12, I[4]]], [], 78, items(3), B[3] + .1, B[4] - .02, 2.05); s.lb = ['Permainan', 'Hiburan', 'Perhiasan', 'Bermegah', 'Harta &amp;<br>anak'].map(w => el(s.layer, w, 'lay', { fontSize: '29px', padding: '7px 13px 8px', borderRadius: '18px' })); s.more = t => s.lb.forEach((e, i) => tag(e, V(F.items.l[i].x * 1.005, 1.08, .22), cam, vis(t, I[i] - .05, B[4] - .02, .2, .2))); }
  { const s = ayah(4, L20, [[AYAT['20b'], null]], [[0, 8, 8, CUE.kuning], [0, 11, 11, CUE.hancur]], [], 82, items(4), B[4] + .1, B[5] - .35, 2.05); const f = flow(s, ['Hijau', 'Kuning', 'Hancur']), T = [B[4] + .5, CUE.kuning, CUE.hancur], X = [215, 540, 865], cl = ['#2f9a45', '#b87a10', '#7a5030']; f.g.forEach((e, i) => { Object.assign(e.style, { left: X[i] + 'px', top: '745px', color: cl[i] }); e.dataset.base = 'translateX(-50%)'; }); f.ar.forEach((e, i) => { Object.assign(e.style, { left: (X[i] + X[i + 1]) / 2 + 'px', top: '748px' }); e.dataset.base = 'translateX(-50%)'; }); s.more = t => { f.g.forEach((e, i) => fx(e, vis(t, T[i] - .05, B[5] - .35, .15, .25), 0, .7 + .3 * pop(t, T[i] - .05, .35))); f.ar.forEach((e, i) => fx(e, vis(t, T[i + 1] - .15, B[5] - .35, .15, .25))); }; }
  ayah(5, L20, [[AYAT['20c'], null]], [], [['“Dan di akhirat ada azab yang berat,', at(5, 'Dan')], ['serta keampunan dari Allah dan keredhaan-Nya.”', at(5, 'serta')]], 88, field(5).draw, B[5] + .25, B[6] - .1, 2.05, 42);
  { const s = addScene(6, t => { F.straw.draw(t); return [...field(6).draw(t), [F.straw.sc, cam2]]; }); s.a = chip(s.layer, 'Imam Ibnu Juzai', 236); s.a.style.fontSize = '38px'; s.t = title(s.layer, 'Cepat berubah<br><em>selepas cantiknya</em>', 326, 86); s.d = src2(s, 'Sumber: At-Tashil (Ibnu Juzai), 4/321', 546); const e = B[7] - .1; s.update = t => { fx(s.a, ...rise(t, st(6), e)); fx(s.t, ...rise(t, at(6, 'cepat') - .1, e)); fx(s.d, ...rise(t, at(6, 'Juzai') + .3, e)); }; }
  ayah(7, 'Surah Al-Hadid 57:21', [[AYAT['21'], null]], [[0, 0, 0, at(7, 'Berlumba')]], [['“Berlumba-lumbalah kamu menuju', at(7, 'Berlumba')], ['keampunan Tuhanmu…”', at(7, 'keampunan')]], 80, field(7).draw, B[7] + .15, B[8] - .1, 2.05);
  ayah(8, 'Surah Al-Hadid 57:22', [[AYAT['22'], 22]], [[0, 11, 11, at(8, 'kitab')]], [['“…melainkan telah tertulis dalam kitab', at(8, 'melainkan')], ['sebelum Kami menciptakannya.”', at(8, 'sebelum')]], 76, field(8).draw, B[8] + .15, B[9] - .1, 1.95, 40, 480);
  ayah(9, 'Surah Al-Hadid 57:23', [[AYAT['23'], null]], [], [['“Supaya kamu tidak berdukacita atas apa yang luput,', at(9, 'Supaya')], ['dan tidak terlalu gembira dengan apa yang diberikan-Nya.”', at(9, 'dan')]], 82, t => { F.palms.draw(t); return [...field(9).draw(t), [F.palms.sc, cam2]]; }, B[9] + .2, B[10] - .1, 2.0);
  { const s = addScene(10, t => { F.chest.draw(t); return [...field(10).draw(t), [F.chest.sc, cam2]]; }); s.a = chip(s.layer, 'Ibnu Abbas', 236); s.a.style.fontSize = '38px'; const mk = (a, b, y) => title(s.layer, `${a} ${ARW} <em>${b}</em>`, y, 88); s.w = [mk('Musibah', 'Sabar', 322), mk('Kebaikan', 'Syukur', 432)]; s.w.forEach(q => { q.style.textShadow = '0 4px 0 rgba(20,14,60,.7), 0 6px 26px rgba(20,14,60,.8)'; }); s.d = src2(s, 'Sumber: Al-Musannaf (Ibnu Abi Syaibah), 19/417', 566); const T = [CUE.chest, CUE.lift], e = B[11] - .1; s.update = t => { fx(s.a, ...rise(t, st(10), e)); s.w.forEach((q, i) => fx(q, vis(t, T[i], e, .15, .2), 0, .75 + .25 * pop(t, T[i], .4))); fx(s.d, ...rise(t, at(10, 'Abbas') + .4, e)); }; }
  { const s = addScene(11, field(11).draw); s.a = title(s.layer, 'Jangan berlumba<br>untuk <s>sawah</s>.', 262, 84); s.a.querySelector('s').style.textDecoration = 'none'; s.b = title(s.layer, 'Berlumbalah<br>untuk <em>syurga.</em>', 262, 116); s.a.style.textShadow = s.b.style.textShadow = '0 4px 0 rgba(70,30,20,.55), 0 6px 26px rgba(70,30,20,.75)'; const T = at(11, 'Berlumbalah') - .08; s.update = t => { fx(s.a, ...rise(t, at(11, 'Jangan') - .08, T)); fx(s.b, vis(t, T, 1e9, .2), 0, .8 + .2 * pop(t, T, .4)); }; }
}

// ======================================================================
// Babak 12 — CTA: the phone comes back up to scan; its light opens on Masjid Saujana Impian (series ending: QR + account)
function buildCTA() {
  const s = addScene(12, null), sc = new THREE.Scene(), T0 = s.start, MO = CUE.scan + .75; sc.add(skyBg(0x3a5a9c, 0xf0a48c, 0xffd49a, { midPos: .5, vig: .3 }).mesh); lights(sc, { sky: 0xffeedd, ground: 0x6a5a4a, hemi: 1.75, dirCol: 0xffd0a0, dirI: 2.4, dir: [-5, 9, 8] }); sc.fog = new THREE.Fog(0xffd0a8, 26, 90);
  s.mq = msiMosque(); s.mq.children.filter(o => o.isMesh && Math.abs(o.position.x) < .5 && o.position.z > 2.45 && o.position.y > .3).forEach(o => { o.visible = false; }); sc.add(s.mq); // clear the way to the door
  const dr = new THREE.Group(); dr.position.set(0, .25, 1.4); dr.add(mesh(new THREE.PlaneGeometry(.92, 1.0), basic(0xfff0b8), 0, .5, .012), box(.07, 1.06, .08, M(0xfff3dc), -.49, .53, .03), box(.07, 1.06, .08, M(0xfff3dc), .49, .53, .03), box(1.05, .07, .08, M(0xfff3dc), 0, 1.06, .03)); s.lv = [-1, 1].map(sd => { const g = doorLeaf(.46, 1.0, 0x8a5230, -sd); g.position.set(sd * .46, 0, .06); dr.add(g); return g; }); s.mq.add(dr); s.dg = glow(0xffe6a0, 2.6); s.dg.position.set(0, .85, 2.0); s.mq.add(s.dg);
  sc.add(mesh(new THREE.PlaneGeometry(160, 120).rotateX(-Math.PI / 2), M(0x7fb45c), 0, -.06, -30)); const pth = [M(0xe6d8b8), M(0xd8c8a4)]; for (let i = 0; i < 16; i++) sc.add(box(1.7, .08, .78, pth[i % 2], 0, 0, 3.1 + i * .82));
  s.rc = rice([...patch(-7, 7, 11.5, 3.6, .42, 31, 1.25), ...patch(-13, -4.2, 3, -8, .55, 32, 0), ...patch(4.2, 13, 3, -8, .55, 33, 0)], { blades: 8, seg: 2, grains: 2, seed: 8, size: .5 }); sc.add(s.rc.m); [[-4.6, 1.5, 0], [4.7, 1.3, 1], [-6.4, -3, 1], [6.6, -3.4, 0], [-3.9, -4, 2], [4.2, -4.4, 3]].forEach(([x, z, i], j) => { const q = i % 2 ? palm(500 + j, 1.35) : tree(500 + j, 1.35); q.position.set(x, 0, z); sc.add(q); });
  s.sun = glow(0xffe0a0, 17); s.sun.position.set(-3.2, 4.6, -20); s.sun.material.fog = false; sc.add(s.sun); s.flow = [...Array(34)].map((_, i) => { const g = glow(i % 2 ? 0xfff0a0 : 0xb8ffc0, .26); sc.add(g); return g; });
  s.t = title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 250, 62); s.tb = title(s.layer, 'Jom infaq serendah <em>RM1</em>', 262, 64); s.sc = title(s.layer, 'Imbas &amp; <em>infaq</em>', 236, 78); for (const q of [s.t, s.tb, s.sc]) q.style.textShadow = '0 4px 0 rgba(60,24,60,.55), 0 6px 26px rgba(60,24,60,.7)';
  s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.92) 0%, rgba(30,16,80,.86) 55%, rgba(20,60,40,.9) 100%)' }); s.ctaT = el(s.layer, 'Infaq <em>RM1</em> untuk<br>Masjid Saujana Impian (MSI)', 'title', { top: '235px', fontSize: '60px' });
  s.qr = el(s.layer, `<img src="${A}qr_phone.png" style="height:780px;display:block">`, '', { position: 'absolute', left: '50%', top: '430px', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,.45))' }); s.qr.dataset.base = 'translateX(-50%)';
  s.acct = el(s.layer, `<div style="font-size:28px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:58px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.15">1209 201 000 4744</div><div style="font-size:28px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>`, 'card', { left: '130px', right: '130px', top: '1235px', padding: '18px 10px', textAlign: 'center' });
  s.end2 = el(s.layer, 'Sedikit dari kita, <em>besar manfaatnya</em><br>untuk rumah Allah.', 'title', { top: '1500px', fontSize: '50px' });
  s.draw = t => {
    if (t < MO) { const P = F.phone, e = eo(p(t, T0 + .05, T0 + .8)), z = eio(p(t, CUE.scan + .25, MO)), Y0 = { near: Y, far: Y, md: mixMood('fajar', 'fajar', 0), wind: calm(t), sun: .9 }; view(cam, HOME); SW.draw(t, Y0, cam); P.scan(t); P.ph.scale.setScalar(PSC * lerp(1, 1.5, z)); holdPhone(P, .0, lerp(-7.5, -.62, e) + lerp(0, .9, z), lerp(-.22, 0, e)); return [[SW.sc, cam], [P.sc, cam2]]; }
    const op = eio(p(t, CUE.open, CUE.open + 1.4)), k = eio(p(t, MO, CUE.qr + 1)); s.lv[0].rotation.y = -op * 1.85; s.lv[1].rotation.y = op * 1.85; s.dg.material.opacity = .25 + .5 * op; for (const w of s.mq.userData.wins) w.material.emissive.setRGB(.9 * op, .65 * op, .2 * op);
    const fl = vis(t, CUE.open + .5, 1e9, .5), Pz = bez(V(0, .9, 2.0), V(.5, .9, 7), V(-.1, 2.1, 12.5)); s.flow.forEach((g, i) => { const ph = (i / 34 + t * .3) % 1, q = Pz(ph); g.position.set(q.x + Math.sin(i * 2.4) * .5 * ph, q.y + Math.cos(i * 1.7) * .25 * ph, q.z); g.material.opacity = .85 * fl * Math.sin(ph * Math.PI) ** 1.3; });
    view(cam, [0, lerp(2.5, 1.9, k), lerp(15.2, 10.6, k), 0, lerp(2.35, 2.0, k), 0, 42]); const md = mixMood('fajar', 'fajar', 0); s.rc.set(season(['hijau', 'hijau'], 0), { ...md, hi: 2, dp: [-5, 9, 8], fr: [26, 90] }, { lay: [.05, 0], gust: .35 }, t, cam); return [[sc, cam]];
  };
  s.white = t => vis(t, CUE.scan + .3, MO + .9, .42, .85);
  s.update = t => { const C0 = CUE.qr, dm = vis(t, C0, 999, .45), J = at(12, 'Jom'); fx(s.sc, ...rise(t, T0 + .35, MO - .25)); fx(s.t, ...rise(t, MO + .35, J - .05)); fx(s.tb, ...rise(t, J, C0 + .1)); s.dim.style.opacity = dm; fx(s.ctaT, ...rise(t, C0 + .1)); fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60); fx(s.acct, ...rise(t, C0 + .6)); fx(s.end2, ...rise(t, at(12, 'Sedikit'))); }; F.cta = s;
}

// ======================================================================
// captions, transitions
const capEl = document.getElementById('cap'), white = document.getElementById('white'), fadeEl = document.getElementById('fade'), wipe = document.getElementById('wipe');
const CAP_OFF = [[CUE.qr, 999]]; let capIdx = -1;
function updateCaptions(t) {
  let g = -1; for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1], show = cur && !CAP_OFF.some(([a, b]) => t >= a && t < b) && t < cur.e + .7 && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0; if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  cur.w.forEach((w, i) => capEl.children[i].classList.toggle('on', t >= w[0] - .03)); capEl.style.transform = `translateY(${(1 - clamp((t - cur.s + .05) / .15)) * 12}px)`;
}
const DIPS = [B[6], B[7], B[8], B[10], B[11]];
function renderAt(t) {
  const s = scenes.find(q => t >= q.start && t < q.end) || scenes[scenes.length - 1]; for (const q of scenes) q.layer.style.display = q === s ? 'block' : 'none';
  if (s.k !== 3 && s.k !== 4) F.items.set(-1);
  const list = s.draw(t); s.update(t); renderer.clear(); list.forEach(([sc, c], i) => { if (i) renderer.clearDepth(); renderer.render(sc, c); }); updateCaptions(t);
  white.style.opacity = Math.max(s.k === 12 ? F.cta.white(t) : 0, s.k === 11 ? .75 * eio(p(t, B[12] - 1.1, B[12])) : 0);
  const kw = (t - B[12] + .32) / .64, wo = kw > 0 && kw < 1; wipe.style.display = wo ? 'block' : 'none'; if (wo) wipe.style.transform = `translateY(${lerp(1920, -2700, eio(kw))}px) skewY(-8deg)`;
  fadeEl.style.opacity = Math.max(DIPS.reduce((a, q) => Math.max(a, 1 - Math.abs(t - q) / .2), 0), p(t, DURATION - .5, DURATION));
}
function snap(o) { // still of the field from the home position, used as the picture in the phone
  view(cam, HOME); SW.draw(0, o, cam); renderer.clear(); renderer.render(SW.sc, cam); const c = document.createElement('canvas'); c.width = 1000; c.height = 2050; const w = H * 1000 / 2050; c.getContext('2d').drawImage(canvas, (W - w) / 2, 0, w, H, 0, 0, 1000, 2050); return c;
}
function findQR(im) { // bounding box of the pink QR modules in the lower part of the phone picture
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const y0 = Math.floor(im.height * .32), y1 = Math.floor(im.height * .74), d = g.getImageData(0, y0, im.width, y1 - y0).data, w = im.width; let a = 1e9, b = 0, e = 1e9, f = 0;
  for (let y = 0; y < y1 - y0; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 200 && d[i] > 150 && d[i + 1] < 90) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); f = Math.max(f, y); } } return [a - 3, y0 + e - 3, b - a + 7, f - e + 7];
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), loadImg('qr', 'qr_phone.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسر'))]); await document.fonts.ready;
  const q = findQR(IMG.qr); q.forEach((v, i) => { QRC[i] = v; }); window.QRC = QRC;
  SW = buildSawah(); const g = season(['hijau', 'hijau'], 0); IMG.photo = snap({ near: g, far: g, md: mixMood('cerah', 'cerah', 0), wind: calm(0) }); IMG.photo2 = snap({ near: Y, far: Y, md: mixMood('fajar', 'fajar', 0), wind: calm(0), sun: .8 });
  buildItems(); buildPhone(); buildStraw(); buildPalms(); buildChest(); buildText(); buildCTA(); renderAt(DURATION - 3); renderAt(B[12] + 3); renderAt(0);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) window.ready.then(() => {
  const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
});
