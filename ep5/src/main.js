// Tadabbur Surah Al-Mulk 1–5 — EP5 Masjid Saujana Impian (Al-Mulk 67:1-5)
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, pop, vis, rng, M, jitter, camera, lights, glow, canvasTex,
  skyBg, island, tree, pine, palm, rock, cloud, hip, box, project, el, fx, rise } from '../../src/lib.js';
import { CAPTIONS } from './captions.js';
import { AYAT } from './ayat.js';
import { makeChar, blend, idle, walk, DOA } from '../../src/char.js';

export const DURATION = 92.5;
const A = '../../assets/img/';
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
const layers = document.getElementById('layers');
const loader = new THREE.TextureLoader();
const T = {};
async function loadTex(name, file) { T[name] = await loader.loadAsync(A + file); T[name].colorSpace = THREE.SRGBColorSpace; T[name].anisotropy = 8; }
const IMG = {};
function loadImg(name, file) { return new Promise(r => { const i = new Image(); i.onload = () => r(IMG[name] = i); i.src = A + file; }); }


const scenes = [];
function addScene(start, end) {
  const s = { start, end, scene: new THREE.Scene(), camera: camera() };
  s.layer = el(layers, '', 'layer'); scenes.push(s); return s;
}
const chip = (parent, text, top) => { const e = el(parent, text, 'chip', { top: top + 'px' }); e.dataset.base = 'translateX(-50%)'; return e; };
const title = (parent, html, top, size) => el(parent, html, 'title', { top: top + 'px', ...(size ? { fontSize: size + 'px' } : {}) });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const bez = (a, c, b) => u => { const q = 1 - u; return V(q * q * a.x + 2 * q * u * c.x + u * u * b.x, q * q * a.y + 2 * q * u * c.y + u * u * b.y, q * q * a.z + 2 * q * u * c.z + u * u * b.z); };
// a soft beam / streak made from a chain of glow sprites
function chain(sc, n, color, size) {
  const arr = [];
  for (let i = 0; i < n; i++) { const g = glow(color, size); g.material.opacity = 0; sc.add(g); arr.push(g); }
  return { arr, set(P, u0, u1, op) { arr.forEach((g, i) => { const k = i / (n - 1); g.position.copy(P(lerp(u0, u1, k))); g.material.opacity = Math.max(0, op) * (.3 + .7 * k); }); } };
}
function tag(e, pos, cam, a, dy = 0) {
  if (e.dataset.base === undefined) e.dataset.base = e.classList.contains('bubble') ? 'translate(-50%,-100%)' : 'translate(-50%,-50%)';
  cam.updateMatrixWorld(); const [x, y] = project(pos, cam); e.style.left = x + 'px'; e.style.top = (y + dy) + 'px'; fx(e, a, 0, .6 + .4 * clamp(a));
}
function stars(sc, n, seed, spread = [8, 13]) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(.04 + r() * .08, 0), M(i % 3 ? 0xffe6a0 : 0x9fd8ff, { emissive: i % 3 ? 0x8a6a20 : 0x2a5a7a }));
    m.position.set((r() - .5) * spread[0], (r() - .5) * spread[1], -4 - r() * 5); m.userData.sp = .1 + r() * .2; sc.add(m); out.push(m);
  }
  return out;
}
function mound(seed, col, sx, sy, sz) { const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(1, 2), .14, seed), M(col)); m.scale.set(sx, sy, sz); return m; }
const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function kampungHouse(seed, roof) {
  const g = new THREE.Group(), wood = M(0x7a5a48), dark = M(0x3a2a2c), lit = new THREE.MeshBasicMaterial({ color: 0xffcf70 });
  for (const x of [-.8, .8]) for (const z of [-.5, .5]) g.add(box(.12, .6, .12, dark, x, .3, z));
  g.add(box(2, 1.05, 1.3, wood, 0, 1.1, 0), box(.36, .4, .04, lit, -.55, 1.2, .67), box(.36, .4, .04, lit, .55, 1.2, .67), box(.32, .66, .04, dark, 0, 1.0, .67));
  const r = hip(2.5, .9, 1.8, M(roof)); r.position.y = 1.62; g.add(r); return g;
}
// ======================================================================
// EP5 helpers
const CK = '<svg viewBox="0 0 40 40" style="height:.8em;vertical-align:-.08em"><path d="M6 21 L16 31 L35 8" fill="none" stroke="#6fe08a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const XX = '<svg viewBox="0 0 40 40" style="height:.74em;vertical-align:-.06em"><path d="M7 7 L33 33 M33 7 L7 33" fill="none" stroke="#ff6a5a" stroke-width="8" stroke-linecap="round"/></svg>';
const AN = ['٠', '١', '٢', '٣', '٤', '٥'];
// full-ayah panel: text is complete from the first frame, words only change colour.
// hl: [ayah, from, to, tStart, tEnd, key?]; mk: [html, tStart][]
function ayahPanel(s, ids, top, hl, mk, size) {
  const e = el(s.layer, '', 'ayp', { top: top + 'px' });
  const words = {};
  for (const n of ids) {
    const a = el(e, '', 'ay', size ? { fontSize: size + 'px' } : {});
    words[n] = AYAT[n].map((w, i) => { const q = document.createElement('span'); q.textContent = w; a.append(q, i < AYAT[n].length - 1 ? ' ' : '\u00a0'); return q; });
    const no = document.createElement('span'); no.className = 'no'; no.textContent = `﴿${AN[n]}﴾`; a.append(no);
  }
  e.appendChild(document.createElement('hr'));
  const m = el(e, mk.map(x => `<span>${x[0]}</span>`).join(' '), 'mk'), ms = [...m.children];
  return t => {
    for (const n of ids) words[n].forEach((q, i) => {
      let c = '#ffffff';
      for (const [a, i0, i1, t0, t1, key] of hl) if (a === n && i >= i0 && i <= i1 && t >= t0 && t < t1) c = key ? '#ff9a3a' : '#ffc845';
      q.style.color = c;
    });
    ms.forEach((q, i) => { const on = t >= mk[i][1] - .05; const cur = on && (i === mk.length - 1 || t < mk[i + 1][1] - .05); q.style.color = cur ? '#ffd977' : on ? '#ffffff' : ''; });
  };
}
const src2 = (s, html, top) => { const e = el(s.layer, html, 'src2', { top: top + 'px' }); e.dataset.base = 'translateX(-50%)'; return e; };
const nightLights = sc => lights(sc, { sky: 0xb4c2f6, ground: 0x34344e, hemi: 1.7, dirCol: 0xffe6c0, dirI: 1.9, dir: [-4, 6, 6] });
function spin(arr, t) { for (const m of arr) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0); }

// exam sheet, shared by babak 1 and 3. o: { a, b: reveal 0..1; cross, tick: stroke progress 0..1 }
const PW = 1040, PH = 1000, ROW = { a: 455, b: 765 };
const CROSS = [[[128, 387], [262, 523]], [[262, 387], [128, 523]]], TICK = [[122, 767], [182, 837], [292, 667]];
function drawPaper(g, o) {
  g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, PW, PH);
  g.strokeStyle = '#cfd9ee'; g.lineWidth = 3; for (let y = 300; y < PH - 40; y += 85) { g.beginPath(); g.moveTo(60, y); g.lineTo(PW - 60, y); g.stroke(); }
  g.fillStyle = '#3b2391'; g.fillRect(0, 0, PW, 132);
  g.fillStyle = '#fff'; g.font = '800 62px Poppins'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('SOALAN 1', 60, 70);
  g.textAlign = 'right'; g.font = '600 42px Poppins'; g.fillStyle = '#ffc845'; g.fillText('Pilih A atau B', PW - 60, 72);
  g.textAlign = 'center'; g.fillStyle = '#2b2446'; g.font = '800 78px Poppins'; g.fillText('Allah uji yang mana?', PW / 2, 225);
  const row = (k, y, L, txt, st) => {
    if (k <= 0) return;
    g.save(); g.translate(PW / 2, y); g.scale(.6 + .4 * k, .6 + .4 * k); g.globalAlpha = clamp(k); g.translate(-PW / 2, 0);
    g.fillStyle = st === 1 ? '#dff5e3' : st === -1 ? '#f4e4e1' : '#ffffff'; g.strokeStyle = st === 1 ? '#2f9a45' : st === -1 ? '#d9a59e' : '#3b2391'; g.lineWidth = 8;
    g.beginPath(); g.roundRect(60, -125, PW - 120, 250, 40); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(125, -70, 140, 140, 22); g.fillStyle = '#fff'; g.fill(); g.stroke();
    g.fillStyle = st === -1 ? '#9a8f9a' : '#3b2391'; g.textAlign = 'left'; g.font = '800 92px Poppins'; g.fillText(L + '.', 310, 6);
    g.fillStyle = st === -1 ? '#9a8f9a' : '#2b2446'; g.font = '800 68px Poppins'; g.fillText(txt, 420, 6); g.restore();
  };
  row(o.a, ROW.a, 'A', 'Paling banyak', o.cross >= 1 ? -1 : 0); row(o.b, ROW.b, 'B', 'Paling baik', o.tick >= 1 ? 1 : 0);
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = 30;
  if (o.cross > 0) { g.strokeStyle = '#e0483a'; CROSS.forEach(([a, b], i) => { const k = clamp(o.cross * 2 - i); if (k > 0) { g.beginPath(); g.moveTo(...a); g.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); g.stroke(); } }); }
  if (o.tick > 0) { g.strokeStyle = '#23a045'; g.beginPath(); g.moveTo(...TICK[0]); const k = clamp(o.tick * 3), k2 = clamp((o.tick * 3 - 1) / 2); g.lineTo(lerp(TICK[0][0], TICK[1][0], k), lerp(TICK[0][1], TICK[1][1], k)); if (k2 > 0) g.lineTo(lerp(TICK[1][0], TICK[2][0], k2), lerp(TICK[1][1], TICK[2][1], k2)); g.stroke(); }
}
function pencil() {
  const g = new THREE.Group();
  const add = (geo, m, y) => { geo.translate(0, y, 0); g.add(new THREE.Mesh(geo, m)); };
  add(new THREE.ConeGeometry(.035, .1, 6).rotateX(Math.PI), M(0x2a2430), .05); add(new THREE.CylinderGeometry(.12, .035, .22, 6), M(0xf0cf9a), .21);
  add(new THREE.CylinderGeometry(.12, .12, 1.7, 6), M(0xf2b63a, { emissive: 0x2a1800 }), 1.17); add(new THREE.CylinderGeometry(.125, .125, .14, 6), M(0xc8ccd8), 2.09); add(new THREE.CylinderGeometry(.12, .12, .2, 6), M(0xe8788a), 2.26);
  return g;
}
function clockModel() {
  const g = new THREE.Group(), dark = M(0x2b2446);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .14, 14), M(0xd9a441, { emissive: 0x2a1600 })); rim.rotation.x = Math.PI / 2;
  const f = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .16, 14), M(0xfdf6e4)); f.rotation.x = Math.PI / 2; g.add(rim, f);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = box(.03, i % 3 ? .05 : .09, .02, dark, Math.sin(a) * .35, Math.cos(a) * .35, .09); b.rotation.z = -a; g.add(b); }
  const hand = (w, l, m, z) => { const h = new THREE.Group(); h.add(box(w, l, .02, m, 0, l / 2 - .03, z)); g.add(h); return h; };
  g.userData = { h: hand(.045, .22, dark, .1), m: hand(.032, .32, dark, .12), s: hand(.018, .36, M(0xe0483a, { emissive: 0x500a00 }), .14) }; return g;
}

