// Tadabbur Surah Al-Ma'arij 19–23 — EP7 Masjid Saujana Impian (Al-Ma'arij 70:19-23)
// One hand carries the whole story: it grips, trembles, opens after solat, then gives.
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import { THREE, W, H, clamp, lerp, p, eio, eo, pop, vis, rng, M, jitter, camera, lights, glow, canvasTex,
  skyBg, island, tree, palm, hip, box, rain, project, el, fx, rise } from '../../src/lib.js';
import { CAPTIONS, SCENES, DURATION } from './captions.js';
import { AYAT, HADIS } from './ayat.js';
import * as HD from './hand.js';
const { makeHand, mix } = HD;

// start of babak k, and the time a word is spoken in it
const B = k => (k === 1 ? 0 : k > SCENES.length ? DURATION + 1 : SCENES[k - 1][0] - .3);
const at = (k, word, n = 0) => { const q = CAPTIONS.filter(c => c.k === k).flatMap(c => c.w).filter(w => w[2].toLowerCase().startsWith(word.toLowerCase())); if (!q[n]) throw new Error(`babak ${k}: "${word}" not spoken`); return q[n][0]; };
const A = '../../assets/img/';
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setPixelRatio(1); renderer.setSize(W, H, false);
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
const src2 = (s, html, top) => { const e = el(s.layer, html, 'src2', { top: top + 'px' }); e.dataset.base = 'translateX(-50%)'; return e; };

// ======================================================================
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
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
// full Arabic panel, complete from the first frame; words only change colour. rows: [words, ayah number|null][]
// hl: [row, from, to, tStart][] stay gold once lit; mk: [html, tStart][]
function panel(s, rows, top, hl, mk, size = 80, minH = 0) {
  const e = el(s.layer, '', 'ayp', { top: top + 'px', minHeight: minH + 'px' });
  const words = rows.map(([ws, n]) => {
    const a = el(e, '', 'ay', { fontSize: size + 'px', lineHeight: '1.9' });
    const sp = ws.map((w, i) => { const q = document.createElement('span'); q.textContent = w; a.append(q, i < ws.length - 1 ? ' ' : '\u00a0'); return q; });
    if (n) { const no = document.createElement('span'); no.className = 'no'; no.textContent = `﴿${AR(n)}﴾`; a.append(no); } return sp;
  });
  e.appendChild(document.createElement('hr'));
  const m = el(e, mk.map(x => `<span>${x[0]}</span>`).join(' '), 'mk', { fontSize: '40px' }), ms = [...m.children];
  return { e, upd(t) {
    words.forEach((r, n) => r.forEach((q, i) => { q.style.color = hl.some(([a, i0, i1, t0]) => a === n && i >= i0 && i <= i1 && t >= t0) ? '#ffc845' : '#ffffff'; }));
    ms.forEach((q, i) => { const on = t >= mk[i][1] - .05; const cur = on && (i === mk.length - 1 || t < mk[i + 1][1] - .05); q.style.color = cur ? '#ffd977' : on ? '#ffffff' : ''; });
  } };
}
// ---------- light with soft shadows ----------
function litS(sc, o, ext = 4, tgt = [0, 0, 0]) {
  const L = lights(sc, o), d = L.dir; d.castShadow = true; d.position.add(V(...tgt)); d.target.position.set(...tgt); sc.add(d.target);
  Object.assign(d.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: .1, far: 40 }); d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0015; d.shadow.normalBias = .025; d.shadow.radius = 3; return L;
}
const shadows = sc => sc.traverse(m => { if (m.isMesh && m.material.isMeshLambertMaterial && !m.userData.noSh) { m.castShadow = true; m.receiveShadow = true; } });
// point a hand: fingers along f, palm facing q
const _m = new THREE.Matrix4();
function aim(h, f, q) { const y = V(...f).normalize(), z = V(...q); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V(0, 0, 0).crossVectors(y, z); h.root.quaternion.setFromRotationMatrix(_m.makeBasis(x, y, z)); }
// move the hand so that a node of it (e.g. a fingertip) sits at a world point
const _w = V(0, 0, 0);
function pin(h, node, off, pt) { h.root.updateMatrixWorld(true); _w.copy(off); node.localToWorld(_w); h.root.position.add(pt.clone().sub(_w)); h.root.updateMatrixWorld(true); }
const shake = (t, a) => [Math.sin(t * 47) * a + Math.sin(t * 71 + 1) * a * .6, Math.sin(t * 53 + 2) * a * .7, Math.sin(t * 61 + 4) * a * 1.4];
function coin(r = .2, face) {
  const g = new THREE.Group(), gold = M(0xf0b838, { emissive: 0x4a2a00 }), rim = M(0xd2952a, { emissive: 0x2a1600 });
  if (face) { const fm = new THREE.MeshLambertMaterial({ map: face, emissive: 0x2a1800 }); g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * .22, 16), [rim, fm, fm])); return g; }
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * .22, 12), rim), new THREE.Mesh(new THREE.CylinderGeometry(r * .78, r * .78, r * .26, 12), gold)); return g;
}
function table(sc, cols, y = 0) { for (let i = 0; i < 9; i++) sc.add(box(1.5, .3, 16, M(cols[i % 3]), -6 + i * 1.52, y - .15, 0)); }
const WOOD = [0x8a5a3a, 0x7c4f32, 0x946240];
const smooth = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const k = eio(p(t, keys[i - 1][0], keys[i][0])), a = keys[i - 1][1], b = keys[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k); } return keys[keys.length - 1][1]; };
const floorGlow = (w, h, col) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(col, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };
const blurGL = v => { canvas.style.filter = v; };

// ======================================================================
// Babak 1 — Hook: genggam, lepas, menggigil
function hookHand(s) {
  const sc = s.scene; s.bg = skyBg(0x1c1450, 0x4a3590, 0xd98a72, { midPos: .5, vig: .8, paper: .12 }); sc.add(s.bg.mesh);
  s.L = litS(sc, { sky: 0xe6e0ff, ground: 0x6a3a4a, hemi: 1.35, dirCol: 0xfff0d2, dirI: 2.5, dir: [-4, 6, 6] }, 3.4);
  s.h = makeHand(); sc.add(s.h.root);
}
function buildS1() {
  const s = addScene(B(1), B(2)); hookHand(s); const sc = s.scene;
  s.stars = stars(sc, 26, 5);
  const r = rng(4); s.coins = [[-.12, .42], [.16, .55], [-.02, .72], [-.22, .68], [.12, .3]].map(([x, y], i) => { const c = coin(.21); c.userData = { x, y, i, vx: (r() - .5) * 1.1, sp: 4 + r() * 5, d: i * .11 }; sc.add(c); return c; });
  s.t1 = title(s.layer, 'Cuba <em>genggam</em><br>tangan.', 250, 104); s.t2 = title(s.layer, '<em>Kuat-kuat.</em>', 290, 128);
  const K = at(1, 'kuat'), lose = at(1, 'hilang') - .1, q = V(0, 0, 0);
  s.update = t => {
    for (const m of s.stars) m.rotation.set(t, t * .7, 0);
    const up = eio(p(t, .15, 1.0)), close = eio(p(t, .3, 1.05)), hard = eo(p(t, K, K + .35)), rel = eio(p(t, lose - .1, lose + .35)), cold = p(t, lose, lose + .9);
    let P = mix(HD.CUP, HD.GRIP, close); P = mix(P, HD.TIGHT, hard); P = mix(P, HD.CLAW, rel); s.h.pose({ ...P, ve: hard * (1 - .6 * rel) });
    const beat = Math.max(0, Math.sin((t - .1) * Math.PI * 2 * 1.15)) ** 8, sh = shake(t, .004 * hard * (1 - rel) + .022 * eo(p(t, lose + .3, lose + .7)));
    s.h.root.rotation.set(lerp(-.95, -.08, up) + sh[1] * .8, lerp(.1, -.3, up) + Math.sin(t * .8) * .06, sh[2] * .8); s.h.root.position.set(sh[0], lerp(-.95, -.78, up) + sh[1], 0); s.h.root.scale.setScalar(1 + .018 * beat * hard); s.h.root.updateMatrixWorld(true);
    s.coins.forEach(c => {
      const u = c.userData, f = t - lose - u.d; c.visible = close < .82 || f > 0;
      if (f <= 0) { q.set(u.x, u.y, .3 + u.i * .012); s.h.wrist.localToWorld(q); c.position.copy(q); c.quaternion.copy(s.h.root.quaternion); c.rotateX(Math.PI / 2 + .1 * (u.i - 2)); }
      else { q.set(u.x * .8, .5, .6); s.h.wrist.localToWorld(q); c.position.set(q.x + u.vx * f, q.y + .5 * f - 3.6 * f * f, q.z + .5 * f); c.rotation.set(f * u.sp, u.i, f * 3); }
    });
    s.bg.mix({ top: 0x1c1450, mid: 0x4a3590, bot: 0xd98a72 }, { top: 0x0c1034, mid: 0x26346e, bot: 0x4a5a8c }, cold); s.L.dir.color.setHex(0xfff0d2).lerp(new THREE.Color(0xa8c4ff), cold * .8);
    const z = smooth(t, [[0, 6.9], [1.2, 6.2], [K + .7, 4.9], [lose, 4.7], [lose + 1.4, 5.7], [9, 5.5]]);
    s.camera.position.set(0, .5, z); s.camera.lookAt(0, lerp(.1, -.05, up), 0);
    fx(s.t1, ...rise(t, -.4, K - .02, 30)); fx(s.t2, vis(t, K - .02, lose - .2, .15), 0, .7 + .3 * pop(t, K - .02, .35));
  };
}

