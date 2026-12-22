// "Istighfar: Mohon Dilindungi" — EP3 Masjid Saujana Impian (Tadabbur Nuh 71:10, Al-Anfal 8:33)
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, pop, vis, rng, M, jitter, camera, lights, glow, canvasTex,
  skyBg, imageBg, island, tree, pine, palm, rock, cloud, rain, lamp, setLamp, hip, box, project, el, fx, rise, v3 } from '../../src/lib.js';
import { CAPTIONS } from './captions.js';
import { makeChar, blend, idle, walk, READ, DOA, PRESETS } from '../../src/char.js';

export const DURATION = 85.5;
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

PRESETS.wet = { ...PRESETS.main, baju: 0xb4c0d6, kain: ['#5a1c26', '#2a0a10', '#b08a5c'] }; // rain-soaked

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
function silhouette(root, col = 0x2b2446, em = 0x0c0a1a) {
  const m = new THREE.MeshLambertMaterial({ color: col, emissive: em, flatShading: true });
  root.traverse(o => { if (o.isMesh) o.material = m; }); return m;
}
function tag(e, pos, cam, a, dy = 0) {
  if (e.dataset.base === undefined) e.dataset.base = e.classList.contains('bubble') ? 'translate(-50%,-100%)' : 'translate(-50%,-50%)';
  cam.updateMatrixWorld(); const [x, y] = project(pos, cam); e.style.left = x + 'px'; e.style.top = (y + dy) + 'px'; fx(e, a, 0, .6 + .4 * clamp(a));
}
// Arabic lines with per-word spans
function arLines(parent, lines, top, gap, size) {
  return lines.map((ws, i) => {
    const line = el(parent, '', 'arl ar', { top: (top + i * gap) + 'px', ...(size ? { fontSize: size + 'px' } : {}) });
    return ws.map(w => el(line, w, ''));
  }).flat();
}
function karaoke(spans, t, revealAt, active, orange) {
  spans.forEach((sp, j) => {
    const a = revealAt[j], shown = clamp((t - a + .1) / .3);
    const on = active.some(([i0, i1, a0, b0]) => j >= i0 && j <= i1 && t >= a0 && t < b0);
    const or = orange.some(([i, a0]) => j === i && t >= a0);
    sp.style.opacity = shown;
    sp.style.color = on ? (or ? '#ff9a3a' : '#ffc845') : or ? '#ff8a2a' : '#ffffff';
    sp.style.textShadow = on || or ? `0 0 28px ${or ? 'rgba(255,138,42,.8)' : 'rgba(255,200,69,.85)'}` : '0 0 0 transparent';
    sp.style.transform = `translateY(${(1 - eo(clamp((t - a + .1) / .4))) * 24}px) scale(${on ? 1.08 : 1})`;
  });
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
function caveHole(sx, sy) { const h = new THREE.Mesh(new THREE.CircleGeometry(1, 7), new THREE.MeshBasicMaterial({ color: 0x0c0814 })); h.scale.set(sx, sy, 1); return h; }
// ======================================================================
// shared: night kampung path (babak 1, 3b, 8)
function nightWorld(sc, o = {}) {
  const w = new THREE.Group(); sc.add(w);
  const gnd = new THREE.Mesh(jitter(new THREE.PlaneGeometry(80, 60, 40, 20), .12, 2), M(o.gnd ?? 0x34506a)); gnd.rotation.x = -Math.PI / 2; gnd.position.set(10, 0, 10); w.add(gnd);
  const path = new THREE.Mesh(jitter(new THREE.PlaneGeometry(40, 1.7, 40, 2), .03, 9), M(o.path ?? 0x6d7690)); path.rotation.x = -Math.PI / 2; path.position.set(8, .1, .7); w.add(path);
  const r = rng(14);
  for (let i = 0; i < 16; i++) {
    const x = -8 + i * 2.1 + r(), z = -2.0 - r() * 3, k = r();
    const m = k < .45 ? pine(30 + i, 1.1 + r() * .6, 0x2c5a54) : k < .7 ? palm(30 + i, 1 + r() * .3) : k < .8 ? rock(30 + i, .3 + r() * .3, 0x565a78) : tree(30 + i, 1.1, 0x3a6656);
    m.position.set(x, k >= .7 && k < .8 ? .1 : 0, z); w.add(m);
  }
  [[-2.2, -3.6, 0x8a3f48], [4.6, -3.8, 0x7a3a52], [10.5, -3.6, 0x8a3f48]].forEach(([x, z, c], i) => { const hs = kampungHouse(i, c); hs.position.set(x, 0, z); w.add(hs); });
  for (let i = 0; i < 22; i++) { const st = rock(80 + i, .06 + r() * .06, 0x7a7e98); st.position.set(-8 + i * 1.4, .08, 1.75 + r() * .6); w.add(st); }
  // puddles
  for (let i = 0; i < 9; i++) { const pd = new THREE.Mesh(new THREE.CircleGeometry(.3 + r() * .3, 7), new THREE.MeshBasicMaterial({ color: 0x7f9cd0, transparent: true, opacity: .45 })); pd.rotation.x = -Math.PI / 2; pd.scale.y = .5; pd.position.set(-5 + i * 1.7, .17, .4 + r() * .9); w.add(pd); }
  for (let i = 0; i < 5; i++) { const h = mound(90 + i, o.hill ?? 0x222c58, 3 + r() * 2, 1.6 + r(), 1.5); h.position.set(-9 + i * 5, 0, -9); sc.add(h); }
  return w;
}
function kampungHouse(seed, roof) {
  const g = new THREE.Group(), wood = M(0x7a5a48), dark = M(0x3a2a2c), lit = new THREE.MeshBasicMaterial({ color: 0xffcf70 });
  for (const x of [-.8, .8]) for (const z of [-.5, .5]) g.add(box(.12, .6, .12, dark, x, .3, z));
  g.add(box(2, 1.05, 1.3, wood, 0, 1.1, 0), box(.36, .4, .04, lit, -.55, 1.2, .67), box(.36, .4, .04, lit, .55, 1.2, .67), box(.32, .66, .04, dark, 0, 1.0, .67));
  const r = hip(2.5, .9, 1.8, M(roof)); r.position.y = 1.62; g.add(r); return g;
}
const UPROF = [[0, 0], [.2, -.04], [.45, -.13], [.72, -.27], [.98, -.43], [1.2, -.6]];
function umbrellaModel() {
  const g = new THREE.Group();
  const stripes = canvasTex(1024, 64, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f6f1e4' : '#2f9a45'; c.fillRect(i * w / 12, 0, w / 12 + 1, h); } });
  const canopy = new THREE.Group(); canopy.position.y = 1.85; g.add(canopy);
  canopy.add(new THREE.Mesh(new THREE.LatheGeometry(UPROF.map(([x, y]) => new THREE.Vector2(x, y)), 12), new THREE.MeshLambertMaterial({ map: stripes, side: THREE.DoubleSide, flatShading: true })));
  const tipM = M(0x3a2a1a);
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2; const tp = new THREE.Mesh(new THREE.ConeGeometry(.03, .09, 5), tipM); tp.position.set(Math.sin(a) * 1.2, -.63, Math.cos(a) * 1.2); canopy.add(tp); }
  const fin = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .22, 6), tipM); fin.position.y = .1; canopy.add(fin);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.95, 6), M(0x8a8a90)); shaft.position.y = .9; g.add(shaft);
  const hm = M(0x7a4a26);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .3, 7), hm); grip.position.y = -.05; g.add(grip);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(.11, .045, 6, 10, Math.PI), hm); hook.position.set(-.11, -.2, 0); hook.rotation.z = Math.PI; g.add(hook);
  g.userData.canopy = canopy; return g;
}
function openUmb(u, o) { u.userData.canopy.scale.set(lerp(.09, 1, Math.max(0, o)), lerp(2.1, 1, clamp(o)), lerp(.09, 1, Math.max(0, o))); }
// hold the umbrella in the right hand with the canopy centred over the head; returns canopy apex
function holdUmb(ch, umb, t, open, low = 0) {
  ch.root.updateMatrixWorld(true);
  const hp = new THREE.Vector3(), hd = new THREE.Vector3(); ch.arms.r.hand.getWorldPosition(hp); ch.head.getWorldPosition(hd);
  umb.position.copy(hp); umb.quaternion.setFromUnitVectors(V(0, 1, 0), hd.clone().add(V(0, 1.45, 0)).lerp(hp.clone().add(V(-.5, 2, .5)), low).sub(hp).normalize());
  umb.rotateZ(Math.sin(t * 2.6) * .02); openUmb(umb, open); umb.updateMatrixWorld(true);
  return umb.userData.canopy.getWorldPosition(new THREE.Vector3());
}
const UMB_POSE = { rHand: [-.3, .55, .3], rPole: [-1, -.5, -.4] };
const holdLamp = (s, t, on, sz, li) => {
  const hp = new THREE.Vector3(); s.ch.arms.l.hand.getWorldPosition(hp);
  s.lamp.position.copy(hp).add(V(-.02, .06, .08)); s.lamp.rotation.y = -.5; setLamp(s.lamp, on, t, sz, li); return hp;
};