// ======================================================================
// Babak 1 — Hook: kertas soalan A / B (0 – 5.3)
function buildS1() {
  const s = addScene(0, 5.3), sc = s.scene;
  s.bg = skyBg(0x241a5c, 0x4a3590, 0xd98a72, { midPos: .55, vig: .6, paper: .1 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xe6e0ff, ground: 0x6a4a3a, hemi: 1.7, dirCol: 0xfff0d2, dirI: 2.0, dir: [-3, 5, 6] });
  // exam hall
  const wall = M(0x6a56b0), wall2 = M(0x5a479c), fl = M(0x8a5c3a), wood = M(0xb0763f), wood2 = M(0x7a4c28);
  for (let i = 0; i < 7; i++) sc.add(box(1.5, 7, .3, i % 2 ? wall : wall2, -4.5 + i * 1.5, 3.4, -4.2));
  sc.add(box(12, .2, 14, fl, 0, -.1, 0), box(11, .22, .36, wood2, 0, .12, -4.0));
  for (const x of [-1.75, 1.75]) { sc.add(box(1.2, 1.6, .1, wood2, x, 2.75, -4.02), box(1.04, 1.44, .12, new THREE.MeshBasicMaterial({ color: 0xffc98a }), x, 2.75, -4.0), box(.06, 1.5, .16, wood2, x, 2.75, -3.97), box(1.1, .06, .16, wood2, x, 2.75, -3.97)); }
  const desk = (x, z) => { const g = new THREE.Group(); g.add(box(1.15, .08, .7, wood, 0, .78, 0)); for (const a of [-.5, .5]) for (const b of [-.28, .28]) g.add(box(.07, .76, .07, wood2, a, .38, b)); g.add(box(.36, .015, .46, M(0xfdf9ee), .05, .83, .02)); g.position.set(x, 0, z); return g; };
  for (const z of [-1.6, -2.9]) for (const x of [-2.1, -.7, .7, 2.1]) sc.add(desk(x, z));
  s.clock = clockModel(); s.clock.position.set(.98, 2.62, -.9); s.clock.scale.setScalar(.68); sc.add(s.clock);
  sc.add(box(.05, 3, .05, wood2, .98, 4.4, -.95));
  s.ch = makeChar('main'); sc.add(s.ch.root);
  s.tex = canvasTex(PW, PH, g => drawPaper(g, { a: 0, b: 0 }));
  const side = M(0xe8e2d0); s.paper = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.36 * PH / PW, .02), [side, side, side, side, new THREE.MeshBasicMaterial({ map: s.tex }), side]); sc.add(s.paper);
  s.t = title(s.layer, 'Allah uji <em>yang mana?</em>', 262, 84);
  s.update = t => {
    const sway = Math.sin(t * 1.7) * .015, look = Math.sin(clamp(p(t, .4, 1.6)) * Math.PI) * .28;
    s.ch.setPose({ ...idle(t), neckX: .1 + look, neckZ: .1 * Math.sin(t * 1.1), neckY: lerp(-.12, .16, eio(p(t, 1.6, 4.0))), lHand: [.66, .3 + sway, .42], rHand: [-.66, .3 + sway, .42], lPole: [1, -.6, -.2], rPole: [-1, -.6, -.2] });
    s.paper.position.set(0, 1.27 + sway, .56); s.paper.rotation.set(-.07, Math.sin(t * .9) * .05, 0);
    drawPaper(s.tex.userData.canvas.getContext('2d'), { a: pop(t, 1.42, .45), b: pop(t, 3.85, .45) }); s.tex.needsUpdate = true;
    const tk = Math.floor(t * 2) + eo(clamp((t * 2 % 1) / .25)), u = s.clock.userData; u.s.rotation.z = -tk * Math.PI / 30 * 5; u.m.rotation.z = -1.2 - t * .02; u.h.rotation.z = .9;
    const k = eio(p(t, 0, 4.6)); s.camera.position.set(lerp(-.5, .12, k), lerp(1.9, 1.6, k), lerp(6.8, 5.75, k)); s.camera.lookAt(0, lerp(1.6, 1.5, k), 0);
    fx(s.t, ...rise(t, .25));
  };
}

// ======================================================================
// Babak 2 — Ayat 1–2 (5.3 – 18.95)
function buildS2() {
  const s = addScene(5.3, 18.95), sc = s.scene;
  s.bg = skyBg(0x0a1240, 0x15235f, 0x2c3f86, { paper: .2, noise: .03, vig: .8, midPos: .42 }); sc.add(s.bg.mesh); nightLights(sc);
  s.stars = stars(sc, 44, 21);
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  s.g = new THREE.Group(); s.g.position.set(0, -3.1, 0); s.g.scale.setScalar(.8); s.g.rotation.x = .16; sc.add(s.g);
  s.g.add(island(1.9, { seed: 12, h: .8, grass: 0x6fae5c }));
  for (const [x, z, h] of [[-1.15, -.7, 1.0], [-.65, -1.0, 1.35], [1.05, -.9, 1.15]]) { const m = new THREE.Mesh(jitter(new THREE.ConeGeometry(.6, h, 6), .1, 40 + x * 10), M(0x5a6494)); m.position.set(x, h / 2 - .05, z); s.g.add(m); const c = new THREE.Mesh(new THREE.ConeGeometry(.2, h * .3, 6), M(0xf0f4ff)); c.position.set(x, h * .86, z); s.g.add(c); }
  // the tree: withers on "mati", grows back on "hidup"
  const bark = M(0x7a5232), tr = new THREE.Group(); tr.position.set(.1, 0, .35); s.g.add(tr);
  const br = (x, y, len, rz, r = .06) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .6, r, len, 5), bark); m.geometry.translate(0, len / 2, 0); m.position.set(x, y, 0); m.rotation.z = rz; tr.add(m); };
  br(0, 0, 1.15, 0, .11); br(0, .75, .7, .75); br(0, .85, .65, -.8); br(0, 1.05, .6, .2); br(0, 1.05, .55, -.35);
  s.leafM = M(0x5fae4e); s.leaf = [[-.5, 1.3, 0, .38], [.5, 1.35, .05, .36], [-.12, 1.7, 0, .42], [.22, 1.62, .15, .36], [0, 1.3, .25, .34]].map(([x, y, z, r], i) => { const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(r, 0), .1, 60 + i), s.leafM); m.position.set(x, y, z); tr.add(m); return m; });
  const r = rng(5); s.fall = [...Array(16)].map((_, i) => { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(.06, 0), M(i % 2 ? 0xc07a38 : 0x9a5a30)); m.userData = { x: (r() - .5) * 1.3, z: .2 + r() * .5, t: 13.0 + r() * .7 }; tr.add(m); return m; });
  s.fl = [...Array(8)].map((_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.07, 0), M(i % 2 ? 0xff9ab8 : 0xffd977, { emissive: 0x3a1a10 })); const a = i / 8 * 6.28; m.position.set(Math.cos(a) * 1.1, .06, .35 + Math.sin(a) * .8); s.g.add(m); return m; });
  s.sun = new THREE.Group(); s.sun.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.27, 0), new THREE.MeshBasicMaterial({ color: 0xffd060 })), glow(0xffa030, 2)); sc.add(s.sun);
  s.moon = new THREE.Group(); s.moon.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.21, 1), new THREE.MeshBasicMaterial({ color: 0xf2efe0 })), glow(0xb8c8ff, 1.5)); sc.add(s.moon);
  s.lg = glow(0xb8ffb0, 2.6); s.lg.position.set(0, -1.9, .6); sc.add(s.lg);
  s.chip = chip(s.layer, 'Surah Al-Mulk 67:1–2', 226);
  s.pan = ayahPanel(s, [1, 2], 304, [
    [1, 0, 0, 8.84, 9.98], [1, 1, 2, 9.98, 10.9], [1, 3, 3, 10.9, 12.6, 1],
    [2, 0, 1, 12.66, 13.58], [2, 2, 2, 13.58, 14.14, 1], [2, 3, 3, 14.28, 14.72, 1], [2, 4, 4, 14.72, 15.76], [2, 5, 5, 15.76, 17.12], [2, 6, 7, 17.12, 99, 1]],
    [['“Maha Berkat Allah yang di tangan-Nya segala kerajaan…', 8.84], ['Dia yang mencipta mati dan hidup,', 12.66], ['untuk menguji siapa antara kamu', 14.72], ['yang paling baik amalannya…”', 16.94]]);
  const green = new THREE.Color(0x5fae4e), dry = new THREE.Color(0xa8703a), fresh = new THREE.Color(0x7cd45e);
  s.update = t => {
    spin(s.stars, t); s.pan(t);
    const die = eio(p(t, 13.0, 13.75)), live = eo(p(t, 14.25, 15.1));
    s.leafM.color.copy(green).lerp(dry, die); if (live > 0) s.leafM.color.copy(fresh);
    s.leaf.forEach((m, i) => m.scale.setScalar(Math.max(.001, live > 0 ? pop(t, 14.25 + i * .1, .55) * 1.1 : (1 - eio(p(t, 13.3, 13.85))) * (1 - .25 * die)) * (1 + .02 * Math.sin(t * 2 + i))));
    s.fall.forEach((m, i) => { const a = p(t, m.userData.t, m.userData.t + 1.0); m.visible = a > 0 && t < 15.2; m.position.set(m.userData.x + Math.sin(a * 6 + i) * .12, lerp(1.45, .03, a * a), m.userData.z); m.rotation.set(a * 7, a * 5, 0); });
    s.fl.forEach((m, i) => m.scale.setScalar(Math.max(.001, pop(t, 14.6 + i * .09, .4))));
    s.lg.material.opacity = .5 * vis(t, 14.25, 18.95, .5, .6);
    const a = eio(p(t, 8.6, 12.4)); s.sun.position.set(lerp(-3.6, -1.72, a), lerp(-3.0, -1.35, a) + Math.sin(t) * .03, -1); s.moon.position.set(lerp(3.6, 1.75, a), lerp(-3.0, -1.4, a) + Math.cos(t) * .03, -1); s.sun.rotation.z = t * .3;
    s.g.rotation.y = lerp(-.35, .35, p(t, 5.3, 18.95));
    fx(s.chip, 1);
  };
}