// Babak 2–4 — Ayat 19, 20, 21: panel kekal
const AY = 300;
const ayChip = (s, n) => chip(s.layer, `Surah Al-Ma’arij 70:${n}`, 222);
function buildS2() {
  const s = addScene(B(2), B(3)); hookHand(s); s.bg.set(0x0a1036, 0x1c2a60, 0x3a4a80); s.L.dir.color.setHex(0xb4ccff);
  ayChip(s, 19); s.pan = panel(s, [[AYAT[19], 19]], AY, [[0, 3, 3, at(2, 'Allah')]], [['“Sesungguhnya manusia dijadikan bersifat halu’.”', at(2, 'Sesungguhnya')]], 82);
  s.update = t => {
    s.pan.upd(t); const sh = shake(t, .013); s.h.pose(mix(HD.CLAW, HD.HALF, .5 + .5 * Math.sin(t * .9)));
    s.h.root.position.set(sh[0], -1.55 + sh[1], 0); s.h.root.rotation.set(0, -.3 + .1 * Math.sin(t * .5), sh[2]);
    s.camera.position.set(0, .3, lerp(5.6, 5.1, p(t, s.start, s.end))); s.camera.lookAt(0, .1, 0);
  };
}
function bill(sc, x, z, ry, big) {
  const tex = canvasTex(600, 840, (g, w, h) => {
    g.fillStyle = '#f7f4ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b2391'; g.fillRect(0, 0, w, 130); g.fillStyle = '#fff'; g.font = '800 66px Poppins'; g.textAlign = 'center'; g.fillText('BIL', w / 2, 90);
    g.fillStyle = '#c9c3d6'; for (let i = 0; i < 5; i++) g.fillRect(50, 185 + i * 58, i % 2 ? 330 : 430, 20); g.strokeStyle = '#d8402f'; g.lineWidth = 10; g.strokeRect(50, 520, w - 100, 230); g.fillStyle = '#d8402f'; g.font = '800 58px Poppins'; g.fillText('TERTUNGGAK', w / 2, 610); g.font = '800 82px Poppins'; g.fillText('RM 480', w / 2, 710);
  });
  const side = M(0xe8e2d0), m = new THREE.Mesh(new THREE.BoxGeometry(1.5 * big, .02, 2.1 * big), [side, side, new THREE.MeshLambertMaterial({ map: tex }), side, side, side]); m.position.set(x, .02, z); m.rotation.y = ry; sc.add(m); return m;
}
function buildS3() {
  const s = addScene(B(3), B(4)), sc = s.scene; s.bg = skyBg(0x0a1438, 0x16285c, 0x22386c); sc.add(s.bg.mesh);
  litS(sc, { sky: 0xa8c4ff, ground: 0x283050, hemi: 1.5, dirCol: 0xc8dcff, dirI: 2.0, dir: [-4, 7, 2] }, 5);
  table(sc, [0x4c5878, 0x44506e, 0x546084]);
  bill(sc, -1.0, -1.5, .28, .95).position.y = .015; bill(sc, 1.15, -1.75, -.3, .95).position.y = .017; bill(sc, -.35, -.4, .06, 1.25);
  s.h = makeHand(); sc.add(s.h.root);
  ayChip(s, 20); s.pan = panel(s, [[AYAT[20], 20]], AY, [[0, 3, 3, at(3, 'dia')]], [['“Apabila ditimpa kesusahan,', at(3, 'Apabila')], ['dia berkeluh-kesah.”', at(3, 'dia')]], 82);
  s.update = t => {
    s.pan.upd(t);
    const tap = i => { const x = ((t * 2.1 - i * .13) % 1 + 1) % 1; return x < .5 ? Math.sin(x * 2 * Math.PI) : 0; };
    s.h.pose({ c: [0, 1, 2, 3].map(i => [.3 - tap(i) * .34, .62, .42]), thd: [[.6, .7, .3], [.45, .8, .35], [.2, .9, .3]], sp: .1 }); const sh = shake(t, .006);
    s.h.root.position.set(.62 + sh[0], .92 + sh[1], .95); aim(s.h, [-.12, -.26, -1], [0, -1, .26]);
    s.camera.position.set(0, 6.6, lerp(5.5, 5.2, p(t, s.start, s.end))); s.camera.lookAt(0, 0, -2.0);
  };
}
function buildS4() {
  const s = addScene(B(4), B(5)), sc = s.scene; s.bg = skyBg(0x3a1c40, 0x8a4a3a, 0xe0904a); sc.add(s.bg.mesh);
  litS(sc, { sky: 0xffe8c4, ground: 0x6a4030, hemi: 1.5, dirCol: 0xffdca0, dirI: 2.5, dir: [-3, 7, 3] }, 5); table(sc, WOOD);
  s.pile = new THREE.Group(); sc.add(s.pile); const r = rng(8);
  for (let i = 0; i < 80; i++) { const c = coin(.17 + r() * .04), a = r() * 6.28, d = Math.sqrt(r()) * 1.05, hgt = (1.05 - d) * .75 * r(); c.position.set(Math.cos(a) * d * 1.05, .03 + hgt, Math.sin(a) * d * .7); c.rotation.set((r() - .5) * .8, r() * 6, (r() - .5) * .8); s.pile.add(c); }
  s.trail = [...Array(7)].map((_, i) => { const c = coin(.18); c.position.set(-.9 + i * .33, .03, -1.7 + (i % 3) * .5); sc.add(c); return c; });
  s.h = makeHand(); s.o = makeHand({ mirror: true, sleeve: 0x7f93a8, cuff: 0x68798c, skin: 0xd9a074 }); sc.add(s.h.root, s.o.root); s.gl = glow(0xffc860, 3.6); s.pile.add(s.gl); s.gl.position.set(0, .7, .2);
  ayChip(s, 21); s.pan = panel(s, [[AYAT[21], 21]], AY, [[0, 3, 3, at(4, 'dia')]], [['“Dan apabila mendapat kebaikan,', at(4, 'Dan')], ['dia amat kedekut.”', at(4, 'dia')]], 82);
  s.update = t => {
    s.pan.upd(t); const k = smooth(t, [[s.start + .2, 0], [s.start + 1.3, .4], [s.start + 1.7, .4], [s.start + 2.9, .85], [s.start + 3.2, .85], [s.end - .8, 1]]);
    s.pile.position.set(lerp(.05, .5, k), 0, lerp(-1.55, .75, k)); s.pile.children.forEach((c, i) => { if (c !== s.gl) c.position.y = Math.max(.03, c.position.y); }); s.gl.material.opacity = .32;
    s.h.pose({ c: [[.35, .5, .3], [.38, .52, .3], [.4, .52, .3], [.44, .55, .3]], thd: HD.CUP.thd, sp: .02 });
    s.h.root.position.set(s.pile.position.x + 1.25, .5, s.pile.position.z - .35); aim(s.h, [-1, -.06, -.42], [-.4, -.1, 1]);
    const beg = Math.sin(t * 2.4) * .03; s.o.pose(HD.CUP); s.o.root.position.set(-2.5, .34 + beg, .35); aim(s.o, [1, .12, -.42], [-.1, 1, .12]);
    s.camera.position.set(0, 6.6, lerp(5.6, 5.3, p(t, s.start, s.end))); s.camera.lookAt(0, 0, -2.0);
  };
}

// ======================================================================
// Babak 5 — Tha'lab: kitab, satu perkataan, dua ayat
function pageTex(word) {
  return canvasTex(700, 960, (g, w, h) => {
    g.fillStyle = '#f3e4bf'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b98a4a'; g.lineWidth = 6; g.strokeRect(36, 36, w - 72, h - 72);
    g.fillStyle = '#c9ae7c'; for (let i = 0; i < 11; i++) { if (word && (i === 5 || i === 6)) continue; const q = [1, .92, .97, .7, 1, .95, .9, 1, .82, .95, .6][i], x1 = w - 80; g.beginPath(); g.roundRect(x1 - (w - 160) * q, 100 + i * 74, (w - 160) * q, 20, 10); g.fill(); }
    if (word) { g.fillStyle = '#ffd35a'; g.beginPath(); g.roundRect(150, 445, w - 300, 150, 30); g.fill(); g.fillStyle = '#3b1f10'; g.font = '700 120px Amiri'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(AYAT[19][3], w / 2, 520); }
  });
}
function buildS5() {
  const s = addScene(B(5), B(6)), sc = s.scene; s.bg = skyBg(0x1a1038, 0x3a2350, 0x4a2c34); sc.add(s.bg.mesh);
  litS(sc, { sky: 0xffe6c8, ground: 0x4a2c30, hemi: 1.3, dirCol: 0xffe0a8, dirI: 2.4, dir: [-4, 8, 2] }, 5); table(sc, [0x5c3a2c, 0x523226, 0x664232]);
  s.bk = new THREE.Group(); s.bk.position.set(0, 0, -.35); sc.add(s.bk); const PW = 1.72, PD = 2.36, cov = M(0x6a2430), pg = M(0xe9d8ac), side = M(0xd8c494);
  s.bk.add(box(3.75, .08, 2.6, cov, 0, .04, 0)); const blank = pageTex(false), w = pageTex(true);
  const mk = tex => new THREE.MeshLambertMaterial({ map: tex });
  s.bk.add(new THREE.Mesh(new THREE.BoxGeometry(PW, .22, PD), [side, side, mk(blank), side, side, side])); s.bk.children[1].position.set(-PW / 2 - .02, .19, 0);
  s.bk.add(new THREE.Mesh(new THREE.BoxGeometry(PW, .22, PD), [side, side, mk(w), side, side, side])); s.bk.children[2].position.set(PW / 2 + .02, .19, 0);
  // two leaves turned one after the other (an Arabic book turns left to right)
  s.leaf = [0, 1].map(i => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(PW, .012, PD), [side, side, mk(blank), mk(blank), side, side]); m.position.x = PW / 2; g.add(m); g.position.set(0, .31 + i * .014, 0); s.bk.add(g); return g; });
  s.h = makeHand(); sc.add(s.h.root); s.gl = glow(0xffc850, 2.4); sc.add(s.gl);
  const T1 = at(5, 'Allah'), T0 = at(5, 'halu');
  s.q = el(s.layer, `<span class="gold">${AYAT[19][3]}</span> = <b>?</b>`, 'ar', { position: 'absolute', left: 0, right: 0, top: '196px', textAlign: 'center', fontSize: '122px', lineHeight: '1.5', fontWeight: 700, textShadow: '0 8px 30px rgba(20,8,60,.6)' });
  s.cards = [20, 21].map((n, i) => el(s.layer, `<div class="ay" style="font-size:62px;line-height:1.75">${AYAT[n].join(' ')} <span class="no">﴿${AR(n)}﴾</span></div>`, 'ayp', { top: 388 + i * 150 + 'px', left: '120px', right: '120px', padding: '10px 20px 14px' }));
  s.tt = title(s.layer, 'Allah <em>tafsirkan sendiri</em> dalam ayat 20–21.', 692, 42); s.src = src2(s, 'Sumber: Tha’lab, ‘Umdat al-Huffaz, 4/254', 752);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 1080 1920'); Object.assign(svg.style, { position: 'absolute', inset: 0, width: '1080px', height: '1920px', filter: 'drop-shadow(0 0 14px #ffb830)' }); s.layer.prepend(svg);
  s.ln = [0, 1].map(() => { const q = document.createElementNS(NS, 'path'); for (const [a, b] of [['fill', 'none'], ['stroke', '#ffe08a'], ['stroke-width', 7], ['stroke-linecap', 'round'], ['pathLength', 1], ['stroke-dasharray', 1]]) q.setAttribute(a, b); svg.appendChild(q); return q; });
  const word = V(PW / 2 + .02, .33, -.35 + (520 / 960 - .5) * PD);
  s.update = t => {
    s.leaf.forEach((g, i) => { const k = eio(p(t, s.start + .35 + i * .6, s.start + 1.0 + i * .6)); g.rotation.z = lerp(0, Math.PI, k); g.children[0].rotation.z = 0; g.visible = k < 1 || true; g.position.y = lerp(.315 + (1 - i) * .014, .315 + i * .014, k); });
    // finger: turns the leaf, scans the lines, rests under the word
    s.h.pose(HD.POINT); aim(s.h, [-.5, -.42, -1], [.05, -1, .4]);
    const g = smooth(t, [[s.start, [1.9, .9, 1.4]], [s.start + .35, [1.5, .42, .3]], [s.start + 1.0, [-.3, 1.7, .3]], [s.start + 1.6, [1.45, .4, -1.1]], [s.start + 2.1, [.5, .37, -1.1]], [s.start + 2.4, [1.5, .37, -.9]], [s.start + 3.0, [.5, .37, -.85]], [s.start + 3.5, [1.45, .38, word.z + .32]], [s.start + 4.2, [.95, .36, word.z + .34]]]);
    pin(s.h, s.h.fingers[0].c, V(0, .2, .1), V(...g)); s.gl.position.copy(word).add(V(0, .2, 0)); s.gl.material.opacity = .55 * vis(t, s.start + 3.8, 1e9, .5) * (.85 + .15 * Math.sin(t * 4));
    s.camera.position.set(0, lerp(7.0, 6.7, p(t, s.start, s.end)), 4.3); s.camera.lookAt(0, 0, -1.15); s.camera.updateMatrixWorld();
    fx(s.q, vis(t, T0), 0, .7 + .3 * pop(t, T0, .45)); s.q.children[1].style.color = t > T1 ? '#ffc845' : '#fff';
    const [x, y] = project(word, s.camera);
    s.ln.forEach((q, i) => { const k = eio(p(t, T1 + .5 + i * .3, T1 + 1.3 + i * .3)), X = i ? 972 : 108, Y = i ? 612 : 462; q.setAttribute('d', `M${x} ${y - 30} C ${i ? 1070 : 60} ${y - 60}, ${i ? 1090 : 0} ${Y + 90}, ${X + (i ? -14 : 14)} ${Y}`); q.setAttribute('stroke-dashoffset', 1 - k); q.style.opacity = k > 0 ? 1 : 0; });
    s.cards.forEach((c, i) => { fx(c, ...rise(t, T1 + .35 + i * .3)); const hit = vis(t, T1 + 1.3 + i * .3, 1e9, .3); c.style.borderColor = `rgba(255,200,69,${.45 + .55 * hit})`; });
    fx(s.tt, ...rise(t, at(5, 'tafsirkan'))); fx(s.src, ...rise(t, at(5, 'sendiri') + .3));
  };
}

