// "Bersama kesulitan ada kemudahan" — EP1 Masjid Saujana Impian
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, pop, vis, rng, M, jitter, camera, lights, glow, canvasTex, imgPlane,
  skyBg, imageBg, island, tree, pine, palm, rock, cloud, lamp, setLamp, hip, box, rain, project, el, fx, rise, v3 } from './lib.js';
import { CAPTIONS } from './captions.js';
import { makeChar, blend, idle, walk, SIT_PENSIVE, READ, PRESENT, DOA, HOLD_UMB, STAND } from './char.js';

export const DURATION = 101.5;
const A = '../assets/img/';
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

function stool(h = .42) {
  const g = new THREE.Group(), w = M(0x9a6a3c), w2 = M(0x7a4e2a);
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(.34, .32, .08, 9), w); seat.position.y = h; g.add(seat);
  for (const [x, z] of [[.2, .2], [-.2, .2], [.2, -.2], [-.2, -.2]]) g.add(box(.06, h, .06, w2, x, h / 2, z));
  return g;
}
function kampungHouse(seed = 1, roofCol = 0xa8443a) {
  const g = new THREE.Group(), wall = M(0xb27a48), dark = M(0x6e4424), roof = M(roofCol), win = M(0xffd98a, { emissive: 0x4a3000 });
  for (const x of [-.8, 0, .8]) for (const z of [-.55, .55]) g.add(box(.1, .65, .1, dark, x, .32, z));
  g.add(box(2.0, .1, 1.4, dark, 0, .68, 0));
  g.add(box(1.8, .95, 1.2, wall, 0, 1.2, 0));
  for (const x of [-.5, .5]) g.add(box(.36, .42, .04, win, x, 1.25, .61));
  g.add(box(.32, .62, .04, dark, 0, 1.05, .61));
  const r = hip(2.4, .9, 1.7, roof); r.position.y = 1.67; g.add(r);
  const tip = box(.08, .35, .08, M(0xe8c068), 0, 2.6, 0); g.add(tip);
  for (let i = 0; i < 3; i++) g.add(box(.5, .05, .18, dark, 0, .55 - i * .18, .8 + i * .16));
  return g;
}
function umbrellaModel() {
  const g = new THREE.Group();
  const stripes = canvasTex(1024, 64, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f6f1e4' : '#2f9a45'; c.fillRect(i * w / 12, 0, w / 12 + 1, h); } });
  const prof = [[0, 0], [.2, -.04], [.45, -.13], [.72, -.27], [.98, -.43], [1.2, -.6]].map(([x, y]) => new THREE.Vector2(x, y));
  const canopy = new THREE.Group(); canopy.position.y = 1.85; g.add(canopy);
  const cm = new THREE.Mesh(new THREE.LatheGeometry(prof, 12), new THREE.MeshLambertMaterial({ map: stripes, side: THREE.DoubleSide, flatShading: true }));
  canopy.add(cm);
  const tipM = M(0x3a2a1a);
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2; const tp = new THREE.Mesh(new THREE.ConeGeometry(.03, .09, 5), tipM); tp.position.set(Math.sin(a) * 1.2, -.63, Math.cos(a) * 1.2); canopy.add(tp); }
  const fin = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .22, 6), tipM); fin.position.y = .1; canopy.add(fin);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.95, 6), M(0x8a8a90)); shaft.position.y = .9; g.add(shaft);
  const hm = M(0x7a4a26);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .3, 7), hm); grip.position.y = -.05; g.add(grip);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(.11, .045, 6, 10, Math.PI), hm); hook.position.set(-.11, -.2, 0); hook.rotation.z = Math.PI; g.add(hook);
  g.userData.canopy = canopy;
  return g;
}

// ======================================================================
// Babak 1 — Hook (0 – 5.4)
function buildS1() {
  const s = addScene(0, 5.4), sc = s.scene;
  s.bg = imageBg(T.bgRiver, { sat: .35, bright: .5, tint: [.78, .86, 1.12], focus: [.5, .45], vig: .9 });
  sc.add(s.bg.mesh);
  lights(sc, { sky: 0xaab4d0, ground: 0x3a3a48, hemi: 1.6, dirCol: 0xc8d4ff, dirI: 1.6, dir: [-3, 6, 6] });
  const isl = island(2.3, { grass: 0x6f8f62, dirt: 0x6e5440, seed: 4 }); isl.position.y = -2.2; sc.add(isl);
  const t1 = tree(5, .95, 0x4f7f52); t1.position.set(-1.6, -2.2, -.6); sc.add(t1);
  const r1 = rock(9, .28); r1.position.set(1.45, -2.05, .6); sc.add(r1);
  s.ch = makeChar('main'); s.ch.root.position.set(0, -2.2, .35); s.ch.root.rotation.y = .3; sc.add(s.ch.root);
  const st = stool(); st.position.set(0, -2.2, .35); sc.add(st);
  s.clouds = [];
  const cp = [[-1.15, .75, .7], [1.15, 1.0, .5], [-.5, 1.75, .2], [.75, 2.05, .1]];
  const ct = [.74, 1.52, 2.36, 3.38], names = ['kerja', 'duit', 'keluarga', 'kesihatan'];
  cp.forEach((pos, i) => {
    const c = cloud(11 + i * 3, 0x7d8296); c.position.set(...pos); sc.add(c);
    const lab = el(s.layer, names[i], 'cloudlab');
    s.clouds.push({ c, lab, t: ct[i], pos: new THREE.Vector3(...pos) });
  });
  s.rain = rain(700, [-4, 4, -3.5, 5.5, -1, 2.5], 7, { opacity: .45 }); sc.add(s.rain);
  s.title = title(s.layer, 'Ujian datang<br><em>bertubi&#8209;tubi?</em>', 300);
  s.update = (t) => {
    const k = eio(p(t, 0, 5.4));
    s.camera.position.set(0, lerp(.5, .05, k), lerp(13.2, 10.4, k)); s.camera.lookAt(0, lerp(.35, 0, k), 0);
    s.bg.u.zoom.value = 1 + .06 * k;
    for (const c of s.clouds) {
      const a = pop(t, c.t, .5), bob = Math.sin(t * 1.6 + c.t * 3) * .06;
      c.c.scale.setScalar(Math.max(.001, a)); c.c.position.y = c.pos.y + bob;
      const [x, y] = project(new THREE.Vector3(c.pos.x, c.pos.y + bob - .62, c.pos.z + .4), s.camera);
      c.lab.style.left = x + 'px'; c.lab.style.top = y + 'px'; c.lab.style.opacity = clamp((t - c.t - .15) / .25);
    }
    const sigh = Math.max(0, Math.sin(clamp(p(t, 3.3, 4.6)) * Math.PI));
    s.ch.setPose({ ...SIT_PENSIVE, spineX: .3 + .025 * Math.sin(t * 1.4) + sigh * .08, neckZ: .16 + .03 * Math.sin(t * .9), neckX: .12 + sigh * .1, lHand: [.24, .1 - sigh * .04, .5] });
    s.rain.material.opacity = .45 * p(t, .2, 1.2);
    s.rain.userData.update(t);
    fx(s.title, ...rise(t, .25));
  };
}