// ======================================================================
// Babak 3 — An-Nasafi: A dipangkah, B ditanda (18.95 – 28.72)
function buildS3() {
  const s = addScene(18.95, 28.72), sc = s.scene;
  s.bg = skyBg(0x241a5c, 0x3a2a78, 0x2a1c54, { vig: .8 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff0e0, ground: 0x4a3a50, hemi: 1.9, dirCol: 0xfff0d0, dirI: 1.9, dir: [-3, 8, 3] });
  for (let i = 0; i < 9; i++) sc.add(box(1.55, .3, 18, M([0x8a5a3a, 0x7c4f32, 0x946240][i % 3]), -6.3 + i * 1.57, -.2, 0));
  const S = 3.9, D = S * PH / PW, side = M(0xe0d8c4);
  s.tex = canvasTex(PW, PH, g => drawPaper(g, { a: 1, b: 1 }));
  s.paper = new THREE.Mesh(new THREE.BoxGeometry(S, .04, D), [side, side, new THREE.MeshBasicMaterial({ map: s.tex }), side, side, side]); s.paper.position.set(0, 0, -.75); sc.add(s.paper);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(S * 1.02, D * 1.02), new THREE.MeshBasicMaterial({ color: 0x1a0e20, transparent: true, opacity: .4 })); sh.rotation.x = -Math.PI / 2; sh.position.set(.1, -.03, -.65); sc.add(sh);
  const W3 = (x, y) => V((x / PW - .5) * S, .04, (y / PH - .5) * D - .75);
  s.pen = pencil(); s.pen.scale.setScalar(1.05); sc.add(s.pen);
  // the kitab
  s.book = new THREE.Group(); const cov = M(0x1f6a44), covT = canvasTex(520, 720, (g, w, h) => { g.fillStyle = '#1f6a44'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e3ad3e'; g.lineWidth = 12; g.strokeRect(30, 30, w - 60, h - 60); g.lineWidth = 4; g.strokeRect(50, 50, w - 100, h - 100); g.fillStyle = '#ffd977'; g.textAlign = 'center'; g.font = '800 62px Poppins'; g.fillText('At-Taysir', w / 2, 280); g.font = '600 50px Poppins'; g.fillText('fi At-Tafsir', w / 2, 350); g.fillStyle = '#fff'; g.font = '600 36px Poppins'; g.fillText('Imam An-Nasafi', w / 2, 480); });
  s.book.add(box(1.5, .3, 2.08, M(0xf4ead0), .03, .2, 0), box(1.6, .06, 2.2, cov, 0, .02, 0), box(.08, .4, 2.2, cov, -.78, .2, 0));
  s.book.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, .06, 2.2), [cov, cov, new THREE.MeshLambertMaterial({ map: covT }), cov, cov, cov])); s.book.children[3].position.y = .38; sc.add(s.book);
  const er = box(.5, .22, .3, M(0xf0f0f4), -2.0, .1, 2.65); er.rotation.y = .4; sc.add(er);
  s.gl = glow(0x9affa0, 4.6); s.gl.position.copy(W3(520, ROW.b)).add(V(0, .3, 0)); sc.add(s.gl);
  s.spk = [...Array(18)].map((_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.07, 0), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffd860 : 0x8af09a })); sc.add(m); return m; });
  s.t1 = title(s.layer, `Paling banyak ${XX}`, 262, 66); s.t2 = title(s.layer, `<em>Paling baik</em> ${CK}`, 262, 92);
  s.src = src2(s, 'Sumber: At-Taysir fi At-Tafsir<br>(Abu Hafs An-Nasafi), 14/504', 1240);
  s.update = t => {
    const cr = p(t, 22.2, 23.1), ti = p(t, 27.75, 28.3);
    drawPaper(s.tex.userData.canvas.getContext('2d'), { a: 1, b: 1, cross: cr, tick: ti }); s.tex.needsUpdate = true;
    // pencil tip follows the strokes
    const [c0, c1] = CROSS, L2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    let q = [820, 600], up = .55 + .08 * Math.sin(t * 2.2);
    if (t < 22.2) { const k = eio(p(t, 21.2, 22.15)); const h = Math.sin(clamp(p(t, 19.4, 21.2)) * Math.PI); q = L2([760, 610 - h * 60], c0[0], k); up = lerp(.55 + .06 * Math.sin(t * 3), .02, k * k); }
    else if (cr < 1) { const a = cr * 2; q = a < 1 ? L2(c0[0], c0[1], a) : L2(c1[0], c1[1], a - 1); up = a < 1 ? .02 : .02; }
    else if (t < 27.75) { const k = eio(p(t, 23.1, 24.0)), k2 = eio(p(t, 26.9, 27.7)); q = L2(L2(c1[1], [720, 610], k), TICK[0], k2); up = lerp(.02, .5 + .05 * Math.sin(t * 2.4), k) * (1 - k2) + .02; }
    else { const a = ti * 3; q = a < 1 ? L2(TICK[0], TICK[1], a) : L2(TICK[1], TICK[2], clamp((a - 1) / 2)); up = .02 + .7 * eo(p(t, 28.3, 28.7)); }
    s.pen.position.copy(W3(...q)); s.pen.position.y += up; s.pen.rotation.set(.5, 0, -.62 + .06 * Math.sin(t * 9) * (cr > 0 && cr < 1 || ti > 0 && ti < 1 ? 1 : 0));
    const b = p(t, 23.45, 24.05), e = eo(b); s.book.visible = b > 0; s.book.position.set(lerp(4.5, .1, e), .05 + (1 - e) * 1.6, lerp(4.6, 3.72, e)); s.book.rotation.set(0, lerp(-1.2, -.1, e), 0); s.book.scale.setScalar(.62);
    s.gl.material.opacity = .5 * eo(p(t, 28.1, 28.5));
    const o = W3(...TICK[2]), a = p(t, 28.15, 28.95); s.spk.forEach((m, i) => { const an = i / 18 * 6.28, R = eo(a) * (1.1 + (i % 3) * .5); m.visible = a > 0; m.position.set(o.x + Math.cos(an) * R + .6, .3 + a * .4, o.z + Math.sin(an) * R + .2); m.scale.setScalar(Math.max(.001, 1 - a * .8)); m.rotation.set(t * 8, t * 6, 0); });
    const k = eio(p(t, 18.95, 28.2)); s.camera.position.set(lerp(-.35, .25, k), lerp(11.0, 10.3, k), lerp(4.9, 4.6, k)); s.camera.lookAt(0, 0, .2);
    fx(s.t1, ...rise(t, 22.6, 27.7)); fx(s.t2, vis(t, 28.05), 0, .7 + .3 * pop(t, 28.05, .4)); fx(s.src, ...rise(t, 23.95));
  };
}