// ======================================================================
// Babak 6 — Gelabah dan genggam: dua sisi, satu tangan
function buildS6() {
  const s = addScene(B(6), B(7)), sc = s.scene; s.bg = skyBg(0x241a5c, 0x4a3590, 0x9a6a92, { vig: .7 }); sc.add(s.bg.mesh);
  s.L = litS(sc, { sky: 0xeae4ff, ground: 0x5a3a4a, hemi: 1.4, dirCol: 0xfff0dc, dirI: 2.3, dir: [-3, 6, 6] }, 3.6);
  const half = (c1, c2) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 14), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; g.fillRect(0, 0, w, h); }) })); m.position.z = -3; sc.add(m); return m; };
  s.a = half('#14265e', '#3f6aa8'); s.b = half('#8a3a2a', '#f0a850'); s.bar = box(.05, 14, .02, basic(0xffffff, { transparent: true }), 0, 0, -2.9); sc.add(s.bar);
  s.l = makeHand(); s.r = makeHand(); sc.add(s.l.root, s.r.root); s.coins = [0, 1, 2].map(i => { const c = coin(.17); sc.add(c); return c; }); s.gl = glow(0xffe0a0, 4.4); sc.add(s.gl);
  const lab = (h, x) => { const e = el(s.layer, h, 'side', { left: x + 'px', width: '440px', top: '300px', justifyContent: 'center', textAlign: 'center', padding: '24px 16px' }); return e; };
  s.t1 = lab('<div><span>Susah datang →</span><b style="color:#2f62b8">gelabah</b></div>', 50); s.t2 = lab('<div><span>Senang datang →</span><b style="color:#d9822a">genggam</b></div>', 558);
  const T1 = at(6, 'Bila'), T2 = at(6, 'Bila', 1), J = SCENES[5][1] + .1;
  s.update = t => {
    const j = eio(p(t, J, J + .75)), on2 = eio(p(t, T2 - .1, T2 + .5)), sh = shake(t, .017 * (1 - j)), X = lerp(.98, 0, j), end = mix(HD.CLAW, HD.HALF, .8);
    s.l.pose(mix(HD.CLAW, end, j)); s.r.pose(mix(mix(HD.CUP, HD.TIGHT, on2), end, j)); s.r.root.visible = j < .97;
    s.l.root.position.set(-X + sh[0], -1.0 + sh[1], 0); s.l.root.rotation.set(0, lerp(.25, -.25, j), sh[2]); s.r.root.position.set(X, -1.0, -.001); s.r.root.rotation.set(0, -.25, 0);
    s.a.position.x = -3 - j * .001; s.b.position.x = 3; s.a.material.opacity = s.b.material.opacity = 1 - eio(p(t, J + .2, J + .9)); s.bar.material.opacity = 1 - eio(p(t, J, J + .4));
    s.r.root.updateMatrixWorld(true); s.coins.forEach((c, i) => { const q = V(-.14 + i * .15, .5 + i * .07, .32); s.r.wrist.localToWorld(q); c.position.copy(q); c.rotation.set(1.4, 0, .2 * i); c.visible = on2 < .8; });
    s.gl.position.set(0, -.2, -1); s.gl.material.opacity = .75 * vis(t, J + .4, 1e9, .5); s.camera.position.set(0, .2, lerp(7.4, 5.6, eio(p(t, J, J + 1.6)))); s.camera.lookAt(0, .05, 0);
    fx(s.t1, vis(t, T1), 0, .7 + .3 * pop(t, T1, .4)); fx(s.t2, vis(t, T2), 0, .7 + .3 * pop(t, T2, .4));
  };
}

// ======================================================================
// Babak 7 — Uncang berlubang
function buildS7() {
  const s = addScene(B(7), B(8)), sc = s.scene; s.bg = skyBg(0x2a1c5a, 0x5a3a7c, 0xc8785a, { vig: .7 }); sc.add(s.bg.mesh);
  s.L = litS(sc, { sky: 0xffeedc, ground: 0x5a3a3a, hemi: 1.4, dirCol: 0xffe6c0, dirI: 2.4, dir: [-4, 6, 6] }, 4.6, [0, -1, 0]); s.stars = stars(sc, 40, 61, [9, 18]);
  const pts = [[.16, -1.32], [.62, -1.24], [1.02, -.85], [1.12, -.35], [.92, .2], [.56, .56], [.44, .7], [.62, .92], [.7, 1.0]].map(([x, y]) => new THREE.Vector2(x, y));
  const cloth = M(0xa8683a, { side: THREE.DoubleSide }); s.bag = new THREE.Group(); sc.add(s.bag); s.bag.add(new THREE.Mesh(jitter(new THREE.LatheGeometry(pts, 11), .07, 3), cloth));
  const tie = new THREE.Mesh(new THREE.TorusGeometry(.47, .06, 5, 12), M(0xe3ad3e, { emissive: 0x3a2000 })); tie.rotation.x = Math.PI / 2; tie.position.y = .7; s.bag.add(tie);
  // torn hole at the bottom, with stitches gone
  const hole = new THREE.Mesh(jitter(new THREE.CircleGeometry(.36, 8), .12, 5), basic(0x24120c)); hole.position.set(.1, -1.0, .85); hole.rotation.set(.75, .08, 0); s.bag.add(hole);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, f = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 3), M(0x8a5230)); f.position.set(.1 + Math.cos(a) * .37, -1.0 + Math.sin(a) * .26, .87 + Math.sin(a) * .26); f.rotation.z = a - Math.PI / 2; s.bag.add(f); }
  // hung from a beam so nothing hides the hole
  const wood = M(0x7a4c28); sc.add(box(7, .22, .3, wood, 0, 2.75, -.75)); for (const x of [-1, 1]) { const g = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.15, 5), M(0xd8b070)); g.position.set(x * .5, 1.72, -.38); g.rotation.set(-.35, 0, 0); sc.add(g); }
  const fl = new THREE.Mesh(jitter(new THREE.CylinderGeometry(3.4, 3.2, .4, 13), .1, 7), M(0x6a4a5a)); fl.position.y = -4.0; sc.add(fl);
  s.h = makeHand(); sc.add(s.h.root);
  s.inC = [...Array(9)].map(() => { const c = coin(.19); sc.add(c); return c; }); s.outC = [...Array(9)].map(() => { const c = coin(.19); sc.add(c); return c; });
  const r = rng(6); s.heap = [...Array(30)].map((_, i) => { const c = coin(.19), a = r() * 6.28, d = Math.sqrt(r()) * 1.1; c.position.set(.1 + Math.cos(a) * d, -3.76 + (1.1 - d) * .22 * r(), 1.5 + Math.sin(a) * d * .6); c.rotation.set((r() - .5) * .5, r() * 6, (r() - .5) * .5); c.userData.t = s.start + .8 + i * .32; sc.add(c); return c; });
  s.t1 = title(s.layer, 'Resah melampau<br>+ <em>tamak melampau.</em>', 240, 78); s.src = src2(s, 'Sumber: Tafsir At-Tabari, Jami’ al-Bayan, 23/266', 440);
  s.t2 = title(s.layer, 'Hati yang rasa<br><em>tak pernah cukup.</em>', 240, 88); const D = at(7, 'Dua');
  s.update = t => {
    for (const m of s.stars) m.rotation.set(t, t * .6, 0);
    s.h.pose(mix(HD.PINCH, HD.CUP, .25 + .2 * Math.sin(t * 7))); s.h.root.position.set(1.65, 2.35 + Math.sin(t * 3.5) * .06, .35); aim(s.h, [-1, -.45, .02], [-.4, -1, .3]);
    s.inC.forEach((c, i) => { const u = (t * 1.55 + i / 9 * 3) % 3 / 3 * 2.6; const f = clamp(u); c.visible = u < 1; c.position.set(lerp(.35, .05, f) + Math.sin(i * 5) * .16, 1.75 - 1.5 * f * f, .3 + Math.cos(i * 3) * .1); c.rotation.set(f * 6 + i, i, f * 4); });
    s.outC.forEach((c, i) => { const f = ((t - s.start) * .95 + i / 9) % 1; c.visible = t > s.start + .5; c.position.set(.1 + Math.sin(i * 7) * .22 * (1 + f), -1.12 - 2.6 * f * f, 1.0 + .55 * f); c.rotation.set(f * 9 + i, i * 2, f * 5); });
    s.heap.forEach(c => { c.scale.setScalar(Math.max(.001, pop(t, c.userData.t, .25))); }); s.bag.rotation.z = Math.sin(t * 2.2) * .025; s.bag.scale.set(1 + Math.sin(t * 9) * .006, 1, 1);
    const k = eio(p(t, s.start + 2.0, at(7, 'bercampur') + .6)); s.camera.position.set(lerp(.5, 0, k), lerp(2.0, -1.6, k), lerp(7.8, 9.4, k)); s.camera.lookAt(0, lerp(1.75, -1.0, k), 0);
    fx(s.t1, ...rise(t, at(7, 'resah'), D - .1)); fx(s.src, ...rise(t, at(7, 'Imam') + .3, D - .1)); fx(s.t2, ...rise(t, at(7, 'hati') - .05));
  };
}