// ======================================================================
// Babak 2 + 3 — Ayat & persoalan (5.4 – 19.5)
const AYAT = [
  { ar: ['فَإِنَّ', 'مَعَ', 'ٱلْعُسْرِ', 'يُسْرًا'], end: '٥', t: [9.70, 10.66, 11.24, 11.88, 13.1], tr: 'Maka sesungguhnya bersama kesulitan ada kemudahan.' },
  { ar: ['إِنَّ', 'مَعَ', 'ٱلْعُسْرِ', 'يُسْرًا'], end: '٦', t: [13.66, 14.44, 15.16, 15.80, 17.05], tr: 'Sesungguhnya bersama kesulitan ada kemudahan.' },
];
function buildS2() {
  const s = addScene(5.4, 19.5), sc = s.scene;
  s.bg = skyBg(0x16245c, 0x111d4d, 0x0a1233, { paper: .22, noise: .03, vig: .9, midPos: .5 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xc8d0ff, ground: 0x223, hemi: 1.6, dirI: 2.2 });
  // floating low-poly stars
  const r = rng(21); s.stars = [];
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(.05 + r() * .1, 0), M(i % 3 ? 0xffc845 : 0x7fd7c4, { emissive: i % 3 ? 0x7a5200 : 0x1f6a5a }));
    m.position.set((r() - .5) * 8, (r() - .5) * 13, -2 - r() * 5); m.userData.sp = .1 + r() * .2; m.userData.y0 = m.position.y;
    sc.add(m); s.stars.push(m);
  }
  // intro: reader on a little island
  s.intro = new THREE.Group();
  const isl = island(1.5, { seed: 12, grass: 0x6fb35a }); s.intro.add(isl);
  s.ch = makeChar('main'); s.ch.root.scale.setScalar(.92); s.ch.root.position.z = .1; s.intro.add(s.ch.root);
  const bk = new THREE.Group(); bk.position.set(0, .45, .5); bk.rotation.x = -1.0;
  const cov = M(0x2e6b3f), pgM = M(0xfff6e0);
  for (const sd of [1, -1]) { const h = new THREE.Group(); h.rotation.z = -sd * .28; const c = box(.27, .025, .36, cov, sd * .135, 0, 0); const pg = box(.25, .03, .33, pgM, sd * .125, .02, 0); h.add(c, pg); bk.add(h); }
  s.ch.spine.add(bk);
  const pl = palm(3, .8); pl.position.set(-1.05, 0, -.3); s.intro.add(pl);
  s.intro.position.set(0, -2.9, 0); sc.add(s.intro);
  s.introGlow = glow(0xffd77a, 5); s.introGlow.position.set(0, -1.4, -1); s.introGlow.material.opacity = .35; sc.add(s.introGlow);
  // 3D question mark
  const q = new THREE.Group(), qm = M(0xffb43a, { emissive: 0x6a3300 });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(.55, .17, 5, 10, Math.PI * 1.36), qm); arc.rotation.z = -1.4; arc.position.y = .75;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .42, 6), qm); stem.position.set(.09, .02, 0);
  const dot = new THREE.Mesh(new THREE.IcosahedronGeometry(.21, 0), qm); dot.position.set(.09, -.5, 0);
  q.add(arc, stem, dot); q.position.set(0, -1.2, 1); sc.add(q); s.q = q;
  s.qGlow = glow(0xff9a2a, 4); s.qGlow.position.set(0, -1.7, .5); sc.add(s.qGlow);
  s.camera.position.set(0, 0, 12); s.camera.lookAt(0, 0, 0);

  // DOM
  s.big = el(s.layer, '<div style="font-size:40px;font-weight:600;color:#9fe3b7;letter-spacing:3px">ALLAH BERFIRMAN</div>Surah Al-Insyirah<div style="font-size:46px;color:#ffc845">ayat 5 &amp; 6</div>', 'title', { top: '330px', fontSize: '92px' });
  s.chip = chip(s.layer, 'Surah Al-Insyirah 94:5-6', 300);
  s.lines = AYAT.map((a, i) => {
    const line = el(s.layer, '', 'arline ar', { top: (470 + i * 330) + 'px' });
    const spans = a.ar.map(w => el(line, w, ''));
    const end = el(line, '\uFD3F' + a.end + '\uFD3E', '', { color: '#9fe3b7', fontSize: '66px' });
    spans.forEach(sp => sp.style.display = 'inline-block'); end.style.display = 'inline-block';
    const tr = el(s.layer, a.tr, 'trans', { top: (680 + i * 330) + 'px' });
    return { line, spans, end, tr, a };
  });
  s.qtitle = title(s.layer, 'Kenapa diulang <em>2</em> kali?', 290);
  s.x2 = el(s.layer, '×2', '', { position: 'absolute', left: '40px', top: '640px', width: '120px', height: '120px', borderRadius: '60px', background: '#ffc845', color: '#2a1a5a', fontWeight: 800, fontSize: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(255,200,69,.5)' });
  s.update = (t) => {
    for (const m of s.stars) { m.rotation.set(t * m.userData.sp * 3, t * m.userData.sp * 4, 0); m.position.y = m.userData.y0 + Math.sin(t * .3 + m.userData.y0) * .2; }
    // intro reader
    const out = eio(p(t, 9.2, 9.9));
    s.intro.position.y = -2.9 - out * 4; s.intro.rotation.y = Math.sin(t * .5) * .08;
    s.introGlow.material.opacity = .35 * (1 - out) * vis(t, 5.4, 99, .6);
    s.ch.setPose({ ...READ, neckX: .32 + .04 * Math.sin(t * 1.3), spineX: .05 + .01 * Math.sin(t * 1.8) });
    fx(s.big, ...rise(t, 5.6, 9.45));
    fx(s.chip, vis(t, 9.4, 17.45));
    // ayat lines: word-by-word reveal + karaoke highlight
    const merge = eio(p(t, 17.3, 17.95));
    s.lines.forEach((L, i) => {
      const lineVis = vis(t, L.a.t[0] - .1, 19.6);
      L.line.style.opacity = lineVis;
      L.spans.forEach((sp, j) => {
        const a = L.a.t[j], b = L.a.t[j + 1];
        const shown = clamp((t - a + .12) / .3), active = t >= a - .05 && t < b - .05;
        sp.style.opacity = shown;
        sp.style.color = active ? '#ffc845' : '#ffffff';
        sp.style.textShadow = active ? '0 0 30px rgba(255,200,69,.85)' : '0 0 0 transparent';
        sp.style.transform = `translateY(${(1 - eo(clamp((t - a + .12) / .4))) * 26}px) scale(${active ? 1.08 : 1})`;
      });
      L.end.style.opacity = clamp((t - L.a.t[3] - .3) / .4);
      // merge: line 1 moves down, line 2 moves up — they overlap
      const dy = (i === 0 ? 90 : -60) * merge;
      L.line.style.transform = `translateY(${dy}px) scale(${1 - .12 * merge})`;
      L.line.style.opacity = lineVis;
      fx(L.tr, vis(t, L.a.t[0] + .2, 17.4) * (1 - merge), (1 - eo(p(t, L.a.t[0] + .2, L.a.t[0] + .7))) * 20);
    });
    const qa = pop(t, 17.9, .55);
    s.q.scale.setScalar(Math.max(.001, qa * 1.3)); s.q.rotation.y = Math.sin(t * 2.2) * .35; s.q.position.y = -1.7 + Math.sin(t * 3) * .06;
    s.qGlow.material.opacity = qa * .6; s.qGlow.scale.setScalar(4.5 * qa);
    fx(s.qtitle, ...rise(t, 17.45));
    fx(s.x2, vis(t, 17.7), 0, Math.max(.001, pop(t, 17.7, .5)));
  };
}

// ======================================================================
// Babak 4 — Alif lam (19.5 – 42.4)
function buildS4() {
  const s = addScene(19.5, 42.4), sc = s.scene;
  s.bg = skyBg(0x241a5a, 0x6a4a9e, 0xf0a77c, { midPos: .55, vig: .6 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xffe3c8, ground: 0x4a3a5a, hemi: 1.7, dirCol: 0xffe0b8, dirI: 2.6, dir: [-4, 6, 6] });
  const isl = island(3.4, { seed: 31, h: 1.2 }); sc.add(isl);
  [[-2.4, -1.6, 0x58a84c], [2.5, -1.4, 0x4d9a46]].forEach(([x, z, c], i) => { const tr = tree(40 + i, 1.1, c); tr.position.set(x, 0, z); sc.add(tr); });
  const pl = palm(7, 1.15); pl.position.set(-2.0, 0, -2.4); sc.add(pl);
  for (let i = 0; i < 5; i++) { const g = rock(60 + i, .12 + (i % 3) * .05, 0x9a96a6); g.position.set(-2.6 + i * 1.3, .05, 1.6 - (i % 2) * .5); sc.add(g); }
  // presenter behind a lectern
  s.pres = new THREE.Group();
  s.ust = makeChar('ustaz'); s.ust.root.position.set(-.4, 0, .2); s.ust.root.scale.setScalar(.9); s.pres.add(s.ust.root);
  const wood = M(0x8a5a32), wood2 = M(0x6e4424);
  s.pres.add(box(.75, .95, .5, wood, .6, .48, .45), box(.9, .1, .62, wood2, .6, .98, .45));
  const book = box(.6, .05, .42, M(0x2e6b3f), .6, 1.07, .45); book.rotation.x = -.3; s.pres.add(book);
  sc.add(s.pres);
  // rock = kesulitan
  s.rock = rock(77, .95, 0x8b8696, 1); s.rock.position.set(0, .8, 0); sc.add(s.rock);
  s.rockGlow = glow(0xff8a2a, 4.2); s.rockGlow.position.set(0, .9, -.6); sc.add(s.rockGlow);
  // lamps = kemudahan
  s.l1 = lamp(1); s.l1.position.set(-1.75, .02, .9); s.l1.scale.setScalar(1.15); sc.add(s.l1);
  s.l2 = lamp(2); s.l2.position.set(1.75, .02, .9); s.l2.rotation.y = Math.PI; s.l2.scale.setScalar(1.15); sc.add(s.l2);

  // DOM
  s.t1 = title(s.layer, 'Kenapa diulang?<br><span style="font-size:52px;font-weight:600">Jawapan para mufassir</span>', 290);
  s.src = chip(s.layer, 'Sumber: Tafsir Al-Baghawi', 770);
  s.panel = el(s.layer, '', 'panel', { top: '250px', height: '470px' });
  s.r1 = el(s.panel, `<div class="w ar">${'<span class="orange">ٱلْ</span>عُسْرِ'}</div><div class="d"><b class="orange">dengan alif lam</b><br>= kesulitan yang <b>SAMA</b></div><div class="n" style="background:#ff8a2a">1</div>`, 'row', { top: '40px' });
  s.r2 = el(s.panel, `<div class="w ar">يُسْرًا</div><div class="d"><b class="green">tanpa alif lam</b><br>= kemudahan <b>BARU</b></div><div class="n" style="background:#2f9a45">2</div>`, 'row', { top: '270px' });
  s.n1 = s.r1.querySelector('.n'); s.n2 = s.r2.querySelector('.n');
  s.div = el(s.panel, '', '', { position: 'absolute', left: '40px', right: '40px', top: '233px', height: '2px', background: 'rgba(255,255,255,.15)' });
  s.tagRock = el(s.layer, 'kesulitan ×1', 'cloudlab', { background: '#ff8a2a', color: '#fff' });
  s.tagL1 = el(s.layer, 'kemudahan', 'cloudlab', { background: '#2f9a45', color: '#fff' });
  s.tagL2 = el(s.layer, 'kemudahan', 'cloudlab', { background: '#2f9a45', color: '#fff' });
  s.update = (t) => {
    const k = eio(p(t, 19.5, 42.4));
    const pull = eio(p(t, 39.9, 41.2));
    s.camera.position.set(Math.sin(t * .25) * .35, lerp(2.6, 2.9, pull), lerp(14.8, 15.6, pull) - k * .6);
    s.camera.lookAt(0, lerp(1.75, 1.85, pull), 0);
    // presenter slides in, then out
    const pin = eio(p(t, 19.5, 20.2)), pout = eio(p(t, 24.15, 24.75));
    s.pres.position.set(lerp(4.2, .9, pin) + pout * 3.6, 0, .6);
    if (t < 20.25) { s.ust.setPose(walk(t)); s.ust.root.rotation.y = -1.35; }
    else if (t < 24.1) {
      const nod = Math.max(0, Math.sin(clamp(p(t, 21.9, 22.5)) * Math.PI)) * .15;
      s.ust.setPose(blend(idle(t), { ...PRESENT, rHand: [-.66, 1.28 + .04 * Math.sin(t * 2.4), .12], rPole: [-1, -.2, -.3], neckX: -.1 + nod }, eo(p(t, 20.25, 20.8))));
      s.ust.root.rotation.y = lerp(-1.35, .3, eio(p(t, 20.2, 20.7)));
    } else { s.ust.setPose(walk(t)); s.ust.root.rotation.y = lerp(.3, 1.4, eio(p(t, 24.1, 24.35))); }
    // rock rises
    const rk = eo(p(t, 24.5, 25.2));
    s.rock.position.y = lerp(-1.2, .82, rk) + Math.sin(t * 1.3) * .03 * rk; s.rock.scale.setScalar(Math.max(.001, rk));
    s.rock.rotation.y = t * .15;
    const pulse = Math.max(clamp(1 - Math.abs(t - 25.5) / .6), clamp(1 - Math.abs(t - 30.1) / .7), clamp(1 - Math.abs(t - 31.4) / .6));
    s.rock.material.emissive.setRGB(.55 * pulse, .2 * pulse, 0);
    s.rockGlow.material.opacity = pulse * .9; s.rockGlow.scale.setScalar(3.2 + pulse * 1.4);
    // lamps
    const a1 = pop(t, 33.1, .5), a2 = pop(t, 37.84, .5);
    s.l1.scale.setScalar(1.15 * Math.max(.001, a1)); s.l2.scale.setScalar(1.15 * Math.max(.001, a2));
    setLamp(s.l1, eo(p(t, 33.45, 33.9)), t, 2.4, 3.5); setLamp(s.l2, eo(p(t, 38.15, 38.6)), t, 2.4, 3.5);
    // DOM
    fx(s.t1, ...rise(t, 19.75, 24.4));
    fx(s.src, vis(t, 21.9)); s.src.style.top = (t < 24.4 ? 500 : 770) + 'px';
    fx(s.panel, ...rise(t, 24.45));
    fx(s.r1, ...rise(t, 24.5)); fx(s.r2, ...rise(t, 32.6)); fx(s.div, vis(t, 32.6));
    s.n1.style.transform = `scale(${pop(t, 31.75, .45)})`;
    s.n2.textContent = t < 38.4 ? '1' : '2';
    s.n2.style.transform = `scale(${t < 38.4 ? pop(t, 33.86, .45) : pop(t, 38.4, .45)})`;
    const tag = (e, pos, a) => { const [x, y] = project(pos, s.camera); e.style.left = x + 'px'; e.style.top = y + 'px'; fx(e, a, 0, .6 + .4 * a); };
    tag(s.tagRock, new THREE.Vector3(0, -.45, 1.4), pop(t, 39.96, .4));
    tag(s.tagL1, new THREE.Vector3(-1.45, -.45, 1.4), pop(t, 40.68, .4));
    tag(s.tagL2, new THREE.Vector3(1.45, -.45, 1.4), pop(t, 40.9, .4));
  };
}

// ======================================================================
// Babak 5 — Hadis Al-Hasan (42.4 – 54.1)
function buildS5() {
  const s = addScene(42.4, 54.1), sc = s.scene;
  const night = { top: 0x0b1030, mid: 0x1d1f52, bot: 0x3a2d6a }, dawn = { top: 0x3a5aa8, mid: 0xf2a37a, bot: 0xffd98a };
  s.bg = skyBg(night.top, night.mid, night.bot, { midPos: .42, vig: .55 }); sc.add(s.bg.mesh);
  s.L = lights(sc, { sky: 0xffd9b0, ground: 0x2a2040, hemi: .5, dirCol: 0xffc890, dirI: .4, dir: [0, 3, -6] });
  // sun
  s.sun = new THREE.Mesh(new THREE.CircleGeometry(1.4, 12), new THREE.MeshBasicMaterial({ color: 0xffe3a0 }));
  s.sun.position.set(0, -2, -9); sc.add(s.sun);
  s.sunGlow = glow(0xffb060, 12); s.sunGlow.position.set(0, -2, -8.8); sc.add(s.sunGlow);
  // minimal city silhouette (generic, no specific landmark)
  const r = rng(55);
  const layer = (z, col, n, hmax, seed) => {
    const mat = new THREE.MeshLambertMaterial({ color: col, flatShading: true }), g = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const x = -7 + i * (14 / n) + r() * .3, w = .5 + r() * .6, h = .4 + r() * hmax;
      g.add(box(w, h, .6, mat, x, -1.3 + h / 2, z));
      if (r() < .4) { const d = new THREE.Mesh(new THREE.SphereGeometry(w * .42, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), mat); d.position.set(x, -1.3 + h, z); g.add(d); }
      if (r() < .2) {
        const mh = h + 1.2 + r() * .8, mn = new THREE.Mesh(new THREE.CylinderGeometry(.08, .11, mh, 6), mat); mn.position.set(x + w * .6, -1.3 + mh / 2, z);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(.13, .35, 6), mat); cap.position.set(x + w * .6, -1.3 + mh + .17, z); g.add(mn, cap);
      }
    }
    sc.add(g); return g;
  };
  layer(-6, 0x4a3770, 16, 1.4, 1); layer(-4, 0x2c2050, 13, 1.0, 2);
  for (let i = 0; i < 0; i++) { const pm = palm(80 + i, .9); pm.position.set(-4.2 + i * 2.8, -1.3, -3); pm.traverse(o => { if (o.material) o.material = new THREE.MeshLambertMaterial({ color: 0x23193f, flatShading: true }); }); sc.add(pm); }
  const ground = new THREE.Mesh(jitter(new THREE.PlaneGeometry(30, 14, 18, 8), .15, 5), M(0x3d3460)); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -1.32, 2); sc.add(ground);
  s.ground = ground;
  s.rock = rock(77, .55, 0x6d6878, 1); s.rock.position.set(0, -.85, 3.2); sc.add(s.rock);
  s.shadow = glow(0x000000, 4.5, false); s.shadow.material.blending = THREE.NormalBlending; s.shadow.position.set(0, -.8, 3.0); sc.add(s.shadow);
  s.l1 = lamp(3); s.l2 = lamp(4); s.l2.rotation.y = Math.PI; sc.add(s.l1, s.l2);
  s.camera.position.set(0, .4, 11.5); s.camera.lookAt(0, .7, 0);
  s.burst = el(s.layer, '', '', { position: 'absolute', left: '540px', top: '900px', width: '10px', height: '10px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,240,200,.75) 0%, rgba(255,210,140,.35) 45%, rgba(255,200,120,0) 70%)', mixBlendMode: 'screen' });
  s.burst.dataset.base = 'translate(-50%,-50%)';
  s.pre = title(s.layer, 'Bila ayat ini turun,<br><span style="font-size:52px;font-weight:600">Rasulullah ﷺ keluar dalam keadaan <em>gembira</em></span>', 290, 66);
  s.quote = el(s.layer, '“Satu kesulitan <span style="color:#ffe08a">takkan mengalahkan</span> dua kemudahan.”', 'quote', { top: '280px' });
  s.src = chip(s.layer, 'Riwayat Al-Hasan (mursal) · Tafsir At-Tabari', 640);
  s.update = (t) => {
    const d1 = eio(p(t, 42.4, 50)), d2 = eio(p(t, 50.2, 52.5));
    const pre = { top: 0x1c2a6a, mid: 0x7a4a8a, bot: 0xd98a7a };
    if (t < 50.2) s.bg.mix(night, pre, d1 * .8); else s.bg.mix(pre, dawn, d2);
    const light = d1 * .35 + d2 * .65;
    s.L.hemi.intensity = .5 + light * 1.4; s.L.dir.intensity = .4 + light * 2.4;
    s.ground.material.color.setHex(0x3d3460).lerp(new THREE.Color(0x8a6a6a), d2 * .6);
    s.sun.position.y = lerp(-2.6, -.2, eio(p(t, 46, 53))); s.sunGlow.position.y = s.sun.position.y;
    s.sunGlow.material.opacity = .4 + d2 * .6; s.sunGlow.scale.setScalar(10 + d2 * 8);
    // lamps fly up
    const f1 = eio(p(t, 42.7, 45.6)), f2 = eio(p(t, 43.1, 46.0));
    s.l1.position.set(lerp(-.4, -1.05, f1), lerp(-5, .35, f1) + Math.sin(t * 1.7) * .08, 2.4);
    s.l2.position.set(lerp(.4, 1.05, f2), lerp(-5, .5, f2) + Math.sin(t * 1.5 + 1) * .08, 2.4);
    s.l1.scale.setScalar(.62); s.l2.scale.setScalar(.62); s.l1.rotation.z = Math.sin(t * 1.2) * .06; s.l2.rotation.z = Math.sin(t * 1.3) * .06;
    const bl = 1 + 1.6 * eo(p(t, 50.2, 51.2));
    setLamp(s.l1, 1, t, 2.4 * bl, 4 * bl); setLamp(s.l2, 1, t, 2.4 * bl, 4 * bl);
    // shadow of the rock is chased away
    const chase = eio(p(t, 50.3, 52.0));
    s.shadow.material.opacity = .85 * (1 - chase); s.shadow.scale.setScalar(4.5 * (1 - chase * .8));
    const bs = eo(p(t, 50.25, 51.6)) * 2600;
    s.burst.style.width = s.burst.style.height = bs + 'px'; fx(s.burst, vis(t, 50.25, 54.1, .2, .6) * (1 - .55 * p(t, 51.2, 53)));
    fx(s.pre, ...rise(t, 42.7, 50.15));
    fx(s.quote, vis(t, 50.25), (1 - eo(p(t, 50.25, 50.8))) * 30, .94 + .06 * eo(p(t, 50.25, 50.8)));
    fx(s.src, vis(t, 43.2));
    s.camera.position.set(0, .4 + d2 * .2, 11.5 - (d1 + d2) * .4); s.camera.lookAt(0, .7, 0);
  };
}