// ======================================================================
// Babak 4 — Fudhail bin Iyadh: ikhlas + betul (28.72 – 38.5)
function heartGeo(d) {
  const h = new THREE.Shape(); h.moveTo(0, -.55); h.bezierCurveTo(-.95, .1, -.6, .75, 0, .32); h.bezierCurveTo(.6, .75, .95, .1, 0, -.55);
  const g = new THREE.ExtrudeGeometry(h, { depth: d, curveSegments: 5, bevelEnabled: true, bevelSize: .07, bevelThickness: .08, bevelSegments: 1 }); g.center(); return g;
}
function checkGeo(d) {
  const h = new THREE.Shape(); [[-.55, .02], [-.35, .22], [-.13, -.02], [.4, .5], [.6, .3], [-.13, -.45]].forEach(([x, y], i) => i ? h.lineTo(x, y) : h.moveTo(x, y)); h.closePath();
  const g = new THREE.ExtrudeGeometry(h, { depth: d, bevelEnabled: true, bevelSize: .05, bevelThickness: .07, bevelSegments: 1 }); g.center(); return g;
}
function buildS4() {
  const s = addScene(28.72, 38.5), sc = s.scene;
  s.bg = skyBg(0x2a1c6a, 0x6a4a9c, 0xf0a07c, { midPos: .42, vig: .55 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xffeedd, ground: 0x5a4a4a, hemi: 1.9, dirCol: 0xffe4bc, dirI: 2.3, dir: [-4, 6, 7] });
  s.stars = stars(sc, 22, 8); s.stars.forEach(m => { m.position.y += 5; m.position.z -= 2; });
  const isl = island(3.6, { seed: 31, h: 1.2, seg: 13 }); sc.add(isl);
  [[-2.4, -1.5, 0], [2.5, -1.4, 1], [-2.9, .2, 2], [2.95, .1, 3]].forEach(([x, z, i]) => { const tr = i % 2 ? palm(60 + i, 1.05) : tree(60 + i, 1.1); tr.position.set(x, 0, z); sc.add(tr); });
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.8, .95, .5, 9), M(0xd8c4a0)); st.scale.y = 1.9; st.position.set(0, .47, -.9); sc.add(st);
  s.ch = makeChar('main'); s.ch.root.position.set(0, .94, -.9); sc.add(s.ch.root);
  const card = (x, rim) => { const g = new THREE.Group(); g.add(box(1.92, 2.5, .12, M(rim), 0, 1.25, -.03), box(1.76, 2.34, .14, new THREE.MeshLambertMaterial({ color: 0xfffaf0, emissive: 0x2a2620 }), 0, 1.25, 0)); g.position.set(x, .12, 1.0); sc.add(g); return g; };
  s.c1 = card(-1.03, 0xe0567a); s.c2 = card(1.03, 0x2f9a45);
  s.heart = new THREE.Mesh(heartGeo(.25), M(0xe8486a, { emissive: 0x4a0818 })); s.chk = new THREE.Mesh(checkGeo(.25), M(0x34b255, { emissive: 0x0a3a14 }));
  s.heart.position.set(0, 1.72, .32); s.chk.position.set(0, 1.72, .32); s.c1.add(s.heart); s.c2.add(s.chk);
  s.g1 = glow(0xff90a8, 2.6); s.g2 = glow(0x90ffa8, 2.6); s.g1.position.set(-1.03, 1.85, 1.15); s.g2.position.set(1.03, 1.85, 1.15); sc.add(s.g1, s.g2);
  s.ar = el(s.layer, '<span>أَخْلَصُهُ</span> <span>وَأَصْوَبُهُ</span>', 'ar', { position: 'absolute', left: 0, right: 0, top: '232px', textAlign: 'center', fontSize: '128px', lineHeight: '1.5', fontWeight: 700, textShadow: '0 8px 30px rgba(20,8,60,.5)' }); s.as = [...s.ar.children]; s.ar.style.wordSpacing = '14px';
  s.src = chip(s.layer, 'Sumber: Tafsir Al-Baghawi, 8/176', 462);
  s.l1 = el(s.layer, 'Ikhlas<small>kerana Allah</small>', 'cardlab'); s.l2 = el(s.layer, 'Betul<small>ikut sunnah Nabi</small>', 'cardlab');
  s.update = t => {
    spin(s.stars, t);
    const a = pop(t, 32.9, .55), b = pop(t, 34.12, .55), pt = eio(p(t, 32.6, 33.1)), pt2 = eio(p(t, 33.9, 34.3)), nod = Math.sin(t * 2) * .02;
    s.ch.setPose({ ...idle(t), neckX: .02 + nod, neckY: .35 * (pt2 - pt) , rHand: lerpA([-.44, -.09, .06], [-.72, .52, .3], pt), lHand: lerpA([.44, -.09, .06], [.72, .52, .3], pt2), lPole: [.6, -.8, -.4], rPole: [-.6, -.8, -.4] });
    [[s.c1, a], [s.c2, b]].forEach(([c, k], i) => { c.visible = k > 0; c.scale.setScalar(Math.max(.001, k)); c.rotation.y = (i ? -.1 : .1) + (1 - Math.min(1, k)) * 1.2; c.position.y = .12 + Math.sin(t * 1.6 + i * 2) * .02; });
    const e1 = vis(t, 34.95, 36.05, .25, .3), e2 = vis(t, 36.1, 39, .25, .3);
    s.heart.rotation.y = Math.sin(t * 1.5) * .35; s.heart.scale.setScalar(.86 * (1 + .1 * e1 * Math.abs(Math.sin((t - 34.9) * 6)))); s.chk.rotation.y = Math.sin(t * 1.5 + 1) * .35; s.chk.scale.setScalar(.86 * (1 + .16 * Math.sin(clamp(p(t, 36.1, 36.6)) * Math.PI)));
    s.g1.material.opacity = .25 * clamp(a) + .4 * e1; s.g2.material.opacity = .25 * clamp(b) + .4 * e2;
    const k = eio(p(t, 28.72, 38)); s.camera.position.set(lerp(-.9, .15, k), lerp(3.2, 2.75, k), lerp(12.9, 12.0, k)); s.camera.lookAt(0, 1.75, 0);
    s.as[0].style.color = t >= 33 && t < 33.8 || t >= 34.98 && t < 36.1 ? '#ff9a3a' : '#fff'; s.as[1].style.color = t >= 34.1 && t < 34.95 || t >= 36.1 ? '#ff9a3a' : '#fff';
    s.c1.updateMatrixWorld(); s.c2.updateMatrixWorld();
    [[s.l1, s.c1, a, 34.95], [s.l2, s.c2, b, 36.1]].forEach(([l, c, q, ts]) => { tag(l, c.localToWorld(V(0, .68, .1)), s.camera, clamp(q)); l.children[0].style.opacity = clamp((t - ts) / .3); });
  };
}

// ======================================================================
// Babak 5 — Ayat 3–4: tujuh lapisan langit (38.5 – 50.3)
function skyWorld(sc) { // little land under the sky
  const g = new THREE.Group(); g.add(island(1.0, { seed: 5, h: .5 }));
  [[-.5, -.1, .55], [.55, .1, .5], [.1, -.45, .6]].forEach(([x, z, k], i) => { const m = i === 1 ? palm(80, k * .9) : pine(80 + i, k); m.position.set(x, 0, z); g.add(m); });
  const h = kampungHouse(1, 0x8a3f48); h.scale.setScalar(.27); h.position.set(0, 0, .25); g.add(h); sc.add(g); return g;
}
function buildS5() {
  const s = addScene(38.5, 50.3), sc = s.scene;
  s.bg = skyBg(0x070c30, 0x0e1748, 0x1a2866, { paper: .2, noise: .03, vig: .8, midPos: .42 }); sc.add(s.bg.mesh); nightLights(sc);
  s.stars = stars(sc, 40, 27);
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  const cols = [0xa8dcf8, 0x7cc0f0, 0x5c9ee6, 0x4a7ed6, 0x4262bc, 0x3a4a9e, 0x343a82], C = [0, -3.5, 0];
  s.arc = cols.map((c, i) => {
    const r0 = 1.0 + i * .235, r1 = r0 + .165, n = 20, sh = new THREE.Shape();
    for (let j = 0; j <= n; j++) { const a = j / n * Math.PI; sh[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r1, Math.sin(a) * r1); } for (let j = n; j >= 0; j--) { const a = j / n * Math.PI; sh.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); } sh.closePath();
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 1 }), M(c, { emissive: new THREE.Color(c).multiplyScalar(.16).getHex() })); g.add(m);
    const r = rng(90 + i); for (let j = 0; j < 4 + i * 2; j++) { const a = .25 + r() * 2.6, q = new THREE.Mesh(new THREE.OctahedronGeometry(.028 + r() * .03, 0), new THREE.MeshBasicMaterial({ color: 0xffeeb0 })); q.position.set(Math.cos(a) * (r0 + .1), Math.sin(a) * (r0 + .1), .56); g.add(q); }
    g.position.set(C[0], C[1], -i * .22); sc.add(g); return { g, m, c: new THREE.Color(c) };
  });
  s.land = skyWorld(sc); s.land.position.set(0, -3.42, .3); s.land.scale.setScalar(.92); s.land.rotation.x = .12;
  s.sw = [...Array(9)].map(() => { const g = glow(0xfff2c0, .9); g.material.opacity = 0; sc.add(g); return g; });
  s.chip = chip(s.layer, 'Surah Al-Mulk 67:3–4', 226);
  s.pan = ayahPanel(s, [3, 4], 300, [
    [3, 0, 1, 40.9, 41.42], [3, 2, 4, 41.42, 43.6, 1], [3, 5, 9, 43.7, 46.5], [3, 10, 11, 44.38, 46.5, 1], [3, 12, 13, 46.68, 47.28], [4, 0, 2, 46.68, 47.28], [4, 3, 3, 47.28, 48.36, 1], [3, 14, 16, 48.36, 99], [3, 17, 17, 48.36, 99, 1]],
    [['“Dia mencipta tujuh langit <span style="white-space:nowrap">berlapis-lapis…</span>', 40.9], ['Pandanglah berulang kali,', 46.68], ['adakah kamu nampak sebarang retak?”', 48.36]], 64);
  s.update = t => {
    spin(s.stars, t); s.pan(t);
    s.arc.forEach((o, i) => { const k = pop(t, 41.35 + i * .27, .6); o.g.visible = k > 0; o.g.scale.set(Math.max(.001, k), Math.max(.001, k), 1); o.g.position.y = C[1] + Math.sin(t * 1.2 + i * .5) * .012;
      const sweep = [46.7, 47.5, 48.5].reduce((a, q) => a + Math.max(0, 1 - Math.abs((t - q) * 7 - i) / 1.6), 0); o.m.material.emissive.copy(o.c).multiplyScalar(.16 + .4 * clamp(sweep)); });
    // a point of light runs along the sky, looking for a crack
    const u = t < 46.6 ? -1 : ((t - 46.6) / 1.25) % 1, L = Math.min(2, Math.floor((t - 46.6) / 1.25)); s.sw.forEach((g, j) => { const a = Math.PI * (1 - clamp(u - j * .02)), R = 1.3 + L * .5; g.position.set(Math.cos(a) * R, C[1] + Math.sin(a) * R, .8); g.scale.setScalar(.95 - j * .07); g.material.opacity = u < 0 ? 0 : Math.sin(u * Math.PI) * (.8 - j * .08); });
    s.land.rotation.y = lerp(-.4, .4, p(t, 38.5, 50.3));
  };
}