// ======================================================================
// Babak 1 — Hook: pulang dalam hujan malam dengan pelita iman (0 – 4.4)
function buildS1() {
  const s = addScene(0, 4.4), sc = s.scene;
  s.bg = skyBg(0x0a1030, 0x1a2254, 0x38406e, { midPos: .5, vig: .8, paper: .12 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0x9fb0ec, ground: 0x262a40, hemi: 1.6, dirCol: 0xb4c4ff, dirI: 1.5, dir: [-3, 5, 5] });
  s.world = nightWorld(sc);
  s.clouds = [[-2.6, 5.6, 1], [.4, 6.2, 2], [2.9, 5.5, 3]].map(([x, y, i]) => { const c = cloud(10 + i, 0x3a4470, 6); c.scale.setScalar(1.7); c.position.set(x, y, -4); sc.add(c); return c; });
  s.ch = makeChar('wet'); s.ch.root.position.set(0, .1, .7); sc.add(s.ch.root);
  s.lamp = lamp(5); s.lamp.scale.setScalar(.36); sc.add(s.lamp);
  s.halo = glow(0xffb347, 2.6); sc.add(s.halo);
  s.rain = rain(900, [-4.5, 4.5, 0, 7.5, -2, 3.5], 13, { opacity: .5 }); sc.add(s.rain);
  // drips from sleeves
  s.drips = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.OctahedronGeometry(.018, 0), new THREE.MeshBasicMaterial({ color: 0xbfd8ff })); d.scale.y = 1.8; sc.add(d); s.drips.push(d); }
  s.t1 = title(s.layer, '<em>Astaghfirullah.</em>', 285, 92);
  s.t2 = title(s.layer, 'Apa yang kita minta?', 405, 70);
  s.lab = el(s.layer, 'iman', 'cloudlab', { background: '#ffc845', color: '#3b2391', fontWeight: 800 });
  s.update = t => {
    const u = clamp(t - 1.9, 0, .8), stop = eio(p(t, 1.9, 2.7)), up = eio(p(t, 2.5, 3.2));
    s.world.position.x = -1.1 * (Math.min(t, 1.9) + u - u * u / 1.6);
    s.clouds.forEach((c, i) => { c.position.x = [-2.6, .4, 2.9][i] - t * .06; });
    const w = blend({ ...walk(t, .8), spineX: .16, neckX: .14 }, { ...idle(t), spineX: -.03, neckX: lerp(.1, -.42, up) }, stop);
    s.ch.setPose({ ...w, lHand: [.16, .42, .46], lPole: [1, -.6, -.2], rHand: lerpA(w.rHand, [-.42, -.05, .1], stop) });
    s.ch.root.rotation.y = lerp(1.0, .45, stop); s.ch.root.updateMatrixWorld(true);
    const hp = holdLamp(s, t, 1 - .25 * Math.abs(Math.sin(t * 9) * Math.sin(t * 5.3)) * (1 - stop), 1.9, 1.7);
    s.halo.position.copy(hp).add(V(.15, .1, .1)); s.halo.material.opacity = .28;
    s.rain.userData.update(t);
    const r = rng(3); s.drips.forEach((d, i) => { const ph = (t * 1.6 + r()) % 1, a = r() * 6.28; d.position.set(Math.cos(a) * .36, 1.0 - ph * ph * .9, .7 + Math.sin(a) * .3); });
    const k = eio(p(t, 0, 4.4));
    s.camera.position.set(lerp(.5, .15, k), lerp(2.1, 1.9, k), lerp(11, 7.6, k)); s.camera.lookAt(0, lerp(2.15, 1.95, k), 0);
    tag(s.lab, hp.clone().add(V(.05, -.32, .2)), s.camera, vis(t, .5));
    fx(s.t1, ...rise(t, .85)); fx(s.t2, ...rise(t, 2.45));
  };
}
const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

// ======================================================================
// Babak 2 — Akar kata غ ف ر: dakwat dan kain (4.4 – 14.2)
const LET = [{ c: 'غ', x: 770, t: 6.84, n: 'ghain' }, { c: 'ف', x: 512, t: 7.86, n: 'fa' }, { c: 'ر', x: 260, t: 8.36, n: 'ra' }];
function buildS2() {
  const s = addScene(4.4, 14.2), sc = s.scene;
  s.bg = skyBg(0x101a48, 0x17235a, 0x0a1233, { paper: .2, noise: .03, vig: .9, midPos: .5 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff0d8, ground: 0x2a3050, hemi: 1.8, dirCol: 0xfff0d0, dirI: 2.0, dir: [-3, 8, 3] });
  const desk = new THREE.Mesh(jitter(new THREE.BoxGeometry(14, .2, 16, 7, 1, 8), .08, 3), M(0x2c2350)); desk.position.y = -.25; sc.add(desk);
  // night-blue paper card, redrawn every frame
  const P = 1024;
  const base = document.createElement('canvas'); base.width = base.height = P;
  { const g = base.getContext('2d'), r = rng(8); g.fillStyle = '#27397f'; g.fillRect(0, 0, P, P);
    for (let i = 0; i < 2600; i++) { g.strokeStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,30,.07)'; g.lineWidth = 1 + r() * 2; const x = r() * P, y = r() * P, a = r() * 6.3, l = 8 + r() * 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.strokeStyle = 'rgba(255,200,69,.65)'; g.lineWidth = 6; g.strokeRect(34, 34, P - 68, P - 68); g.lineWidth = 2; g.strokeRect(50, 50, P - 100, P - 100); }
  s.tex = canvasTex(P, P, g => g.drawImage(base, 0, 0));
  const S = 4.7; const side = M(0x1b2860);
  const card = new THREE.Mesh(new THREE.BoxGeometry(S, .1, S), [side, side, new THREE.MeshLambertMaterial({ map: s.tex }), side, side, side]); sc.add(card);
  const W2 = (x, y) => V((x / P - .5) * S, .05, (y / P - .5) * S);
  // ink stains below the letters: [x, y, r, time]
  const r = rng(77);
  s.st = []; for (let i = 0; i < 15; i++) s.st.push({ x: 230 + r() * 560, y: 700 + r() * 180, r: 24 + r() * 46, t: 4.75 + i * .27, seed: i });
  s.drops = [];
  const dm = new THREE.MeshLambertMaterial({ color: 0x9cc8ff, emissive: 0x2a4a80, flatShading: true });
  const mk = (x, y, t, sc0) => { const d = new THREE.Mesh(new THREE.IcosahedronGeometry(.11 * sc0, 0), dm); d.scale.y = 1.7; sc.add(d); s.drops.push({ d, p: W2(x, y), t }); };
  s.st.forEach(q => mk(q.x, q.y, q.t, .7 + q.r / 90)); LET.forEach(L => mk(L.x, 330, L.t - .05, 1.8));
  // splash shards
  s.spl = []; s.drops.forEach((o, k) => { const n = k >= s.st.length ? 9 : 4; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(.045, 0), dm); sc.add(m); s.spl.push({ m, o, a: i / n * 6.28 + k, v: .7 + r() * .7 }); } });
  const blob = (g, x, y, R, seed, col) => { const q = rng(seed * 31 + 5); g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 11; i++) { const a = i / 11 * 6.283, rr = R * (i % 11 === 0 ? 1 : .78 + q() * .44); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); for (let i = 0; i < 4; i++) { const a = q() * 6.28, d = R * (1.2 + q() * .5); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, R * .12, 0, 7); g.fill(); } };
  // cloth
  const cg = new THREE.PlaneGeometry(4.0, 1.85, 26, 14); cg.rotateX(-Math.PI / 2);
  const ctex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f9a45'; g.fillRect(0, 14, w, 14); g.fillRect(0, h - 28, w, 14); g.fillStyle = '#e3ad3e'; g.fillRect(0, 34, w, 5); g.fillRect(0, h - 39, w, 5); });
  s.cloth = new THREE.Mesh(cg, new THREE.MeshLambertMaterial({ map: ctex, side: THREE.DoubleSide, flatShading: true })); sc.add(s.cloth);
  s.cp0 = Float32Array.from(cg.attributes.position.array);
  s.shadow = glow(0x050820, 4, false); s.shadow.position.set(0, .12, 1.2); sc.add(s.shadow);
  s.camera.position.set(0, 10.8, 6.6);
  s.t0 = title(s.layer, 'Akar kata: <em>3 huruf</em>', 290, 76);
  s.src = chip(s.layer, 'Sumber: Ibnu Faris, Maqayis al-Lughah', 460);
  s.t1a = title(s.layer, 'Kebanyakan maknanya kembali kepada:', 255, 42);
  s.t1 = title(s.layer, '= <em>menutup</em> <span class="ar" style="font-weight:700;font-size:84px;color:#fff">(السَّتْر)</span>', 318, 80);
  s.nm = LET.map(L => el(s.layer, L.n, 'cloudlab', { background: '#ffc845', color: '#3b2391', fontWeight: 800 }));
  s.update = t => {
    const k = eio(p(t, 4.4, 14.2));
    s.camera.position.set(lerp(-.5, .35, k), lerp(11.6, 10.8, k), lerp(6.4, 7.0, k)); s.camera.lookAt(0, 0, -.35);
    const g = s.tex.userData.canvas.getContext('2d'); g.drawImage(base, 0, 0);
    for (const q of s.st) { const a = eo(p(t, q.t, q.t + .7)); if (a > 0) blob(g, q.x, q.y, q.r * a, q.seed, '#0a0f2c'); }
    for (const L of LET) {
      const a = p(t, L.t - .05, L.t + .6); if (a <= 0) continue;
      const e = eo(a);
      g.save(); g.beginPath(); g.arc(L.x, 330, e * 270, 0, 7); g.clip();
      if (a < 1) blob(g, L.x, 330, 60 * e, 90, `rgba(255,200,69,${.8 * (1 - e)})`);
      g.font = '700 330px Amiri'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#ffc845'; g.shadowColor = 'rgba(255,190,60,.6)'; g.shadowBlur = 30 * (1 - e) + 8;
      g.fillText(L.c, L.x, L.c === 'ر' ? 375 : 415); g.restore();
    }
    s.tex.needsUpdate = true;
    for (const o of s.drops) { const f = p(t, o.t - .5, o.t); o.d.visible = f > 0 && f < 1; o.d.position.copy(o.p); o.d.position.y = lerp(7.5, .1, f * f); }
    for (const q of s.spl) { const a = p(t, q.o.t, q.o.t + .45); q.m.visible = a > 0 && a < 1; q.m.position.copy(q.o.p).add(V(Math.cos(q.a) * a * q.v * .7, a * (1 - a) * 2.2 * q.v, Math.sin(q.a) * a * q.v * .7)); q.m.rotation.set(t * 9, t * 7, 0); }
    // cloth floats down, lands on "menutup" (13.38)
    const f = p(t, 11.9, 13.42), land = eo(p(t, 13.2, 13.75)), y = lerp(6.8, .16, eio(f));
    s.cloth.visible = t > 11.85; s.shadow.material.opacity = .5 * f * f * (1 - p(t, 13.0, 13.3));
    const pos = cg.attributes.position, a0 = s.cp0;
    for (let i = 0; i < pos.count; i++) {
      const x = a0[i * 3], z = a0[i * 3 + 2], amp = lerp(.34, .035, land);
      const wv = Math.sin(x * 2.1 + t * 4) * amp + Math.sin(z * 3 - t * 3.1 + x) * amp * .6;
      const edge = (Math.abs(x) / 2) ** 2 * lerp(.9, 0, eio(f)); // edges trail up while falling
      pos.setXYZ(i, x * lerp(.88, 1, land), Math.max(.09, y + wv + edge), z + 1.2 + Math.sin(t * 2.2) * .25 * (1 - eio(f)));
    }
    pos.needsUpdate = true; cg.computeVertexNormals();
    LET.forEach((L, i) => tag(s.nm[i], W2(L.x, 645), s.camera, pop(t, L.t + .1, .4) * (1 - p(t, 11.8, 12.1))));
    fx(s.t0, ...rise(t, 4.75, 10.1)); fx(s.src, vis(t, 9.5)); fx(s.t1a, ...rise(t, 10.2)); fx(s.t1, ...rise(t, 13.28));
  };
}

