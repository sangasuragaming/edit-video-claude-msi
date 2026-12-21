// "Penjagaan Allah buat Ashabul Kahfi" — EP2 Masjid Saujana Impian (Tadabbur Al-Kahfi 18:17-21)
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, pop, vis, rng, M, jitter, camera, lights, glow, canvasTex,
  skyBg, imageBg, island, tree, pine, palm, rock, lamp, setLamp, hip, box, project, el, fx, rise, v3 } from '../../src/lib.js';
import { CAPTIONS } from './captions.js';
import { makeChar, blend, idle, walk, READ, DOA, PRESETS } from '../../src/char.js';

export const DURATION = 73.0;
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

PRESETS.vendor = { baju: 0xe9853a, kain: ['#3a3f5c', '#1a1d30', '#d8c890'], cap: 'kopiah' };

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
  const [x, y] = project(pos, cam); e.style.left = x + 'px'; e.style.top = (y + dy) + 'px'; fx(e, a, 0, .6 + .4 * clamp(a));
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
// Babak 1 — Hook: pelita iman ditiup angin (0 – 3.15)
function windLines(n, box, seed, o = {}) {
  const r = rng(seed), seeds = [], pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) seeds.push([r(), lerp(box[2], box[3], r()), lerp(box[4], box[5], r()), .7 + r() * .6, .4 + r() * .8]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: o.color ?? 0xcfe0ff, transparent: true, opacity: o.opacity ?? .5, depthWrite: false }));
  lines.frustumCulled = false;
  lines.userData.update = t => {
    const wdt = box[1] - box[0];
    for (let i = 0; i < n; i++) {
      const [ph, y, z, sp, len] = seeds[i];
      const x = box[1] - ((ph * wdt + t * (o.speed ?? 9) * sp) % wdt);
      const yy = y + Math.sin(x * 1.3 + i) * .06;
      pos.set([x, yy, z, x + len, yy + Math.sin((x + len) * 1.3 + i) * .06, z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return lines;
}
function buildS1() {
  const s = addScene(0, 3.15), sc = s.scene;
  s.bg = skyBg(0x070b26, 0x141a4c, 0x2a2a62, { midPos: .5, vig: .85, paper: .12 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0x8f9ad8, ground: 0x1a1a2a, hemi: 1.15, dirCol: 0xaab8ff, dirI: 1.1, dir: [-3, 5, 4] });
  s.stars = stars(sc, 40, 3, [10, 14]); s.stars.forEach(m => m.position.y += 4);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(.55, 12), new THREE.MeshBasicMaterial({ color: 0xf4efd0 })); moon.position.set(3.0, 3.3, -8); sc.add(moon);
  const mg = glow(0xc8d4ff, 4.5); mg.material.opacity = .5; mg.position.set(3.0, 3.3, -7.9); sc.add(mg);
  s.world = new THREE.Group(); sc.add(s.world);
  const gnd = new THREE.Mesh(jitter(new THREE.PlaneGeometry(80, 60, 40, 20), .12, 2), M(0x2c3a4e)); gnd.rotation.x = -Math.PI / 2; gnd.position.set(10, 0, 10); s.world.add(gnd);
  const r = rng(14);
  for (let i = 0; i < 16; i++) {
    const x = -8 + i * 2.2 + r(), z = -2.2 - r() * 3, k = r();
    const o = k < .5 ? pine(30 + i, 1 + r() * .6, 0x24434a) : k < .8 ? rock(30 + i, .3 + r() * .3, 0x4a4a60) : tree(30 + i, 1, 0x2e5048);
    o.position.set(x, k >= .5 && k < .8 ? .1 : 0, z); s.world.add(o);
  }
  for (let i = 0; i < 22; i++) { const st = rock(80 + i, .06 + r() * .06, 0x5a5a70); st.position.set(-8 + i * 1.4, .03, .8 + r() * 1.5); s.world.add(st); }
  for (let i = 0; i < 5; i++) { const h = mound(90 + i, 0x1b2244, 3 + r() * 2, 1.6 + r(), 1.5); h.position.set(-9 + i * 5, 0, -9); sc.add(h); }
  s.ch = makeChar('main'); s.ch.root.position.set(0, 0, .6); s.ch.root.rotation.y = 1.0; sc.add(s.ch.root);
  s.lamp = lamp(5); s.lamp.scale.setScalar(.36); sc.add(s.lamp);
  s.wind = windLines(70, [-5, 5, .2, 4.2, -1.5, 2.5], 4, { opacity: .45 }); sc.add(s.wind);
  s.halo = glow(0xffb347, 3); s.halo.material.opacity = 0; sc.add(s.halo);
  s.title = title(s.layer, 'Bila kita jaga iman,<br><em>siapa jaga kita?</em>', 300);
  s.lab = el(s.layer, 'iman', 'cloudlab', { background: '#ffc845', color: '#3b2391', fontWeight: 800 });
  s.update = (t) => {
    s.world.position.x = -t * 1.1;
    for (const m of s.stars) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0);
    const gust = 1 - eo(p(t, 2.1, 2.5)); // wind dies down on "jaga kita"
    s.ch.setPose({ ...walk(t, .75), spineX: .2 * (gust * .7 + .3), neckX: .06, rHand: [-.2, .4, .46], rPole: [-1, -.6, -.2], lHand: [.02, .62, .5], lPole: [1, -.5, -.3] });
    s.ch.root.updateMatrixWorld(true);
    const hp = new THREE.Vector3(); s.ch.arms.r.hand.getWorldPosition(hp);
    s.lamp.position.copy(hp).add(V(.0, .04, .02)); s.lamp.rotation.y = -.6;
    const flick = gust * (.45 * Math.abs(Math.sin(t * 13.3)) * Math.abs(Math.sin(t * 7.1 + 1)));
    const on = 1 - flick;
    setLamp(s.lamp, on, t, 2.2 + (1 - gust) * 1.2, 1.2 + (1 - gust) * 1.3);
    s.lamp.userData.flame.rotation.z = gust * (.5 + .25 * Math.sin(t * 9));
    s.halo.position.copy(hp).add(V(.15, .05, .1)); s.halo.material.opacity = (1 - gust) * .3; s.halo.scale.setScalar(2.2 + (1 - gust) * 1.4 + Math.sin(t * 6) * .05);
    s.wind.material.opacity = .45 * (.35 + .65 * gust); s.wind.userData.update(t);
    const k = eio(p(t, 0, 3.15));
    s.camera.position.set(lerp(.3, hp.x * .6 + .2, k), lerp(1.9, 1.75, k), lerp(10.5, 6.4, k));
    s.camera.lookAt(lerp(0, hp.x * .7, k), lerp(1.75, 1.6, k), 0);
    tag(s.lab, hp.clone().add(V(0, -.35, .2)), s.camera, vis(t, .6), 0);
    fx(s.title, ...rise(t, .2));
  };
}

// ======================================================================
// Babak 2 — Ayat 17: matahari condong (3.15 – 11.2)
const AY17 = [['وَتَرَى', 'ٱلشَّمْسَ', 'إِذَا', 'طَلَعَت'], ['تَّزَٰوَرُ', 'عَن', 'كَهْفِهِمْ', 'ذَاتَ', 'ٱلْيَمِينِ'], ['وَإِذَا', 'غَرَبَت', 'تَّقْرِضُهُمْ', 'ذَاتَ', 'ٱلشِّمَالِ']];
function buildS2() {
  const s = addScene(3.15, 11.2), sc = s.scene;
  s.bg = skyBg(0x16245c, 0x111d4d, 0x0a1233, { paper: .22, noise: .03, vig: .9, midPos: .5 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff0d8, ground: 0x2a3050, hemi: 1.7, dirCol: 0xfff0d0, dirI: 2.2, dir: [0, 8, 4] });
  s.stars = stars(sc, 30, 21);
  // hillside diorama seen from above
  s.dio = new THREE.Group(); sc.add(s.dio);
  const isl = island(3.3, { seed: 23, h: 1.1, grass: 0x78b45c }); s.dio.add(isl);
  const hill = mound(24, 0x9a8f86, 2.1, 1.35, 1.5); hill.position.set(0, .2, -.9); s.dio.add(hill);
  const cap = mound(25, 0x7aa85a, 1.7, .5, 1.2); cap.position.set(0, 1.25, -1.1); s.dio.add(cap);
  s.hole = caveHole(.48, .55); s.hole.position.set(0, .55, .56); s.hole.rotation.x = -.35; s.dio.add(s.hole);
  [[-.62, .4], [.62, .4], [-.5, 1.0], [.5, 1.0], [0, 1.2]].forEach(([x, y], i) => { const rk = rock(40 + i, .2, 0x8a8094); rk.position.set(x, y, .6); s.dio.add(rk); });
  [[-2.3, -.6, 0], [2.3, -.9, 1], [-1.9, 1.6, 2], [2.1, 1.5, 3]].forEach(([x, z, i]) => { const tr = i % 2 ? pine(50 + i, .9) : tree(50 + i, .8); tr.position.set(x, 0, z); s.dio.add(tr); });
  s.shade = glow(0x0a0a30, 2.6, false); s.shade.position.set(0, .08, 1.45); s.shade.material.opacity = .55; s.dio.add(s.shade);
  // sun + rays
  s.sun = new THREE.Group();
  s.sun.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 0), new THREE.MeshBasicMaterial({ color: 0xffd060 })));
  const sg = glow(0xffa030, 3.4); s.sun.add(sg); sc.add(s.sun);
  s.arc = chain(sc, 40, 0xffe2a0, .12);
  s.ray1 = chain(sc, 34, 0xffa040, .5); s.ray2 = chain(sc, 34, 0xff8a30, .5);
  s.spot1 = glow(0xffb050, 2.2); s.spot2 = glow(0xff9a40, 2.2); sc.add(s.spot1, s.spot2);
  s.dio.position.set(0, -2.6, 0);
  s.camera.position.set(0, 6.8, 9.6); s.camera.lookAt(0, -.1, 0);
  // DOM
  s.chip = chip(s.layer, 'Surah Al-Kahfi 18:17', 250);
  s.spans = arLines(s.layer, AY17, 318, 118);
  s.tr = el(s.layer, '“Matahari terbit <span class="o1">condong dari gua mereka ke kanan</span>, dan terbenam <span class="o2">menjauhi mereka ke kiri</span>.”', 'trans', { top: '690px', fontSize: '36px' });
  s.o1 = s.tr.querySelector('.o1'); s.o2 = s.tr.querySelector('.o2');
  s.tR = el(s.layer, 'kanan →', 'cloudlab', { background: '#ff9a3a', color: '#fff' });
  s.tL = el(s.layer, '← kiri', 'cloudlab', { background: '#ff8a2a', color: '#fff' });
  s.tS = el(s.layer, 'gua tetap teduh', 'cloudlab', { background: '#3b2391', color: '#fff' });
  const rev = [3.45, 3.6, 3.75, 3.9, 4.1, 4.25, 4.4, 4.55, 4.7, 4.95, 5.1, 5.25, 5.4, 5.55];
  s.update = (t) => {
    for (const m of s.stars) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0);
    karaoke(s.spans, t, rev,
      [[0, 1, 5.86, 6.22], [3, 3, 6.22, 6.62], [4, 4, 6.62, 7.14], [5, 6, 7.14, 7.88], [7, 8, 7.88, 8.5], [9, 10, 8.5, 9.5], [11, 11, 9.5, 10.22], [12, 13, 10.22, 11.2]],
      [[4, 6.62], [11, 9.5]]);
    fx(s.chip, vis(t, 3.3));
    fx(s.tr, ...rise(t, 5.8));
    s.o1.style.color = t > 6.6 ? '#ff9a3a' : ''; s.o2.style.color = t > 9.5 ? '#ff9a3a' : '';
    // diorama rises in
    const up = eo(p(t, 5.5, 6.3));
    s.dio.position.y = lerp(-6.5, -2.6, up); s.dio.visible = t > 5.45; s.dio.rotation.y = Math.sin(t * .4) * .06;
    s.dio.updateMatrixWorld(true);
    // sun arc (behind the hill), left -> right
    const su = eio(p(t, 5.9, 10.9)), ang = Math.PI - su * Math.PI;
    const SP = a => V(Math.cos(a) * 3.0, -2.6 + 1.4 + Math.sin(a) * 2.6, -2.2);
    s.sun.position.copy(SP(ang)); s.sun.visible = up > .5; s.sun.scale.setScalar(Math.max(.001, up));
    s.arc.set(u => SP(Math.PI - u * Math.PI), 0, 1, .5 * up * vis(t, 6.0, 11.2));
    const mouth = new THREE.Vector3(0, .55, .7); s.dio.localToWorld(mouth);
    // morning ray: curves away and lands on the right
    const r1 = eo(p(t, 6.5, 7.3)), f1 = 1 - p(t, 8.4, 8.9);
    const L1 = V(1.25, -2.5, 2.3);
    s.ray1.set(bez(s.sun.position.clone(), V(mouth.x + 1.1, mouth.y + 3.2, mouth.z + .2), L1), 0, r1, .85 * f1 * (t > 6.5 ? 1 : 0));
    s.spot1.position.copy(L1).add(V(0, .05, 0)); s.spot1.material.opacity = eo(p(t, 7.1, 7.5)) * f1 * .9;
    // evening ray: lands on the left
    const r2 = eo(p(t, 9.2, 10.0)), f2 = 1 - p(t, 10.9, 11.2);
    const L2 = V(-1.25, -2.5, 2.3);
    s.ray2.set(bez(s.sun.position.clone(), V(mouth.x - 1.1, mouth.y + 3.2, mouth.z + .2), L2), 0, r2, .85 * f2 * (t > 9.2 ? 1 : 0));
    s.spot2.position.copy(L2).add(V(0, .05, 0)); s.spot2.material.opacity = eo(p(t, 9.8, 10.2)) * f2 * .9;
    s.shade.material.opacity = .55 * up;
    tag(s.tR, L1.clone().add(V(-.35, -.45, .3)), s.camera, pop(t, 7.95, .4) * f1);
    tag(s.tL, L2.clone().add(V(.35, -.45, .3)), s.camera, pop(t, 10.25, .4));
    tag(s.tS, V(0, -2.6 + .1, 2.4), s.camera, pop(t, 8.6, .4) * (1 - p(t, 10.0, 10.25) * 0), 40);
  };
}