// ======================================================================
// Babak 6 — Al-Baghawi: kanta pembesar 1×, 2×, 3× (50.3 – 59.45)
const PASS = [51.15, 53.35, 55.45, 57.35];
function buildS6() {
  const s = addScene(50.3, 59.45), sc = s.scene;
  sc.background = new THREE.Color(0x101a50);
  lights(sc, { sky: 0xb4c2f6, ground: 0x30365e, hemi: 1.7, dirCol: 0xcfd8ff, dirI: 2.2, dir: [-5, 5, 4] });
  s.sky = new THREE.Mesh(jitter(new THREE.PlaneGeometry(26, 24, 15, 14), .22, 19), M(0x2a3c96)); s.sky.position.set(0, 2, -8); sc.add(s.sky);
  s.stars = stars(sc, 190, 44, [12, 13]); s.stars.forEach(m => { m.position.y += 1.5; m.position.z = -5.4 + m.position.z * .1; });
  const r = rng(17); for (let i = 0; i < 26; i++) { const u = i / 25, g = glow(i % 3 ? 0x6a78e0 : 0xb088e0, 2 + r() * 1.4); g.material.opacity = .13; g.position.set(lerp(-5, 5, u), lerp(-1.5, 5.2, u) + (r() - .5), -5.6); sc.add(g); }
  const mo = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 1), new THREE.MeshLambertMaterial({ color: 0xf6f0d8, emissive: 0x9a9478, flatShading: true })); mo.position.set(1.75, 1.75, -5); sc.add(mo); const mg = glow(0xc8d4ff, 3); mg.position.copy(mo.position); mg.material.opacity = .5; sc.add(mg);
  s.fg = new THREE.Group(); sc.add(s.fg);
  const hill = mound(7, 0x2c5a4c, 4.2, 1.1, 1.8); hill.position.set(0, -4.25, 0); s.fg.add(hill);
  [[-1.9, -3.3, 0], [1.95, -3.35, 1], [-2.5, -3.6, 2]].forEach(([x, y, i]) => { const q = i === 1 ? palm(31, .75) : pine(31 + i, .95, 0x2c6a58); q.position.set(x, y, -.2); s.fg.add(q); });
  s.ch = makeChar('main'); s.ch.root.position.set(0, -3.28, .5); s.ch.root.rotation.y = Math.PI; s.ch.root.scale.setScalar(.72); s.fg.add(s.ch.root);
  // lens: a second, narrower camera renders the same sky into the glass
  s.rt = new THREE.WebGLRenderTarget(640, 640, { type: THREE.HalfFloatType, samples: 4 }); s.lc = new THREE.PerspectiveCamera(8.2, 1, .1, 200);
  s.lens = new THREE.Group(); sc.add(s.lens); const R = .98;
  s.lens.add(new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ map: s.rt.texture, color: 0xffffff })));
  const gold = M(0xe3ad3e, { emissive: 0x3a2200 }); s.lens.add(new THREE.Mesh(new THREE.TorusGeometry(R + .05, .1, 6, 22), gold));
  const hd = new THREE.Group(); hd.rotation.z = .7; const h1 = box(.17, .32, .17, gold, 0, -R - .28, 0), h2 = box(.24, 1.05, .24, M(0x6a3a26), 0, -R - .92, 0); hd.add(h1, h2); s.lens.add(hd);
  const shine = new THREE.Mesh(new THREE.RingGeometry(R * .74, R * .84, 12, 1, 2.0, .9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4 })); shine.position.z = .02; s.lens.add(shine);
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  s.t0 = title(s.layer, 'Ulang-ulanglah<br><em>pandangan itu</em>', 262, 66);
  s.c = [1, 2, 3].map(n => el(s.layer, n + '×', 'count', { left: '0', right: 'auto', fontSize: '170px' }));
  s.t = title(s.layer, `<em>Tiada retak</em> ${CK}`, 285, 104);
  s.src = chip(s.layer, 'Sumber: Tafsir Al-Baghawi, 8/176', 445);
  const path = (i, u) => V((i % 2 ? -1 : 1) * lerp(-1.25, 1.25, u), [-.15, -.4, -.2][i] + Math.sin(u * Math.PI) * .3, 1);
  s.update = t => {
    spin(s.stars, t);
    let i = 0; while (i < 2 && t >= PASS[i + 1]) i++;
    const u = eio(p(t, PASS[i] + (i ? .3 : 0), PASS[i + 1] - .05)); let q = path(i, u);
    if (i) q.lerp(path(i - 1, 1), 1 - eio(p(t, PASS[i], PASS[i] + .3)));
    const fin = eio(p(t, 57.1, 57.8)); q.lerp(V(0, -.05, 1), fin); q.y += (1 - eo(p(t, 50.4, 51.2))) * -3.4;
    const tired = eio(p(t, 55.6, 56.4)) * (1 - eio(p(t, 57.2, 57.8)));
    s.lens.position.copy(q); s.lens.rotation.z = Math.sin(t * 2) * .05 - .15 * tired; s.lens.scale.setScalar(1 + .15 * fin);
    s.ch.setPose({ ...idle(t), neckX: lerp(-.5, .3, tired), neckY: -q.x * .22, spineX: lerp(-.1, .18, tired), rHand: lerpA([-.44, -.09, .06], [-.16, 1.02, .34], tired), rPole: [-1, -.4, .1] });
    s.lc.position.copy(s.camera.position); s.lc.lookAt(q.x, q.y, 1);
    s.lens.visible = s.fg.visible = false; renderer.setRenderTarget(s.rt); renderer.render(sc, s.lc); renderer.setRenderTarget(null); s.lens.visible = s.fg.visible = true;
    fx(s.t0, ...rise(t, 50.7, 57.15)); s.c.forEach((e, j) => tag(e, q, s.camera, vis(t, PASS[j] + .35, j < 2 ? PASS[j + 1] + .2 : 57.15, .2, .2)));
    fx(s.t, vis(t, 57.55), 0, .7 + .3 * pop(t, 57.55, .45)); fx(s.src, vis(t, 50.95));
  };
}

// ======================================================================
// Babak 7 — Ayat 5: bintang menyala (59.45 – 66.6)
function nightVillage(sc, y) {
  const g = new THREE.Group(); g.position.y = y; sc.add(g);
  const gr = mound(3, 0x2f5a50, 5.2, .8, 2.2); gr.position.y = -.62; g.add(gr); for (let i = 0; i < 4; i++) { const h = mound(20 + i, 0x26386e, 1.9, 1.0, .8); h.position.set(-3 + i * 2, -.2, -2.4); g.add(h); }
  [[-1.55, .1, .42, 0x8a3f48], [.35, -.15, .5, 0x7a3a52], [1.75, .2, .4, 0x8a3f48]].forEach(([x, z, k, c], i) => { const h = kampungHouse(i, c); h.scale.setScalar(k); h.position.set(x, .1 - Math.abs(x) * .05, z); g.add(h); });
  [[-2.4, .3, .8, 0], [-.65, .2, .62, 1], [1.1, .1, .7, 2], [2.4, .3, .8, 3]].forEach(([x, z, k, i]) => { const q = i % 2 ? palm(50 + i, k) : pine(50 + i, k * 1.2, 0x2f6a58); q.position.set(x, .08, z - .3); g.add(q); });
  return g;
}
function buildS7() {
  const s = addScene(59.45, 66.6), sc = s.scene;
  s.bg = skyBg(0x080e36, 0x121e58, 0x2a3c86, { paper: .2, noise: .03, vig: .8, midPos: .4 }); sc.add(s.bg.mesh); s.L = nightLights(sc);
  s.dim = stars(sc, 30, 63); s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  nightVillage(sc, -3.0);
  const pts = [[0, -.85], [-1.45, -.72], [1.4, -.95], [-.75, -1.3], [.8, -1.45], [-1.7, -1.55], [1.75, -1.75], [.1, -1.75], [-1.05, -2.0], [1.1, -.55], [-.55, -.5], [.55, -1.0], [-1.2, -1.15]];
  s.st = pts.map(([x, y], i) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.OctahedronGeometry(.1 + (i % 3) * .025, 0), new THREE.MeshBasicMaterial({ color: 0xffe28a })); m.scale.y = 1.35; const gl = glow(0xffc860, 1); g.add(m, gl); g.position.set(x, y - .12, -.5); sc.add(g); return { g, m, gl, t: 61.15 + i * .235 }; });
  s.warm = glow(0xffc060, 9); s.warm.position.set(0, -2.6, -2); sc.add(s.warm);
  s.chip = chip(s.layer, 'Surah Al-Mulk 67:5', 226);
  s.pan = ayahPanel(s, [5], 304, [
    [5, 0, 1, 61.12, 62.08], [5, 1, 1, 61.5, 62.08, 1], [5, 2, 3, 62.08, 62.76], [5, 4, 4, 62.76, 99, 1]],
    [['“Dan Kami hiasi langit dunia', 61.12], ['dengan <span style="white-space:nowrap">bintang-bintang,</span>', 62.76], ['laksana pelita…”', 64.02]]);
  s.src = chip(s.layer, 'Sumber: Tafsir Al-Baghawi, 8/177', 985);
  s.update = t => {
    spin(s.dim, t); s.pan(t); const w = eio(p(t, 64.0, 65.6));
    s.st.forEach((o, i) => { const k = pop(t, o.t, .5), f = 1 + .12 * Math.sin(t * 5 + i * 1.9); o.g.visible = k > 0; o.m.scale.set(k, k * 1.35, k); o.m.rotation.y = t + i; o.gl.scale.setScalar(Math.max(.001, (.9 + .75 * w) * k * f)); o.gl.material.opacity = .65 + .25 * w; });
    s.warm.material.opacity = .32 * w; s.L.hemi.intensity = 1.5 + 1.0 * w; s.L.dir.intensity = 1.4 + 1.4 * w;
  };
}