// ======================================================================
// Babak 3a — Mighfar di meja tukang besi (14.2 – 21.35)
const HY = 2.72; // helmet apex height; same offset as the canopy in 3b for the match cut
const MC = [0, .25, 3.9]; // camera offset from the apex at the cut
function buildS3a() {
  const s = addScene(14.2, 21.35), sc = s.scene;
  s.bg = skyBg(0x1a1230, 0x3a2038, 0x54281f, { midPos: .5, vig: .85, paper: .1 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xd0c8ff, ground: 0x5a3020, hemi: 1.5, dirCol: 0xffe2b8, dirI: 2.4, dir: [-4, 6, 6] });
  const wood = M(0x8a5a34), wood2 = M(0x6e4426), iron = M(0x565c6c), steel = M(0xc2cad8, { emissive: 0x14161c });
  // stone wall, forge
  const r = rng(41);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const b = box(1.05, .56, .4, M([0x4a3a48, 0x54424e, 0x403242][Math.floor(r() * 3)]), -4.6 + x * 1.12 + (y % 2) * .5, -.4 + y * .62, -3.6 + r() * .15); sc.add(b); }
  const forge = new THREE.Group(); forge.add(box(1.9, 1.7, 1, M(0x3a2c34), 0, .85, 0), box(1.2, .8, .1, new THREE.MeshBasicMaterial({ color: 0xff8a2a }), 0, 1.0, .48), box(1.0, .4, .1, new THREE.MeshBasicMaterial({ color: 0xffd060 }), 0, .82, .5));
  forge.position.set(1.75, .4, -2.9); sc.add(forge);
  s.fg = glow(0xff7a20, 4.5); s.fg.position.set(1.75, 1.5, -2.2); sc.add(s.fg);
  s.fl = new THREE.PointLight(0xff8a3a, 12, 9, 1.3); s.fl.position.set(1.8, 1.8, -1); sc.add(s.fl);
  // bench
  for (let i = 0; i < 4; i++) sc.add(box(6, .16, .5, i % 2 ? wood : wood2, 0, .82, -.75 + i * .52));
  sc.add(box(6, .5, .1, wood2, 0, .5, 1.1), box(.3, 1.6, .3, wood2, -2.2, -.1, .9), box(.3, 1.6, .3, wood2, 2.2, -.1, .9));
  const anvil = new THREE.Group(); anvil.add(box(.5, .14, .34, iron, 0, .07, 0), box(.26, .22, .22, iron, 0, .24, 0), box(.72, .18, .32, iron, 0, .43, 0)); const horn = new THREE.Mesh(new THREE.ConeGeometry(.13, .4, 6), iron); horn.rotation.z = Math.PI / 2; horn.position.set(-.54, .44, 0); anvil.add(horn); anvil.position.set(-1.45, .9, .1); anvil.scale.setScalar(.95); sc.add(anvil);
  s.ham = new THREE.Group(); s.ham.add(box(.09, .8, .09, wood, 0, 0, 0), box(.36, .18, .18, iron, 0, .42, 0)); s.ham.position.set(1.35, .97, .75); s.ham.rotation.set(Math.PI / 2, 0, .8); sc.add(s.ham);
  // post
  const post = new THREE.Group(); post.add(new THREE.Mesh(new THREE.CylinderGeometry(.42, .5, .12, 8), wood2)); const pl = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, 1.1, 7), wood); pl.position.y = .5; post.add(pl);
  const hd = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.46, 1), .03, 4), wood); hd.position.y = 1.18; hd.scale.y = 1.1; post.add(hd); post.position.set(0, .95, .1); sc.add(post);
  // mail rings: skirt then dome, joined one after another
  const C = V(0, 2.13, .1), slots = [];
  for (let i = 0; i < 9; i++) { const f = i / 9, y = lerp(-.72, 0, f), R = lerp(.8, .56, f), n = Math.round(2 * Math.PI * R / .1); for (let j = 0; j < n; j++) { const a = (j + (i % 2) / 2) / n * 6.283; slots.push([V(Math.sin(a) * R, y, Math.cos(a) * R), V(Math.sin(a), .25, Math.cos(a)), i + j]); } }
  for (let i = 0; i < 9; i++) { const th = i / 9 * Math.PI / 2, R = .56 * Math.cos(th), y = .56 * Math.sin(th), n = Math.max(3, Math.round(2 * Math.PI * R / .1)); for (let j = 0; j < n; j++) { const a = (j + (i % 2) / 2) / n * 6.283; slots.push([V(Math.sin(a) * R, y, Math.cos(a) * R), V(Math.sin(a) * Math.cos(th), Math.sin(th), Math.cos(a) * Math.cos(th)), i + j]); } }
  const N = slots.length, Z = V(0, 0, 1);
  s.rings = new THREE.InstancedMesh(new THREE.TorusGeometry(.066, .016, 4, 8), steel, N); s.rings.frustumCulled = false; sc.add(s.rings);
  s.sl = slots.map(([q, n, od], i) => {
    const Q = new THREE.Quaternion().setFromUnitVectors(Z, n.clone().normalize()); Q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), od % 2 ? .5 : -.5));
    return { p: q.clone().add(C), Q, top: q.y > .02, t: 14.75 + 4.5 * Math.pow(i / N, .55), from: V(-.75 + r() * .5, .93 + r() * .16, .75 + r() * .35), Q0: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, 0)) };
  });
  // helmet = umbrella canopy profile in steel (shape match)
  s.helm = new THREE.Group();
  const hm = new THREE.Mesh(new THREE.LatheGeometry(UPROF.map(([x, y]) => new THREE.Vector2(x * .64, y * 1.45)), 12), M(0x9aa4b6, { side: THREE.DoubleSide, emissive: 0x10131a })); s.helm.add(hm);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.76, .05, 5, 12), M(0xd9a441, { emissive: 0x3a2400 })); rim.rotation.x = Math.PI / 2; rim.position.y = -.86; s.helm.add(rim);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(.06, .34, 6), M(0xd9a441, { emissive: 0x3a2400 })); sp.position.y = .13; s.helm.add(sp); sc.add(s.helm);
  s.hg = glow(0xffe2a0, 3); sc.add(s.hg);
  s.ar = el(s.layer, 'الْمِغْفَر', 'ar', { position: 'absolute', left: 0, right: 0, top: '225px', lineHeight: '1.25', textAlign: 'center', fontSize: '170px', fontWeight: 700, color: '#ffc845', textShadow: '0 10px 40px rgba(0,0,0,.5)' });
  s.t = title(s.layer, 'mighfar', 478, 62);
  s.src = chip(s.layer, 'Sumber: Lisan al-‘Arab', 575);
  const m4 = new THREE.Matrix4(), one = V(1, 1, 1), nil = V(.0001, .0001, .0001), q = new THREE.Quaternion(), pp = new THREE.Vector3();
  s.update = t => {
    s.sl.forEach((o, i) => { const k = eio(p(t, o.t, o.t + .45)); pp.lerpVectors(o.from, o.p, k); pp.y += Math.sin(k * Math.PI) * .7; pp.z += Math.sin(k * Math.PI) * .5; q.slerpQuaternions(o.Q0, o.Q, k); m4.compose(pp, q, o.top && t > 20.45 ? nil : one); s.rings.setMatrixAt(i, m4); });
    s.rings.instanceMatrix.needsUpdate = true;
    const h = p(t, 19.85, 20.75), hy = eo(h), bump = Math.sin(clamp(p(t, 20.75, 20.95)) * Math.PI) * .03;
    s.helm.visible = t > 19.8; s.helm.position.set(0, lerp(HY + 3.2, HY + .12, hy) + bump, .1); s.helm.rotation.y = (1 - hy) * 1.2;
    s.hg.position.set(0, HY - .3, .3); s.hg.material.opacity = Math.sin(clamp(p(t, 20.6, 21.3)) * Math.PI) * .35 + p(t, 21.12, 21.35) * .7; s.hg.scale.setScalar(3 + 2 * p(t, 21.0, 21.35));
    s.fg.material.opacity = .55 + .08 * Math.sin(t * 11) + .05 * Math.sin(t * 23); s.fl.intensity = 12 + 1.5 * Math.sin(t * 13);
    const k = eio(p(t, 14.2, 19.0)), z = eio(p(t, 20.2, 21.35));
    const a = V(lerp(-1.3, .7, k), lerp(3.2, 2.9, k), lerp(8.2, 6.9, k)), b = V(MC[0], HY + .12 + MC[1], .1 + MC[2]);
    s.camera.position.lerpVectors(a, b, z); s.camera.lookAt(0, lerp(2.45, HY + .12 - .1, z), .1);
    fx(s.ar, vis(t, 16.8, 21.3), 0, .7 + .3 * pop(t, 16.8, .5)); fx(s.t, ...rise(t, 16.95, 21.3)); fx(s.src, vis(t, 17.2, 21.3));
  };
}