// ======================================================================
// Babak 6 — Ma'a: bersama, bukan selepas (54.1 – 66.7)
function buildS6() {
  const s = addScene(54.1, 66.7), sc = s.scene;
  s.bg = skyBg(0x3c4870, 0x6f7a9a, 0xa9b3c6, { midPos: .5, vig: .6 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xd0dcff, ground: 0x4a5040, hemi: 1.8, dirCol: 0xe8eeff, dirI: 1.8, dir: [-3, 7, 5] });
  s.world = new THREE.Group(); sc.add(s.world);
  const gr = new THREE.Mesh(jitter(new THREE.PlaneGeometry(40, 12, 30, 8), .14, 8), M(0x6e9a5c)); gr.rotation.x = -Math.PI / 2; gr.position.set(6, 0, -1); s.world.add(gr);
  const path = new THREE.Mesh(jitter(new THREE.PlaneGeometry(40, 1.6, 40, 2), .03, 9), M(0xb8a890)); path.rotation.x = -Math.PI / 2; path.position.set(6, .03, 1.0); s.world.add(path);
  const r = rng(66);
  for (let i = 0; i < 14; i++) {
    const x = -6 + i * 1.7 + r() * .6, z = -1.4 - r() * 2.2, k = r();
    const o = k < .35 ? tree(100 + i, .9 + r() * .4, 0x4f9a4a) : k < .6 ? pine(100 + i, 1 + r() * .5) : k < .8 ? palm(100 + i, 1 + r() * .2) : rock(100 + i, .25 + r() * .2);
    o.position.set(x, k >= .8 ? .1 : 0, z); s.world.add(o);
  }
  for (let i = 0; i < 18; i++) { const st = rock(200 + i, .07 + r() * .06, 0x9c98a4); st.position.set(-6 + i * 1.3, .04, 1.9 + r() * .5); s.world.add(st); }
  [[-2.6, -2.9, 0xa8443a], [3.6, -2.8, 0x9a3a4a], [8.8, -3.0, 0xa8443a]].forEach(([x, z, c], i) => { const hs = kampungHouse(i, c); hs.position.set(x, 0, z); hs.rotation.y = .15 - i * .1; s.world.add(hs); });
  for (let i = 0; i < 7; i++) { const lp = new THREE.Group(); lp.add(box(.07, 1.8, .07, M(0x3a3a44), 0, .9, 0)); const lb = new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 0), M(0xffe6a0, { emissive: 0x6a5000 })); lb.position.y = 1.85; lp.add(lb); lp.position.set(-4 + i * 3.1, 0, 2.2); s.world.add(lp); }
  s.ch = makeChar('main'); s.ch.root.position.set(0, 0, 1.0); s.ch.root.rotation.y = .5; sc.add(s.ch.root);
  // umbrella
  s.umb = umbrellaModel(); sc.add(s.umb);
  s.umbGlow = glow(0x9cf0b0, 3.6); sc.add(s.umbGlow);
  s.rain = rain(900, [-4.5, 4.5, -.2, 7, -1.5, 3.2], 13, { opacity: .5 }); sc.add(s.rain);
  s.camera.position.set(0, 2.5, 11.6); s.camera.lookAt(0, 2.75, 0);
  // DOM
  s.t0 = title(s.layer, 'Satu lagi perkara <em>halus…</em>', 300);
  s.maa = el(s.layer, 'مَعَ', 'ar', { position: 'absolute', left: 0, right: 0, top: '250px', lineHeight: '1', textAlign: 'center', fontSize: '210px', fontWeight: 700, color: '#ffc845', textShadow: '0 10px 40px rgba(0,0,0,.4)' });
  s.eq = el(s.layer, '= <span class="b1" style="color:#ffc845;display:inline-block">BERSAMA</span>, bukan <span class="strike">selepas<i></i></span>', 'title', { top: '600px', fontSize: '64px' });
  s.b1 = s.eq.querySelector('.b1'); s.stk = s.eq.querySelector('.strike i'); s.stkW = s.eq.querySelector('.strike');
  s.src = chip(s.layer, 'Sumber: Tafsir An-Nasafi', 680);
  s.update = (t) => {
    const lt = t - 54.1;
    s.world.position.x = -lt * .55;
    const open = pop(t, 57.86, .6), oc = clamp(open);
    const lift = eio(p(t, 57.5, 57.86));
    s.ch.setPose({ ...walk(t, .9), ...HOLD_UMB, rHand: [lerp(-.44, -.3, lift), lerp(.0, .55, lift), lerp(.12, .3, lift)], rPole: [-1, -.5, -.4], neckX: -.08 * lift });
    s.ch.root.rotation.y = .5;
    s.ch.root.updateMatrixWorld(true);
    const hp = new THREE.Vector3(); s.ch.arms.r.hand.getWorldPosition(hp);
    const hd = new THREE.Vector3(); s.ch.head.getWorldPosition(hd);
    // closed: upright beside the body; open: tilted so the canopy is centred over the head
    const aim = new THREE.Vector3(hp.x + .05, hp.y + 2, hp.z).lerp(hd.clone().add(new THREE.Vector3(0, 1.45, 0)), lift).sub(hp).normalize();
    s.umb.position.copy(hp); s.umb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim);
    s.umb.rotateZ(Math.sin(t * 2.6) * .025);
    const cp = s.umb.userData.canopy;
    cp.scale.set(lerp(.09, 1, Math.max(0, open)), lerp(2.1, 1, oc), lerp(.09, 1, Math.max(0, open)));
    const apex = new THREE.Vector3(); cp.getWorldPosition(apex);
    s.umbGlow.position.copy(apex); s.umbGlow.position.y -= .3; s.umbGlow.material.opacity = oc * .5 * (1 - p(t, 58.8, 60.2)); s.umbGlow.scale.setScalar(2 + 2.4 * oc);
    const Rr = 1.22 * oc;
    s.rain.userData.update(t, (x, y, z) => Rr > .05 && y < apex.y - .2 && Math.abs(x - apex.x) < Rr && Math.abs(z - apex.z) < Rr);
    s.camera.position.x = Math.sin(t * .3) * .2;
    fx(s.t0, ...rise(t, 54.35, 57.2));
    fx(s.maa, vis(t, 57.25), 0, .6 + .4 * pop(t, 57.25, .6));
    fx(s.eq, ...rise(t, 57.86));
    s.stk.style.width = (eo(p(t, 59.1, 59.5)) * (s.stkW.offsetWidth + 12)) + 'px';
    s.b1.style.transform = `translateY(${-10 * Math.sin(clamp(p(t, 59.5, 60.1)) * Math.PI)}px) scale(${1 + .12 * Math.sin(clamp(p(t, 59.5, 60.1)) * Math.PI)})`;
    fx(s.src, vis(t, 60.1));
  };
}