// ======================================================================
// Babak 8 — Peti duit di bawah selimut, bayang membesar
function buildS8() {
  const s = addScene(B(8), B(9)), sc = s.scene; s.bg = skyBg(0x070a24, 0x0e1440, 0x141a4a); sc.add(s.bg.mesh);
  litS(sc, { sky: 0x7f90d8, ground: 0x20203c, hemi: 1.05, dirCol: 0xffd090, dirI: 1.7, dir: [-2, 3.5, 6] }, 4.5, [0, 0, 0]);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), M(0x46508e)); wall.position.set(0, 3, -2.6); wall.userData.noSh = 1; sc.add(wall); for (let i = 0; i < 9; i++) { const b = box(.06, 14, .05, M(0x39427c), -4.8 + i * 1.2, 3, -2.58); b.userData.noSh = 1; sc.add(b); }
  // looming shadow: the same hand, flattened on the wall
  s.sh = new THREE.Group(); sc.add(s.sh); s.shH = makeHand(); s.shH.root.rotation.y = .2; s.shH.root.scale.z = .12; s.sh.add(s.shH.root); const dark = basic(0x0b0e2c); s.sh.traverse(m => { if (m.isMesh) { m.material = dark; m.userData.noSh = 1; } });
  // bed, pillow, blanket
  sc.add(box(7, .8, 4.4, M(0x5a3a30), 0, -1.55, .2), box(6.6, .5, 4.2, M(0xd8dcf0), 0, -.95, .2)); const pil = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(1, 2), .1, 4), M(0xeef0fc)); pil.scale.set(1.35, .42, .7); pil.position.set(-1.25, -.4, -1.2); sc.add(pil);
  const ck = canvasTex(256, 256, (g) => { g.fillStyle = '#3d57a8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#5470c4'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.fillStyle = '#ffc845'; g.fillRect(124, 0, 8, 256); g.fillRect(0, 124, 256, 8); }); ck.wrapS = ck.wrapT = THREE.RepeatWrapping; ck.repeat.set(5, 5);
  const bg = new THREE.PlaneGeometry(6.4, 4.6, 30, 22); bg.rotateX(-Math.PI / 2); const pos = bg.attributes.position, r = rng(9);
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), a = Math.exp(-(((x + .25) / 1.35) ** 6)), top = .02 + .1 * Math.sin(x * 3 + z) + r() * .06; const sl = 2.35 * eio(clamp((x - .95) / .7)) * eio(clamp((2.15 - z) / .55)) * eio(clamp((z + 1.9) / 1.2)); pos.setY(i, top + Math.max(sl, 1.42 * a * eio(clamp((1.0 - z) / .35)) * eio(clamp((z + 1.9) / .9)))); } bg.computeVertexNormals();
  s.bl = new THREE.Mesh(bg, new THREE.MeshLambertMaterial({ map: ck, flatShading: true, side: THREE.DoubleSide })); s.bl.position.set(0, -.68, -.05); sc.add(s.bl);
  // chest
  const c = new THREE.Group(), wd = M(0x8a5230), gd = M(0xe3ad3e, { emissive: 0x4a2c00 }); c.add(box(1.7, .75, 1.0, wd, 0, .37, 0)); const lid = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1.7, 8, 1, false, 0, Math.PI), wd); lid.rotation.z = Math.PI / 2; lid.position.y = .75; c.add(lid);
  for (const x of [-.7, .7]) { c.add(box(.16, .78, 1.04, gd, x, .37, 0)); const b = new THREE.Mesh(new THREE.CylinderGeometry(.52, .52, .16, 8, 1, false, 0, Math.PI), gd); b.rotation.z = Math.PI / 2; b.position.set(x, .75, 0); c.add(b); } c.add(box(.3, .34, .1, gd, 0, .68, .53)); for (let i = 0; i < 9; i++) { const q = coin(.14); q.position.set(-.95 + i * .24, .03, .75 + (i % 3) * .16); c.add(q); } c.position.set(-.35, -.62, .75); sc.add(c); s.c = c;
  s.h = makeHand(); sc.add(s.h.root); const m2 = new THREE.PointLight(0xffb860, 14, 8, 1.6); m2.position.set(-2.4, .9, 2.4); sc.add(m2);
  chip(s.layer, 'Hadis Nabi ﷺ', 222).style.fontFamily = 'Poppins, Amiri';
  s.pan = panel(s, [[HADIS, null]], AY, [[0, 4, 5, at(8, 'kedekut')], [0, 6, 7, at(8, 'pengecut')]], [['“Seburuk-buruk sifat pada seseorang:', at(8, 'antara')], ['kedekut yang menggelisahkan,', at(8, 'kedekut')], ['dan pengecut yang mencabut hati.”', at(8, 'dan')]], 74);
  s.src = src2(s, 'Sumber: Sunan Abi Dawud no. 2511, sahih (al-Albani)', 742); fx(s.src, 1);
  s.update = t => {
    s.pan.upd(t); const sh = shake(t, .006), k = p(t, s.start, s.end), sq = .5 + .5 * Math.sin(t * 1.6);
    s.h.pose({ c: [0, 1, 2, 3].map(i => [.5 + .08 * sq, .62 + .1 * sq, .4]), thd: [[.6, .7, .4], [.4, .8, .45], [.1, .9, .4]], sp: .1, ve: .5 }); s.h.root.position.set(.72 + sh[0], .86 + sh[1], .98); aim(s.h, [-1, -.18, .18], [-.12, -.75, -.6]);
    s.sh.position.set(lerp(1.6, 2.5, k), lerp(.35, .45, k), -2.3); s.sh.scale.setScalar(lerp(.95, 1.9, eio(k))); s.shH.pose(mix(HD.CLAW, HD.HALF, .3 + .2 * Math.sin(t * 1.4))); s.shH.root.rotation.z = 1.25 + Math.sin(t * 1.1) * .04;
    s.camera.position.set(0, 2.1, lerp(9.4, 8.8, k)); s.camera.lookAt(0, 1.55, 0);
  };
}

// ======================================================================
// Babak 9 — Benih tumbuh pada dua cuaca
function buildS9() {
  const s = addScene(B(9), B(10)), sc = s.scene; s.bg = skyBg(0x3f9be0, 0x9ad4f0, 0xffe6b0, { vig: .35 }); sc.add(s.bg.mesh);
  s.L = litS(sc, { sky: 0xffffff, ground: 0x7a8a5a, hemi: 1.5, dirCol: 0xfff0c0, dirI: 2.6, dir: [3, 8, 4] }, 4);
  for (const [x, y, z, a, b, c] of [[-3, -3.6, -6, 0x6fb35a, 4, 2.2], [3.2, -3.9, -7, 0x5fa34e, 4.6, 2.6], [0, -4.4, -4, 0x82c266, 6, 2]]) { const m = mound(x * 3 + 11, a, b, c, 2); m.position.set(x, y, z); sc.add(m); }
  s.sun = new THREE.Group(); s.sun.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 1), basic(0xffe070)), glow(0xffc040, 4)); sc.add(s.sun);
  s.cl = [[-1.9, 2.75, .8], [0, 3.05, 1.0], [1.8, 2.7, .85]].map(([x, y, k], i) => { const g = new THREE.Group(), r = rng(70 + i), m = M(0x8d98b8); for (let j = 0; j < 5; j++) { const q = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.42 + r() * .25, 1), .1, i * 9 + j), m); q.position.set((j - 2) * .42, (r() - .3) * .25 - Math.abs(j - 2) * .1, 0); g.add(q); } g.scale.setScalar(k * 1.25); g.userData = { x, y }; sc.add(g); return g; });
  s.rain = rain(520, [-2.8, 2.8, -4, 4, -1.6, 1.4], 5, { opacity: 1, color: 0xf0f6ff, speed: 7, len: .26 }); sc.add(s.rain);
  s.h = makeHand(); s.o = makeHand({ mirror: true }); sc.add(s.h.root, s.o.root);
  s.pl = new THREE.Group(); sc.add(s.pl); const soil = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.42, 1), .07, 2), M(0x5a3a28)); soil.scale.set(1.1, .5, .9); s.pl.add(soil);
  s.seed = new THREE.Mesh(new THREE.IcosahedronGeometry(.13, 1), M(0xe0b060)); s.seed.scale.set(.8, 1.25, .8); s.seed.position.y = .3; s.pl.add(s.seed); const gr = M(0x4fa548), lg = [0x6cc75a, 0x58b44c];
  s.stem = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, 1, 6).translate(0, .5, 0), gr); s.stem.position.y = .15; s.pl.add(s.stem);
  s.lv = [...Array(7)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 6, 4), M(lg[i % 2])); m.geometry.scale(1.25, .22, .62).translate(.24, 0, 0); s.pl.add(m); return m; });
  const TS = at(9, 'senang') - .1, TR = at(9, 'susah') - .55, TE = at(9, 'dan'); s.spk = [...Array(16)].map((_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.06, 0), basic(0xfff0a0)); sc.add(m); return m; });
  const mk = (h, x) => el(s.layer, h, 'side', { left: x + 'px', width: '440px', top: '240px', justifyContent: 'center', textAlign: 'center', padding: '20px 16px' });
  s.c1 = mk('<div><span>Senang →</span><b style="color:#d9822a">syukur</b></div>', 50); s.c2 = mk('<div><span>Susah →</span><b style="color:#2f62b8">sabar</b></div>', 558);
  s.t = title(s.layer, 'Kedua-duanya <em>baik untuknya.</em>', 420, 58); s.src = src2(s, 'Sumber: Sahih Muslim no. 2999', 520);
  s.update = t => {
    const w = eio(p(t, TR, TR + 1.0)), back = eio(p(t, TE + .2, TE + 1.4)), wet = w * (1 - .55 * back), grow = .12 * eo(p(t, s.start + 1.6, TS)) + .43 * eio(p(t, TS, TR)) + .45 * eio(p(t, TR + .4, TE + .8)), c = V(0, -1.05 + Math.sin(t * 1.5) * .03, .5);
    s.bg.mix({ top: 0x3f9be0, mid: 0x9ad4f0, bot: 0xffe6b0 }, { top: 0x3c4a70, mid: 0x6c7fa4, bot: 0xa8b8c8 }, wet); s.L.dir.intensity = 2.6 - 1.4 * wet; s.sun.position.set(1.35, lerp(1.95, 1.4, w), -4); s.sun.scale.setScalar(lerp(1, .55, wet));
    s.cl.forEach((g, i) => g.position.set(lerp(g.userData.x * 3.4 + (i === 1 ? -7 : 0), g.userData.x, w) + Math.sin(t + i) * .05 + (i - 1) * back * .5, lerp(g.userData.y, g.userData.y - 1.35, 1), -1.5));
    s.rain.material.opacity = clamp(w * 2 - 1) * (1 - .7 * back); s.rain.userData.update(t, (x, y, z) => x > -1.35 && x < 1.0 && y < 1.0 || y > 1.6);
    s.h.pose(HD.CUP); s.h.root.position.set(c.x + .05, c.y - .45, c.z + .75); aim(s.h, [0, .18, -1], [0, 1, .22]);
    s.o.pose({ ...HD.FLAT, c: [[.18, .15, .1], [.18, .15, .1], [.2, .16, .1], [.22, .18, .1]] }); s.o.root.position.set(lerp(-4.2, -1.35, w), lerp(.4, .62, w) + Math.sin(t * 2) * .02 + back * .12, .55); aim(s.o, [1, .22, -.12], [.15, -1, .25]);
    s.pl.position.set(c.x + .02, c.y - .02, c.z + .08); s.stem.scale.set(1, Math.max(.01, grow * 1.35), 1); s.seed.visible = grow < .1; s.seed.position.y = .3 - p(t, s.start + 1.2, s.start + 1.9) * .25;
    s.lv.forEach((m, i) => { const h = .18 + i * .19, k = clamp((grow * 1.35 + .1 - h) / .3); m.scale.setScalar(Math.max(.001, k * (1.25 - i * .08))); m.position.set(0, Math.min(h, grow * 1.35 + .15) + .05, 0); m.rotation.set(0, i * 2.4, .45 + Math.sin(t * 2 + i) * .05); });
    s.spk.forEach((m, i) => { const a = p(t, TS + .3 + (i % 4) * .12, TS + 1.7), an = i / 16 * 6.28; m.visible = a > 0 && a < 1; m.position.set(Math.cos(an) * (.5 + a), c.y + .4 + a * 1.2 + (i % 3) * .2, .7 + Math.sin(an) * .5); m.scale.setScalar(Math.max(.01, 1 - a)); m.rotation.set(t * 4, t * 3, 0); });
    s.camera.position.set(lerp(-.4, .3, p(t, s.start, s.end)), 1.1, 7.6); s.camera.lookAt(0, .1, 0);
    fx(s.c1, vis(t, TS), 0, .7 + .3 * pop(t, TS, .4)); fx(s.c2, vis(t, at(9, 'susah')), 0, .7 + .3 * pop(t, at(9, 'susah'), .4)); fx(s.t, ...rise(t, TE)); fx(s.src, ...rise(t, at(9, 'Muslim')));
  };
}