// ======================================================================
// Babak 3 — Keratan rentas gua: ruang yang lapang (11.2 – 17.95)
const CAVE = [[-4.6, 0], [-4.4, .9], [-3.6, 2.3], [-2.4, 3.3], [-.9, 3.8], [.8, 3.7], [2.3, 3.0], [3.3, 2.1], [3.6, 1.7],
  [3.15, 1.45], [2.3, 1.55], [1.3, 2.25], [-.1, 2.55], [-1.7, 2.25], [-2.7, 1.4], [-2.5, .62], [-1.2, .45], [.6, .42], [2.2, .46], [3.3, .44], [4.8, .36], [4.8, 0]];
function buildS3() {
  const s = addScene(11.2, 17.95), sc = s.scene;
  s.bg = skyBg(0x5f9ee0, 0xa9d4f2, 0xf2dcae, { midPos: .55, vig: .45 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff4e0, ground: 0x6a5a4a, hemi: 1.9, dirCol: 0xfff0d0, dirI: 2.4, dir: [3, 6, 8] });
  const sh = new THREE.Shape(CAVE.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: false }); geo.translate(0, 0, -2.6);
  const cutTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#b9a184'; g.fillRect(0, 0, w, h); const r = rng(5);
    for (let i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? 'rgba(120,96,72,.35)' : 'rgba(236,220,190,.35)'; g.beginPath(); const x = r() * w, y = r() * h, s = 4 + r() * 18; g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s * .7); g.lineTo(x - s * .8, y); g.fill(); }
  });
  cutTex.wrapS = cutTex.wrapT = THREE.RepeatWrapping; cutTex.repeat.set(.25, .25);
  const rockM = new THREE.Mesh(geo, [new THREE.MeshLambertMaterial({ map: cutTex, flatShading: true }), M(0x7a6e86)]);
  s.cave = new THREE.Group(); s.cave.add(rockM);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 2.4), M(0x2e2840)); back.position.set(.2, 1.5, -2.5); s.cave.add(back);
  const grass = new THREE.Mesh(jitter(new THREE.BoxGeometry(11, .2, 3, 20, 1, 4), .05, 6), M(0x78b45c)); grass.position.set(0, -.1, -1.3); s.cave.add(grass);
  const top = mound(61, 0x7aa85a, 2.6, .35, 1.4); top.position.set(-.3, 3.65, -1.3); s.cave.add(top);
  [[-3.4, 2.6], [1.8, 3.25]].forEach(([x, y], i) => { const tr = tree(62 + i, .8); tr.position.set(x, y, -1.4); s.cave.add(tr); });
  // the line at the cave lip
  s.lip = new THREE.Group();
  for (let i = 0; i < 7; i++) s.lip.add(box(.05, .13, .05, new THREE.MeshBasicMaterial({ color: 0xffffff }), 3.2, .55 + i * .19, .05));
  s.cave.add(s.lip);
  s.cave.scale.setScalar(.62); s.cave.position.set(-.3, -1.4, 0); sc.add(s.cave);
  s.cave.updateMatrixWorld(true);
  const C = (x, y, z = .2) => s.cave.localToWorld(V(x, y, z));
  // wind: enters and circulates
  const wp = [[7.5, 1.3], [5, .95], [3.4, .9], [2.0, .95], [.6, 1.35], [-1.0, 1.85], [-2.2, 1.5], [-2.0, .8], [-.8, .75], [.6, 1.0], [1.6, 1.5], [.4, 2.05], [-1.2, 2.0]];
  s.windPath = [0, 1, 2].map(k => new THREE.CatmullRomCurve3(wp.map(([x, y]) => C(x, y + (k - 1) * .16, -.6 + k * .5))));
  s.streaks = []; for (let i = 0; i < 9; i++) s.streaks.push({ c: chain(sc, 12, 0x8fd8ff, .32), path: s.windPath[i % 3], ph: i / 9 });
  // sun rays from the upper right that stop exactly at the lip
  s.sun = new THREE.Group(); s.sun.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.55, 0), new THREE.MeshBasicMaterial({ color: 0xffd060 }))); s.sun.add(glow(0xffa030, 4)); sc.add(s.sun);
  s.sun.position.set(2.4, 3.6, -1.5);
  s.rays = [0, 1, 2, 3].map(i => ({ c: chain(sc, 26, 0xff9030, .34), y: .7 + i * .26 }));
  // DOM
  s.src = chip(s.layer, 'Sumber: Tafsir Al-Baghawi', 470);
  s.trio = el(s.layer, '<span class="a">Lapang</span> · <span class="b">angin sampai</span><br><span class="c">panas tak menyakiti</span>', 'title trio', { top: '290px', fontSize: '66px' });
  s.ta = s.trio.querySelector('.a'); s.tb = s.trio.querySelector('.b'); s.tc = s.trio.querySelector('.c');
  s.dots = [...s.trio.childNodes].filter(n => n.nodeType === 3);
  s.lLap = el(s.layer, 'ruang lapang', 'cloudlab', { background: '#3b2391', color: '#fff' });
  s.lWind = el(s.layer, 'angin sejuk', 'cloudlab', { background: '#3a9ad8', color: '#fff' });
  s.lSun = el(s.layer, 'panas terhenti', 'cloudlab', { background: '#ff8a2a', color: '#fff' });
  s.camera.position.set(1.4, 1.2, 10.5); s.camera.lookAt(.2, .55, 0);
  s.update = (t) => {
    const k = eio(p(t, 11.2, 17.95));
    s.camera.position.set(lerp(1.6, .8, k), lerp(1.0, 1.25, k), lerp(10.8, 9.8, k)); s.camera.lookAt(.15, .5, 0);
    const wi = vis(t, 14.3, 99, .6);
    for (const S of s.streaks) {
      const head = ((t - 14.3) * .16 + S.ph) % 1;
      S.c.set(u => S.path.getPoint(clamp(u)), Math.max(0, head - .13), head, wi * .75 * Math.sin(clamp(head) * Math.PI) * (t > 14.3 ? 1 : 0));
    }
    const lipX = C(3.25, 1, .2).x;
    s.rays.forEach((R, i) => {
      const a = s.sun.position.clone(), end = C(3.25, R.y, .25 - i * .1);
      const kk = p(t, 15.85 + i * .08, 16.35 + i * .08);
      let u = eo(kk);
      const after = t - (16.35 + i * .08);
      if (after > 0) u = 1 - Math.abs(Math.sin(after * 18)) * Math.exp(-after * 5) * .09;
      const P = q => a.clone().lerp(end, q);
      R.c.set(P, 0, u, .55 * (t > 15.85 + i * .08 ? 1 : 0));
    });
    s.lip.children.forEach((b, i) => { b.material.opacity = 1; b.visible = t > 15.9; b.scale.setScalar(1 + .25 * Math.max(0, Math.sin(clamp(p(t, 16.3, 16.8)) * Math.PI))); });
    fx(s.src, vis(t, 11.3));
    fx(s.trio, vis(t, 12.85));
    s.ta.style.opacity = clamp((t - 12.85) / .3); s.tb.style.opacity = clamp((t - 14.45) / .3); s.tc.style.opacity = clamp((t - 15.95) / .3);
    s.tb.style.color = t > 14.45 ? '#9fe3ff' : ''; s.tc.style.color = t > 15.95 ? '#ffc845' : '';
    s.dots.forEach(d => { if (d.parentNode) d.textContent = t > 14.45 ? ' · ' : ' '; });
    tag(s.lLap, C(-.2, 1.5, 0), s.camera, pop(t, 13.3, .4) * (1 - p(t, 14.2, 14.4)));
    tag(s.lWind, C(.4, 2.35, 0), s.camera, pop(t, 14.9, .4));
    tag(s.lSun, C(4.1, 2.25, 0), s.camera, pop(t, 16.45, .4));
  };
}