// ======================================================================
// Babak 7 — Abdullah bin Mas'ud: gua (66.7 – 75.0)
function buildS7() {
  const s = addScene(66.7, 75.0), sc = s.scene;
  s.bg = skyBg(0x1b1840, 0x4a3a78, 0x9a6a8a, { midPos: .5, vig: .7 }); sc.add(s.bg.mesh);
  s.L = lights(sc, { sky: 0xb8b0e8, ground: 0x2a2438, hemi: 1.3, dirCol: 0xd8c8ff, dirI: 1.4, dir: [-4, 6, 5] });
  const ground = new THREE.Mesh(jitter(new THREE.PlaneGeometry(30, 16, 22, 12), .2, 17), M(0x4f6a4a)); ground.rotation.x = -Math.PI / 2; ground.position.z = 1; sc.add(ground);
  const mound = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(1, 2), .16, 18), M(0x7c7488)); mound.scale.set(3.6, 2.7, 2.4); mound.position.set(0, 0, -1.4); sc.add(mound);
  s.mound = mound;
  // entrance
  s.hole = new THREE.Mesh(new THREE.CircleGeometry(1, 7), new THREE.MeshBasicMaterial({ color: 0x0c0814 }));
  s.hole.scale.set(.95, 1.15, 1); s.hole.position.set(0, .82, .86); s.hole.rotation.x = -.18; sc.add(s.hole);
  const ring = [[-1.05, .25], [-1.15, .85], [-.9, 1.55], [-.35, 1.98], [.35, 1.98], [.9, 1.55], [1.15, .85], [1.05, .25]];
  ring.forEach(([x, y], i) => { const rk = rock(300 + i, .32 + (i % 3) * .06, 0x8e86a0); rk.position.set(x, y, 1.0); sc.add(rk); });
  for (let i = 0; i < 7; i++) { const rk = rock(320 + i, .2 + (i % 3) * .1, 0x7a7488); rk.position.set(-3 + i, .1, 2.4 + (i % 2) * .7); sc.add(rk); }
  const pn = pine(5, 1.4); pn.position.set(-2.6, 0, -.2); sc.add(pn);
  const pn2 = pine(6, 1.1); pn2.position.set(2.7, 0, .2); sc.add(pn2);
  s.inner = new THREE.PointLight(0xd8ff9a, 0, 5, 1.2); s.inner.position.set(0, .9, .3); sc.add(s.inner);
  s.ball = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.36, 1), .06, 19), M(0x6c6a74)); sc.add(s.ball);
  s.orb = new THREE.Group();
  s.orb.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.16, 0), new THREE.MeshBasicMaterial({ color: 0xf4ffc0 })));
  const og = glow(0xc8f070, 1.6); s.orb.add(og); s.orbGlow = og;
  const og2 = glow(0xffd36a, 3.4); og2.material.opacity = .5; s.orb.add(og2);
  s.orbLight = new THREE.PointLight(0xd8f59a, 6, 6, 1.3); s.orb.add(s.orbLight); sc.add(s.orb);
  s.flash = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 55%, #fff8d0 0%, #e8f5a0 40%, #b8d870 100%)' });
  s.t = title(s.layer, 'Abdullah bin Mas‘ud r.a.', 300, 70);
  s.sub = el(s.layer, '“…kemudahan tetap akan ikut masuk bersamanya.”', 'trans', { top: '420px', fontSize: '42px', fontWeight: 600, color: '#fff' });
  s.src = chip(s.layer, 'Sumber: Tafsir At-Tabari', 540);
  s.update = (t) => {
    // ball rolls in and vanishes into the dark
    const b = eio(p(t, 69.6, 71.6)), bin = eio(p(t, 71.3, 72.0));
    s.ball.position.set(lerp(-3.4, 0, b), lerp(.36, .62, b), lerp(2.6, 1.0, b) - bin * .9);
    s.ball.rotation.z = -b * 9; s.ball.scale.setScalar(Math.max(.001, 1 - bin));
    // light follows
    const o = eio(p(t, 72.2, 73.7)), oin = eio(p(t, 73.6, 74.4));
    s.orb.position.set(lerp(-3.6, 0, o), lerp(1.4, .85, o) + Math.sin(t * 4) * .08 * (1 - oin), lerp(2.8, 1.1, o) - oin * .8);
    s.orb.visible = t > 72.15;
    s.orbGlow.scale.setScalar(1.6 + Math.sin(t * 9) * .12);
    s.inner.intensity = 14 * eo(p(t, 73.8, 74.6));
    s.hole.material.color.setHex(0x0c0814).lerp(new THREE.Color(0xe6f29a), eo(p(t, 73.9, 74.8)));
    // camera follows the light, then dollies into the cave
    const f = eio(p(t, 72.3, 73.6)), d = eio(p(t, 73.5, 75.0));
    s.camera.position.set(lerp(0, -.6, f) * (1 - d), lerp(1.5, 1.2, f) + (.85 - 1.2) * d, lerp(10, 8.5, f) + (1.9 - 8.5) * d);
    s.camera.lookAt(lerp(0, -.4, f) * (1 - d), lerp(.9, .85, d), 0);
    s.flash.style.opacity = eo(p(t, 74.45, 75.0));
    const dim = 1 - p(t, 73.4, 74.1);
    fx(s.t, rise(t, 66.9)[0] * dim, rise(t, 66.9)[1]);
    fx(s.sub, vis(t, 72.3) * dim);
    fx(s.src, vis(t, 67.3) * dim);
  };
}