// ======================================================================
// Babak 8 — Amalan hari ini: kecil, tapi diperelok (66.6 – 78.1)
function sandal(col) {
  const g = new THREE.Group(), m = M(col), d = M(new THREE.Color(col).multiplyScalar(.55).getHex());
  for (const x of [-.1, .1]) { g.add(box(.16, .06, .38, m, x, .03, 0)); const a = box(.035, .035, .2, d, x - .035, .085, -.04), b = box(.035, .035, .2, d, x + .035, .085, -.04); a.rotation.y = .35; b.rotation.y = -.35; g.add(a, b); }
  return g;
}
function buildS8() {
  const s = addScene(66.6, 78.1), sc = s.scene;
  s.bg = skyBg(0x0c1444, 0x24346e, 0x6a5a92, { midPos: .42, vig: .6, paper: .12 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xc4cef8, ground: 0x4a4450, hemi: 1.9, dirCol: 0xffe2b8, dirI: 2.1, dir: [-3, 6, 6] });
  s.stars = stars(sc, 80, 71, [13, 16]); s.stars.forEach(m => { m.position.y += 9; });
  s.big = [...Array(9)].map((_, i) => { const r = rng(i + 3), g = glow(0xffd070, 1.3); const m = new THREE.Mesh(new THREE.OctahedronGeometry(.13, 0), new THREE.MeshBasicMaterial({ color: 0xffe28a })); m.position.set(-2.4 + r() * 4.8, 5.4 + r() * 4.6, -2); g.position.copy(m.position); sc.add(m, g); return g; });
  const gnd = new THREE.Mesh(jitter(new THREE.PlaneGeometry(40, 24, 24, 14), .12, 3), M(0x4c7a62)); gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, -.3, -4); sc.add(gnd);
  // mosque porch
  const cream = M(0xf0c98d), trim = M(0xfff3dc), tile = [M(0xcdbfae), M(0xbcae9e)];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) sc.add(box(1, .3, 1, tile[(i + j) % 2], -3.5 + i, -.16, 2.0 - j));
  sc.add(box(7, .24, 2.6, trim, 0, .08, -3.1), box(7, 3.4, .3, cream, 0, 1.9, -4.2));
  for (const x of [-2.6, -.9, .9, 2.6]) { sc.add(box(.3, 3.2, .3, trim, x, 1.8, -2.1)); }
  sc.add(box(7.4, .3, 1.0, M(0xb4553c), 0, 3.5, -2.2)); const rf = hip(8.0, 1.1, 4.2, M(0xb4553c)); rf.position.set(0, 3.62, -3); sc.add(rf);
  for (const x of [-1.75, 0, 1.75]) { sc.add(box(.8, 1.6, .06, M(0x7a4c28), x, 1.05, -4.03), box(.62, 1.0, .08, new THREE.MeshBasicMaterial({ color: 0xffcf80 }), x, 1.25, -4.01)); const g = glow(0xffc060, 2.4); g.material.opacity = .35; g.position.set(x, 1.4, -3.7); sc.add(g); }
  [[-3.3, -1.0, 0], [3.2, -.7, 1]].forEach(([x, z, i]) => { const q = i ? palm(5, 1.3) : tree(5, 1.3); q.position.set(x, -.2, z); sc.add(q); });
  s.ch = makeChar('main'); s.ch.root.position.set(-.95, 0, .2); sc.add(s.ch.root);
  const r = rng(29), cols = [0x3a62c4, 0xc4473a, 0x2f8a4a, 0xe0a030];
  s.sd = cols.map((c, i) => { const g = sandal(c); g.scale.setScalar(1.12); sc.add(g); return { g, a: [-1.0 + i * .68 + (r() - .5) * .4, 1.35 + r() * .75, (r() - .5) * 4.4], b: [-1.0 + i * .667, 1.45, 0] }; });
  s.gl = glow(0xffe08a, 4); s.gl.position.set(0, .3, 1.6); s.gl.scale.set(5, 1.8, 1); sc.add(s.gl);
  s.spk = [...Array(14)].map((_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.045, 0), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })); sc.add(m); return m; });
  s.t = title(s.layer, 'Hari ini: satu <em>amalan kecil</em>,<br>diperelok.', 262, 62);
  const card = (ic, a, b, top) => el(s.layer, `${ic}<div><b>${a}</b><span>${b}</span></div>`, 'side', { left: '520px', width: '440px', top: top + 'px' });
  s.k1 = card('<svg viewBox="0 0 40 40" width="92"><path d="M20 35 L5 19 L5 11 L12 5 L20 11 L28 5 L35 11 L35 19 Z" fill="#e8486a"/><path d="M20 35 L20 11 L28 5 L35 11 L35 19 Z" fill="#c8304f"/></svg>', 'Niat', 'kerana Allah', 560);
  s.k2 = card('<svg viewBox="0 0 40 40" width="92"><path d="M3 21 L10 14 L16 20 L31 5 L38 12 L16 34 Z" fill="#34b255"/><path d="M16 27 L38 12 L16 34 L3 21 Z" fill="#23863c"/></svg>', 'Cara', 'ikut sunnah', 750);
  s.update = t => {
    spin(s.stars, t);
    const tilt = eio(p(t, 67.3, 70.4)); s.camera.position.set(0, lerp(3.4, 2.1, tilt), 8.8); s.camera.lookAt(0, lerp(7.4, .92, tilt), 0);
    s.big.forEach((g, i) => g.scale.setScalar(1.3 + .2 * Math.sin(t * 4 + i * 2)));
    const bend = eio(p(t, 72.0, 72.9)) * (1 - eio(p(t, 74.5, 75.1))), pr = eio(p(t, 75.0, 75.5)), up = 1 - eio(p(t, 69.4, 70.8));
    const work = Math.sin(t * 7) * .1 * vis(t, 73.3, 74.6, .2, .2);
    s.ch.setPose(blend(blend({ ...idle(t), neckX: -.42 * up }, { hipY: .95, spineX: .72, neckX: .1, lHand: [.34 + work, .0, .62], rHand: [-.2 + work, .0, .62], lPole: [1, -.3, -.3], rPole: [-1, -.3, -.3], lFoot: [.13, -.865, .03], rFoot: [-.13, -.865, .03] }, bend),
      { ...idle(t), neckZ: .08 * Math.sin(t * 2), neckX: -.06, lHand: [.62, .62, .32], lPole: [.6, -.9, -.3], rHand: [-.02, .46, .34], rPole: [-1, -.7, -.2] }, pr));
    s.ch.root.rotation.y = .12 + .1 * bend + .1 * pr;
    s.sd.forEach((o, i) => { const k = eio(p(t, 73.2 + i * .17, 73.85 + i * .17)); o.g.position.set(lerp(o.a[0], o.b[0], k), Math.sin(k * Math.PI) * .22, lerp(o.a[1], o.b[1], k)); o.g.rotation.y = lerp(o.a[2], o.b[2], k); });
    const a = p(t, 74.5, 75.6); s.gl.material.opacity = .4 * vis(t, 74.4, 78.1, .4, .4); s.spk.forEach((m, i) => { m.visible = a > 0 && a < 1; m.position.set(-1.8 + i * .28, .2 + a * (.5 + (i % 4) * .22), 1.6); m.scale.setScalar(Math.max(.001, 1 - a)); m.rotation.set(t * 6, t * 5, 0); });
    fx(s.t, ...rise(t, 70.95));
    [[s.k1, 75.15], [s.k2, 76.2]].forEach(([e, q]) => fx(e, vis(t, q, 99, .25), 0, .6 + .4 * pop(t, q, .5)));
  };
}