// ======================================================================
// Babak 3b — Match cut: topi perang -> payung (21.35 – 27.7)
function buildS3b() {
  const s = addScene(21.35, 27.7), sc = s.scene;
  s.bg = skyBg(0x101844, 0x222c66, 0x4a5488, { midPos: .5, vig: .75, paper: .12 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xaabcf4, ground: 0x2a2e48, hemi: 1.8, dirCol: 0xc4d0ff, dirI: 1.7, dir: [-3, 6, 5] });
  s.world = nightWorld(sc); s.world.position.x = -2.6;
  s.ch = makeChar('wet'); s.ch.root.position.set(0, .1, .7); s.ch.root.rotation.y = .45; sc.add(s.ch.root);
  s.lamp = lamp(5); s.lamp.scale.setScalar(.36); sc.add(s.lamp);
  s.umb = umbrellaModel(); sc.add(s.umb);
  s.gl = glow(0xffe2a0, 4); sc.add(s.gl);
  s.warm = glow(0xffc870, 4.2); sc.add(s.warm);
  s.rain = rain(1000, [-4.5, 4.5, 0, 8.5, -2, 4], 13, { opacity: .55 }); sc.add(s.rain);
  s.spl = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.03, 0), new THREE.MeshBasicMaterial({ color: 0xcfe2ff })); sc.add(m); s.spl.push(m); }
  s.t = title(s.layer, '<span class="a">Ditutup</span><span class="b"> · <em>Dilindungi</em></span>', 285, 84);
  s.ta = s.t.querySelector('.a'); s.tb = s.t.querySelector('.b');
  s.src = chip(s.layer, 'Makna istighfar: Ibnul Qayyim', 410);
  s.update = t => {
    const open = .6 + .4 * pop(t, 23.95, .6);
    const pray = eio(p(t, 22.2, 23.2));
    s.ch.setPose({ ...idle(t), ...UMB_POSE, neckX: lerp(-.3, -.05, pray), lHand: [.16, .42, .46], lPole: [1, -.6, -.2] });
    const apex = holdUmb(s.ch, s.umb, t, open);
    const hp = holdLamp(s, t, 1, 2.1, 2.2 + open);
    const on = eo(p(t, 25.3, 26.2));
    s.warm.position.copy(apex).add(V(0, -1.1, .2)); s.warm.material.opacity = .12 + .22 * on; s.warm.scale.setScalar(3.4 + on);
    s.gl.position.copy(apex).add(V(0, -.3, .3)); s.gl.material.opacity = .7 * (1 - p(t, 21.35, 21.7)) + Math.sin(clamp(p(t, 23.95, 24.8)) * Math.PI) * .35;
    const R = 1.22 * open;
    s.rain.userData.update(t, (x, y, z) => y < apex.y - .15 && Math.hypot(x - apex.x, z - apex.z) < R);
    const r = rng(6); s.spl.forEach(m => { const ph = (t * 2.4 + r()) % 1, a = r() * 6.28, rr = R * (.35 + .65 * Math.sqrt(r())); m.position.set(apex.x + Math.cos(a) * rr * (1 + ph * .15), apex.y - .5 * (rr / 1.2) ** 1.5 + ph * (1 - ph) * .7, apex.z + Math.sin(a) * rr * (1 + ph * .15)); m.visible = t > 24.1; });
    const k = eio(p(t, 21.45, 23.2)), k2 = p(t, 23.2, 27.7);
    s.camera.position.lerpVectors(V(apex.x + MC[0], apex.y + MC[1], apex.z + MC[2]), V(.1, 2.3, lerp(10.2, 9.3, k2)), k);
    s.camera.lookAt(lerp(apex.x, 0, k), lerp(apex.y - .1, 2.45, k), lerp(apex.z, .3, k));
    fx(s.t, vis(t, 23.9)); s.ta.style.opacity = clamp((t - 23.95) / .3); s.tb.style.opacity = clamp((t - 25.35) / .3);
    fx(s.src, vis(t, 24.6));
  };
}