// ======================================================================
// Babak 8 — Refleksi (75.0 – 84.6)
function buildS8() {
  const s = addScene(75.0, 84.6), sc = s.scene;
  s.bg = skyBg(0xf6d9a8, 0xf2c88f, 0xc98e5c, { midPos: .5, vig: .6 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xfff3dc, ground: 0x8a6a4a, hemi: 2.0, dirCol: 0xffe2b0, dirI: 2.6, dir: [-5, 8, 2] });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(14, .2, 14), M(0xb07a4a)); floor.position.y = -.1; sc.add(floor);
  for (let i = 0; i < 12; i++) sc.add(box(.02, .01, 14, M(0x8a5a32), -6.5 + i * 1.2, .005, 0));
  const rug = canvasTex(512, 768, (g, w, h) => {
    g.fillStyle = '#2f6b4a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8c068'; g.lineWidth = 14; g.strokeRect(22, 22, w - 44, h - 44);
    g.lineWidth = 5; g.strokeRect(46, 46, w - 92, h - 92);
    g.fillStyle = '#245a3c'; g.beginPath(); g.moveTo(90, h - 90); g.lineTo(90, 300); g.quadraticCurveTo(w / 2, 90, w - 90, 300); g.lineTo(w - 90, h - 90); g.closePath(); g.fill();
    g.strokeStyle = '#e8c068'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#e8c068';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { const cx = 170 + x * 86, cy = 360 + y * 70; g.beginPath(); g.moveTo(cx, cy - 18); g.lineTo(cx + 18, cy); g.lineTo(cx, cy + 18); g.lineTo(cx - 18, cy); g.closePath(); g.fill(); }
    for (let x = 30; x < w - 20; x += 24) { g.fillRect(x, 4, 8, 14); g.fillRect(x, h - 18, 8, 14); }
  });
  const mat = new THREE.Mesh(new THREE.BoxGeometry(3.4, .05, 5.1), [M(0x2a5a3e), M(0x2a5a3e), new THREE.MeshLambertMaterial({ map: rug }), M(0x2a5a3e), M(0x2a5a3e), M(0x2a5a3e)]);
  mat.position.set(0, .03, -.3); mat.rotation.y = .06; sc.add(mat);
  // notebook with live handwriting
  const NW = 1024, NH = 1300;
  s.page = canvasTex(NW, NH, () => {});
  s.pageCtx = s.page.userData.canvas.getContext('2d');
  const nb = new THREE.Group();
  nb.add(box(2.15, .1, 2.75, M(0x3b2391), 0, .05, 0));
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.55), new THREE.MeshLambertMaterial({ map: s.page }));
  pg.rotation.x = -Math.PI / 2; pg.position.y = .105; nb.add(pg);
  nb.position.set(.05, .06, .65); nb.rotation.y = -.08; sc.add(nb); s.nb = nb;
  s.lines = [
    { txt: 'Kemudahan kecil hari ni:', y: 230, a: 75.6, b: 76.9, size: 84, col: '#3b2391' },
    { txt: '1. Dapat parking depan pintu', y: 470, a: 77.6, b: 78.9, size: 76, col: '#2d2a3e' },
    { txt: '2. Hujan berhenti tepat masa nak keluar', y: 660, a: 79.0, b: 80.4, size: 76, col: '#2d2a3e' },
    { txt: '3. Bateri telefon sempat cas', y: 850, a: 80.5, b: 81.7, size: 76, col: '#2d2a3e' },
  ];
  for (const L of s.lines) { const c = document.createElement('canvas'); c.width = NW; c.height = 160; const g = c.getContext('2d'); g.font = `700 ${L.size}px Caveat`; const mw = g.measureText(L.txt).width; if (mw > NW - 140) { L.size = Math.floor(L.size * (NW - 140) / mw); g.font = `700 ${L.size}px Caveat`; } g.fillStyle = L.col; g.fillText(L.txt, 90, 110); L.c = c; L.w = Math.min(NW - 90, 90 + g.measureText(L.txt).width); }
  // pen
  s.pen = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.1, 6), M(0xffc845)); body.position.y = .62;
  const nib = new THREE.Mesh(new THREE.ConeGeometry(.05, .14, 6), M(0x333333)); nib.rotation.x = Math.PI; nib.position.y = .03;
  s.pen.add(body, nib); s.pen.rotation.set(.35, 0, -.45); sc.add(s.pen);
  // icons
  s.icons = [];
  // P = parking sign
  const pTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#1f5fbf'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 14; g.strokeRect(16, 16, w - 32, h - 32); g.fillStyle = '#fff'; g.font = '800 190px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', w / 2, h / 2 + 12); });
  const cup = new THREE.Group(), blue = M(0x1f5fbf);
  cup.add(new THREE.Mesh(new THREE.BoxGeometry(.72, .72, .1), [blue, blue, blue, blue, new THREE.MeshLambertMaterial({ map: pTex }), blue]));
  cup.add(box(.06, .7, .06, M(0x9a9aa4), 0, -.7, -.04));
  // closed umbrella + sun
  const msg = new THREE.Group();
  const sn = new THREE.Group(); sn.position.set(.28, .2, -.15);
  sn.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.26, 0), M(0xffc845, { emissive: 0x9a5a00 })));
  for (let i = 0; i < 8; i++) { const ray = new THREE.Mesh(new THREE.ConeGeometry(.06, .2, 4), M(0xffa630, { emissive: 0x6a3000 })); const a2 = i / 8 * Math.PI * 2; ray.position.set(Math.cos(a2) * .42, Math.sin(a2) * .42, 0); ray.rotation.z = a2 - Math.PI / 2; sn.add(ray); }
  msg.add(sn); msg.userData.sun = sn;
  const cu = new THREE.Group(); cu.rotation.z = .35; cu.position.set(-.15, -.05, .1);
  const fold = new THREE.Mesh(new THREE.ConeGeometry(.11, .75, 8), M(0x2f9a45)); fold.rotation.x = Math.PI; fold.position.y = .1; cu.add(fold);
  cu.add(box(.03, .3, .03, M(0x8a8a90), 0, -.4, 0));
  const hk = new THREE.Mesh(new THREE.TorusGeometry(.07, .03, 5, 8, Math.PI), M(0x7a4a26)); hk.position.set(-.07, -.55, 0); hk.rotation.z = Math.PI; cu.add(hk);
  const fin2 = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .14, 5), M(0x3a2a1a)); fin2.position.y = .55; cu.add(fin2);
  msg.add(cu);
  // full battery
  const sun = new THREE.Group();
  sun.add(box(.46, .82, .3, M(0x2b2b38)), box(.18, .08, .16, M(0x2b2b38), 0, .45, 0));
  sun.userData.bars = [0, 1, 2, 3].map(i => { const b = box(.32, .14, .05, M(0x3ad26a, { emissive: 0x0a5a20 }), 0, -.27 + i * .18, .16); sun.add(b); return b; });
  [[cup, 77.9, -1.45], [msg, 79.3, 0], [sun, 80.8, 1.45]].forEach(([g, at, x]) => {
    g.position.set(x * .72, 1.0, -1.05); sc.add(g);
    const gl = glow(0xfff0c0, 1.8); gl.position.set(x * .85, 1.0, -1.35); gl.material.opacity = 0; sc.add(gl);
    s.icons.push({ g, at, x, gl });
  });
  s.camera.position.set(0, 7.2, 5.2); s.camera.lookAt(0, .2, -.2);
  s.t = title(s.layer, 'Hari ni, cari <em>1 kemudahan kecil</em> dalam ujianmu.', 280, 64);
  s.dark = el(s.layer, '', '', { position: 'absolute', inset: 0, background: '#120c2e' });
  s.word = el(s.layer, 'Bersama.', 'title', { top: '850px', fontSize: '150px', color: '#ffc845' });
  s.update = (t) => {
    const k = eio(p(t, 75, 83.5));
    s.camera.position.set(Math.sin(t * .3) * .15, lerp(7.4, 6.6, k), lerp(5.4, 4.7, k)); s.camera.lookAt(0, .2, -.2);
    // handwriting
    const g = s.pageCtx;
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, NW, NH);
    g.strokeStyle = '#c9d6ef'; g.lineWidth = 3;
    for (let y = 300; y < NH; y += 190) { g.beginPath(); g.moveTo(40, y); g.lineTo(NW - 40, y); g.stroke(); }
    g.strokeStyle = '#f0a0a0'; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, NH); g.stroke();
    let head = null;
    for (const L of s.lines) {
      const r = clamp((t - L.a) / (L.b - L.a));
      if (r <= 0) continue;
      const wpx = 90 + (L.w - 90) * r;
      g.drawImage(L.c, 0, 0, wpx, 160, 0, L.y - 110, wpx, 160);
      if (r < 1) head = [wpx, L.y - 10 + Math.sin(t * 40) * 8];
    }
    s.page.needsUpdate = true;
    // pen follows writing head (page plane: 2.0 x 2.55 world)
    const hp = head || [s.penRest || 700, 900];
    if (!head) s.penRest = hp[0];
    const local = new THREE.Vector3(-1.0 + hp[0] / NW * 2.0, .12, -1.275 + hp[1] / NH * 2.55);
    s.nb.localToWorld(local);
    s.pen.position.copy(local); s.pen.position.y += head ? 0 : .15;
    for (const ic of s.icons) {
      const a = pop(t, ic.at, .5);
      ic.g.scale.setScalar(Math.max(.001, a * .8));
      ic.g.position.y = 1.0 + Math.sin(t * 2 + ic.x) * .08; ic.g.rotation.y = Math.sin(t * 1.4 + ic.x) * .4;
      ic.gl.material.opacity = clamp(a) * .7;
    }
    s.icons[1].g.userData.sun.rotation.z = t * .6;
    s.icons[2].g.userData.bars.forEach((b, i) => { b.visible = t > 80.9 + i * .22; });
    fx(s.t, ...rise(t, 75.3, 83.4));
    const dk = vis(t, 83.45, 99, .25);
    s.dark.style.opacity = dk * .92;
    fx(s.word, vis(t, 83.6, 99, .3), (1 - eo(p(t, 83.6, 84.1))) * 30);
  };
}