// ======================================================================
// Babak 9a — Cahaya bintang menerangi jalan ke masjid (78.1 – 81.95)
function buildS9a() {
  const s = addScene(78.1, 81.95), sc = s.scene;
  s.bg = skyBg(0x0c1444, 0x2c3a80, 0xa8708c, { midPos: .5, vig: .55, paper: .1 }); sc.add(s.bg.mesh); s.L = nightLights(sc);
  s.stars = stars(sc, 60, 81, [16, 12]); s.stars.forEach(m => { m.position.y += 9; m.position.z -= 8; });
  const gnd = new THREE.Mesh(jitter(new THREE.PlaneGeometry(50, 44, 30, 26), .16, 6), M(0x3f7058)); gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, -.08, -2); sc.add(gnd);
  for (let i = 0; i < 6; i++) { const h = mound(50 + i, 0x2a3a74, 4, 2.4, 1.5); h.position.set(-12 + i * 5, 0, -17); sc.add(h); }
  s.mosque = msiMosque(); s.mosque.scale.setScalar(1.35); s.mosque.position.set(0, 0, -7); sc.add(s.mosque);
  const P = u => V(Math.sin(u * 5.2) * 1.5 * (1 - u) , .06, lerp(8.5, -3.2, u)), n = 30;
  s.tl = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), a = P(u), b = P(u + .01), m = box(1.7, .1, .5, M(0x7c8098), a.x, .05, a.z); m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); sc.add(m); s.tl.push({ m, u }); }
  s.lp = []; for (let i = 0; i < 10; i++) { const u = .1 + Math.floor(i / 2) * .19, q = P(u), sd = i % 2 ? 1 : -1, g = new THREE.Group(); g.add(box(.09, 1.0, .09, M(0x5a3a28), 0, .5, 0)); const bm = new THREE.MeshBasicMaterial({ color: 0x4a4460 }); const bl = new THREE.Mesh(new THREE.OctahedronGeometry(.16, 0), bm); bl.position.y = 1.15; const gl = glow(0xffc860, 1.7); gl.position.y = 1.15; g.add(bl, gl); g.position.set(q.x + sd * 1.25, 0, q.z); sc.add(g); s.lp.push({ bm, gl, u }); }
  const r = rng(9); for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, q = r() < .5 ? palm(70 + i, 1.2) : tree(70 + i, 1.2, 0x4a9a58); q.position.set(sd * (3.6 + r() * 2.4), 0, 5 - i * .75); sc.add(q); }
  s.star = new THREE.Mesh(new THREE.OctahedronGeometry(.42, 0), new THREE.MeshBasicMaterial({ color: 0xfff0b0 })); s.star.scale.y = 1.5; s.star.position.set(0, 9.6, -9); sc.add(s.star); s.sg = glow(0xffd880, 6); s.sg.position.copy(s.star.position); sc.add(s.sg);
  s.beam = chain(sc, 46, 0xffeeb0, .75); s.run = [...Array(30)].map((_, i) => { const g = glow(i % 2 ? 0xfff0a0 : 0xb0ffc0, .6); sc.add(g); return g; });
  s.ch = makeChar('main'); sc.add(s.ch.root); s.kid = makeChar('kid'); s.kid.root.scale.setScalar(.7); sc.add(s.kid.root);
  s.t = title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 262, 58);
  const dark = new THREE.Color(0x6a7090), lit = new THREE.Color(0xffdf9a), off = new THREE.Color(0x4a4460), on = new THREE.Color(0xfff0b8);
  s.update = t => {
    spin(s.stars, t); s.star.rotation.y = t; s.sg.scale.setScalar(5.6 + .5 * Math.sin(t * 4));
    const f = eio(p(t, 78.3, 80.9)), m = eo(p(t, 80.6, 81.6)); // light front along the path
    s.tl.forEach(o => { const k = clamp((f * 1.15 - o.u) / .12); o.m.material.color.copy(dark).lerp(lit, k); o.m.material.emissive.setRGB(.34 * k, .24 * k, .08 * k); });
    s.lp.forEach(o => { const k = clamp((f * 1.15 - o.u) / .1); o.bm.color.copy(off).lerp(on, k); o.gl.material.opacity = .8 * k; });
    const tip = P(clamp(f)); s.beam.set(bez(s.star.position, V(tip.x * .5, 7, 0), tip), 0, 1, .4 * vis(t, 78.2, 81.4, .3, .5));
    s.run.forEach((g, i) => { const u = (i / 30 + (t - 78) * .3) % 1, q = P(u); g.position.set(q.x + Math.sin(i * 7) * .4, .3 + Math.sin(i * 3 + t * 2) * .12, q.z); g.material.opacity = u < f * 1.1 ? .75 * Math.sin(u * Math.PI) : 0; });
    for (const w of s.mosque.userData.wins) w.material.emissive.setRGB(.9 * m, .65 * m, .2 * m);
    s.L.dir.intensity = 1.8 + .9 * m;
    const u = lerp(.24, .4, p(t, 78.1, 81.95)); [[s.ch, u, .38, 0], [s.kid, u, -.42, 1]].forEach(([c, v, dx, ph]) => { const a = P(v), b = P(v + .02); c.root.position.set(a.x + dx, .1, a.z); c.root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); c.setPose(walk(t, 1, ph)); });
    const k = eio(p(t, 78.1, 81.95)); s.camera.position.set(lerp(.9, 0, k), lerp(4.6, 4.0, k), lerp(16.5, 13.6, k)); s.camera.lookAt(0, lerp(2.9, 2.6, k), -4);
    fx(s.t, ...rise(t, 78.4));
  };
}