// ======================================================================
// Babak 4 — Ayat 18: dibalikkan ke kanan & kiri (17.95 – 29.2)
function sleeper(seed, col) {
  const g = new THREE.Group(), m = M(col), dark = M(new THREE.Color(col).multiplyScalar(.78).getHex());
  const bg = new THREE.CapsuleGeometry(.3, 1.55, 2, 8); bg.rotateZ(Math.PI / 2);
  const body = new THREE.Mesh(jitter(bg, .025, seed), m); body.scale.set(1, .78, 1); g.add(body);
  const head = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.27, 1), .02, seed + 1), m); head.position.set(-1.12, .06, 0); g.add(head);
  const hood = new THREE.Mesh(new THREE.TorusGeometry(.25, .06, 5, 10), dark); hood.position.set(-.92, .04, 0); hood.rotation.y = Math.PI / 2; g.add(hood);
  for (const x of [-.25, .45]) { const band = new THREE.Mesh(new THREE.TorusGeometry(.3, .035, 4, 10), dark); band.position.set(x, 0, 0); band.rotation.y = Math.PI / 2; band.scale.set(1, .78, 1); g.add(band); }
  const pillow = box(.42, .12, .7, M(0xcfc4b0), -1.15, -.22, 0); g.add(pillow);
  const piv = new THREE.Group(); piv.add(g); return piv;
}
function dog() {
  const g = new THREE.Group(), m = M(0x1a1630, { emissive: 0x0a0818 });
  const b = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(1, 1), .06, 7), m); b.scale.set(.62, .26, .28); b.position.set(0, .26, 0); g.add(b);
  const hd = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.2, 1), .03, 8), m); hd.position.set(.72, .38, 0); g.add(hd);
  const sn = box(.22, .1, .12, m, .92, .33, 0); g.add(sn);
  for (const z of [-.08, .08]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.07, .18, 4), m); e.position.set(.66, .58, z); e.rotation.z = -.3; g.add(e); }
  for (const z of [-.13, .13]) { const l = box(.55, .08, .09, m, .78, .05, z); g.add(l); const pw = box(.1, .06, .11, m, 1.06, .04, z); g.add(pw); }
  for (const z of [-.12, .12]) g.add(box(.32, .14, .12, m, -.42, .08, z));
  const tl = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, .5, 5), m); tl.rotation.z = 1.2; tl.position.set(-.82, .18, 0); g.add(tl);
  return g;
}
function hourglass() {
  const g = new THREE.Group(), wood = M(0x8a5a32), glass = new THREE.MeshLambertMaterial({ color: 0xcfe8ff, transparent: true, opacity: .35, flatShading: true });
  g.add(box(.9, .1, .9, wood, 0, .72, 0), box(.9, .1, .9, wood, 0, -.72, 0));
  for (const [x, z] of [[.36, .36], [-.36, .36], [.36, -.36], [-.36, -.36]]) g.add(box(.06, 1.4, .06, wood, x, 0, z));
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(.34, .66, 8), glass); c1.position.y = .34; c1.rotation.x = Math.PI; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(.34, .66, 8), glass); c2.position.y = -.34; g.add(c2);
  const sand = M(0xf0c060, { emissive: 0x5a3800 });
  const s1 = new THREE.Mesh(new THREE.ConeGeometry(.22, .3, 8), sand); s1.position.y = .2; s1.rotation.x = Math.PI; g.add(s1);
  const s2 = new THREE.Mesh(new THREE.ConeGeometry(.26, .28, 8), sand); s2.position.y = -.53; g.add(s2);
  g.userData = { s1, s2 };
  return g;
}
function buildS4() {
  const s = addScene(17.95, 29.2), sc = s.scene;
  s.bg = skyBg(0x120f26, 0x1d1938, 0x2a2442, { midPos: .5, vig: .8, paper: .08 }); sc.add(s.bg.mesh);
  sc.fog = new THREE.Fog(0x1a1630, 6.0, 10.5);
  s.L = lights(sc, { sky: 0x9a90d0, ground: 0x1a1428, hemi: 1.1, dirCol: 0xffe0b0, dirI: 1.6, dir: [8, 4, 2] });
  const floor = new THREE.Mesh(jitter(new THREE.PlaneGeometry(16, 16, 16, 16), .12, 31), M(0x5a5068)); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -2); sc.add(floor);
  const r = rng(32);
  for (let i = 0; i < 12; i++) { const rk = rock(330 + i, .8 + r() * .9, 0x3a3450, 1); rk.position.set(-5 + r() * 2.5, r() * 2.5, -1 - i * 1.2); sc.add(rk); }
  for (let i = 0; i < 8; i++) { const rk = rock(350 + i, .9 + r() * .7, 0x3a3450, 1); rk.position.set(-3 + i * 1.3, 4.2 + r() * .5, -2 - r() * 3); sc.add(rk); }
  // entrance light on the right
  s.door = new THREE.Mesh(new THREE.CircleGeometry(1.6, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a8, fog: false })); s.door.scale.set(.8, 1.2, 1); s.door.position.set(5.6, 1.4, -.4); s.door.rotation.y = -1.25; sc.add(s.door);
  s.doorGlow = glow(0xffd890, 6); s.doorGlow.position.set(5.0, 1.4, -.2); s.doorGlow.material.opacity = .6; s.doorGlow.material.fog = false; sc.add(s.doorGlow);
  s.ptl = new THREE.PointLight(0xffd8a0, 10, 12, 1.2); s.ptl.position.set(4.2, 1.8, .5); sc.add(s.ptl);
  // sleepers: a row that disappears into the dark (no clear count)
  const cols = [0xd8cdb4, 0xa9bfa8, 0xc7a98a, 0x9fb2c8, 0xd2b8a0, 0xb4c4a4, 0xc8b8c8];
  s.sleep = [];
  for (let i = 0; i < 7; i++) { const sl = sleeper(400 + i, cols[i]); sl.position.set(-.3 + (i % 2) * .2, .32, 1.3 - i * 1.0); sc.add(sl); s.sleep.push(sl); }
  s.dog = dog(); s.dog.position.set(3.0, 0, 1.4); s.dog.rotation.y = -.25; s.dog.scale.setScalar(1.1); sc.add(s.dog);
  sc.add(s.camera);
  s.hg = hourglass(); s.hg.position.set(.82, .2, -6); s.hg.scale.setScalar(.3); s.camera.add(s.hg);
  s.hgGlow = glow(0xffd890, 1.4); s.hgGlow.position.set(.82, .2, -6.2); s.hgGlow.material.fog = false; s.camera.add(s.hgGlow);
  s.hg.traverse(o => { if (o.material) o.material.fog = false; });
  // DOM
  s.chip = chip(s.layer, 'Surah Al-Kahfi 18:18', 250);
  s.t1 = title(s.layer, 'Dibalikkan ke <em>kanan</em> &amp; <em>kiri</em>', 310, 72);
  s.t2 = title(s.layer, 'Dibalikkan supaya<br><em>tanah tak memakan jasad</em>', 310, 64);
  s.src = chip(s.layer, 'Ibnu Abbas · dinukil dalam Tafsir Al-Baghawi', 500);
  s.kR = el(s.layer, 'kanan ⟳', 'cloudlab', { background: '#ffc845', color: '#3b2391', fontWeight: 800 });
  s.kL = el(s.layer, '⟲ kiri', 'cloudlab', { background: '#ffc845', color: '#3b2391', fontWeight: 800 });
  s.dk = el(s.layer, '', '', { position: 'absolute', inset: 0, background: '#0d0a24' });
  s.hold = el(s.layer, 'Sekecil itu pun,<br><em>Allah jaga.</em>', 'hold', { top: '780px' });
  s.update = (t) => {
    let roll = 0;
    if (t > 20.5) roll = .55 * eio(p(t, 20.5, 22.0));
    if (t > 22.3) roll = lerp(.55, -.55, eio(p(t, 22.3, 23.6)));
    if (t > 23.6) roll = -.55 * Math.cos((t - 23.6) * 1.1);
    s.sleep.forEach((sl, i) => { sl.rotation.x = roll * (1 - i * .04); sl.children[0].position.y = .02 * Math.sin(t * 1.2 + i); });
    const cyc = t > 23.8 ? .5 + .5 * Math.sin((t - 23.8) * 4.5) : 1;
    const day = new THREE.Color(0xffe2a8), night = new THREE.Color(0x6a7ad8);
    s.door.material.color.copy(night).lerp(day, cyc); s.doorGlow.material.color.copy(night).lerp(day, cyc); s.ptl.color.copy(night).lerp(day, cyc);
    s.ptl.intensity = 6 + 6 * cyc;
    const spin = Math.max(0, t - 18.6);
    s.hg.rotation.z = spin * spin * .6 + spin * 1.5; s.hg.rotation.y = .4;
    s.hg.scale.setScalar(.3 * Math.max(.001, pop(t, 18.4, .5)));
    s.hgGlow.material.opacity = .5 * clamp(pop(t, 18.4, .5));
    const ph = (s.hg.rotation.z / Math.PI) % 1;
    s.hg.userData.s1.scale.setScalar(Math.max(.05, 1 - ph)); s.hg.userData.s2.scale.setScalar(Math.max(.05, ph));
    s.dog.children[s.dog.children.length - 1].rotation.z = 1.2 + Math.sin(t * 2) * .08;
    const k = eio(p(t, 17.95, 29.2));
    s.camera.position.set(lerp(3.0, 2.2, k), lerp(2.9, 2.4, k), lerp(7.2, 6.0, k)); s.camera.lookAt(lerp(-.2, .1, k), .1, -1.2);
    fx(s.chip, vis(t, 18.05, 26.9));
    fx(s.t1, ...rise(t, 19.3, 24.3)); fx(s.t2, ...rise(t, 24.35, 26.9));
    fx(s.src, vis(t, 23.3, 26.9));
    tag(s.kR, V(.7, 1.3, 1.8), s.camera, pop(t, 21.7, .4) * (1 - p(t, 22.35, 22.55)));
    tag(s.kL, V(.7, 1.3, 1.8), s.camera, pop(t, 22.6, .4) * (1 - p(t, 23.8, 24.1)));
    s.dk.style.opacity = vis(t, 26.95, 99, .3) * .9;
    fx(s.hold, vis(t, 27.0, 99, .3), (1 - eo(p(t, 27.0, 27.5))) * 30);
  };
}