// ======================================================================
// Babak 9a — Ilmu yang terus mengalir (84.6 – 88.55)
function buildS9a() {
  const s = addScene(84.6, 88.55), sc = s.scene;
  s.bg = imageBg(T.bg916, { focus: [.5, .5], vig: .5, sat: 1.05 }); sc.add(s.bg.mesh);
  s.parts = [];
  const r = rng(91);
  for (let i = 0; i < 40; i++) { const g = glow(i % 2 ? 0xfff0a0 : 0xa8ffb8, .35 + r() * .35); g.userData.ph = r(); g.userData.off = (r() - .5) * .6; sc.add(g); s.parts.push(g); }
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0);
  s.t = title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 290, 58);
  s.update = (t) => {
    const k = eio(p(t, 84.6, 88.6));
    s.bg.u.zoom.value = 1 + .22 * k; s.bg.u.focus.value.set(.5, lerp(.42, .55, k));
    // particles flow along a winding stream from bottom toward the mosque (screen centre)
    for (const g of s.parts) {
      const ph = (g.userData.ph + (t - 84.6) * .28) % 1;
      const y = lerp(-6.5, .3, ph), x = Math.sin(ph * 7 + g.userData.ph * 3) * (1 - ph) * 1.4 + g.userData.off * (1 - ph);
      g.position.set(x, y, 1);
      g.material.opacity = Math.sin(ph * Math.PI) * vis(t, 84.7, 99, .5);
    }
    fx(s.t, ...rise(t, 84.9));
  };
}