// ======================================================================
// Babak 9b — Infaq RM1 + QR (81.95 – tamat)
function msiMosque() {
  const g = new THREE.Group();
  const wall = M(0xf0c98d), wall2 = M(0xe2b276), roof = M(0xb4553c), roof2 = M(0x9a4532), trim = M(0xfff3dc);
  const gold = M(0xe3ad3e, { emissive: 0x4a2c00 }), win = M(0x2e4f63, { emissive: 0x000000 }), base = M(0xd8d0c4);
  g.add(box(5.2, .25, 3.8, base, 0, .12, 0));
  g.add(box(4.2, 1.05, 2.8, wall, 0, .77, 0));
  const r1 = hip(4.9, .6, 3.5, roof); r1.position.y = 1.29; g.add(r1);
  g.add(box(3.0, .75, 2.0, wall2, 0, 1.75, 0));
  const r2 = hip(3.5, .55, 2.5, roof2); r2.position.y = 2.1; g.add(r2);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(.72, .78, .7, 8), wall); drum.position.y = 2.75; g.add(drum);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.74, .74, .26, 8), M(0x5aa3a0)); band.position.y = 2.78; g.add(band);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.86, .86, .08, 8), trim); ring.position.y = 3.12; g.add(ring);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.78, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), gold); dome.position.y = 3.14; dome.scale.y = 1.05; g.add(dome);
  const fin = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, .5, 5), gold); fin.position.y = 4.1; g.add(fin);
  const fb = new THREE.Mesh(new THREE.IcosahedronGeometry(.08, 0), gold); fb.position.y = 4.3; g.add(fb);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 2.4, 4), M(0xdddddd)); pole.position.set(-.95, 3.5, -.2); g.add(pole);
  const porch = new THREE.Group();
  for (let i = 0; i < 4; i++) porch.add(box(.2, .95, .2, trim, -1.1 + i * .73, .72, 0));
  porch.add(box(2.7, .16, 1.1, wall, 0, 1.25, -.35));
  const pr = hip(3.0, .38, 1.4, roof); pr.position.set(0, 1.32, -.35); porch.add(pr);
  porch.position.set(0, 0, 1.85); g.add(porch);
  g.add(box(1.8, .12, .5, base, 0, .06, 2.45));
  const wins = [];
  for (let i = 0; i < 7; i++) { if (i === 3) continue; const w = box(.26, .42, .04, win, -1.65 + i * .55, .82, 1.41); g.add(w); wins.push(w); }
  for (let i = 0; i < 5; i++) { const w = box(.22, .32, .04, win, -1.1 + i * .55, 1.78, 1.01); g.add(w); wins.push(w); }
  for (let side of [-1, 1]) for (let i = 0; i < 4; i++) { const w = box(.04, .42, .26, win, side * 2.11, .82, -.9 + i * .6); g.add(w); wins.push(w); }
  for (let i = 0; i < 6; i++) g.add(box(.5, .3, .04, M(0xffffff), -1.9 + i * .76, .4, 1.6 + (i > 1 && i < 4 ? .9 : 0)));
  g.userData.wins = wins;
  return g;
}
function buildS9b() {
  const T0 = 81.95;
  const s = addScene(T0, DURATION + 1), sc = s.scene;
  s.bg = skyBg(0x141c56, 0x5a4a98, 0xe89a80, { midPos: .45, vig: .5 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xffe8cc, ground: 0x5a4a3a, hemi: 2.0, dirCol: 0xffd8a8, dirI: 2.8, dir: [-5, 6, 6] });
  s.stars = stars(sc, 50, 91, [14, 12]); s.stars.forEach(m => { m.position.y += 8; m.position.z -= 4; });
  const isl = island(4.6, { seed: 92, h: 1.3, seg: 13 }); sc.add(isl);
  s.mosque = msiMosque(); s.mosque.position.set(0, 0, -1.2); sc.add(s.mosque);
  [[-3.6, -1.0, 0], [3.7, -.6, 1], [-3.2, 1.6, 2], [3.3, 1.9, 3]].forEach(([x, z, i]) => { const tr = (i % 2 ? palm(500 + i, 1.2) : tree(500 + i, 1.15)); tr.position.set(x, 0, z); sc.add(tr); });
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.22, 0), .05, 600 + i), M(i % 2 ? 0xe0567a : 0x5fae4e)); b.position.set(-2.6 + i * 1.05, .15, 2.9); sc.add(b); }
  const logoTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3b2391'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.fillText('TABUNG', w / 2, 120);
    const im = IMG.logo, iw = 440, ih = iw * im.height / im.width; g.drawImage(im, (w - iw) / 2, 160, iw, ih);
    g.fillStyle = '#2f9a45'; g.font = '800 64px Poppins'; g.fillText('INFAQ', w / 2, 470);
  });
  s.tab = new THREE.Group();
  const green = M(0x2f9a45), goldM = M(0xe3ad3e, { emissive: 0x3a2000 });
  s.tab.add(box(1.3, 1.5, 1.0, green, 0, .75, 0));
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshLambertMaterial({ map: logoTex })); front.position.set(0, .78, .505); s.tab.add(front);
  s.tab.add(box(1.4, .12, 1.1, goldM, 0, 1.52, 0), box(1.4, .1, 1.1, goldM, 0, .05, 0));
  s.tab.add(box(.6, .04, .1, M(0x111111), 0, 1.59, 0));
  s.tab.position.set(1.3, 0, 3.2); s.tab.rotation.y = -.25; sc.add(s.tab);
  s.ch = makeChar('main'); s.ch.root.position.set(.25, 0, 3.45); sc.add(s.ch.root);
  s.kid = makeChar('kid'); s.kid.root.scale.setScalar(.7); s.kid.root.position.set(-1.25, 0, 3.4); s.kid.root.rotation.y = .3; sc.add(s.kid.root);
  const face = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#fff0a8'); gr.addColorStop(1, '#d99a22');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#b07a10'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
    g.fillStyle = '#8a5a00'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RM1', 128, 134);
  });
  const fm = new THREE.MeshLambertMaterial({ map: face, emissive: 0x2a1800 });
  s.coin = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .07, 14), [M(0xe0a830, { emissive: 0x3a2000 }), fm, fm]); sc.add(s.coin);
  s.coinGlow = glow(0xffe08a, 1.6); sc.add(s.coinGlow);
  s.flowP = [];
  for (let i = 0; i < 34; i++) { const gl = glow(i % 2 ? 0xfff0a0 : 0xb8ffc0, .45); gl.userData.ph = i / 34; sc.add(gl); s.flowP.push(gl); }
  s.domeGlow = glow(0xffd070, 5); s.domeGlow.position.set(0, 3.5, -1.0); sc.add(s.domeGlow);
  // DOM
  s.t = title(s.layer, 'Jom infaq serendah <em>RM1</em>', 290, 78);
  s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.92) 0%, rgba(30,16,80,.86) 55%, rgba(20,60,40,.9) 100%)' });
  s.ctaT = el(s.layer, 'Infaq <em>RM1</em> untuk<br>Masjid Saujana Impian (MSI)', 'title', { top: '235px', fontSize: '60px' });
  s.qr = el(s.layer, `<img src="${A}qr_phone.png" style="height:780px;display:block">`, '', { position: 'absolute', left: '50%', top: '430px', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,.45))' });
  s.qr.dataset.base = 'translateX(-50%)';
  s.acct = el(s.layer, `<div style="font-size:28px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div>
    <div style="font-size:58px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.15">1209 201 000 4744</div>
    <div style="font-size:28px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>`, 'card', { left: '130px', right: '130px', top: '1235px', padding: '18px 10px', textAlign: 'center' });
  s.end = el(s.layer, 'Sedikit dari kita, <em>besar manfaatnya</em><br>untuk rumah Allah.', 'title', { top: '1500px', fontSize: '50px' });
  s.update = (t) => {
    spin(s.stars, t); const k = eio(p(t, T0, T0 + 3.2));
    s.camera.position.set(lerp(2.2, -.4, k), lerp(3.6, 3.0, k), lerp(19.5, 17.0, k)); s.camera.lookAt(0, lerp(1.0, 1.1, k), .4);
    const top = new THREE.Vector3(0, 1.62, 0); s.tab.localToWorld(top);
    const reach = eio(p(t, T0 + .4, T0 + 1.0)) * (1 - eio(p(t, T0 + 1.9, T0 + 2.3)));
    const turn = eio(p(t, T0 + .2, T0 + .6)) * (1 - eio(p(t, T0 + 2.0, T0 + 2.5)));
    s.ch.root.rotation.y = lerp(.15, 1.25, turn);
    const base = blend(idle(t), DOA, eo(p(t, T0 + 2.2, T0 + 2.7)));
    s.ch.setPose(base); s.ch.root.updateMatrixWorld(true);
    const above = top.clone(); above.y += .32;
    const loc = s.ch.spine.worldToLocal(above.clone());
    s.ch.setPose(blend(base, { ...base, lHand: loc.toArray(), lPole: [1, -.4, -.6] }, reach));
    s.ch.root.updateMatrixWorld(true);
    const hand = new THREE.Vector3(); s.ch.arms.l.hand.getWorldPosition(hand);
    const d0 = T0 + 1.5, d1 = T0 + 1.82;
    const c = p(t, d0, d1), ce = c * c;
    s.coin.visible = t > T0 + .25 && t < d1 + .03;
    const enter = vis(t, T0 + .25, 99, .3);
    const from = t < d0 ? hand.clone().add(V(0, .12, 0)) : above.clone().add(V(0, -.2, 0));
    s.coin.position.copy(t < d0 ? from : from.lerp(top, ce));
    s.coin.rotation.set(Math.PI / 2, t * 2, 0); s.coin.scale.setScalar(Math.max(.001, enter));
    s.coinGlow.position.copy(s.coin.position); s.coinGlow.material.opacity = s.coin.visible ? enter * .8 : 0;
    const fl = vis(t, d1, 99, .4);
    const dome = V(0, 3.4, -1.0), ctl = V(.8, 5.2, 1.6);
    for (const g of s.flowP) {
      const ph = (g.userData.ph + (t - d1) * .45) % 1;
      g.position.copy(bez(top, ctl, dome)(ph));
      g.material.opacity = fl * Math.sin(ph * Math.PI) * (t > d1 ? 1 : 0);
    }
    const lit = eo(p(t, d1 + .4, d1 + 1.6));
    s.domeGlow.material.opacity = lit * .9; s.domeGlow.scale.setScalar(4 + lit * 2 + Math.sin(t * 3) * .2);
    for (const w of s.mosque.userData.wins) w.material.emissive.setRGB(.9 * lit, .65 * lit, .2 * lit);
    s.kid.setPose(blend(idle(t, 1), DOA, eo(p(t, T0 + .3, T0 + .9))));
    const C0 = 85.15, cta = vis(t, C0, 999, .45);
    fx(s.t, rise(t, T0 + .15, C0 + .05)[0], rise(t, T0 + .15)[1]);
    s.dim.style.opacity = cta;
    fx(s.ctaT, ...rise(t, C0 + .1));
    fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60);
    fx(s.acct, ...rise(t, C0 + .6));
    fx(s.end, ...rise(t, 86.7));
  };
}

// ======================================================================
// captions + transitions
const capEl = document.getElementById('cap');
const CAP_OFF = [[8.6, 18.95], [40.6, 50.3], [60.9, 66.6], [85.1, 999]];
let capIdx = -1;
function updateCaptions(t) {
  let g = -1;
  for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const off = CAP_OFF.some(([a, b]) => t >= a && t < b);
  const cur = CAPTIONS[g], next = CAPTIONS[g + 1];
  const show = cur && !off && t < cur.e + .7 && (!next || t < next.s);
  capEl.style.opacity = show ? 1 : 0;
  if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  const spans = capEl.children;
  cur.w.forEach((w, i) => spans[i].classList.toggle('on', t >= w[0] - .03));
  const a = clamp((t - cur.s + .05) / .15);
  capEl.style.transform = `translateY(${(1 - a) * 12}px)`;
}
const wipe = document.getElementById('wipe');
export const WIPES = [5.3, 18.95, 28.72, 38.5, 50.3, 59.45, 81.95];
function updateWipe(t) {
  const w = WIPES.find(b => Math.abs(t - b) < .32);
  if (w === undefined) { wipe.style.display = 'none'; return; }
  wipe.style.display = 'block';
  const k = (t - w + .32) / .64;
  wipe.style.transform = `translateY(${lerp(1920, -2700, eio(k))}px) skewY(-8deg)`;
}
const fade = document.getElementById('fade');
function updateFade(t) {
  // open from near-black, soft dips where one night sky becomes the next, fade out at the end
  const dip = [66.6, 78.1].reduce((a, q) => Math.max(a, 1 - Math.abs(t - q) / .3), 0);
  fade.style.opacity = Math.max(.6 * (1 - p(t, 0, .3)), dip, p(t, DURATION - .6, DURATION));
}

function renderAt(t) {
  const s = scenes.find(x => t >= x.start && t < x.end) || scenes[scenes.length - 1];
  for (const o of scenes) o.layer.style.display = o === s ? 'block' : 'none';
  s.update(t);
  renderer.render(s.scene, s.camera);
  updateCaptions(t); updateWipe(t); updateFade(t);
}

async function init() {
  await Promise.all([
    loadImg('logo', 'logo.png'),
    ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسر')),
  ]);
  await document.fonts.ready;
  buildS1(); buildS2(); buildS3(); buildS4(); buildS5(); buildS6(); buildS7(); buildS8(); buildS9a(); buildS9b();
  for (const s of scenes) if (s.postBuild) s.postBuild();
  for (const s of scenes) { s.update(s.start + .01); renderer.compile(s.scene, s.camera); }
  renderAt(0);
}
window.DURATION = DURATION;
window.renderAt = renderAt;
window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) {
  window.ready.then(() => {
    const audio = new Audio('../out/audio_mix.m4a');
    let t0 = null;
    document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
    const loop = () => { const t = t0 === null ? 0 : (performance.now() - t0) / 1000; renderAt(t % DURATION); requestAnimationFrame(loop); };
    loop();
  });
}