// ======================================================================
// Babak 4 — Surah Nuh 71:10. Langit sahaja, tiada watak (27.7 – 37.95)
const AY10 = [['فَقُلْتُ', 'ٱسْتَغْفِرُوا۟', 'رَبَّكُمْ'], ['إِنَّهُۥ', 'كَانَ', 'غَفَّارًا']];
function buildS4() {
  const s = addScene(27.7, 37.95), sc = s.scene;
  s.bg = skyBg(0x0c1440, 0x111d4d, 0x0a1233, { paper: .24, noise: .03, vig: .9, midPos: .42 }); sc.add(s.bg.mesh);
  const L = lights(sc, { sky: 0xc8d4ff, ground: 0x3a3a60, hemi: 1.2, dirCol: 0xffc890, dirI: .6, dir: [0, -2, 5] });
  s.stars = stars(sc, 46, 21);
  s.dawn = glow(0xffa860, 13); s.dawn.position.set(0, -4.6, -5); sc.add(s.dawn);
  s.cl = [[-2.4, -3.0, 1.5], [2.2, -3.3, 1.7], [-.2, -3.9, 2.0], [-3.2, -4.3, 1.8], [3.1, -4.5, 1.8]].map(([x, y, k], i) => { const c = cloud(70 + i, 0x5a679c, 6); c.scale.setScalar(k); c.position.set(x, y, -2); c.userData.x = x; sc.add(c); return c; });
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  s.t = title(s.layer, 'Surah Nuh<br><em style="font-size:54px">ayat 10</em>', 560, 100);
  s.chip = chip(s.layer, 'Surah Nuh 71:10', 330);
  s.spans = arLines(s.layer, AY10, 440, 205, 132);
  s.tr = el(s.layer, '“Mohonlah ampun kepada Tuhan kamu.<br>Sesungguhnya Dia Maha Pengampun.”', 'trans', { top: '900px', fontSize: '46px', left: '50px', right: '50px', fontWeight: 600, color: '#fff' });
  const rev = [30.3, 30.7, 31.1, 31.6, 31.95, 32.25], c0 = new THREE.Color(0x3a4578), c1 = new THREE.Color(0xf0b49a);
  s.update = t => {
    const k = eio(p(t, 28.6, 37.6));
    s.bg.mix({ top: 0x0c1440, mid: 0x111d4d, bot: 0x0a1233 }, { top: 0x24408c, mid: 0x5a6cb0, bot: 0xf6b48a }, k);
    s.dawn.material.opacity = k * .75; L.dir.intensity = .6 + 2.4 * k; L.hemi.intensity = 1.2 + .8 * k;
    for (const m of s.stars) { m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0); m.scale.setScalar(Math.max(.001, 1 - k * 1.1)); }
    s.cl.forEach((c, i) => { c.position.x = c.userData.x + Math.sin(t * .2 + i) * .2 + (t - 28) * .03; c.userData.mat.color.lerpColors(c0, c1, k); });
    karaoke(s.spans, t, rev, [[0, 1, 32.68, 33.75], [2, 2, 33.75, 35.1], [3, 4, 35.28, 36.5], [5, 5, 36.5, 37.95]], [[1, 32.6], [5, 36.5]]);
    fx(s.t, ...rise(t, 28.0, 30.2)); fx(s.chip, vis(t, 30.2)); fx(s.tr, ...rise(t, 32.6));
  };
}

// ======================================================================
// Babak 5 — Al-Ghaffar: jejak di pantai (37.95 – 47.0)
const CYC = [38.35, 41.15, 43.95], WV = 1.55; // each: stray, turn back, THEN the wave
function buildS5() {
  const s = addScene(37.95, 47.0), sc = s.scene;
  s.bg = skyBg(0x7ab8dc, 0xbfe0e8, 0xf0d8a8, { vig: .4 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff2dc, ground: 0x9a8060, hemi: 1.9, dirCol: 0xffe6bc, dirI: 2.1, dir: [-5, 7, 2] });
  const sand = new THREE.Mesh(jitter(new THREE.PlaneGeometry(20, 26, 24, 30), .1, 5), M(0xe6c78e)); sand.rotation.x = -Math.PI / 2; sand.position.y = -.06; sc.add(sand);
  const PX = -.75;
  const lane = new THREE.Mesh(jitter(new THREE.PlaneGeometry(.78, 26, 1, 30), .04, 6), M(0xf6e2b4)); lane.rotation.x = -Math.PI / 2; lane.position.set(PX, .02, 0); sc.add(lane);
  const r = rng(52);
  for (let i = 0; i < 30; i++) for (const sd of [-1, 1]) { if (sd > 0 && i % 2) continue; const st = rock(700 + i * 2 + sd, .06 + r() * .04, 0xfaf3e2); st.position.set(PX + sd * .5, .05, 8 - i * .62); sc.add(st); }
  [[-2.5, 1.9, 1.3], [-2.9, -2.4, 1.5], [-2.4, -5.6, 1.4]].forEach(([x, z, k], i) => { const pm = palm(20 + i, k); pm.position.set(x, 0, z); sc.add(pm); });
  for (let i = 0; i < 9; i++) { const k = rock(730 + i, .1 + r() * .2, 0xb09a8c); k.position.set(-1.9 - r() * 1.4, .05, 4 - i * 1.2); sc.add(k); }
  // prints
  const pm = new THREE.MeshBasicMaterial({ color: 0xa67c4a });
  const foot = () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.CircleGeometry(.085, 8), pm); a.scale.y = 1.45; a.position.y = .07; const b = new THREE.Mesh(new THREE.CircleGeometry(.065, 8), pm); b.position.y = -.13; g.add(a, b); const o = new THREE.Group(); g.rotation.x = -Math.PI / 2; g.scale.setScalar(1.15); o.add(g); sc.add(o); return o; };
  s.pr = []; let n = 0;
  const add = (x, z, dx, dz, t, stray, c) => { const o = foot(), l = Math.hypot(dx, dz), sd = n++ % 2 ? 1 : -1; const X = x - dz / l * .12 * sd, Z = z + dx / l * .12 * sd; o.position.set(X, .1, Z); o.rotation.y = Math.atan2(-dx, -dz); s.pr.push({ o, t, x: X, z: Z, stray, c }); };
  const zOf = c => 2.75 - c * 2.35, LEN = 1.75;
  for (let i = 0; i < 6; i++) add(PX, 5.0 - i * .4, 0, -1, 37 + i * .1, false, 0);
  CYC.forEach((t0, c) => {
    const z0 = zOf(c), K = 13;
    for (let i = 0; i < K; i++) { const u = (i + .5) / K, x = PX + 1.75 * Math.sin(Math.PI * u), z = z0 - LEN * u; add(x, z, 1.75 * Math.PI * Math.cos(Math.PI * u), -LEN, t0 + u * 1.45, x > PX + .4, c); }
    for (let i = 0; i < 2; i++) add(PX, z0 - LEN - .15 - i * .3, 0, -1, t0 + 1.5 + i * .15, false, c);
  });
  // water
  const nx = 14, nz = 60, wg = new THREE.PlaneGeometry(1, 1, nx, nz);
  s.water = new THREE.Mesh(wg, new THREE.MeshLambertMaterial({ color: 0x3aa6c4, flatShading: true, transparent: true, opacity: .9, side: THREE.DoubleSide })); s.water.frustumCulled = false; sc.add(s.water);
  const fg = new THREE.PlaneGeometry(1, 1, 2, nz); s.foam = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); s.foam.frustumCulled = false; sc.add(s.foam);
  const wetG = new THREE.PlaneGeometry(1, 1, 2, nz); s.wet = new THREE.Mesh(wetG, new THREE.MeshBasicMaterial({ color: 0xb98f58, transparent: true, opacity: .32, side: THREE.DoubleSide })); s.wet.frustumCulled = false; sc.add(s.wet);
  const zc = c => zOf(c) - LEN / 2;
  const pulse = (t, c) => { const a = t - CYC[c] - WV; return a < 0 ? 0 : a < .6 ? eo(a / .6) : 1 - eio(clamp((a - .6) / .75)); };
  const maxP = (t, c) => { const a = t - CYC[c] - WV; return a < 0 ? 0 : eo(clamp(a / .6)); };
  const front = (z, t, f) => { let x = 1.75 + Math.sin(z * 1.3 + t * .9) * .12 + Math.sin(z * 3.1 - t * 1.3) * .06; for (let c = 0; c < 3; c++) x -= 2.15 * f(t, c) * Math.exp(-(((z - zc(c)) / 1.35) ** 4)); return x; };
  s.pg = CYC.map((_, c) => { const g = glow(0xffe28a, 1.6); g.position.set(PX, .3, zOf(c) - LEN - .1); sc.add(g); return g; });
  s.ar = el(s.layer, 'ٱلْغَفَّار', 'ar', { position: 'absolute', left: 0, right: 0, top: '215px', lineHeight: '1.25', textAlign: 'center', fontSize: '170px', fontWeight: 700, color: '#ffc845', textShadow: '0 6px 30px rgba(40,20,0,.75), 0 0 6px rgba(60,30,0,.6)' });
  s.t = title(s.layer, 'Taubat berulang,<br><em>keampunan berulang</em>', 435, 62);
  s.src = chip(s.layer, 'Sumber: Imam Al-Khattabi', 600);
  s.sh = el(s.layer, '', '', { position: 'absolute', left: 0, right: 0, top: 0, height: '820px', background: 'linear-gradient(180deg, rgba(20,30,80,.85) 0%, rgba(20,30,80,.72) 65%, rgba(20,30,80,0) 100%)' }); s.layer.prepend(s.sh);
  s.lt = el(s.layer, 'berpatah balik', 'cloudlab', { background: '#3b2391', color: '#fff' });
  s.update = t => {
    const k = eio(p(t, 38.2, 46.6));
    const cz = lerp(1.6, -2.6, k);
    s.camera.position.set(.35, 10.2, cz + 6.2); s.camera.lookAt(.1, 0, cz - 1.0);
    for (const q of s.pr) { const a = pop(t, q.t, .18); const gone = q.stray && front(q.z, t, maxP) < q.x; q.o.visible = a > 0 && !gone; q.o.scale.setScalar(Math.max(.001, a)); }
    const P = wg.attributes.position, F = fg.attributes.position, G = wetG.attributes.position;
    for (let j = 0; j <= nz; j++) {
      const z = 9 - j * .38, x0 = front(z, t, pulse), xw = front(z, t, maxP);
      for (let i = 0; i <= nx; i++) { const x = x0 + (i / nx) ** 1.3 * (9 - x0); P.setXYZ(j * (nx + 1) + i, x, .15 + Math.sin(x * 2 + t * 2 + z) * .05 * clamp(i / 3) + i * .004, z + (i % 2) * .12); }
      for (let i = 0; i <= 2; i++) { F.setXYZ(j * 3 + i, x0 - .1 + i * .13 + Math.sin(j * 2.1 + i * 2 + t * 2) * .04, .2, z); G.setXYZ(j * 3 + i, xw - .12 + i * .5 * (x0 - xw + .3), .08, z); }
    }
    P.needsUpdate = F.needsUpdate = G.needsUpdate = true; wg.computeVertexNormals();
    s.pg.forEach((g, c) => { const a = t - CYC[c] - WV - .1; g.material.opacity = a > 0 ? Math.min(1, a * 3) * .75 : 0; g.scale.setScalar(1.5 + .2 * Math.sin(t * 4 + c)); });
    const c = t < CYC[1] ? 0 : t < CYC[2] ? 1 : 2;
    tag(s.lt, V(PX + 1.1, .2, zOf(c) - LEN - .45), s.camera, pop(t, CYC[c] + 1.0, .3) * (1 - p(t, CYC[c] + 1.75, CYC[c] + 1.95)));
    fx(s.ar, vis(t, 39.75), 0, .7 + .3 * pop(t, 39.75, .5)); fx(s.src, vis(t, 38.6)); fx(s.t, ...rise(t, 43.2));
  };
}