// ======================================================================
// Babak 5 — Ayat 19: makanan paling bersih (29.2 – 43.8)
function stall(seed, awnA, awnB, items) {
  const g = new THREE.Group(), wood = M(0x8a5a32), wood2 = M(0x6e4424);
  g.add(box(1.6, .8, .7, wood, 0, .4, 0), box(1.7, .07, .78, wood2, 0, .82, 0));
  for (const x of [-.78, .78]) for (const z of [-.3, .3]) g.add(box(.07, 1.9, .07, wood2, x, .95, z));
  const aw = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? awnA : awnB; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.0), new THREE.MeshLambertMaterial({ map: aw, side: THREE.DoubleSide })); a.position.set(0, 1.95, .2); a.rotation.x = -1.0; g.add(a);
  const r = rng(seed);
  items.forEach((it, i) => {
    const x = -.55 + i * .55;
    if (it === 'bread') for (let j = 0; j < 3; j++) { const b = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.11, 0), .02, seed + j), M(0xd09a5a)); b.scale.set(1.3, .7, 1); b.position.set(x - .1 + j * .1, .92, (r() - .5) * .3); g.add(b); }
    if (it === 'fruit') for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.08, 0), M(j % 2 ? 0xe0503a : 0xf0a030)); b.position.set(x - .1 + (j % 2) * .16, .92 + (j > 1 ? .1 : 0), (j > 1 ? 0 : .1) - .05); g.add(b); }
    if (it === 'pot') { const pt = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, .26, 7), M(0xb0643a)); pt.position.set(x, .98, 0); g.add(pt); }
    if (it === 'pack') { const pk = box(.28, .16, .24, M(0xe8d8b0), x, .94, 0); g.add(pk); g.add(box(.3, .03, .05, M(0x2f9a45), x, 1.0, 0)); g.userData.pack = pk; }
  });
  return g;
}
function oldTown(sc, x0, seed) {
  const r = rng(seed), stone = [0xd8c09a, 0xcdb38a, 0xe2cfa8], g = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const w = 1 + r() * .8, h = 1.2 + r() * 1.6, x = x0 + i * 1.35, z = -3.2 - r() * 1.6;
    const m = M(stone[i % 3]); g.add(box(w, h, 1, m, x, h / 2, z));
    g.add(box(w + .1, .1, 1.1, M(0xb89c74), x, h + .05, z));
    const d = box(.3, .55, .04, M(0x4a3628), x, .28, z + .51); g.add(d);
    for (let k = 0; k < (h > 2 ? 2 : 1); k++) g.add(box(.18, .26, .04, M(0x5a4636), x + (k ? .25 : -.25), h - .45, z + .51));
  }
  // town gate
  const gm = M(0xc8ac80);
  g.add(box(.5, 2.6, .8, gm, x0 - 1.6, 1.3, -1.6), box(.5, 2.6, .8, gm, x0 - .2, 1.3, -1.6), box(1.9, .5, .9, gm, x0 - .9, 2.8, -1.6));
  sc.add(g); return g;
}
function buildS5() {
  const s = addScene(29.2, 43.8), sc = s.scene;
  s.bg = skyBg(0x7ab4ea, 0xd8e6f0, 0xf2dcae, { midPos: .55, vig: .45 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff2dc, ground: 0x8a6a4a, hemi: 1.9, dirCol: 0xffecc8, dirI: 2.5, dir: [-3, 7, 6] });
  const gnd = new THREE.Mesh(jitter(new THREE.PlaneGeometry(40, 14, 40, 10), .1, 41), M(0xcfb98e)); gnd.rotation.x = -Math.PI / 2; gnd.position.set(2, 0, -1); sc.add(gnd);
  const road = new THREE.Mesh(jitter(new THREE.PlaneGeometry(30, 1.5, 30, 2), .02, 42), M(0xe4d4b0)); road.rotation.x = -Math.PI / 2; road.position.set(2, .02, .9); sc.add(road);
  // cave on the hill (left)
  const hill = mound(43, 0x9a8f86, 2.6, 2.2, 2.0); hill.position.set(-6.4, 0, -1.2); sc.add(hill);
  const hcap = mound(44, 0x7aa85a, 2.1, .6, 1.6); hcap.position.set(-6.4, 1.9, -1.3); sc.add(hcap);
  const hole = caveHole(.6, .8); hole.position.set(-5.2, .75, .25); hole.rotation.y = .6; sc.add(hole);
  [[-8.2, -.4], [-4.0, -2.6]].forEach(([x, z], i) => { const pn = pine(45 + i, 1.2); pn.position.set(x, 0, z); sc.add(pn); });
  oldTown(sc, 1.2, 46);
  for (let i = 0; i < 4; i++) { const pl = palm(47 + i, 1.1); pl.position.set(-2.6 + i * 4.2, 0, -2.2); sc.add(pl); }
  s.stalls = [stall(70, '#f6f1e4', '#c0503a', ['bread', 'pot', 'fruit']), stall(71, '#f6f1e4', '#2f9a45', ['fruit', 'pack', 'bread']), stall(72, '#f6f1e4', '#3b6ac0', ['pot', 'bread', 'fruit'])];
  s.stalls.forEach((st, i) => { st.position.set(2.6 + i * 2.0, 0, -.9); sc.add(st); });
  s.pack = s.stalls[1].userData.pack;
  s.packGlow = glow(0xfff0a0, 1.4); sc.add(s.packGlow);
  // the youth: faceless silhouette
  s.ch = makeChar('main'); silhouette(s.ch.root, 0x2e2850, 0x0e0b20); sc.add(s.ch.root);
  s.coins = new THREE.Group();
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .02, 10), M(0xd8dce8, { emissive: 0x3a3e4a })); c.position.set(i * .03, i * .025, 0); c.rotation.x = .6; s.coins.add(c); }
  s.coinGlint = glow(0xffffff, .5); s.coins.add(s.coinGlint); sc.add(s.coins);
  // DOM
  s.chip = chip(s.layer, 'Surah Al-Kahfi 18:19', 250);
  s.t1 = title(s.layer, 'Diutus seorang<br><em>ke bandar</em>', 320, 72);
  s.panel = el(s.layer, '', 'panel', { top: '250px', height: '440px' });
  s.r1 = el(s.panel, `<div class="w ar" style="font-size:78px;min-width:360px"><span class="az">أَزْكَىٰ</span> طَعَامًا</div><div class="d">makanan<br><span class="bs strike"><b>paling bersih</b><i></i></span> <b class="hl green">→ paling halal</b></div>`, 'row', { top: '30px', height: '170px' });
  s.r2 = el(s.panel, `<div class="w ar" style="font-size:78px;min-width:360px">وَلْيَتَلَطَّفْ</div><div class="d">=<br><b class="gold">berlemah lembutlah</b></div>`, 'row', { top: '245px', height: '170px' });
  s.div = el(s.panel, '', '', { position: 'absolute', left: '40px', right: '40px', top: '221px', height: '2px', background: 'rgba(255,255,255,.15)' });
  s.az = s.r1.querySelector('.az'); s.stk = s.r1.querySelector('.bs i'); s.bs = s.r1.querySelector('.bs'); s.hl = s.r1.querySelector('.hl');
  s.src = chip(s.layer, 'Surah Al-Kahfi 18:19 · Tafsir Al-Baghawi', 720);
  s.badge = el(s.layer, 'HALAL', 'badge');
  s.kruk = el(s.layer, 'lapar… kruk~', 'bubble', { fontSize: '30px' });
  s.update = (t) => {
    // youth path
    let x, rotY, pose;
    const hold = { rHand: [-.3, .12, .3], rPole: [-1, -.4, -.4] };
    if (t < 30.0) { x = lerp(-5.0, -4.4, eo(p(t, 29.2, 30.0))); rotY = 1.2; pose = { ...walk(t, .7), ...hold }; }
    else if (t < 33.9) { x = lerp(-4.4, 2.6, p(t, 30.0, 33.9)); rotY = Math.PI / 2; pose = { ...walk(t, 1.35), ...hold }; }
    else if (t < 35.0) { x = 2.6; rotY = lerp(Math.PI / 2, Math.PI * .9, eio(p(t, 33.9, 34.4))); pose = blend(walk(t, 1.35), { ...idle(t), ...hold, neckX: .2, neckY: Math.sin(t * 1.5) * .25 }, eo(p(t, 33.9, 34.3))); }
    else if (t < 36.2) { x = lerp(2.6, 3.85, eio(p(t, 35.0, 36.2))); rotY = lerp(Math.PI * .9, Math.PI / 2, eio(p(t, 35.0, 35.3))) + Math.PI * .4 * eio(p(t, 35.9, 36.2)); pose = { ...walk(t, 1.1), ...hold }; }
    else { x = 3.85; rotY = Math.PI * .78; const reach = eio(p(t, 41.9, 42.6)); pose = blend({ ...idle(t), ...hold, neckX: .25, neckY: -.1 + Math.sin(t * .9) * .1 }, { ...idle(t), ...hold, rHand: [-.12, .55, .62], neckX: .35 }, reach); }
    s.ch.root.position.set(x, 0, .55); s.ch.root.rotation.y = rotY; s.ch.setPose(pose); s.ch.root.updateMatrixWorld(true);
    const hp = new THREE.Vector3(); s.ch.arms.r.hand.getWorldPosition(hp);
    s.coins.position.copy(hp).add(V(0, .08, 0)); s.coinGlint.material.opacity = .4 + .4 * Math.max(0, Math.sin(t * 5));
    // camera follows
    const cx = clamp(x + 1.0, -3.4, 4.75);
    const mk = eio(p(t, 33.4, 34.4));
    s.camera.position.set(cx, lerp(2.3, 3.3, mk), lerp(9.5, 9.9, mk)); s.camera.lookAt(cx, lerp(1.5, 2.6, mk), 0);
    // glowing package + badge
    s.stalls[1].updateMatrixWorld(true);
    const pw = new THREE.Vector3(); s.pack.getWorldPosition(pw);
    const pg = eo(p(t, 38.4, 39.0));
    s.pack.material.emissive.setRGB(.5 * pg, .45 * pg, .2 * pg);
    s.packGlow.position.copy(pw).add(V(0, .1, .2)); s.packGlow.material.opacity = pg * (.7 + .2 * Math.sin(t * 5)); s.packGlow.scale.setScalar(1.2 + pg * .6);
    tag(s.badge, pw.clone().add(V(0, .55, 0)), s.camera, pop(t, 40.28, .45));
    const belly = s.ch.root.localToWorld(V(0, 1.4, .3));
    tag(s.kruk, belly.add(V(-.5, .35, 0)), s.camera, pop(t, 40.95, .4) * (1 - p(t, 42.6, 42.9)), -10);
    // DOM
    fx(s.chip, vis(t, 29.3, 33.75));
    fx(s.t1, ...rise(t, 30.9, 33.75));
    fx(s.panel, ...rise(t, 33.8)); fx(s.r1, ...rise(t, 33.85)); fx(s.r2, ...rise(t, 35.75)); fx(s.div, vis(t, 35.75));
    const azk = t > 34.35;
    s.az.style.color = azk ? (t > 40.2 ? '#6fe08a' : '#ff8a2a') : ''; s.az.style.textShadow = azk ? `0 0 26px ${t > 40.2 ? 'rgba(111,224,138,.8)' : 'rgba(255,138,42,.8)'}` : '';
    s.stk.style.width = (eo(p(t, 39.85, 40.25)) * (s.bs.offsetWidth + 12)) + 'px';
    s.bs.style.opacity = t > 40.3 ? .6 : 1;
    s.hl.style.opacity = clamp((t - 40.2) / .3); s.hl.style.display = t > 40.2 ? 'inline' : 'none';
    fx(s.src, vis(t, 37.05));
  };
}