// ======================================================================
// Babak 10 — Dua syiling sama, dua riak berbeza
function buildS10() {
  const s = addScene(B(10), B(11)), sc = s.scene; s.bg = skyBg(0x0c2a5a, 0x14508a, 0x1a6a9c); sc.add(s.bg.mesh);
  litS(sc, { sky: 0xd4ecff, ground: 0x1a4a6a, hemi: 1.5, dirCol: 0xfff2d8, dirI: 2.2, dir: [-4, 8, 3] }, 6);
  s.w = new THREE.Mesh(new THREE.PlaneGeometry(13, 17, 32, 42).rotateX(-Math.PI / 2), M(0x2a86c0)); s.w.position.z = -1; sc.add(s.w); s.base = s.w.geometry.attributes.position.array.slice();
  const A = V(-.75, 0, -2.0), R = V(.35, 0, .95), T1 = at(10, 'mendapati') + .05, T2 = at(10, 'dua') - .05; s.D = [[A, T1, 1.0], [R, T2, 2.0]];
  s.sets = s.D.map(([c, T, k], j) => ({ c, T, k, coin: (() => { const q = coin(.26); sc.add(q); return q; })(), rings: [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 4, 28).rotateX(Math.PI / 2), basic(j ? 0xffc0a0 : 0xd8ffe8, { transparent: true })); m.position.copy(c); sc.add(m); return m; }), dr: [...Array(j ? 26 : 13)].map((_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(j ? .09 : .06, 0), basic(0xd8f0ff)); sc.add(m); return m; }), lab: el(s.layer, j ? 'Rugi · 2×' : 'Untung · 1×', 'cloudlab', { fontSize: j ? '58px' : '38px', fontWeight: 800, color: j ? '#c23a2a' : '#1f8a44', padding: '6px 28px' }) }));
  s.h = makeHand(); sc.add(s.h.root);
  s.t = title(s.layer, 'Rasa rugi ≈ <em>2×</em><br>rasa untung', 240, 92); s.src = src2(s, 'Sumber: Kahneman &amp; Tversky,<br>Prospect Theory (1979)', 470);
  s.update = t => {
    const P = s.w.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = s.base[i * 3], z = s.base[i * 3 + 2]; let y = Math.sin(x * 1.3 + t * 1.1) * .05 + Math.cos(z * 1.1 - t * .9 + x) * .05; for (const [c, T, k] of s.D) if (t > T) { const d = Math.hypot(x - c.x, z - 1 - c.z), f = (t - T); y += k * .13 * Math.sin(d * 6 - f * 9) * Math.exp(-d / k * 1.3) * Math.exp(-f * .45) * clamp(f * 3); } P.setY(i, y); } P.needsUpdate = true; s.w.geometry.computeVertexNormals();
    const pos = smooth(t, [[s.start, [1.9, 3.4, -1.0]], [T1 - .9, [A.x + .1, 2.0, A.z + .1]], [T1, [A.x + .1, 2.0, A.z + .1]], [T1 + 1.1, [R.x + .1, 2.0, R.z + .1]], [T2, [R.x + .1, 2.0, R.z + .1]], [T2 + 1.2, [3.4, 3.4, R.z + 1]]]);
    const open = Math.max(vis(t, T1 - .45, T1 + .5, .12), vis(t, T2 - .45, T2 + 3, .12)); s.h.pose(mix(HD.PINCH, HD.HALF, open)); aim(s.h, [-.55, -1, -.25], [-1, .45, .2]); pin(s.h, s.h.fingers[0].c, V(0, .22, .15), V(...pos)); s.h.root.visible = t < T2 + 1.3;
    s.sets.forEach((q, j) => {
      const f = clamp((t - q.T + .42) / .42), held = j ? t > T1 + .15 : true; q.coin.visible = held && t < q.T + .05; q.coin.position.set(...pos); if (f > 0) q.coin.position.set(q.c.x, lerp(1.95, 0, f * f), q.c.z); else q.coin.position.y -= .12; q.coin.rotation.set(1.3 + f * 4, .4, 0);
      q.rings.forEach((m, i) => { const a = p(t, q.T + i * .32, q.T + i * .32 + 2.2), R0 = q.k * (1 - i * .27) * .98; m.visible = a > 0; m.scale.set(eo(a) * R0 + .01, 1 + q.k, eo(a) * R0 + .01); m.position.y = .13; m.material.opacity = .9 * (1 - .45 * a) * (i ? .75 : 1); });
      q.dr.forEach((m, i) => { const a = t - q.T, an = i * 2.4, v = (.5 + (i % 5) * .13) * q.k; m.visible = a > 0 && a < 1.2; m.position.set(q.c.x + Math.cos(an) * v * a * .9, Math.max(-.2, (1.7 + (i % 4) * .45) * Math.sqrt(q.k) * 1.15 * a - 3.4 * a * a), q.c.z + Math.sin(an) * v * a * .9); m.rotation.set(a * 9, i, 0); });
    });
    s.camera.position.set(0, 9.6, 6.6); s.camera.lookAt(0, 0, -1.35); s.sets.forEach((q, j) => tag(q.lab, q.c, s.camera, pop(t, q.T + .35, .4)));
    fx(s.t, ...rise(t, at(10, 'dua'))); fx(s.src, ...rise(t, at(10, 'Daniel')));
  };
}