// ======================================================================
// Babak 6 — Hadis: lebih 70 kali sehari. Tiada figura manusia (47.0 – 57.3)
const HAD = [['وَاللَّهِ', 'إِنِّي', 'لَأَسْتَغْفِرُ', 'اللَّهَ'], ['وَأَتُوبُ', 'إِلَيْهِ', 'فِي', 'الْيَوْمِ'], ['أَكْثَرَ', 'مِنْ', 'سَبْعِينَ', 'مَرَّةً']];
function buildS6() {
  const s = addScene(47.0, 57.3), sc = s.scene;
  const bt = canvasTex(540, 960, (g, w, h) => {
    const a = g.createLinearGradient(0, 0, w, 0); [[0, '#f2a27c'], [.2, '#f6cf9a'], [.42, '#6fb4e4'], [.6, '#6aa6dc'], [.76, '#e8875a'], [.9, '#3c2f6e'], [1, '#141a48']].forEach(([o, c]) => a.addColorStop(o, c));
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    const b = g.createLinearGradient(0, 0, 0, h); b.addColorStop(0, 'rgba(12,16,56,.97)'); b.addColorStop(.36, 'rgba(14,20,66,.9)'); b.addColorStop(.52, 'rgba(18,24,76,.12)'); b.addColorStop(1, 'rgba(18,24,76,0)'); g.fillStyle = b; g.fillRect(0, 0, w, h);
  });
  s.bg = imageBg(bt, { vig: .35 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xffeedd, ground: 0x4a4060, hemi: 1.5, dirCol: 0xffe0b0, dirI: 1.6, dir: [-4, 5, 5] });
  // skyline, tinted by the time of day across the screen
  const r = rng(61), cols = [0x8a5a5c, 0x6a7a6a, 0x4f7f78, 0x5a6e86, 0x74506a, 0x2e2a58].map(c => new THREE.Color(c));
  const tint = x => { const u = clamp((x + 2.4) / 4.8) * 4.99, i = Math.floor(u); return cols[i].clone().lerp(cols[i + 1], u - i).getHex(); };
  s.wins = [];
  for (let i = 0; i < 13; i++) {
    const x = -2.7 + i * .45, hh = .5 + r() * .7, w = .36 + r() * .1; sc.add(box(w, hh, .5, M(tint(x)), x, -3.0 + hh / 2, -.5 - r() * .4));
    if (i % 3 === 1) { const d = new THREE.Mesh(new THREE.SphereGeometry(w * .5, 7, 4, 0, 6.3, 0, 1.57), M(tint(x))); d.position.set(x, -3.0 + hh, -.6); sc.add(d); }
    const wm = new THREE.MeshBasicMaterial({ color: 0xffd880, transparent: true, opacity: x > .6 ? 1 : 0 }); for (let j = 0; j < 2; j++) sc.add(box(.07, .1, .02, wm, x - .08 + j * .16, -2.75 + r() * .25, .02));
  }
  for (let i = 0; i < 7; i++) { const x = -2.3 + i * .78, pm = i % 2 ? palm(40 + i, .55) : tree(40 + i, .6, new THREE.Color(tint(x)).multiplyScalar(.85).getHex()); pm.position.set(x, -3.15, .5); sc.add(pm); }
  const gr = new THREE.Mesh(jitter(new THREE.BoxGeometry(9, 1.4, 2, 18, 2, 2), .1, 3), M(0x3f4a5c)); gr.position.set(0, -3.75, .2); sc.add(gr);
  const AR = (u, k = 0) => { const a = Math.PI * (1 - u), R = 1 + k * .11; return V(Math.cos(a) * 1.72 * R, -2.15 + Math.sin(a) * 1.55 * R, .3); };
  s.line = chain(sc, 60, 0xffffff, .12); s.line.set(u => AR(u), 0, 1, .5);
  s.sun = new THREE.Group(); s.sun.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 0), new THREE.MeshBasicMaterial({ color: 0xffd060 })), glow(0xffa030, 1.6)); sc.add(s.sun);
  s.moon = new THREE.Group(); s.moon.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 1), new THREE.MeshBasicMaterial({ color: 0xf4efd8 })), glow(0xc8d4ff, 1.3)); sc.add(s.moon);
  s.b = []; const ROW = 31, NB = 128;
  const core = new THREE.OctahedronGeometry(.042, 0), cm = new THREE.MeshBasicMaterial({ color: 0xfffbe0 });
  for (let i = 0; i < NB; i++) { const row = Math.floor(i / ROW), u = ((i % ROW) + .5) / ROW; const g = new THREE.Group(); g.add(new THREE.Mesh(core, cm)); const gl = glow(0xffd870, .3); g.add(gl); g.position.copy(AR(u, -1.4 - row * 1.35)); sc.add(g); s.b.push({ g, gl, t: 49.35 + i * (7.8 / NB) }); }
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  s.t0 = title(s.layer, 'Rasulullah ﷺ bersabda:', 248, 56);
  s.spans = arLines(s.layer, HAD, 345, 120, 84);
  s.tr = title(s.layer, 'Lebih daripada <em>70 kali</em> sehari', 735, 54);
  s.src = chip(s.layer, 'Sahih al-Bukhari 6307', 825);
  s.labs = [['subuh', .02], ['tengah hari', .5], ['malam', .98]].map(([n, u]) => [el(s.layer, n, 'cloudlab', { fontSize: '26px' }), u]);
  const rev = HAD.flat().map((_, i) => 49.3 + i * .16);
  s.update = t => {
    karaoke(s.spans, t, rev, [[0, 0, 50.22, 51.15], [1, 3, 51.18, 52.88], [4, 5, 52.9, 54.2], [8, 11, 54.28, 56.45], [6, 7, 56.45, 57.3]], [[2, 51.36], [10, 55.4]]);
    s.b.forEach((o, i) => { const a = pop(t, o.t, .35); o.g.visible = a > 0; o.g.scale.setScalar(Math.max(.001, a)); o.gl.material.opacity = .65 + .3 * Math.sin(t * 3 + i * 1.7); });
    const u = p(t, 47.2, 57.3); s.sun.position.copy(AR(clamp(u / .8) * .8, 0)); s.sun.scale.setScalar(Math.max(.001, 1 - p(t, 54.3, 55.2))); s.moon.position.copy(AR(.9, 0)); s.moon.scale.setScalar(Math.max(.001, eo(p(t, 54.8, 55.8))));
    s.sun.rotation.z = t * .5;
    const z = lerp(10.3, 9.8, eio(p(t, 47, 57.3))); s.camera.position.z = z;
    s.labs.forEach(([e, q], i) => { const v = AR(q); v.y = i === 1 ? -.12 : -2.32; v.x *= i === 1 ? 1 : .86; tag(e, v, s.camera, vis(t, 47.7 + i * .3)); });
    fx(s.t0, ...rise(t, 47.4)); fx(s.tr, ...rise(t, 54.3)); fx(s.src, vis(t, 49.6));
  };
}