// ======================================================================
// Babak 6 — Ayat 21: janji Allah benar (43.8 – 51.0)
const AY21 = [['لِيَعْلَمُوٓا۟', 'أَنَّ', 'وَعْدَ', 'ٱللَّهِ', 'حَقٌّ'], ['وَأَنَّ', 'ٱلسَّاعَةَ', 'لَا', 'رَيْبَ', 'فِيهَا']];
function buildS6() {
  const s = addScene(43.8, 51.0), sc = s.scene;
  s.bg = skyBg(0x0d1236, 0x1f2560, 0x3a2f6c, { midPos: .45, vig: .7, paper: .1 }); sc.add(s.bg.mesh);
  s.L = lights(sc, { sky: 0xc8c0ff, ground: 0x2a2040, hemi: 1.0, dirCol: 0xd8d0ff, dirI: 1.1, dir: [-3, 6, 6] });
  s.stars = stars(sc, 30, 61); s.stars.forEach(m => m.position.y += 3);
  const gnd = new THREE.Mesh(jitter(new THREE.PlaneGeometry(30, 14, 20, 8), .1, 62), M(0x2e2a52)); gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, 0, 0); sc.add(gnd);
  // town with windows
  const r = rng(63); s.wins = [];
  const houseM = [M(0x4a4080), M(0x3e3670), M(0x564a8a)], roofM = M(0x2c2556), winOff = 0x2a2440;
  for (let i = 0; i < 11; i++) {
    const w = .9 + r() * .5, h = .9 + r() * 1.4, x = -6.2 + i * 1.25 + r() * .2, z = -3.0 - (i % 2) * .9;
    sc.add(box(w, h, .9, houseM[i % 3], x, h / 2, z));
    const rf = hip(w + .2, .45, 1.1, roofM); rf.position.set(x, h, z); sc.add(rf);
    const nw = h > 1.6 ? 2 : 1;
    for (let k = 0; k < nw; k++) for (const sx of [-1, 1]) {
      const wm = new THREE.MeshLambertMaterial({ color: 0x1a1630, emissive: winOff, flatShading: true });
      const wb = box(.2, .24, .04, wm, x + sx * w * .24, .45 + k * .6, z + .46); sc.add(wb);
      s.wins.push({ m: wm, x, at: 0 });
    }
  }
  s.wins.sort((a, b) => Math.abs(a.x) - Math.abs(b.x));
  s.wins.forEach((w, i) => { w.at = 46.3 + i * (3.4 / s.wins.length); });
  s.winGlows = s.wins.map(() => { const g = glow(0xffd070, .7); g.material.opacity = 0; sc.add(g); return g; });
  // crowd silhouettes
  const crowdM = M(0x1a1638, { emissive: 0x08061a });
  for (let i = 0; i < 16; i++) {
    const pp = new THREE.Group(), hgt = .55 + r() * .2;
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, hgt, 7), crowdM); bd.position.y = hgt / 2; pp.add(bd);
    const hd = new THREE.Mesh(new THREE.IcosahedronGeometry(.11, 1), crowdM); hd.position.y = hgt + .12; pp.add(hd);
    pp.position.set(-4.4 + i * .58 + r() * .2, 0, -1.3 + r() * .6); sc.add(pp);
  }
  // kitab on a rehal
  s.book = new THREE.Group();
  const wood = M(0x9a6a3c);
  for (const sd of [1, -1]) { const pl = box(1.5, .06, .5, wood, 0, .38, 0); pl.rotation.z = sd * .55; s.book.add(pl); }
  const cov = M(0x2e6b3f), pgM = M(0xfff6e0, { emissive: 0x3a3020 });
  for (const sd of [1, -1]) { const h = new THREE.Group(); h.position.y = .72; h.rotation.z = -sd * .18; h.add(box(.72, .04, 1.0, cov, sd * .36, 0, 0), box(.68, .06, .94, pgM, sd * .34, .04, 0)); s.book.add(h); }
  s.book.position.set(0, 0, 2.2); s.book.rotation.x = .25; sc.add(s.book);
  s.bookGlow = glow(0xffe8a0, 3); s.bookGlow.position.set(0, 1.1, 2.3); sc.add(s.bookGlow);
  s.pages = [];
  for (let i = 0; i < 7; i++) { const pg = new THREE.Mesh(new THREE.PlaneGeometry(.55, .75), new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, side: THREE.DoubleSide, depthWrite: false })); sc.add(pg); s.pages.push({ m: pg, at: 45.1 + i * .3, sx: (i % 2 ? 1 : -1) * (.2 + i * .1) }); }
  s.parts = s.wins.map((w, i) => { const g = glow(0xfff0b0, .35); g.material.opacity = 0; sc.add(g); return g; });
  s.camera.position.set(0, 2.4, 9.2); s.camera.lookAt(0, 2.2, 0);
  // DOM
  s.chip = chip(s.layer, 'Surah Al-Kahfi 18:21', 250);
  s.spans = arLines(s.layer, AY21, 320, 120, 80);
  s.tr = el(s.layer, '<span class="a">Janji Allah benar</span> · <span class="b">Kiamat pasti datang</span>', 'trans', { top: '590px', fontSize: '42px', fontWeight: 700, color: '#fff' });
  s.ta = s.tr.querySelector('.a'); s.tb = s.tr.querySelector('.b');
  s.burst = el(s.layer, '', '', { position: 'absolute', left: '540px', top: '1180px', width: '10px', height: '10px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,240,200,.6) 0%, rgba(255,210,140,.25) 45%, rgba(255,200,120,0) 70%)', mixBlendMode: 'screen' });
  s.burst.dataset.base = 'translate(-50%,-50%)';
  const rev = [44.0, 44.15, 44.3, 44.45, 44.6, 44.8, 44.95, 45.1, 45.25, 45.4];
  s.update = (t) => {
    for (const m of s.stars) m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0);
    karaoke(s.spans, t, rev, [[2, 4, 47.95, 48.95], [6, 9, 49.3, 51]], []);
    fx(s.chip, vis(t, 43.9));
    s.tr.style.opacity = vis(t, 47.9);
    s.ta.style.opacity = clamp((t - 47.9) / .3); s.tb.style.opacity = clamp((t - 49.25) / .3);
    s.ta.style.color = t < 49.25 ? '#ffc845' : ''; s.tb.style.color = t >= 49.25 ? '#ffc845' : '';
    const bp = new THREE.Vector3(0, 1.0, 2.3);
    s.bookGlow.material.opacity = .4 + .4 * eo(p(t, 45.0, 45.6)) + .1 * Math.sin(t * 4); s.bookGlow.scale.setScalar(2.6 + eo(p(t, 45, 46)) * 1.4);
    for (const P of s.pages) {
      const k = p(t, P.at, P.at + 1.1);
      P.m.visible = k > 0 && k < 1;
      P.m.position.set(P.sx * eo(k), 1.0 + eo(k) * 1.6, 2.3 - k * .6);
      P.m.rotation.set(-.6 + k * 1.2, k * 2.5 * Math.sign(P.sx), k * .8);
      P.m.material.opacity = (1 - k) * clamp(k * 6);
      P.m.scale.setScalar(1 - k * .6);
    }
    s.wins.forEach((w, i) => {
      const on = eo(p(t, w.at, w.at + .35));
      w.m.emissive.setRGB(.05 + .95 * on, .04 + .7 * on, .1 + .15 * on);
      s.winGlows[i].material.opacity = on * .6;
    });
    fx(s.burst, vis(t, 49.2, 99, .4) * (1 - .4 * p(t, 50, 51)));
    const bs = eo(p(t, 49.2, 50.8)) * 2400; s.burst.style.width = s.burst.style.height = bs + 'px';
    s.L.hemi.intensity = 1.0 + .6 * eo(p(t, 47, 50.5));
    const k = eio(p(t, 43.8, 51));
    s.camera.position.set(Math.sin(t * .3) * .2, 2.4 + k * .2, 9.2 - k * .8); s.camera.lookAt(0, 2.25, 0);
  };
  // place window glows + particle flights (positions fixed per window)
  s.postBuild = () => {
    sc.traverse(o => { if (o.isMesh && s.wins.some(w => w.m === o.material)) { const w = s.wins.find(w => w.m === o.material); w.pos = o.position.clone(); } });
    s.wins.forEach((w, j) => { s.winGlows[j].position.copy(w.pos).add(V(0, 0, .1)); });
    const old = s.update;
    s.update = (t) => {
      old(t);
      s.wins.forEach((w, j) => {
        const k = p(t, w.at - 1.1, w.at), g = s.parts[j];
        g.visible = k > 0 && k < 1;
        const a = V(0, 1.1, 2.3), b = w.pos.clone().add(V(0, 0, .1)), c = V((a.x + b.x) / 2 + (j % 2 ? .6 : -.6), Math.max(a.y, b.y) + 1.6, 1.2);
        g.position.copy(bez(a, c, b)(eio(k))); g.material.opacity = Math.sin(k * Math.PI) * .95; g.scale.setScalar(.35 + .15 * Math.sin(k * 9));
      });
    };
  };
}