// ======================================================================
// Babak 11–12 — Jalan keluar: pintu renggang, kemudian terbuka luas
function room(s) {
  const sc = s.scene; s.bg = skyBg(0x05061a, 0x0a0c28, 0x0e1030); sc.add(s.bg.mesh);
  s.L = lights(sc, { sky: 0x5868b0, ground: 0x282848, hemi: 1.2, dirCol: 0xffe2a8, dirI: 0, dir: [.4, 3.2, -4] });
  const w = M(0x3a4078), fr = M(0x7a5232), z = -4; sc.add(box(4.2, 9, .3, w, -2.95, 3.5, z), box(4.2, 9, .3, w, 2.95, 3.5, z), box(2, 6, .3, w, 0, 5.75, z), box(.14, 2.85, .42, fr, -.82, 1.4, z), box(.14, 2.85, .42, fr, .82, 1.4, z), box(1.78, .16, .42, fr, 0, 2.83, z));
  for (let i = 0; i < 8; i++) sc.add(box(1.5, .2, 12, M([0x44406a, 0x3c385e][i % 2]), -5.3 + i * 1.52, -.1, 0));
  s.out = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.8), new THREE.MeshBasicMaterial({ map: canvasTex(16, 256, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#fff6d8'); q.addColorStop(1, '#ffd27a'); g.fillStyle = q; g.fillRect(0, 0, a, b); }) })); s.out.position.set(0, 1.4, z - .1); sc.add(s.out);
  s.door = new THREE.Group(); s.door.position.set(-.76, 0, z + .05); const d = M(0x8a5a34); s.door.add(box(1.52, 2.74, .1, d, .76, 1.37, 0), box(1.1, .95, .14, M(0x744826), .76, 2.05, 0), box(1.1, .95, .14, M(0x744826), .76, .8, 0)); const kn = new THREE.Mesh(new THREE.IcosahedronGeometry(.08, 1), M(0xe3ad3e, { emissive: 0x4a2c00 })); kn.position.set(1.36, 1.35, .1); s.door.add(kn); sc.add(s.door);
  s.beam = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); s.beam.frustumCulled = false; sc.add(s.beam);
  s.g1 = glow(0xffdc90, 5); s.g1.position.set(0, 1.4, z + .5); sc.add(s.g1); s.h = makeHand(); sc.add(s.h.root); s.pt = new THREE.PointLight(0xffdc98, 0, 9, 1.2); sc.add(s.pt);
  const r = rng(3); s.dust = [...Array(26)].map(() => { const g = glow(0xffe8b0, .1); g.userData = { x: r() - .5, y: r() * 2.4, z: r(), sp: .1 + r() * .2 }; sc.add(g); return g; });
  // k: how far the door is open 0..1, o: how far the hand has loosened
  s.draw = (t, k, o) => {
    s.door.rotation.y = -k * 1.95; const x0 = lerp(.72, -.7, clamp(k * 1.15)), x1 = .74; s.g1.position.x = (x0 + x1) / 2; s.g1.material.opacity = .15 + .75 * k; s.g1.scale.setScalar(3 + 5 * k);
    const A = [[x0, z], [x1, z], [x1 * 1.6 + .25 * k, 3.6], [lerp(-.05, -2.2, k), 3.6]], P = [A[0], A[1], A[2], A[0], A[2], A[3]].flatMap(([x, zz]) => [x, .012, zz]); s.beam.geometry.dispose(); s.beam.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s.beam.material.opacity = (.22 + .25 * k) * clamp(k * 14);
    s.L.dir.intensity = 3.4 * clamp(k * 3); s.L.hemi.intensity = 1.2 + .4 * k; s.pt.position.set(.35, 1.5, -1.2); s.pt.intensity = 5 * clamp(k * 5) + 6 * k;
    s.h.pose(mix({ ...HD.TIGHT, ve: 0 }, HD.HALF, o)); s.h.root.position.set(.12, .8, 1.05); aim(s.h, [-.06, .12, -1], [0, -1, -.12]);
    s.dust.forEach(g => { const u = g.userData, zz = lerp(-3.6, 1.5, (u.z + t * u.sp * .3) % 1); g.position.set(u.x * (.3 + 1.6 * k) + .3 * (1 - k), .3 + (u.y + t * u.sp * .4) % 2.4, zz); g.material.opacity = .7 * clamp(k * 6); });
  };
  s.cam = (a) => { s.camera.position.set(0, lerp(3.5, 3.35, a), lerp(6.9, 6.3, a)); s.camera.lookAt(0, 1.75, -2); };
}
function buildS11() {
  const s = addScene(B(11), B(12)); room(s); s.t = title(s.layer, 'Yang Al-Quran tunjukkan<br>ialah <em>jalan keluarnya.</em>', 262, 66); const T = at(11, 'Yang');
  s.update = t => { s.draw(t, .01 + .02 * p(t, s.start, T) + .17 * eio(p(t, T - .2, T + 1.7)), 0); s.cam(p(t, s.start, B(13))); fx(s.t, ...rise(t, T, s.end + 1)); };
}
function buildS12() {
  const s = addScene(B(12), B(13)); room(s); ayChip(s, '22–23');
  s.pan = panel(s, [[AYAT[22], 22], [AYAT[23], 23]], AY, [[0, 1, 1, at(12, 'orang')]], [['“Kecuali orang yang solat,', at(12, 'Kecuali')], ['yang tetap menjaga solatnya.”', at(12, 'yang', 1)]], 78);
  s.update = t => { s.pan.upd(t); s.draw(t, lerp(.2, 1, eio(p(t, s.start, s.start + 1.6))), .55 * eio(p(t, at(12, 'solat'), s.end))); s.cam(p(t, B(11), s.end)); fx(s.pan.e, 1); };
}

// ======================================================================
// Babak 13 — Telefon diletak, sejadah dibentang
function phoneModel(tex) { const g = new THREE.Group(); g.add(box(1.0, 2.0, .1, M(0x1c1a2c), 0, 0, 0)); const sc = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.86), new THREE.MeshBasicMaterial({ map: tex })); sc.position.z = .055; g.add(sc); g.userData.screen = sc; return g; }
function buildS13() {
  const s = addScene(B(13), B(14)), sc = s.scene; s.bg = skyBg(0x2a2048, 0x5a3c50, 0x8a5a48); sc.add(s.bg.mesh);
  litS(sc, { sky: 0xffeedc, ground: 0x6a4a3a, hemi: 1.4, dirCol: 0xffe2b0, dirI: 2.1, dir: [-5, 7, 1] }, 6); table(sc, [0xb07c50, 0xa67248, 0xba8658]);
  const L = 5.4, WW = 2.3, Z0 = 1.75, X0 = -.32; const tex = canvasTex(540, 1200, (g, w, h) => {
    g.fillStyle = '#1f6a50'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e3ad3e'; g.lineWidth = 14; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 5; g.strokeRect(50, 50, w - 100, h - 100);
    g.fillStyle = '#2f8a66'; g.beginPath(); g.moveTo(100, h - 100); g.lineTo(100, 420); g.quadraticCurveTo(110, 260, w / 2, 130); g.quadraticCurveTo(w - 110, 260, w - 100, 420); g.lineTo(w - 100, h - 100); g.closePath(); g.fill(); g.lineWidth = 9; g.stroke();
    g.fillStyle = '#e3ad3e'; g.beginPath(); g.arc(w / 2, 480, 60, Math.PI, 0); g.fill(); g.fillRect(w / 2 - 95, 480, 190, 90); g.fillRect(w / 2 - 5, 375, 10, 60); g.fillStyle = '#1f6a50'; g.beginPath(); g.arc(w / 2, 535, 24, Math.PI, 0); g.rect(w / 2 - 24, 535, 48, 35); g.fill();
    g.fillStyle = '#e3ad3e'; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { g.save(); g.translate(150 + j * 60, 680 + i * 70); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); }
  });
  const n = 40, pg = new THREE.PlaneGeometry(WW, L, 1, n); s.mat = new THREE.Mesh(pg, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); sc.add(s.mat); s.roll = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, WW, 14), M(0x2a7a5c)); s.roll.rotation.z = Math.PI / 2; sc.add(s.roll);
  s.fr = [...Array(12)].map((_, i) => { const m = box(.05, .02, .22, M(0xf0dca0), X0 - WW / 2 + .12 + i * (WW - .24) / 11, .025, Z0 + .1); sc.add(m); return m; });
  const pt = canvasTex(300, 620, (g, w, h) => { g.fillStyle = '#3b2391'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 70px Poppins'; g.textAlign = 'center'; g.fillText('1:18', w / 2, 170); g.fillStyle = '#ffc845'; g.font = '600 40px Poppins'; g.fillText('Zohor', w / 2, 230); }); s.ph = phoneModel(pt); sc.add(s.ph);
  // window light sliding over the floor
  s.win = new THREE.Group(); for (const x of [-.55, .55]) for (const z of [-.8, .8]) { const m = floorGlow(1, 1.5, 0xffc070); m.material.opacity = .26; m.position.set(x, 0, z); s.win.add(m); } sc.add(s.win); s.win.children.forEach(m => { m.geometry = m.geometry.clone(); const q = m.geometry.attributes.position; for (let i = 0; i < 4; i++) q.setX(i, q.getX(i) + q.getY(i) * .35); });
  s.h = makeHand(); sc.add(s.h.root);
  s.t = title(s.layer, 'Ibnu Mas’ud: solat<br><em>pada waktunya.</em>', 250, 84); s.src = src2(s, 'Sumber: dinukil Ibn Jarir At-Tabari', 460); const a = s.start;
  s.update = t => {
    const put = eio(p(t, a + .1, a + 1.0)), u = eio(p(t, a + 1.75, a + 4.1)), len = lerp(.35, L, u), zE = Z0 - len, R = Math.sqrt(Math.max(0, (L - len)) * .035 + .0009) + .02;
    const P = s.mat.geometry.attributes.position; for (let i = 0; i <= n; i++) for (let j = 0; j < 2; j++) { const d = Math.min(i / n * L, len); P.setXYZ((n - i) * 2 + j, (j - .5) * WW + X0, .055 + .025 * Math.sin(d * 5 + t * 6) * (1 - p(t, a + 4.1, a + 4.6)) * u, Z0 - d); } P.needsUpdate = true; s.mat.geometry.computeVertexNormals();
    s.roll.position.set(X0, R + .02, zE); s.roll.scale.set(R, 1, R); s.roll.rotation.set(0, 0, Math.PI / 2); s.roll.visible = u < .995;
    // the phone is set down first, then the same hand rolls the sejadah out
    const ph = V(lerp(2.4, 1.32, put), lerp(1.6, .08, put), lerp(2.6, .95, put)); s.ph.position.copy(ph); s.ph.rotation.set(-Math.PI / 2, 0, -.15); s.ph.scale.setScalar(.62); s.ph.userData.screen.material.color.setScalar(1 - .8 * p(t, a + 1.05, a + 1.35));
    const k = eio(p(t, a + 1.05, a + 1.7)), f = V(ph.x - .05, ph.y + .16, ph.z - .25), g = V(X0 + .35, R * 2 + .1, zE + .02); s.h.pose({ c: [0, 1, 2, 3].map(() => [.32, .4, .25]), thd: HD.CUP.thd, sp: .08 }); aim(s.h, [lerp(-.25, -.85, k), -.34, -.8], [0, -1, .3]); const w = f.lerp(g, k); w.y += Math.sin(k * Math.PI) * .6; w.z -= p(t, a + 4.1, a + 5) * -.8; w.y += p(t, a + 4.1, a + 5) * .8; pin(s.h, s.h.fingers[1].b, V(0, .2, .12), w);
    s.win.position.set(lerp(-1.5, .9, p(t, a, s.end)), .06, lerp(-2.6, -.6, p(t, a, s.end))); s.camera.position.set(0, 8.6, 5.6); s.camera.lookAt(0, 0, -1.4);
    fx(s.t, ...rise(t, a + .45)); fx(s.src, ...rise(t, at(13, 'menyebut')));
  };
}

// ======================================================================
// Babak 14 — Lima waktu, lima jari
function buildS14() {
  const s = addScene(B(14), B(15)), sc = s.scene; s.bg = skyBg(0x1a2458, 0x5a5a9c, 0xf0a890, { vig: .5 }); sc.add(s.bg.mesh); s.L = litS(sc, { sky: 0xf0ecff, ground: 0x5a4a5a, hemi: 1.4, dirCol: 0xfff0d8, dirI: 2.4, dir: [-4, 6, 6] }, 3.6);
  const SK = [[0x1c2a66, 0x6a6ab0, 0xf4b49c], [0x2f8ede, 0x86cdf4, 0xe8f6ff], [0x4a90c8, 0xf0c888, 0xffd890], [0x3a2068, 0xc0506a, 0xff9a4a], [0x070b2c, 0x16205a, 0x2c3a80]].map(([top, mid, bot]) => ({ top, mid, bot })), LC = [0xffe0d8, 0xffffff, 0xffe4b0, 0xffb890, 0xdce0ff];
  s.stars = stars(sc, 46, 14); const m1 = mound(7, 0x3c5a4c, 5, 1.6, 1.5); m1.position.set(-1, -4.3, -6); sc.add(m1); s.mq = msiMosque(); s.mq.scale.setScalar(.42); s.mq.position.set(-1.75, -2.95, -5.2); s.mq.rotation.y = .25; sc.add(s.mq); for (const [x, k] of [[1.2, .7], [2.3, .9]]) { const q = palm(x * 10, k); q.position.set(x, -3.1, -5.4); sc.add(q); }
  s.sun = new THREE.Group(); s.sunM = basic(0xffe070); s.sunG = glow(0xffc050, 2.6); s.sun.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.34, 1), s.sunM), s.sunG); sc.add(s.sun); s.h = makeHand(); sc.add(s.h.root); s.gl = glow(0xffe6a0, 5.4); s.gl.position.set(0, .3, -1.2); sc.add(s.gl);
  const T0 = SCENES[13][0] + .25, TE = at(14, 'milik') - .1, TT = [0, 1, 2, 3, 4].map(i => lerp(T0, TE, i / 4)), N = ['Subuh', 'Zohor', 'Asar', 'Maghrib', 'Isyak']; s.TT = TT; window.SOLAT = TT;
  s.lab = N.map((n, i) => el(s.layer, n, 'badge', { left: [118, 317, 505, 722, 950][i] + 'px', top: '300px', fontSize: '38px', letterSpacing: 0, padding: '8px 20px' })); s.big = N.map(n => title(s.layer, `<em>${n}</em>`, 370, 116));
  s.t = title(s.layer, '<span>Tidak gelabah</span><br><em>Tidak menggenggam</em>', 380, 72); s.t.style.left = s.t.style.right = '20px'; s.ch = chip(s.layer, 'Refleksi', 560); const Tg = at(14, 'gelabah') - .3, Tm = at(14, 'menggenggam') - .3;
  s.update = t => {
    const K = TT.map(a => eio(p(t, a, a + .6))), full = eio(p(t, TT[4] + .3, TT[4] + 1.4)); let P = { c: [1, 2, 3, 4].map(i => { const f = mix(HD.GRIP, HD.OPEN, K[i]); return f.c[i - 1]; }), thd: mix(HD.GRIP, HD.OPEN, K[0]).thd, sp: .1 }; P = mix(P, HD.OPEN, full); s.h.pose(P);
    let i = 0; while (i < 4 && t >= TT[i + 1]) i++; const b = eio(p(t, TT[i], TT[i] + .7)); if (i) s.bg.mix(SK[i - 1], SK[i], b); else s.bg.mix(SK[0], SK[0], 0); s.L.dir.color.setHex(LC[Math.max(0, i - 1)]).lerp(new THREE.Color(LC[i]), b); s.L.dir.intensity = i === 4 ? lerp(2.4, 1.9, b) : 2.4;
    const night = i === 4 ? b : i === 0 ? .5 : i === 1 ? .5 * (1 - b) : 0; for (const m of s.stars) { m.scale.setScalar(Math.max(.001, night)); m.rotation.set(t, t * .7, 0); }
    const u = clamp((t - TT[0]) / (TT[4] - TT[0])) , an = lerp(2.75, .1, u); s.sun.position.set(Math.cos(an) * 2.1, -1.5 + Math.sin(an) * 3.3, -5); s.sunM.color.setHex(i === 4 && b > .5 ? 0xf4f0e0 : i === 3 ? 0xff9a50 : 0xffe070); if (i === 4) s.sun.position.set(1.55, 1.4 * b - 1 * (1 - b), -5); s.sunG.material.color.setHex(i === 4 ? 0xb8c8ff : 0xffc050);
    for (const w of s.mq.userData.wins) w.material.emissive.setRGB(.9 * night, .65 * night, .2 * night);
    s.h.root.position.set(.12, -1.25 + Math.sin(t * 1.4) * .02, 0); s.h.root.rotation.set(-.06, lerp(-.3, -.06, full), 0); s.gl.material.opacity = .55 * eo(p(t, Tm, Tm + 1.2)) + .2 * full; const z = smooth(t, [[s.start, 5.4], [TT[4] + 1, 7.0], [Tm, 6.9], [s.end, 6.2]]); s.camera.position.set(0, .35, z); s.camera.lookAt(0, .25, 0);
    s.lab.forEach((l, j) => { l.dataset.base = 'translate(-50%,-50%)'; fx(l, vis(t, TT[j]), 0, .5 + .5 * pop(t, TT[j], .4)); }); s.big.forEach((l, j) => fx(l, ...rise(t, TT[j] + .05, j < 4 ? TT[j + 1] : TT[4] + 1.5, 30)));
    fx(s.t, vis(t, Tg)); s.t.children[0].style.opacity = vis(t, Tg); s.t.children[1].style.opacity = vis(t, Tm); fx(s.ch, vis(t, Tg));
  };
}