// ======================================================================
// Babak 7 — Surah Al-Anfal 8:33 (57.3 – 63.2)
const AF33 = [['وَمَا', 'كَانَ', 'ٱللَّهُ', 'مُعَذِّبَهُمْ'], ['وَهُمْ', 'يَسْتَغْفِرُونَ']];
function buildS7() {
  const s = addScene(57.3, 63.2), sc = s.scene;
  s.bg = skyBg(0x0c1440, 0x111d4d, 0x0a1233, { paper: .24, noise: .03, vig: .9, midPos: .5 }); sc.add(s.bg.mesh);
  const L = lights(sc, { sky: 0xb8c4f0, ground: 0x2a2a48, hemi: 1.0, dirCol: 0xffe2b0, dirI: .8, dir: [1, 6, 3] });
  s.stars = stars(sc, 26, 33);
  s.lg = glow(0xffd890, 11); s.lg.position.set(1.6, 4.4, -3); sc.add(s.lg);
  s.beams = [0, 1, 2, 3].map(i => { const g = new THREE.PlaneGeometry(.9 + i * .15, 13); g.translate(0, -6.5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(1.9, 5, -2.8); m.rotation.z = -.62 + i * .3; sc.add(m); return m; });
  const r = rng(71); s.cl = [];
  [[-2.1, 3.2], [0, 3.7], [2.1, 3.2], [-2.5, 1.4], [2.5, 1.5], [-2.5, -.6], [2.5, -.6], [-2.3, -2.4], [2.3, -2.4], [-.9, -3.3], [.9, -3.4]].forEach(([x, y], i) => { const c = cloud(170 + i, 0x3a4066, 6); c.scale.setScalar(1.15 + r() * .35); c.position.set(x, y, 0); c.userData.p = [x, y]; c.userData.mat.transparent = true; sc.add(c); s.cl.push(c); });
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  s.chip = chip(s.layer, 'Surah Al-Anfal 8:33', 430);
  s.spans = arLines(s.layer, AF33, 520, 190, 116);
  s.tr = el(s.layer, 'Allah tidak akan mengazab mereka,<br><span class="o">selagi mereka memohon ampun.</span>', 'trans', { top: '930px', fontSize: '46px', left: '40px', right: '40px', fontWeight: 600, color: '#fff' }); s.o = s.tr.querySelector('.o');
  const rev = [57.9, 58.1, 58.3, 58.55, 58.8, 59.0];
  s.update = t => {
    const k = eio(p(t, 59.2, 62.8));
    s.bg.mix({ top: 0x0c1440, mid: 0x111d4d, bot: 0x0a1233 }, { top: 0x3a549c, mid: 0x263c80, bot: 0x16245c }, k);
    L.hemi.intensity = 1 + .8 * k; L.dir.intensity = .8 + 2.2 * k; s.lg.material.opacity = .1 + .75 * k;
    s.beams.forEach((b, i) => { b.material.opacity = k * (.09 + .025 * Math.sin(t * 1.5 + i * 2)); });
    for (const m of s.stars) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0);
    s.cl.forEach((c, i) => { const [x, y] = c.userData.p; c.position.set(x * (1 + .55 * k) + Math.sin(t * .5 + i) * .06, y * (1 + .28 * k), 0); c.userData.mat.opacity = 1 - .75 * k; });
    karaoke(s.spans, t, rev, [[0, 3, 59.24, 60.6], [4, 5, 60.9, 63.2]], [[5, 61.85]]);
    fx(s.chip, vis(t, 57.6)); fx(s.tr, ...rise(t, 59.2)); s.o.style.color = t > 61.85 ? '#ff9a3a' : ''; s.o.style.opacity = clamp((t - 60.5) / .3);
  };
}

// ======================================================================
// Babak 8 — Refleksi: hujan reda, di tepi tingkap (63.2 – 70.1)
function buildS8() {
  const s = addScene(63.2, 70.1), sc = s.scene;
  // shot A: rain has stopped, he closes the umbrella
  s.A = new THREE.Scene(); s.B = new THREE.Scene();
  { const a = s.A; const bg = skyBg(0x18265e, 0x3a4c8e, 0x9a86a8, { midPos: .45, vig: .6, paper: .1 }); a.add(bg.mesh);
    lights(a, { sky: 0xc0ccf8, ground: 0x3a3e58, hemi: 2.0, dirCol: 0xffe6c4, dirI: 1.8, dir: [-3, 6, 5] });
    s.stars = stars(a, 26, 5, [9, 8]); s.stars.forEach(m => m.position.y += 5);
    s.world = nightWorld(a, { gnd: 0x4a7080, path: 0x8a90a4 }); s.world.position.x = -2.6;
    s.ch = makeChar('main'); s.ch.root.position.set(0, .1, .7); s.ch.root.rotation.y = .35; a.add(s.ch.root);
    s.lamp = lamp(5); s.lamp.scale.setScalar(.36); a.add(s.lamp); s.umb = umbrellaModel(); a.add(s.umb); }
  // shot B: beside the window
  { const b = s.B; const bg = skyBg(0x2a2350, 0x3a2c5c, 0x4a3450, { vig: .7, paper: .08 }); b.add(bg.mesh);
    lights(b, { sky: 0xd8d0ff, ground: 0x6a4a3a, hemi: 1.4, dirCol: 0xd0dcff, dirI: 1.3, dir: [-3, 5, 5] });
    const wall = M(0x7a6a9a), fr = M(0x8a5a34), fr2 = M(0x6e4426);
    for (let i = 0; i < 9; i++) b.add(box(1.02, .16, 9, M(i % 2 ? 0x9a6a40 : 0x8a5c36), -4 + i * 1.03, -.08, 1));
    // wall with window opening x[-1.95,.35] y[1.55,3.75]
    b.add(box(4, 7, .3, wall, -3.95, 3, -1.4), box(5, 7, .3, wall, 2.85, 3, -1.4), box(2.3, 1.55, .3, wall, -.8, .77, -1.4), box(2.3, 3.5, .3, wall, -.8, 5.5, -1.4));
    b.add(box(2.6, .16, .5, fr, -.8, 1.5, -1.25), box(2.5, .14, .4, fr, -.8, 3.8, -1.3), box(.14, 2.3, .4, fr, -2.0, 2.65, -1.3), box(.14, 2.3, .4, fr, .4, 2.65, -1.3), box(.07, 2.3, .08, fr2, -.8, 2.65, -1.4), box(2.3, .07, .08, fr2, -.8, 2.65, -1.4));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#16245c'); q.addColorStop(.6, '#41549c'); q.addColorStop(1, '#b08aa0'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) })); sky.position.set(-.8, 2.8, -5); b.add(sky);
    const st = rng(4); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.03 + st() * .03, 0), new THREE.MeshBasicMaterial({ color: 0xffeebb })); m.position.set(-2.6 + st() * 3.4, 2.5 + st() * 2, -4.8); b.add(m); }
    const mo = new THREE.Mesh(new THREE.CircleGeometry(.3, 12), new THREE.MeshBasicMaterial({ color: 0xf6f0d6 })); mo.position.set(-1.7, 3.7, -4.7); b.add(mo); const mg = glow(0xc8d4ff, 2.2); mg.position.copy(mo.position); mg.material.opacity = .6; b.add(mg);
    [[-2.4, 0], [-.2, 1], [1, 2]].forEach(([x, i]) => { const pn = i === 1 ? palm(8, 1.2) : pine(8 + i, 1.5, 0x2c5a54); pn.position.set(x, 0, -4); b.add(pn); });
    // residual drops sliding on the frame
    s.dr = [0, 1, 2, 3, 4].map(i => { const d = new THREE.Mesh(new THREE.OctahedronGeometry(.022, 0), new THREE.MeshBasicMaterial({ color: 0xbfd8ff })); d.scale.y = 1.6; d.position.x = -1.8 + i * .5; d.position.z = -1.2; b.add(d); return d; });
    b.add(box(2.3, .16, .95, fr, -.5, .56, .1), box(.14, .5, .8, fr2, -1.5, .25, .1), box(.14, .5, .8, fr2, .5, .25, .1));
    const mat = box(2.1, .06, .85, M(0x2f7a45), -.5, .67, .1); b.add(mat);
    b.add(box(1.0, .1, .9, fr, 1.3, 1.0, .45)); for (const x of [.9, 1.7]) for (const z of [.1, .8]) b.add(box(.09, 1, .09, fr2, x, .5, z));
    s.ch2 = makeChar('main'); s.ch2.root.position.set(-.35, .1, .15); s.ch2.root.rotation.y = .38; b.add(s.ch2.root);
    s.lamp2 = lamp(7); s.lamp2.scale.setScalar(.5); s.lamp2.position.set(1.45, 1.08, .25); s.lamp2.rotation.y = -2.7; b.add(s.lamp2);
    s.lg = glow(0xffc060, 4); s.lg.position.set(1.2, 1.6, .5); b.add(s.lg);
    s.umb2 = umbrellaModel(); openUmb(s.umb2, 0); s.umb2.position.set(-1.85, .32, .1); s.umb2.rotation.z = .1; s.umb2.rotation.x = -.2; b.add(s.umb2);
    const scr = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#dfe8ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a8af0'; for (let i = 0; i < 5; i++) g.fillRect(14, 20 + i * 46, 100, 30); });
    const c = M(0x23233a); s.ph = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, .38), [c, c, new THREE.MeshBasicMaterial({ map: scr }), c, c, c]); b.add(s.ph);
    s.mote = []; for (let i = 0; i < 16; i++) { const g = glow(0xffb040, .2); b.add(g); s.mote.push(g); }
  }
  s.dk = el(s.layer, '', '', { position: 'absolute', inset: 0, background: '#120c2e' });
  s.hold = el(s.layer, '<em>Astaghfirullah.</em>', 'hold', { top: '850px', fontSize: '112px', left: '20px', right: '20px' });
  s.t = title(s.layer, 'Perlahan-lahan, dengan<br><em>hati yang mahu kembali.</em>', 300, 64);
  s.lab = el(s.layer, 'iman', 'cloudlab', { background: '#ffc845', color: '#3b2391', fontWeight: 800 });
  const camA = s.camera;
  s.update = t => {
    const A = t < 65.5; s.scene = A ? s.A : s.B;
    if (A) {
      const open = 1 - eio(p(t, 63.75, 64.6)), low = eio(p(t, 64.3, 65.1));
      s.ch.setPose({ ...idle(t), ...UMB_POSE, rHand: lerpA([-.3, .55, .3], [-.46, .12, .22], low), neckX: lerp(-.3, .05, eio(p(t, 63.5, 64.4))), lHand: [.16, .42, .46], lPole: [1, -.6, -.2] });
      holdUmb(s.ch, s.umb, t, open, low); const hp = holdLamp(s, t, 1, 2.2, 2.6);
      for (const m of s.stars) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0);
      camA.position.set(.1, 2.3, lerp(9.9, 9.2, p(t, 63.2, 65.5))); camA.lookAt(0, 2.4, .3);
      tag(s.lab, hp.clone().add(V(.05, -.32, .2)), camA, vis(t, 63.4));
    } else {
      const put = eio(p(t, 66.7, 67.5)), back = eio(p(t, 67.65, 68.4));
      const sit = { hipY: .72, spineX: .1, neckX: .3 - .1 * back + Math.sin(t * 1.5) * .03, neckY: .1, lFoot: [.17, -.6, .5], rFoot: [-.17, -.6, .5], lLegPole: [.2, .3, 1], rLegPole: [-.2, .3, 1], rHand: [-.12, .06, .5], rPole: [-1, -.4, -.3], lPole: [1, -.6, -.3], lHand: [.16, .34, .46] };
      s.ch2.setPose(sit); s.ch2.root.updateMatrixWorld(true);
      const tgt = V(1.02, 1.09, .72), loc = s.ch2.spine.worldToLocal(tgt.clone().add(V(-.12, .12, 0))).toArray();
      const calm = [.12, .06, .5];
      s.ch2.setPose({ ...sit, neckY: .1 + .35 * put * (1 - back), spineY: .3 * put * (1 - back), lHand: back > 0 ? lerpA(loc, calm, back) : lerpA(sit.lHand, loc, put) });
      s.ch2.root.updateMatrixWorld(true);
      const h = s.ch2.arms.l.hand.getWorldPosition(new THREE.Vector3());
      if (put < 1) { s.ph.position.copy(h).add(V(.02, .09, .06)).lerp(tgt, eo(p(t, 67.3, 67.5))); s.ph.rotation.set(.5 * (1 - put), .3, Math.PI * put); } else { s.ph.position.copy(tgt); s.ph.rotation.set(0, .3, Math.PI); }
      setLamp(s.lamp2, 1, t, 2.6, 5 + 3 * back); s.lg.material.opacity = .3 + .15 * back; 
      s.dr.forEach((d, i) => { const ph = (t * .35 + i * .37) % 1; d.position.y = 3.7 - ph * ph * 2.1; });
      const hd = s.ch2.head.getWorldPosition(new THREE.Vector3()), r = rng(12);
      s.mote.forEach((g, i) => { const ph = (t * .28 + r()) % 1, dx = r() - .5; g.position.set(hd.x + .2 + dx * .5 * ph + Math.sin(t + i) * .05, hd.y - .15 + ph * 1.5, hd.z + .4); g.material.opacity = Math.sin(ph * Math.PI) * .7 * back; });
      const k = eio(p(t, 65.5, 70.1)); s.camera.position.set(lerp(1.0, .6, k), 2.35, lerp(9.0, 8.4, k)); s.camera.lookAt(.3, 1.95, 0);
      tag(s.lab, V(1.5, .82, .95), s.camera, vis(t, 66.7));
    }
    s.dk.style.opacity = vis(t, 65.0, 66.75, .3, .35) * .94; fx(s.hold, vis(t, 65.02, 66.7, .3, .3), (1 - eo(p(t, 65.02, 65.5))) * 30);
    fx(s.t, ...rise(t, 66.85));
  };
}