// ======================================================================
// Babak 7 — Refleksi: gerai makan moden (51.0 – 58.2)
function buildS7() {
  const s = addScene(51.0, 58.2), sc = s.scene;
  s.bg = skyBg(0x3a4a8a, 0xe8a07a, 0xf6d0a0, { midPos: .5, vig: .55 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff0dc, ground: 0x7a6050, hemi: 1.9, dirCol: 0xffe0b8, dirI: 2.4, dir: [-4, 7, 6] });
  const tiles = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c9c2b8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8a096'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(4, 3);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshLambertMaterial({ map: tiles })); fl.rotation.x = -Math.PI / 2; fl.position.z = 0; sc.add(fl);
  // stall
  const st = new THREE.Group();
  st.add(box(3.4, 2.8, .2, M(0xf4efe6), 0, 1.4, -1.6));
  const menu = canvasTex(512, 300, (g, w, h) => {
    g.fillStyle = '#23403a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c068'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#ffe6a0'; g.font = '800 54px Poppins'; g.textAlign = 'center'; g.fillText('MENU', w / 2, 70);
    g.font = '600 38px Poppins'; g.fillStyle = '#fff'; ['Nasi Lemak', 'Mee Goreng', 'Teh Tarik'].forEach((m, i) => g.fillText(m, w / 2, 135 + i * 52));
  });
  const mb = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .88), new THREE.MeshLambertMaterial({ map: menu })); mb.position.set(.5, 2.05, -1.48); st.add(mb);
  st.add(box(3.2, 1.0, .8, M(0x2f8a7a), 0, .5, -.3), box(3.3, .08, .9, M(0xf4efe6), 0, 1.04, -.3));
  const aw = canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#d94a3a'; c.fillRect(i * w / 10, 0, w / 10 + 1, h); } });
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.1), new THREE.MeshLambertMaterial({ map: aw, side: THREE.DoubleSide })); awn.position.set(0, 2.95, -.95); awn.rotation.x = -1.05; st.add(awn);
  for (let i = 0; i < 4; i++) st.add(box(.34, .2, .28, M(0xf2e6c8), -1.3 + i * .36, 1.18, -.25));
  st.position.set(-.9, 0, -.4); sc.add(st);
  // package with halal mark
  const ptex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d94a3a'; g.fillRect(0, 0, w, 50);
    g.fillStyle = '#1f9a4a'; g.beginPath(); g.arc(w / 2, 150, 70, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, 150, 58, 0, 7); g.stroke();
    g.fillStyle = '#fff'; g.font = '800 34px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HALAL', w / 2, 152);
  });
  const pm = M(0xf6efe0);
  s.pkg = new THREE.Mesh(new THREE.BoxGeometry(.38, .26, .3), [pm, pm, pm, pm, new THREE.MeshLambertMaterial({ map: ptex }), pm]); sc.add(s.pkg);
  s.vendor = makeChar('vendor'); s.vendor.root.position.set(-1.6, 0, -1.0); s.vendor.root.rotation.y = .55; sc.add(s.vendor.root);
  s.ch = makeChar('main'); s.ch.root.position.set(.95, 0, .75); s.ch.root.rotation.y = -1.0; sc.add(s.ch.root);
  s.lamp = lamp(9); s.lamp.scale.setScalar(.42); sc.add(s.lamp);
  s.lampGlow = glow(0xffc060, 3.2); sc.add(s.lampGlow);
  s.camera.position.set(.3, 2.4, 8.0); s.camera.lookAt(.1, 1.75, 0);
  // DOM
  s.t0 = title(s.layer, 'Bila kita <em>pilih iman</em>…', 300, 72);
  s.t1 = title(s.layer, 'Hari ni:<br><em>rezeki halal</em> + <em>berlemah lembut</em>', 290, 64);
  s.lab = el(s.layer, 'iman', 'cloudlab', { background: '#ffc845', color: '#3b2391', fontWeight: 800 });
  s.badge = el(s.layer, 'HALAL', 'badge');
  s.thx = el(s.layer, 'Terima kasih, bang!', 'bubble');
  s.thx2 = el(s.layer, 'Sama-sama!', 'bubble', { fontSize: '28px' });
  s.dk = el(s.layer, '', '', { position: 'absolute', inset: 0, background: '#120c2e' });
  s.hold = el(s.layer, 'Allah jaga<br><em>selebihnya.</em>', 'hold', { top: '790px', fontSize: '120px' });
  s.update = (t) => {
    const look = eo(p(t, 54.8, 55.4)) * (1 - eo(p(t, 56.3, 56.8)));
    const thank = eo(p(t, 56.4, 56.9));
    const base = idle(t);
    let pose = blend(base, { ...base, lHand: [.13, .5, .5], rHand: [-.13, .5, .5], lPole: [1, -1, -.3], rPole: [-1, -1, -.3], neckX: .3 }, look);
    pose = blend(pose, { ...base, lHand: [.3, .15, .4], lPole: [1, -.6, -.3], rHand: [-.06, .58, .28], rPole: [-1, -.6, -.2], spineX: .12 + .06 * Math.sin(clamp(p(t, 56.9, 57.6)) * Math.PI), neckX: .25 }, thank);
    s.ch.setPose(pose); s.ch.root.rotation.y = -1.0; s.ch.root.updateMatrixWorld(true);
    const lh = new THREE.Vector3(), rh = new THREE.Vector3(); s.ch.arms.l.hand.getWorldPosition(lh); s.ch.arms.r.hand.getWorldPosition(rh);
    const onCounter = V(-.2, 1.2, -.55);
    const held = t < 54.6 ? 0 : 1;
    const hand = look > .01 || thank < .01 ? lh.clone().lerp(rh, .5 * (1 - thank)) : lh.clone();
    s.pkg.position.copy(held ? hand.add(V(0, .12, .05)) : onCounter);
    s.pkg.rotation.set(0, held ? -1.0 + .9 * look : 0, 0);
    const nod = Math.max(0, Math.sin(clamp(p(t, 57.2, 57.8)) * Math.PI)) * .2;
    s.vendor.setPose({ ...idle(t, 2), neckX: nod, lHand: [.42, .2, .3], rHand: [-.42, .2, .3] });
    // lamp of iman floats at his side, burning bright
    const lp = V(1.75, 1.95 + Math.sin(t * 1.6) * .06, .9);
    s.lamp.position.copy(lp); s.lamp.rotation.y = -.5; setLamp(s.lamp, 1, t, 2.6, 6);
    s.lampGlow.position.copy(lp).add(V(.15, .3, .2)); s.lampGlow.material.opacity = .55 + .05 * Math.sin(t * 7); s.lampGlow.scale.setScalar(3.4);
    tag(s.lab, lp.clone().add(V(.1, -.3, .1)), s.camera, vis(t, 51.3));
    tag(s.badge, s.pkg.position.clone().add(V(0, .45, 0)), s.camera, pop(t, 55.95, .45) * (1 - p(t, 56.6, 56.9)));
    tag(s.thx, s.ch.head.getWorldPosition(new THREE.Vector3()).add(V(-.4, .7, 0)), s.camera, pop(t, 56.65, .4));
    tag(s.thx2, s.vendor.head.getWorldPosition(new THREE.Vector3()).add(V(.35, .75, 0)), s.camera, pop(t, 57.45, .4));
    const k = eio(p(t, 51, 58.2));
    s.camera.position.set(lerp(.5, .2, k), lerp(2.3, 2.2, k), lerp(11.2, 10.2, k)); s.camera.lookAt(lerp(.2, .1, k), 1.45, 0);
    fx(s.t0, ...rise(t, 51.15, 52.5));
    fx(s.t1, ...rise(t, 54.4));
    s.dk.style.opacity = vis(t, 52.5, 54.25, .25, .3) * .92;
    fx(s.hold, vis(t, 52.6, 54.25, .3, .3), (1 - eo(p(t, 52.6, 53.1))) * 30);
  };
}