// ======================================================================
// Babak 15 — Dua amalan: tunggu selepas solat; dua sampul
const CUT15 = () => at(15, 'Dan') - .12;
function drawPhone(g, w, h, on) {
  g.fillStyle = '#f4f2fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b2391'; g.fillRect(0, 0, w, 150); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 46px Poppins'; g.fillText('Pindahan Wang', w / 2, 105);
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(40, 200, w - 80, 330, 30); g.fill(); g.fillStyle = '#8a84a8'; g.font = '600 36px Poppins'; g.fillText('Jumlah', w / 2, 270); g.fillStyle = '#2b2446'; g.font = '800 92px Poppins'; g.fillText('RM5,000', w / 2, 380); g.fillStyle = '#d8402f'; g.font = '600 36px Poppins'; g.fillText('Segera! Sekarang!', w / 2, 470);
  g.fillStyle = on ? '#9a94b4' : '#2f9a45'; g.beginPath(); g.roundRect(70, 565, w - 140, 170, 50); g.fill(); g.fillStyle = '#fff'; g.font = '800 70px Poppins'; g.fillText(on ? 'Tunggu' : 'Hantar', w / 2, 675);
}
function buildS15a() {
  const s = addScene(B(15), CUT15()), sc = s.scene; s.bg = skyBg(0x2a1c5a, 0x7a4a7c, 0xf0a070, { vig: .6 }); sc.add(s.bg.mesh); litS(sc, { sky: 0xffeedc, ground: 0x5a3a4a, hemi: 1.5, dirCol: 0xffe8c8, dirI: 2.3, dir: [-3, 5, 7] }, 4); s.stars = stars(sc, 26, 31);
  s.tex = canvasTex(520, 1074, (g, w, h) => drawPhone(g, w, h, 0)); s.ph = phoneModel(s.tex); s.ph.scale.setScalar(1.75); sc.add(s.ph); s.h = makeHand(); sc.add(s.h.root); const T = at(15, 'jangan'), T2 = at(15, 'Tunggu'); s.on = 0;
  s.t0 = title(s.layer, 'Cuba <em>minggu ini.</em>', 262, 92); s.t1 = title(s.layer, 'Rasa panik?', 232, 92); s.t2 = title(s.layer, 'Tunggu sampai <em>selesai solat</em> berikutnya, baru buat keputusan.', 344, 50);
  s.update = t => {
    for (const m of s.stars) m.rotation.set(t, t * .6, 0); const on = t >= T2 ? 1 : 0; if (on !== s.on) { drawPhone(s.tex.userData.canvas.getContext('2d'), 520, 1074, on); s.tex.needsUpdate = true; s.on = on; }
    s.ph.position.set(0, -.38 + Math.sin(t * 1.3) * .02, 0); s.ph.rotation.set(-.12, .12 + Math.sin(t * .7) * .04, 0); s.ph.updateMatrixWorld(true); const b = s.ph.localToWorld(V(0, .93 - 650 / 1074 * 1.86, .06));
    const z = smooth(t, [[s.start, 2.2], [at(15, 'Bila') + .1, .9], [T - .05, .13], [T + .35, .3], [T2 - .1, .32], [T2 + .9, 1.6], [s.end, 1.8]]), sh = shake(t, .013 * vis(t, at(15, 'Bila'), T2, .3)); const q = b.clone().add(V(z * .55 + .1 + sh[0], -z * .5 - .13 + sh[1], z)); s.h.pose(mix(HD.POINT, HD.HALF, eio(p(t, T2, T2 + .9)))); aim(s.h, [-.45, .75, -.75], [-.1, -.75, -.7]); pin(s.h, s.h.fingers[0].c, V(0, .22, .1), q);
    s.camera.position.set(0, .3, lerp(8.0, 7.3, p(t, s.start, T))); s.camera.lookAt(0, .1, 0); fx(s.t0, ...rise(t, s.start + .25, at(15, 'Bila') - .05)); fx(s.t1, ...rise(t, at(15, 'Bila'))); fx(s.t2, ...rise(t, T2 - .05));
  };
}
function buildS15b() {
  const s = addScene(CUT15(), B(16)), sc = s.scene; s.bg = skyBg(0x3a2058, 0x8a5a4a, 0xe0a060); sc.add(s.bg.mesh); litS(sc, { sky: 0xffeed4, ground: 0x6a4a3a, hemi: 1.5, dirCol: 0xffe2b0, dirI: 2.3, dir: [-3, 8, 2] }, 5); table(sc, [0xa87048, 0x9c6640, 0xb27a50]);
  const env = (x, lab, col, sub) => { const g = new THREE.Group(), pa = M(0xf6ead0); g.add(box(1.95, .03, 2.35, M(0xe8d6b0), 0, .015, 0)); const tx = canvasTex(585, 600, (c, w, h) => { c.fillStyle = '#f6ead0'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(0, 0, w, 26); c.textAlign = 'center'; c.font = '600 58px Poppins'; c.fillText('Untuk', w / 2, 230); c.font = '800 92px Poppins'; c.fillText(lab, w / 2, 340); }); const f = new THREE.Mesh(new THREE.BoxGeometry(1.95, .03, 1.75), [pa, pa, new THREE.MeshLambertMaterial({ map: tx }), pa, pa, pa]); f.position.set(0, .13, .3); g.add(f); const fl = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-.975, .02, -1.175, .975, .02, -1.175, 0, .06, -1.95], 3)), M(0xdcc8a0, { side: THREE.DoubleSide })); fl.geometry.computeVertexNormals(); g.add(fl); g.position.set(x, 0, .1); sc.add(g); return g; };
  s.e1 = env(-1.12, 'orang lain', '#c23a5a'); s.e2 = env(1.12, 'kita', '#2f62b8');
  const nt = canvasTex(520, 260, (g, w, h) => { g.fillStyle = '#5cb87a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8ffe8'; g.lineWidth = 12; g.strokeRect(18, 18, w - 36, h - 36); g.beginPath(); g.arc(w / 2, h / 2, 78, 0, 7); g.fillStyle = '#e8ffe8'; g.fill(); g.fillStyle = '#2f8a50'; g.font = '800 72px Poppins'; g.textAlign = 'center'; g.fillText('RM', w / 2, h / 2 + 26); }), nm = M(0x4aa068);
  const T = at(15, 'asingkan'); s.n = [[-1.12, T - .55], [1.12, T + .75], [1.12, T + 1.75]].map(([x, a], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.55, .025, .78), [nm, nm, new THREE.MeshLambertMaterial({ map: nt }), nm, nm, nm]); m.userData = { x, a, i }; sc.add(m); return m; }); s.pile = [...Array(3)].map((_, i) => { const m = new THREE.Mesh(s.n[0].geometry, s.n[0].material); m.position.set(0, .02 + i * .03, -2.75); m.rotation.y = (i - 1) * .1; sc.add(m); return m; });
  s.h = makeHand(); sc.add(s.h.root); s.ht = new THREE.Group(); s.gl = glow(0xffb0c0, 3); s.gl.position.set(-1.12, .6, .2); sc.add(s.gl); s.t1 = title(s.layer, 'Dapat rezeki lebih?', 232, 82); s.t2 = title(s.layer, 'Asingkan sedikit untuk <em>orang lain dahulu.</em>', 338, 44); s.t2.style.left = s.t2.style.right = '10px';
  s.update = t => {
    // each note: pick from the stack, carry, slide into the envelope mouth
    const S0 = V(0, .16, -2.7); let hp = S0.clone().add(V(.5, .8, .4)), last = -9;
    s.n.forEach(m => { const { x, a, i } = m.userData, k = eio(p(t, a, a + .45)), d = eio(p(t, a + .4, a + .8)), pt = V(lerp(0, x, k), .16 + Math.sin(k * Math.PI) * .5 - .08 * d + i * .012, lerp(-2.7, -1.75, k) + d * 1.72); m.position.copy(pt); m.rotation.set(0, lerp(0, Math.PI / 2, k), 0); if (t > a - .3 && t < a + 1e3) { const w = pt.clone(); w.z = Math.min(w.z, -1.0); w.y += .12; const re = eio(p(t, a + .8, a + 1.1)); w.lerp(S0.clone().add(V(.2, .5, 0)), re); const pre = eio(p(t, a - .3, a)); if (a > last) { hp = hp.lerp(w, pre); last = a; } } });
    s.h.pose(HD.PINCH); aim(s.h, [-1, -.6, -.8], [-.55, -.9, .5]); pin(s.h, s.h.fingers[0].c, V(0, .22, .1), hp); s.gl.material.opacity = .55 * eo(p(t, T + .3, T + .9)); s.e1.position.y = .1 * Math.sin(p(t, T + .25, T + .65) * Math.PI);
    s.camera.position.set(0, 9.4, 4.8); s.camera.lookAt(0, 0, -1.35); fx(s.t1, ...rise(t, s.start + .15)); fx(s.t2, ...rise(t, T - .05));
  };
}