// ======================================================================
// Babak 9b — Infaq RM1 + QR (88.55 – end)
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
  // porch
  const porch = new THREE.Group();
  for (let i = 0; i < 4; i++) porch.add(box(.2, .95, .2, trim, -1.1 + i * .73, .72, 0));
  porch.add(box(2.7, .16, 1.1, wall, 0, 1.25, -.35));
  const pr = hip(3.0, .38, 1.4, roof); pr.position.set(0, 1.32, -.35); porch.add(pr);
  porch.position.set(0, 0, 1.85); g.add(porch);
  g.add(box(1.8, .12, .5, base, 0, .06, 2.45));
  // windows (arched look: box + small cap)
  const wins = [];
  for (let i = 0; i < 7; i++) { if (i === 3) continue; const w = box(.26, .42, .04, win, -1.65 + i * .55, .82, 1.41); g.add(w); wins.push(w); }
  for (let i = 0; i < 5; i++) { const w = box(.22, .32, .04, win, -1.1 + i * .55, 1.78, 1.01); g.add(w); wins.push(w); }
  for (let side of [-1, 1]) for (let i = 0; i < 4; i++) { const w = box(.04, .42, .26, win, side * 2.11, .82, -.9 + i * .6); g.add(w); wins.push(w); }
  // decorative railing panels
  for (let i = 0; i < 6; i++) g.add(box(.5, .3, .04, M(0xffffff), -1.9 + i * .76, .4, 1.6 + (i > 1 && i < 4 ? .9 : 0)));
  g.userData.wins = wins;
  return g;
}
function buildS9() {
  const s = addScene(88.55, DURATION + 1), sc = s.scene;
  s.bg = skyBg(0x3b5ab0, 0xf2a37a, 0xffd98a, { midPos: .45, vig: .5 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xffe8cc, ground: 0x5a4a3a, hemi: 2.0, dirCol: 0xffd8a8, dirI: 2.8, dir: [-5, 6, 6] });
  const isl = island(4.6, { seed: 92, h: 1.3, seg: 13 }); sc.add(isl);
  s.mosque = msiMosque(); s.mosque.position.set(0, 0, -1.2); sc.add(s.mosque);
  [[-3.6, -1.0, 0], [3.7, -.6, 1], [-3.2, 1.6, 2], [3.3, 1.9, 3]].forEach(([x, z, i]) => { const tr = (i % 2 ? palm(500 + i, 1.2) : tree(500 + i, 1.15)); tr.position.set(x, 0, z); sc.add(tr); });
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.22, 0), .05, 600 + i), M(i % 2 ? 0xe0567a : 0x5fae4e)); b.position.set(-2.6 + i * 1.05, .15, 2.9); sc.add(b); }
  // tabung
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
  // RM1 coin
  const face = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#fff0a8'); gr.addColorStop(1, '#d99a22');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#b07a10'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
    g.fillStyle = '#8a5a00'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RM1', 128, 134);
  });
  const fm = new THREE.MeshLambertMaterial({ map: face, emissive: 0x2a1800 });
  s.coin = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .07, 14), [M(0xe0a830, { emissive: 0x3a2000 }), fm, fm]);
  sc.add(s.coin);
  s.coinGlow = glow(0xffe08a, 1.6); sc.add(s.coinGlow);
  s.flowP = [];
  for (let i = 0; i < 34; i++) { const gl = glow(i % 2 ? 0xfff0a0 : 0xb8ffc0, .45); gl.userData.ph = i / 34; sc.add(gl); s.flowP.push(gl); }
  s.domeGlow = glow(0xffd070, 5); s.domeGlow.position.set(0, 3.5, -1.0); sc.add(s.domeGlow);
  // DOM
  s.t = title(s.layer, 'Jom infaq serendah <em>RM1</em>', 290, 78);
  s.sub = el(s.layer, 'untuk Masjid Saujana Impian', 'trans', { top: '480px', fontSize: '44px', fontWeight: 600, color: '#fff' });
  s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.92) 0%, rgba(30,16,80,.86) 55%, rgba(20,60,40,.9) 100%)' });
  s.ctaT = el(s.layer, 'Infaq <em>RM1</em> untuk<br>Masjid Saujana Impian (MSI)', 'title', { top: '235px', fontSize: '60px' });
  s.qr = el(s.layer, `<img src="${A}qr_phone.png" style="height:780px;display:block">`, '', { position: 'absolute', left: '50%', top: '430px', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,.45))' });
  s.qr.dataset.base = 'translateX(-50%)';
  s.acct = el(s.layer, `<div style="font-size:28px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div>
    <div style="font-size:58px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.15">1209 201 000 4744</div>
    <div style="font-size:28px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>`, 'card', { left: '130px', right: '130px', top: '1235px', padding: '18px 10px', textAlign: 'center' });
  s.end = el(s.layer, 'Sedikit dari kita, <em>besar manfaatnya</em><br>untuk rumah Allah.', 'title', { top: '1500px', fontSize: '50px' });
  s.update = (t) => {
    const k = eio(p(t, 88.55, 93.2));
    s.camera.position.set(lerp(2.2, -.4, k), lerp(3.6, 3.0, k), lerp(19.5, 17.0, k)); s.camera.lookAt(0, lerp(1.0, 1.1, k), .4);
    // coin falls into tabung
    const top = new THREE.Vector3(0, 1.62, 0); s.tab.localToWorld(top);
    // main character drops the RM1 coin into the tabung, then makes doa
    const reach = eio(p(t, 89.2, 89.9)) * (1 - eio(p(t, 90.9, 91.4)));
    const turn = eio(p(t, 88.9, 89.4)) * (1 - eio(p(t, 91.0, 91.6)));
    s.ch.root.rotation.y = lerp(.15, 1.25, turn);
    const base = blend(idle(t), DOA, eo(p(t, 91.3, 91.9)));
    s.ch.setPose(base); s.ch.root.updateMatrixWorld(true);
    const above = top.clone(); above.y += .32;
    const loc = s.ch.spine.worldToLocal(above.clone());
    s.ch.setPose(blend(base, { ...base, lHand: loc.toArray(), lPole: [1, -.4, -.6] }, reach));
    s.ch.root.updateMatrixWorld(true);
    const hand = new THREE.Vector3(); s.ch.arms.l.hand.getWorldPosition(hand);
    const c = p(t, 90.4, 90.75), ce = c * c;
    s.coin.visible = t > 89.0 && t < 90.8;
    const enter = vis(t, 89.0, 99, .3);
    const from = t < 90.4 ? hand.clone().add(new THREE.Vector3(0, .12, 0)) : above.clone().add(new THREE.Vector3(0, -.2, 0));
    s.coin.position.copy(t < 90.4 ? from : from.lerp(top, ce));
    s.coin.rotation.set(Math.PI / 2, t * 2, 0); s.coin.scale.setScalar(Math.max(.001, enter));
    s.coinGlow.position.copy(s.coin.position); s.coinGlow.material.opacity = s.coin.visible ? enter * .8 : 0;
    // light flows from tabung to the mosque dome
    const fl = vis(t, 90.7, 99, .4);
    const dome = new THREE.Vector3(0, 3.4, -1.0), ctl = new THREE.Vector3(.8, 5.2, 1.6);
    for (const g of s.flowP) {
      const ph = (g.userData.ph + (t - 90.7) * .45) % 1, q = 1 - ph;
      g.position.set(q * q * top.x + 2 * q * ph * ctl.x + ph * ph * dome.x, q * q * top.y + 2 * q * ph * ctl.y + ph * ph * dome.y, q * q * top.z + 2 * q * ph * ctl.z + ph * ph * dome.z);
      g.material.opacity = fl * Math.sin(ph * Math.PI) * (t > 90.7 ? 1 : 0);
    }
    const lit = eo(p(t, 91.2, 92.4));
    s.domeGlow.material.opacity = lit * .9; s.domeGlow.scale.setScalar(4 + lit * 2 + Math.sin(t * 3) * .2);
    for (const w of s.mosque.userData.wins) w.material.emissive.setRGB(.9 * lit, .65 * lit, .2 * lit);
    s.kid.setPose(blend(idle(t, 1), DOA, eo(p(t, 89.0, 89.6))));
    const cta = vis(t, 93.15, 999, .45);
    fx(s.t, rise(t, 88.8, 93.2)[0], rise(t, 88.8)[1]);
    fx(s.sub, 0);
    s.dim.style.opacity = cta;
    fx(s.ctaT, ...rise(t, 93.3));
    fx(s.qr, vis(t, 93.45, 999, .45), (1 - eo(p(t, 93.45, 94.1))) * 60);
    fx(s.acct, ...rise(t, 93.9));
    fx(s.end, ...rise(t, 94.4));
  };
}