// ======================================================================
// Babak 8a — Ilmu yang terus mengalir (58.2 – 62.3)
function buildS8a() {
  const s = addScene(58.2, 62.3), sc = s.scene;
  s.bg = imageBg(T.bg916, { focus: [.5, .5], vig: .5, sat: 1.05 }); sc.add(s.bg.mesh);
  s.parts = [];
  const r = rng(91);
  for (let i = 0; i < 40; i++) { const g = glow(i % 2 ? 0xfff0a0 : 0xa8ffb8, .35 + r() * .35); g.userData.ph = r(); g.userData.off = (r() - .5) * .6; sc.add(g); s.parts.push(g); }
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  s.t = title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 290, 58);
  s.update = (t) => {
    const k = eio(p(t, 58.2, 62.3));
    s.bg.u.zoom.value = 1 + .22 * k; s.bg.u.focus.value.set(.5, lerp(.42, .55, k));
    for (const g of s.parts) {
      const ph = (g.userData.ph + (t - 58.2) * .28) % 1;
      const y = lerp(-6.5, .3, ph), x = Math.sin(ph * 7 + g.userData.ph * 3) * (1 - ph) * 1.4 + g.userData.off * (1 - ph);
      g.position.set(x, y, 1);
      g.material.opacity = Math.sin(ph * Math.PI) * vis(t, 58.3, 99, .5);
    }
    fx(s.t, ...rise(t, 58.4));
  };
}