// ======================================================================
// Babak 16 — CTA: tangan yang sama melepaskan RM1
function buildS16() {
  const s = addScene(B(16), DURATION + 1), sc = s.scene, T0 = s.start; s.bg = skyBg(0x141c56, 0x5a4a98, 0xe89a80, { midPos: .45, vig: .5 }); sc.add(s.bg.mesh); litS(sc, { sky: 0xffe8cc, ground: 0x5a4a3a, hemi: 1.7, dirCol: 0xffd8a8, dirI: 2.7, dir: [-5, 8, 6] }, 6.5, [0, 1, 1]);
  s.stars = stars(sc, 50, 91, [14, 12]); s.stars.forEach(m => { m.position.y += 8; m.position.z -= 4; }); sc.add(island(4.6, { seed: 92, h: 1.3, seg: 13 })); s.mosque = msiMosque(); s.mosque.position.set(0, 0, -1.6); sc.add(s.mosque);
  [[-3.6, -1.0, 0], [3.7, -.6, 1], [-3.2, 1.6, 2], [3.5, 1.6, 3]].forEach(([x, z, i]) => { const tr = (i % 2 ? palm(500 + i, 1.2) : tree(500 + i, 1.15)); tr.position.set(x, 0, z); sc.add(tr); });
  const logoTex = canvasTex(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#3b2391'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.fillText('TABUNG', w / 2, 120); const im = IMG.logo, iw = 440, ih = iw * im.height / im.width; g.drawImage(im, (w - iw) / 2, 160, iw, ih); g.fillStyle = '#2f9a45'; g.font = '800 64px Poppins'; g.fillText('INFAQ', w / 2, 470); });
  s.tab = new THREE.Group(); const green = M(0x2f9a45), goldM = M(0xe3ad3e, { emissive: 0x3a2000 }); s.tab.add(box(1.3, 1.5, 1.0, green, 0, .75, 0)); const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshLambertMaterial({ map: logoTex })); fr.position.set(0, .78, .505); s.tab.add(fr, box(1.4, .12, 1.1, goldM, 0, 1.52, 0), box(1.4, .1, 1.1, goldM, 0, .05, 0), box(.7, .04, .14, M(0x111111), 0, 1.59, 0)); s.tab.position.set(-.35, 0, 3.0); s.tab.rotation.y = .12; s.tab.scale.setScalar(1.1); sc.add(s.tab);
  const face = canvasTex(256, 256, g => { const gr = g.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#fff0a8'); gr.addColorStop(1, '#d99a22'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#b07a10'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.fillStyle = '#8a5a00'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RM1', 128, 134); });
  s.coin = coin(.3, face); sc.add(s.coin); s.cg = glow(0xffe08a, 1.7); sc.add(s.cg); s.h = makeHand(); s.h.root.scale.setScalar(1.05); sc.add(s.h.root);
  s.flow = [...Array(34)].map((_, i) => { const g = glow(i % 2 ? 0xfff0a0 : 0xb8ffc0, .5); g.userData.ph = i / 34; sc.add(g); return g; }); s.dg = glow(0xffd070, 5); s.dg.position.set(0, 3.5, -1.4); sc.add(s.dg);
  s.t = title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 250, 62); s.tb = title(s.layer, 'Jom infaq serendah <em>RM1</em>', 262, 76);
  s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.92) 0%, rgba(30,16,80,.86) 55%, rgba(20,60,40,.9) 100%)' }); s.ctaT = el(s.layer, 'Infaq <em>RM1</em> untuk<br>Masjid Saujana Impian (MSI)', 'title', { top: '235px', fontSize: '60px' });
  s.qr = el(s.layer, `<img src="${A}qr_phone.png" style="height:780px;display:block">`, '', { position: 'absolute', left: '50%', top: '430px', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,.45))' }); s.qr.dataset.base = 'translateX(-50%)';
  s.acct = el(s.layer, `<div style="font-size:28px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div><div style="font-size:58px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.15">1209 201 000 4744</div><div style="font-size:28px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>`, 'card', { left: '130px', right: '130px', top: '1235px', padding: '18px 10px', textAlign: 'center' });
  s.end16 = el(s.layer, 'Sedikit dari kita, <em>besar manfaatnya</em><br>untuk rumah Allah.', 'title', { top: '1500px', fontSize: '50px' });
  s.update = t => {
    for (const m of s.stars) m.rotation.set(t * .6, t * .4, 0); const k = eio(p(t, T0, T0 + 4)); s.camera.position.set(lerp(1.0, 0, k), lerp(4.6, 4.2, k), lerp(12.2, 15.6, k)); s.camera.lookAt(0, lerp(1.6, 1.4, k), 0);
    const D = DROP(), top = V(0, 1.62, 0); s.tab.updateMatrixWorld(true); s.tab.localToWorld(top); const hv = eio(p(t, T0 + .2, T0 + 1.3)), tip = eio(p(t, D - .4, D + .05)), out = eio(p(t, D + .7, D + 1.6)), c = top.clone().add(V(lerp(1.4, .0, hv), 1.05 + lerp(.6, 0, hv) + Math.sin(t * 2) * .02, 0));
    // open palm carries the coin, tilts, lets go
    s.h.pose(mix(HD.CUP, HD.OPEN, tip * .8 + out * .2)); const tl = tip * 1.0; aim(s.h, [-1, lerp(.12, -.55, tip), -.12], [lerp(0, -.65, tip), 1, .45]); const base = c.clone().add(V(.72 + tip * .25 + out * .5, -.2 + tip * .18 + out * .25, .02)); s.h.root.position.copy(base); s.h.root.updateMatrixWorld(true);
    const palm = V(0, .62, .33); s.h.wrist.localToWorld(palm); const f = p(t, D, D + .38); s.coin.visible = s.cg.visible = f < 1; if (f <= 0) { s.coin.position.copy(palm); s.coin.quaternion.copy(s.h.root.quaternion); s.coin.rotateX(Math.PI / 2); s.coin.rotateY(-Math.PI / 2); } else { s.coin.position.copy(palm).lerp(top, f * f); s.coin.position.x = lerp(palm.x, top.x, eo(f)); s.coin.rotation.set(Math.PI / 2, 0, f * 3); } s.cg.position.copy(s.coin.position); s.cg.material.opacity = .7;
    const fl = vis(t, D + .38, 1e9, .4), P = bez(top, V(1.8, 5.2, 1.4), V(0, 3.4, -1.4)); for (const g of s.flow) { const ph = (g.userData.ph + (t - D) * .45) % 1; g.position.copy(P(ph)); g.material.opacity = fl * Math.sin(ph * Math.PI); } const lit = eo(p(t, D + .8, D + 2)); s.dg.material.opacity = lit * .9; s.dg.scale.setScalar(4 + lit * 2 + Math.sin(t * 3) * .2); for (const w of s.mosque.userData.wins) w.material.emissive.setRGB(.9 * lit, .65 * lit, .2 * lit);
    const C0 = QR0(), cta = vis(t, C0, 999, .45), J = at(16, 'Jom'); fx(s.t, ...rise(t, T0 + .35, J - .05)); fx(s.tb, ...rise(t, J, C0 + .1)); s.dim.style.opacity = cta; fx(s.ctaT, ...rise(t, C0 + .1)); fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60); fx(s.acct, ...rise(t, C0 + .6)); fx(s.end16, ...rise(t, at(16, 'Sedikit')));
  };
}
const DROP = () => at(16, 'mengalir') - .3, QR0 = () => at(16, 'RM1') + .25;

// ======================================================================
// captions + transitions
const capEl = document.getElementById('cap');
const CAP_OFF = [[at(2, 'Sesungguhnya') - .06, B(5)], [B(12), B(13)], [QR0(), 999]]; // the panel / CTA already shows these words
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
export const WIPES = [2, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16].map(B);
function updateWipe(t) {
  const w = WIPES.find(b => Math.abs(t - b) < .32);
  if (w === undefined) { wipe.style.display = 'none'; return; }
  wipe.style.display = 'block';
  const k = (t - w + .32) / .64;
  wipe.style.transform = `translateY(${lerp(1920, -2700, eio(k))}px) skewY(-8deg)`;
}
const fade = document.getElementById('fade');
function updateFade(t) {
  // open from near-black, soft dips under the persistent ayah panel and at the one cut in babak 15, fade out at the end
  const dip = [B(3), B(4), CUT15()].reduce((a, q) => Math.max(a, 1 - Math.abs(t - q) / .14), 0);
  fade.style.opacity = Math.max(.6 * (1 - p(t, 0, .3)), dip, p(t, DURATION - .6, DURATION));
}

function renderAt(t) {
  const s = scenes.find(x => t >= x.start && t < x.end) || scenes[scenes.length - 1];
  for (const o of scenes) o.layer.style.display = o === s ? 'block' : 'none';
  blurGL(s === scenes[1] ? 'blur(9px) brightness(.72)' : 'none');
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
  for (const b of [buildS1, buildS2, buildS3, buildS4, buildS5, buildS6, buildS7, buildS8, buildS9, buildS10, buildS11, buildS12, buildS13, buildS14, buildS15a, buildS15b, buildS16]) b();
  for (const s of scenes) shadows(s.scene);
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