// ======================================================================
// captions + transitions
const capEl = document.getElementById('cap');
const CAP_OFF = [[9.6, 17.3], [50.2, 54.05], [83.5, 84.9], [93.1, 999]];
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
const WIPES = [5.4, 19.5, 42.4, 54.1, 66.7, 75.0, 88.55];
function updateWipe(t) {
  const w = WIPES.find(b => Math.abs(t - b) < .32);
  if (w === undefined) { wipe.style.display = 'none'; return; }
  wipe.style.display = 'block';
  const k = (t - w + .32) / .64; // 0..1 ; covers fully at .5
  const y = lerp(1920, -2700, eio(k));
  wipe.style.transform = `translateY(${y}px) skewY(-8deg)`;
}
const fade = document.getElementById('fade');
function updateFade(t) {
  // gentle open from black, dip at 84.6 ("Bersama." -> sunset), fade out at the end
  fade.style.opacity = Math.max(1 - p(t, 0, .35), (1 - Math.abs(t - 84.6) / .3) * (t > 84.3 && t < 84.9 ? 1 : 0), p(t, DURATION - .6, DURATION));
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
    loadTex('bgRiver', 'bg_sunset_river.png'), loadTex('bg916', 'bg_sunset_916.png'),
    loadImg('logo', 'logo.png'),
    ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri', '700 50px Caveat'].map(f => document.fonts.load(f, 'Aaعسر')),
  ]);
  await document.fonts.ready;
  buildS1(); buildS2(); buildS4(); buildS5(); buildS6(); buildS7(); buildS8(); buildS9a(); buildS9();
  // warm up every scene once so shaders are compiled before capture
  for (const s of scenes) { s.update(s.start + .01); renderer.compile(s.scene, s.camera); }
  renderAt(0);
}
window.DURATION = DURATION;
window.renderAt = renderAt;
window.ready = init().then(() => true);

// interactive preview: open index.html (served over http) without ?render
if (!new URLSearchParams(location.search).has('render')) {
  window.ready.then(() => {
    const audio = new Audio('../out/audio_mix.m4a');
    let t0 = null;
    document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
    const loop = () => { const t = t0 === null ? 0 : (performance.now() - t0) / 1000; renderAt(t % DURATION); requestAnimationFrame(loop); };
    loop();
  });
}