// ======================================================================
// Babak 8b — Infaq RM1 + QR (62.3 – end)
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
function buildS8b() {
  const T0 = 62.3;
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
    const d0 = T0 + 1.3, d1 = T0 + 1.62;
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
    const C0 = 65.0, cta = vis(t, C0, 999, .45);
    fx(s.t, rise(t, T0 + .15, C0 + .05)[0], rise(t, T0 + .15)[1]);
    s.dim.style.opacity = cta;
    fx(s.ctaT, ...rise(t, C0 + .1));
    fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60);
    fx(s.acct, ...rise(t, C0 + .6));
    fx(s.end, ...rise(t, 66.35));
  };
}

// ======================================================================
// captions + transitions
const capEl = document.getElementById('cap');
const CAP_OFF = [[5.75, 11.05], [26.95, 29.25], [52.5, 54.25], [64.95, 999]];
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
export const WIPES = [3.15, 11.2, 17.95, 29.2, 43.8, 51.0, 62.3];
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
  fade.style.opacity = Math.max(1 - p(t, 0, .35), (1 - Math.abs(t - 58.2) / .3) * (t > 57.9 && t < 58.5 ? 1 : 0), p(t, DURATION - .6, DURATION));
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
  buildS1(); buildS2(); buildS3(); buildS4(); buildS5(); buildS6(); buildS7(); buildS8a(); buildS8b();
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