// Babak 9a — Ilmu yang terus mengalir (70.1 – 74.0)
function buildS9a() {
  const s = addScene(70.1, 74.0), sc = s.scene;
  s.bg = imageBg(T.bg916, { focus: [.5, .5], vig: .5, sat: 1.05 }); sc.add(s.bg.mesh);
  s.parts = [];
  const r = rng(91);
  for (let i = 0; i < 40; i++) { const g = glow(i % 2 ? 0xfff0a0 : 0xa8ffb8, .35 + r() * .35); g.userData.ph = r(); g.userData.off = (r() - .5) * .6; sc.add(g); s.parts.push(g); }
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  s.t = title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 290, 58);
  s.update = (t) => {
    const k = eio(p(t, 70.1, 74.0));
    s.bg.u.zoom.value = 1 + .22 * k; s.bg.u.focus.value.set(.5, lerp(.42, .55, k));
    for (const g of s.parts) {
      const ph = (g.userData.ph + (t - 70.1) * .28) % 1;
      const y = lerp(-6.5, .3, ph), x = Math.sin(ph * 7 + g.userData.ph * 3) * (1 - ph) * 1.4 + g.userData.off * (1 - ph);
      g.position.set(x, y, 1);
      g.material.opacity = Math.sin(ph * Math.PI) * vis(t, 70.2, 99, .5);
    }
    fx(s.t, ...rise(t, 70.3));
  };
}

// ======================================================================
// Babak 9b — Infaq RM1 + QR (74.0 – end)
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
  const T0 = 74.0;
  const s = addScene(T0, DURATION + 1), sc = s.scene;
  s.bg = skyBg(0x3b5ab0, 0xf2a37a, 0xffd98a, { midPos: .45, vig: .5 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xffe8cc, ground: 0x5a4a3a, hemi: 2.0, dirCol: 0xffd8a8, dirI: 2.8, dir: [-5, 6, 6] });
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
    const k = eio(p(t, T0, T0 + 3.2));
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
    const C0 = 77.3, cta = vis(t, C0, 999, .45);
    fx(s.t, rise(t, T0 + .15, C0 + .05)[0], rise(t, T0 + .15)[1]);
    s.dim.style.opacity = cta;
    fx(s.ctaT, ...rise(t, C0 + .1));
    fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60);
    fx(s.acct, ...rise(t, C0 + .6));
    fx(s.end, ...rise(t, 78.3));
  };
}

// ======================================================================
// captions + transitions
const capEl = document.getElementById('cap');
const CAP_OFF = [[32.6, 37.95], [59.2, 63.2], [65.0, 66.75], [77.25, 999]];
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
export const WIPES = [4.4, 14.2, 27.7, 37.95, 47.0, 57.3, 63.2, 74.0];
function updateWipe(t) {
  const w = WIPES.find(b => Math.abs(t - b) < .32);
  if (w === undefined) { wipe.style.display = 'none'; return; }
  wipe.style.display = 'block';
  const k = (t - w + .32) / .64;
  wipe.style.transform = `translateY(${lerp(1920, -2700, eio(k))}px) skewY(-8deg)`;
}
const fade = document.getElementById('fade');
function updateFade(t) {
  // open from black, soft dip into "ilmu yang terus mengalir", fade out at the end
  fade.style.opacity = Math.max(1 - p(t, 0, .35), (1 - Math.abs(t - 70.1) / .3) * (t > 69.8 && t < 70.4 ? 1 : 0), p(t, DURATION - .6, DURATION));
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
    loadTex('bg916', 'bg_sunset_916.png'), loadImg('logo', 'logo.png'),
    ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسر')),
  ]);
  await document.fonts.ready;
  buildS1(); buildS2(); buildS3a(); buildS3b(); buildS4(); buildS5(); buildS6(); buildS7(); buildS8(); buildS9a(); buildS9b();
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
