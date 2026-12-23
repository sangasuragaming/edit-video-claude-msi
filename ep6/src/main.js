// Rezeki Senang dan Sempit, Dua-dua Ujian — EP6 Masjid Saujana Impian (Al-Fajr 89:15-19)
// Deterministic renderer: window.renderAt(t) draws the frame at time t (seconds).
import * as K from './kit.js';
import { AYAT } from './ayat.js';
const { THREE, DURATION, S, renderer, layers, IMG, loadImg, scenes, addScene, chip, title, V, bez, chain, tag, stars, mound, lerpA, kampungHouse, spin,
  nightLights, src2, silhouette, reach, setCam, whiteBeard, basicM, makeChar, clearText, wpos, SIT, clockModel, msiMosque, clamp, lerp, p, eio, eo, pop, vis, rng, M,
  jitter, lights, glow, canvasTex, skyBg, island, tree, pine, palm, rock, hip, box, el, fx, rise, CAPTIONS, PRESETS, blend, idle, walk, DOA } = K;

// scene boundaries (seconds in the finished video)
const B = [0, 4.35, 12.5, 25.5, 35.55, 43.0, 56.1, 63.2, 73.05, 84.25, 92.32, 101.05, 111.15];
PRESETS.kaya = { baju: 0x1f7a80, kain: ['#7a5a12', '#4a340a', '#ffe08a'], cap: 'songkok', band: true };
PRESETS.fakir = { baju: 0xa39884, kain: ['#6a6258', '#48423a', '#8a8274'], cap: 'kopiah' };
const AR = '<svg viewBox="0 0 60 40" style="height:.62em;vertical-align:-.04em;margin:0 .12em"><path d="M4 20 H52 M36 5 L53 20 L36 35" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const AN = n => String(n).split('').map(c => '٠١٢٣٤٥٦٧٨٩'[c]).join('');
const shade = (s, h) => el(s.layer, '', 'shade', { height: h + 'px' });
const add = (par, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); par.add(m); return m; };
const cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
const quad = (t, a, b, c, d) => eio(p(t, a, b)) * (1 - eio(p(t, c, d)));

// full-ayah panel: complete from the first frame; the words matching the spoken meaning turn gold.
// hl: [ayah, from, to, tStart, tEnd]; keep: [ayah, index] stays orange; mk: [html, tStart]
function ayahPanel(s, ids, top, hl, keep, mk, size) {
  const e = el(s.layer, '', 'ayp', { top: top + 'px' }), words = {};
  for (const n of ids) {
    const a = el(e, '', 'ay', size ? { fontSize: size + 'px' } : {});
    words[n] = AYAT[n].map((w, i) => { const q = document.createElement('span'); q.textContent = w; a.append(q, i < AYAT[n].length - 1 ? ' ' : '\u00a0'); return q; });
    const no = document.createElement('span'); no.className = 'no'; no.textContent = `﴿${AN(n)}﴾`; a.append(no);
  }
  e.appendChild(document.createElement('hr'));
  const m = el(e, mk.map(x => `<span>${x[0]}</span>`).join(' '), 'mk'), ms = [...m.children];
  return t => {
    for (const n of ids) words[n].forEach((q, i) => {
      const on = hl.some(([a, i0, i1, t0, t1]) => a === n && i >= i0 && i <= i1 && t >= t0 - .05 && t < t1 - .05), k = keep.some(x => x[0] === n && x[1] === i);
      q.style.color = k ? '#ff9a3a' : on ? '#ffc845' : '#ffffff'; q.style.textShadow = on ? `0 0 26px ${k ? 'rgba(255,138,42,.9)' : 'rgba(255,200,69,.8)'}` : 'none';
    });
    ms.forEach((q, i) => { const on = t >= mk[i][1] - .05, cur = on && (i === mk.length - 1 || t < mk[i + 1][1] - .05); q.style.color = cur ? '#ffd977' : on ? '#ffffff' : ''; });
  };
}

// ---------- props ----------
function rmFace() {
  return canvasTex(256, 256, g => {
    const gr = g.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#fff0a8'); gr.addColorStop(1, '#d99a22');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#b07a10'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
    g.fillStyle = '#8a5a00'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RM1', 128, 134);
  });
}
function makeCoin(r = .13) { const f = new THREE.MeshLambertMaterial({ map: rmFace(), emissive: 0x2a1800 }); f.map.center.set(.5, .5); f.map.rotation = Math.PI / 2; return new THREE.Mesh(cyl(r, r, r * .2, 14), [M(0xe0a830, { emissive: 0x3a2000 }), f, f]); }
// the "rezeki" jar, origin at the base centre
const JR = .33, JH = .82;
function makeJar(n = 0) {
  const g = new THREE.Group(), r = rng(4), glass = new THREE.MeshLambertMaterial({ color: 0xbfe0f4, emissive: 0x1a3040, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide, flatShading: true });
  const gm = M(0xf0b838, { emissive: 0x3a2400 }), gm2 = M(0xd99a26, { emissive: 0x2a1600 }); g.userData.coins = [];
  for (let i = 0; i < n; i++) { const a = r() * 6.28, R = Math.sqrt(r()) * (JR - .11), c = add(g, cyl(.085, .085, .03, 9), i % 3 ? gm : gm2, Math.cos(a) * R, .05 + i / n * (JH - .16), Math.sin(a) * R); c.rotation.set((r() - .5) * 1.1, r() * 3, (r() - .5) * 1.1); c.userData.y = c.position.y; g.userData.coins.push(c); }
  add(g, cyl(JR * .96, JR * .9, .04, 12), glass, 0, .02);
  add(g, new THREE.CylinderGeometry(JR, JR * .95, JH - .12, 12, 1, true), glass, 0, (JH - .12) / 2); add(g, new THREE.CylinderGeometry(JR * .8, JR, .1, 12, 1, true), glass, 0, JH - .07);
  const rim = add(g, new THREE.TorusGeometry(JR * .8, .03, 5, 14), M(0xd8ecf8, { emissive: 0x2a4a5a }), 0, JH); rim.rotation.x = Math.PI / 2;
  const lab = canvasTex(512, 220, (c, w, h) => { c.fillStyle = '#fdf6e4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3b2391'; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#3b2391'; c.font = '800 124px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('rezeki', w / 2, h / 2 + 2); });
  const lm = add(g, new THREE.CylinderGeometry(JR + .012, JR + .004, .25, 14, 1, true, -.85, 1.7), new THREE.MeshLambertMaterial({ map: lab, emissive: 0x2a2620 }), 0, .34); lm.renderOrder = 2;
  g.userData.fill = (k, t) => g.userData.coins.forEach((c, i) => { const q = clamp(k * n - i, 0, 1); c.visible = q > 0; c.position.y = c.userData.y + (1 - q) * .5; });
  return g;
}
function mushaf() { // open book on a rehal, origin at the base
  const g = new THREE.Group(), wood = M(0x8a5530), cov = M(0x1f6a44), pg = M(0xfbf4de, { emissive: 0x3a3420 });
  for (const s of [-1, 1]) { const l = box(.09, .66, .6, wood, s * .16, .24, 0); l.rotation.z = s * -.95; g.add(l); }
  const tex = canvasTex(360, 480, (c, w, h) => { c.fillStyle = '#fdf6df'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f8a5a'; c.lineWidth = 12; c.strokeRect(22, 22, w - 44, h - 44); c.strokeStyle = '#d9a441'; c.lineWidth = 5; c.strokeRect(38, 38, w - 76, h - 76); c.fillStyle = '#8a7a58'; for (let i = 0; i < 9; i++) { c.fillRect(62, 72 + i * 39, w - 124, 8); } });
  g.userData.w = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(0, .4, 0); const side = s; w.add(box(.6, .03, .8, cov, side * .3, 0, 0), box(.57, .06, .75, pg, side * .285, .045, 0)); const f = add(w, new THREE.PlaneGeometry(.56, .74), new THREE.MeshLambertMaterial({ map: tex, emissive: 0x3a3420 }), side * .285, .078, 0); f.rotation.x = -Math.PI / 2; g.add(w); return w; });
  g.userData.open = k => { g.userData.w[0].rotation.z = -lerp(1.45, .32, k); g.userData.w[1].rotation.z = lerp(1.45, .32, k); };
  return g;
}

// kitchen at night, shared by babak 1, 2 and 11. Table top is y = 1.0
const TY = 1.0;
function kitchen(sc) {
  const o = {}, wa = M(0x3f4a86), wb = M(0x36407a), wood = M(0x8a5a34), wd2 = M(0x5e3a22);
  o.bg = skyBg(0x141a48, 0x20285e, 0x2a2450, { vig: .6 }); sc.add(o.bg.mesh);
  o.L = lights(sc, { sky: 0xa8b4f0, ground: 0x4a3440, hemi: 1.35, dirCol: 0xffdca8, dirI: 1.5, dir: [2, 6, 6] });
  for (let i = 0; i < 9; i++) sc.add(box(1, 7, .2, i % 2 ? wa : wb, -4 + i, 3, -2.6)); sc.add(box(12, .2, 12, M(0x5a4038), 0, -.1, 0));
  // window with the moon
  sc.add(box(1.2, 1.3, .1, wd2, -.98, 2.75, -2.46), box(1.02, 1.12, .12, basicM(0x16205a), -.98, 2.75, -2.44), box(.06, 1.14, .16, wd2, -.98, 2.75, -2.42), box(1.04, .06, .16, wd2, -.98, 2.75, -2.42));
  const mo = add(sc, new THREE.CircleGeometry(.15, 12), basicM(0xf6f0d6), -.72, 3.02, -2.36), mg = glow(0xb8c8ff, 1.2); mg.position.copy(mo.position); mg.material.opacity = .5; sc.add(mg);
  // shelf
  sc.add(box(1.5, .07, .34, wd2, 1.25, 1.62, -2.3)); [[.75, 0xc4473a, .3], [1.08, 0x2f8a5a, .38], [1.42, 0xe0a030, .28], [1.76, 0x5a7ad0, .34]].forEach(([x, c, h]) => { add(sc, cyl(.12, .13, h, 8), M(c), x, 1.66 + h / 2, -2.28); add(sc, cyl(.09, .09, .06, 8), M(0xe8dcc0), x, 1.69 + h, -2.28); });
  o.clock = clockModel(); o.clock.position.set(1.12, 2.4, -2.4); o.clock.scale.setScalar(.5); sc.add(o.clock);
  // table
  sc.add(box(3.6, .1, 1.75, wood, 0, TY - .05, .52)); for (let i = 0; i < 4; i++) sc.add(box(3.58, .012, .012, wd2, 0, TY + .001, -.05 + i * .42)); for (const x of [-1.65, 1.65]) sc.add(box(.12, .95, .12, wd2, x, .47, 1.2));
  sc.add(box(.9, .1, .6, wd2, 0, .52, -.85), box(3.5, .72, .03, M(0x5a3aa0), 0, .54, 1.36), box(3.5, .07, .04, M(0xe3ad3e), 0, .26, 1.37)); // cloth hangs over the front edge
  // hanging lamp
  sc.add(box(.025, 2.4, .025, wd2, 0, 4.75, .3)); const sh = add(sc, new THREE.CylinderGeometry(.1, .42, .3, 9, 1, true), M(0xc4703a, { side: THREE.DoubleSide, emissive: 0x3a1800 }), 0, 3.5, .3); const bulb = add(sc, new THREE.IcosahedronGeometry(.11, 1), basicM(0xfff0c0), 0, 3.4, .3);
  o.lg = glow(0xffc070, 2.6); o.lg.position.set(0, 3.36, .35); sc.add(o.lg); o.pl = new THREE.PointLight(0xffc27a, 9, 9, 1.3); o.pl.position.set(0, 3.15, .7); sc.add(o.pl);
  o.ch = makeChar('main'); o.ch.root.position.set(0, .02, -.8); sc.add(o.ch.root);
  o.tick = t => { const tk = Math.floor(t * 2) + eo(clamp((t * 2 % 1) / .25)), u = o.clock.userData; u.s.rotation.z = -tk * Math.PI / 6; u.m.rotation.z = -1.0; u.h.rotation.z = .7; o.lg.scale.setScalar(2.6 + .08 * Math.sin(t * 9)); };
  return o;
}
const SITT = { ...SIT, lHand: [.3, .32, .6], rHand: [-.3, .32, .6] };
const GLAD = { ...SIT, spineX: -.06, neckX: -.2, lHand: [.5, .98, .34], rHand: [-.5, .98, .34], lPole: [1, -.8, -.2], rPole: [-1, -.8, -.2] };
const SAD = { ...SIT, spineX: .3, neckX: .45, neckZ: .08, lHand: [.26, .24, .5], rHand: [-.26, .24, .5] };

// ======================================================================
// Babak 1 — Hook: balang terbalik, sekeping syiling
function buildS1() {
  const s = addScene(B[0], B[1]), sc = s.scene, k = s.k = kitchen(sc);
  // question chalked on the table; the coin comes to rest as the dot of its question mark
  const DW = 1.42, DH = .56, CW = 1296, CH = 320; let dot;
  const dec = canvasTex(CW, CH, g => {
    g.clearRect(0, 0, CW, CH); g.font = '800 196px Poppins'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff3cf';
    g.fillText('tak sayang', 14, 220); const w = g.measureText('tak sayang').width, q = g.measureText('?').width; g.fillText('?', 20 + w, 220); g.clearRect(16 + w, 172, q + 20, 80); dot = [(20 + w + q * .47) / CW, 196 / CH];
  });
  const dm = add(sc, new THREE.PlaneGeometry(DW, DH), new THREE.MeshBasicMaterial({ map: dec, transparent: true, depthWrite: false }), 0, TY + .012, .86); dm.rotation.x = -Math.PI / 2;
  const TX = (dot[0] - .5) * DW, TZ = .86 + (dot[1] - .5) * DH;
  s.jar = makeJar(0); sc.add(s.jar); s.coin = makeCoin(.085); sc.add(s.coin); s.cg = glow(0xffd070, .5); sc.add(s.cg);
  shade(s, 620); s.t = title(s.layer, 'Poket kosong =<br>Allah <em>tak sayang?</em>', 250, 78);
  const tip0 = .35, tip1 = .95, dr = 1.0, hit = 1.24, rest = S(2.78);
  s.update = t => {
    k.tick(t); const tip = eio(p(t, tip0, tip1)) , back = eio(p(t, 1.55, 2.2)), shk = Math.sin(t * 26) * .05 * vis(t, tip1, 1.35, .1, .1);
    const a = tip * (1 - back), jx = lerp(-.05, -.62, back), jy = lerp(lerp(1.3, 1.78, tip), TY, back), jz = lerp(.12, .3, back);
    s.jar.rotation.set(0, 0, -2.15 * a + shk); const c = V(0, JH / 2, 0).applyEuler(s.jar.rotation); s.jar.position.set(jx - c.x, jy + (JH / 2) * (1 - 0) - c.y, jz); if (back >= 1) s.jar.position.set(jx, TY, jz);
    const jc = V(jx, jy + JH / 2, jz), rel = eio(p(t, 1.95, 2.35)), look = quad(t, 1.1, 1.6, 9, 10);
    reach(k.ch, { ...SITT, spineX: .04 + .14 * look, neckX: .08 + .34 * look, neckY: .2 * a + .12 * look }, { r: V(jc.x - .34, jc.y, jz).lerp(V(-.42, 1.06, .02), rel), l: V(jc.x + .34, jc.y, jz).lerp(V(.42, 1.06, .02), rel) });
    // coin: falls out, spins upright towards the question mark, wobbles flat
    s.coin.visible = t > .2; const m0 = s.jar.localToWorld(V(0, lerp(.1, JH, eio(p(t, .55, dr))), .0)); const P0 = V(.36, TY + .1, .5), T1 = V(TX, TY + .016, TZ);
    if (t < dr) { s.coin.position.copy(m0); s.coin.rotation.set(1.2, 0, .6 + s.jar.rotation.z); }
    else if (t < hit) { const q = p(t, dr, hit); s.mouth = s.jar.localToWorld(V(0, JH, 0)); s.coin.position.lerpVectors(s.mouth, P0, q); s.coin.position.y = lerp(s.mouth.y, P0.y, q * q); s.coin.rotation.set(t * 9, 0, 1.2); }
    else { const q = eo(p(t, hit, rest - .3)), f = p(t, rest - .75, rest), til = lerp(Math.PI / 2, 0, f * f), an = (t - hit) * 17 * (1 - .25 * q); s.coin.position.set(lerp(P0.x, T1.x, q) + Math.sin(q * Math.PI) * .22, TY + .014 + .1 * Math.sin(til) + .16 * Math.abs(Math.sin(p(t, hit, hit + .3) * Math.PI)) * (1 - q), lerp(P0.z, T1.z, q)); const yy = f < 1 ? an : 0; s.coin.rotation.set(0, 0, 0); s.coin.rotateY(yy); s.coin.rotateX(til); if (f >= 1) s.coin.rotation.set(0, 0, 0); }
    s.cg.position.copy(s.coin.position).add(V(0, .05, 0)); s.cg.material.opacity = .3 + .4 * p(t, rest, rest + .3);
    const z = eio(p(t, 2.0, 4.2)); setCam(s, 0, [[0, lerp(0, .06, z), lerp(3.15, 3.35, z), lerp(5.6, 4.7, z), lerp(0, .05, z), lerp(1.62, 1.5, z), lerp(0, .3, z)]]);
    fx(s.t, ...rise(t, .15));
  };
}

// ======================================================================
// Babak 2 — Dua sangkaan: paras syiling naik dan turun, mushaf terbuka
function buildS2() {
  const s = addScene(B[1], B[2]), sc = s.scene, k = s.k = kitchen(sc);
  s.jar = makeJar(110); s.jar.scale.setScalar(1.12); sc.add(s.jar); s.q = mushaf(); sc.add(s.q); s.qg = glow(0xfff0c0, 3); sc.add(s.qg);
  const r = rng(8); s.drop = [...Array(26)].map((_, i) => { const m = add(sc, cyl(.085, .085, .03, 9), M(0xf0b838, { emissive: 0x3a2400 })); m.userData = { t: S(4.3) + i * .072, x: (r() - .5) * .3, z: (r() - .5) * .3, r: r() * 6 }; return m; });
  s.jg = glow(0xffc850, 2.6); sc.add(s.jg);
  shade(s, 640);
  const L = (h, top = 262) => title(s.layer, h, top, 72);
  s.t1 = L(`Melimpah ${AR}<br><em>“Allah sayang”</em>`); s.t2 = L(`Sempit ${AR}<br><em style="color:#ff9a86">“Allah benci”</em>`); s.t3 = L('Apa <em>Al-Quran</em> kata?', 290);
  const up0 = S(4.38), up1 = S(6.3), dn0 = S(7.3), dn1 = S(9.0), q0 = S(9.75), op = S(10.0);
  s.update = t => {
    k.tick(t); const up = p(t, up0, up1), dn = eio(p(t, dn0, dn1)), lv = up * (1 - dn), sl = eio(p(t, q0, q0 + .7)), hap = eio(p(t, up0 + .3, up1 - .3)) * (1 - eio(p(t, dn0 + .1, dn1 - .4))), sad = eio(p(t, dn0 + .3, dn1)) * (1 - sl);
    s.jar.position.set(lerp(0, -.52, sl), TY, .55); s.jar.userData.fill(lerp(2 / 110, 1, lv), t); s.jg.position.set(s.jar.position.x, 1.5, .3); s.jg.material.opacity = .45 * lv;
    s.drop.forEach(m => { const q = (t - m.userData.t) / .5, y1 = TY + .1 + lv * .7; m.visible = q > 0 && q < 1; m.position.set(m.userData.x, lerp(3.4, y1, q * q), .55 + m.userData.z); m.rotation.set(t * 9 + m.userData.r, 0, t * 6); });
    let ps = blend(SITT, { ...GLAD, neckZ: .08 * Math.sin(t * 6), hipY: .72 + .02 * Math.abs(Math.sin(t * 6)) }, hap); ps = blend(ps, SAD, sad); ps = blend(ps, { ...SITT, neckX: .22, neckY: .35, lHand: [.55, .3, .5] }, sl); k.ch.setPose(ps);
    k.L.hemi.intensity = lerp(1.35, 1.9, hap) - .45 * sad; k.pl.intensity = 9 + 4 * hap - 5 * sad; k.L.dir.intensity = 1.5 - .6 * sad;
    const o = eio(p(t, op, op + .8)); s.q.position.set(lerp(3, .46, eo(p(t, q0, q0 + .6))), TY, .62); s.q.scale.setScalar(.76); s.q.rotation.x = .32; s.q.userData.open(o); s.qg.position.set(s.q.position.x, 1.75, .8); s.qg.material.opacity = o * .7; s.qg.scale.setScalar(1.6 + 3.4 * eio(p(t, op + .3, B[2])));
    const z = eio(p(t, B[1], S(9.6))); setCam(s, 0, [[0, 0, 2.55, lerp(5.0, 4.7, z), 0, lerp(1.72, 1.66, z), 0]]);
    fx(s.t1, ...rise(t, S(4.38), dn0 - .1)); fx(s.t2, ...rise(t, dn0 - .05, S(9.8))); fx(s.t3, ...rise(t, S(9.96)));
  };
}

// ======================================================================
// Babak 3 dan 4 — pokok yang sama: musim berbuah, musim gugur. Tanah dipotong supaya akar kelihatan.
function orchard(sc) {
  const g = new THREE.Group(), o = { g }, bark = M(0x7a5232), dirt = M(0x6e4a34), dirt2 = M(0x5a3b2a); sc.add(g);
  o.grass = M(0x6fae5c); add(g, jitter(new THREE.BoxGeometry(4.9, .2, 2.2, 9, 1, 4), .07, 5), o.grass, 0, -.1, 0); add(g, jitter(new THREE.BoxGeometry(4.85, .75, 2.1, 8, 2, 3), .08, 6), dirt, 0, -.56, 0); add(g, jitter(new THREE.BoxGeometry(4.8, .8, 2.0, 8, 2, 3), .08, 7), dirt2, 0, -1.3, 0);
  const r = rng(3); for (let i = 0; i < 12; i++) { const k = rock(i + 1, .05 + r() * .06, 0x9a8a80); k.position.set((r() - .5) * 4.2, -.4 - r() * 1.1, 1.08); g.add(k); }
  // roots on the cut face
  o.rootM = M(0xb98a54, { emissive: 0x000000 }); const limb = (par, a, b, r0, r1, m) => { const d = b.clone().sub(a), L = d.length(), q = add(par, new THREE.CylinderGeometry(r1, r0, L, 5), m); q.position.copy(a).addScaledVector(d, .5); q.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return q; };
  const Z = 1.1; [[[.3, 0], [.25, -.45], [.45, -.95], [.3, -1.4]], [[.2, 0], [-.2, -.4], [-.7, -.62], [-1.1, -1.05]], [[.4, 0], [.85, -.35], [1.3, -.55], [1.75, -.95]], [[-.2, -.4], [-.25, -.85], [-.5, -1.25]], [[.85, -.35], [.95, -.8], [1.15, -1.2]], [[-.7, -.62], [-1.2, -.6]]].forEach((c, j) => c.slice(1).forEach((b, i) => { const w = (j < 3 ? .1 : .06) * (1 - i * .27); limb(g, V(c[i][0], c[i][1], Z), V(b[0], b[1], Z), w, w * .68, o.rootM); }));
  o.rg = [[.3, -.8], [-.6, -.75], [1.2, -.7]].map(([x, y]) => { const q = glow(0x9aff8a, 1.7); q.position.set(x, y, 1.3); q.material.opacity = 0; g.add(q); return q; });
  // trunk + branches
  const T = o.tr = new THREE.Group(); T.position.set(.3, 0, .35); g.add(T); const v = (x, y, z = 0) => V(x, y, z);
  limb(T, v(0, -.05), v(.03, .75), .17, .12, bark); limb(T, v(.03, .7), v(-.05, 1.35), .12, .08, bark); for (const [a, b, w] of [[v(.02, .7), v(-.62, 1.3), .08], [v(.02, .78), v(.65, 1.35), .08], [v(-.05, 1.3), v(-.3, 1.95), .06], [v(-.05, 1.3), v(.28, 1.9), .06], [v(-.4, 1.1), v(-.85, 1.18), .045], [v(.4, 1.13), v(.88, 1.2), .045], [v(0, .9), v(.1, 1.4, .4), .06]]) limb(T, a, b, w, w * .45, bark);
  o.leafM = M(0x5fae4e); o.leaf = [[-.7, 1.35, 0, .42], [.72, 1.42, .05, .42], [-.28, 1.9, 0, .46], [.3, 1.85, .1, .44], [0, 1.5, .32, .42], [-.95, 1.15, .1, .28], [.98, 1.18, .1, .28]].map(([x, y, z, q], i) => { const m = add(T, jitter(new THREE.IcosahedronGeometry(q, 0), .12, 60 + i), o.leafM, x, y, z); return m; });
  o.fruit = [[-.75, 1.1, .4], [-.45, 1.5, .42], [-.2, 1.2, .68], [.15, 1.62, .68], [.35, 1.28, .62], [.7, 1.15, .42], [.62, 1.62, .42], [-.3, 1.98, .42], [.25, 2.05, .44], [-.98, 1.02, .32], [1.0, 1.02, .33], [.05, 1.12, .74], [-.62, 1.78, .3], [.9, 1.45, .3]].map(([x, y, z], i) => add(T, new THREE.IcosahedronGeometry(.1, 1), M(i % 3 ? 0xf0602e : 0xffa62e, { emissive: 0x3a1000 }), x, y, z));
  o.cr = []; const cm = M(0x3a241a); for (let i = 0; i < 9; i++) { let x = -2.1 + i * .5 + r() * .2, y = -.02; for (let j = 0; j < 4; j++) { const nx = x + (r() - .5) * .22, ny = y - .13 - r() * .08; const q = limb(g, V(x, y, 1.12), V(nx, ny, 1.12), .024 * (1 - j * .2), .02 * (1 - j * .2), cm); q.userData.k = j / 4; o.cr.push(q); x = nx; y = ny; } const tp = box(.03, .02, .5 + r() * .7, cm, x, .012, .35); tp.scale.x = .6; tp.rotation.y = (r() - .5) * 1.4; tp.userData.k = .1; g.add(tp); o.cr.push(tp); }
  o.fall = [...Array(38)].map((_, i) => { const m = add(g, new THREE.TetrahedronGeometry(.07, 0), M([0xd0822e, 0xb0602a, 0xe0a23a][i % 3])); m.userData = { x: .3 + (r() - .5) * 2.0, y: 1.1 + r() * .9, z: .3 + r() * .7, t: r(), d: (r() - .3) * .9 }; return m; });
  o.tuft = [...Array(14)].map((_, i) => { const m = add(g, new THREE.ConeGeometry(.05, .16, 4), o.grass, -2.2 + i * .33 + r() * .1, .06, .55 + r() * .45); return m; });
  for (const [x, z, k, i] of [[-2.05, -.6, .95, 1], [2.15, -.5, .85, 2]]) { const q = pine(i, k, 0x3a7a5a); q.position.set(x, 0, z); g.add(q); }
  o.ch = makeChar('main'); o.ch.root.scale.setScalar(.68); o.ch.root.position.set(-1.1, 0, .72); o.ch.root.rotation.y = .18; g.add(o.ch.root);
  const G = new THREE.Color(0x6fae5c), GD = new THREE.Color(0xa88a5c), LG = new THREE.Color(0x55a848), LD = new THREE.Color(0xc27a34);
  o.set = (t, dry, drop) => {
    o.grass.color.copy(G).lerp(GD, dry); o.leafM.color.copy(LG).lerp(LD, clamp(dry * 1.4)); o.leaf.forEach((m, i) => m.scale.setScalar(Math.max(.001, 1 - eio(clamp(drop * 1.9 - i * .13))) * (1 + .02 * Math.sin(t * 2 + i)))); o.cr.forEach(m => { m.visible = dry > m.userData.k; });
    o.fall.forEach((m, i) => { const q = clamp((drop * 1.7 - m.userData.t * .7)); m.visible = q > 0; m.position.set(m.userData.x + m.userData.d * q + Math.sin(q * 9 + i) * .12 * (1 - q), lerp(m.userData.y, .05, q), lerp(m.userData.z, m.userData.z + .1, q)); m.rotation.set(q * 8 + i, q * 5, i); });
  };
  return o;
}
function buildS3() {
  const s = addScene(B[2], B[3]), sc = s.scene;
  s.bg = skyBg(0x0a1240, 0x1a2a68, 0x8a7a9a, { paper: .22, noise: .03, vig: .7, midPos: .38 }); sc.add(s.bg.mesh); lights(sc, { sky: 0xdfe2ff, ground: 0x4a4450, hemi: 1.8, dirCol: 0xffe0ae, dirI: 2.4, dir: [-4, 6, 6] });
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0); s.stars = stars(sc, 40, 21); clearText(s.stars, s.camera, 80, 900, 0, 1080);
  s.o = orchard(sc); s.o.g.position.set(0, -2.2, 0); s.o.g.scale.setScalar(.95); s.gl = glow(0xffd070, 5); s.gl.position.set(.2, -1.1, -1.5); sc.add(s.gl);
  s.chip = chip(s.layer, 'Surah Al-Fajr 89:15', 226);
  const a = S(14.96), b = S(16.3), c = S(18.26), d = S(20.74), e = S(21.82), f = [15, 0];
  s.pan = ayahPanel(s, [15], 304, [[15, 0, 1, a, b], [15, 2, 5, b, c], [15, 6, 7, c, d], [15, 8, 8, d, e], [15, 9, 10, e, 99]], [[15, 4]],
    [['“Adapun manusia,', a], ['apabila Tuhannya mengujinya,', b], ['lalu dimuliakan dan diberi nikmat,', c], ['dia berkata:', d], ['Tuhanku telah memuliakan aku.”', e]], 72);
  s.update = t => {
    spin(s.stars, t); s.pan(t); s.o.set(t, 0, 0);
    s.o.fruit.forEach((m, i) => { const k = i < 5 ? 1 : pop(t, c + (i - 5) * .17, .5); m.scale.setScalar(Math.max(.001, k * (1 + .03 * Math.sin(t * 3 + i)))); });
    s.gl.material.opacity = .25 + .25 * eio(p(t, c, d));
    const pr = eio(p(t, d - .3, e)), beat = Math.max(0, Math.sin((t - e) * 7)) * vis(t, e, e + 1.8, .1, .3);
    s.o.ch.setPose(blend({ ...idle(t), neckX: -.25, neckY: .35 }, { ...idle(t), spineX: -.16, neckX: -.14, neckY: .1, lHand: [.42, .06, .02], lPole: [1.2, .1, -.4], rHand: [-.08, .52, .3 + .09 * beat], rPole: [-1, -.2, -.1] }, pr));
    s.o.g.rotation.y = lerp(-.1, .06, p(t, B[2], B[3])); fx(s.chip, 1);
  };
}
function buildS4() {
  const s = addScene(B[3], B[4]), sc = s.scene;
  s.bg = skyBg(0x0a1240, 0x1a2a68, 0x8a7a9a, { paper: .22, noise: .03, vig: .7, midPos: .38 }); sc.add(s.bg.mesh); s.L = lights(sc, { sky: 0xdfe2ff, ground: 0x4a4450, hemi: 1.8, dirCol: 0xffe0ae, dirI: 2.4, dir: [-4, 6, 6] });
  s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0); s.stars = stars(sc, 40, 21); clearText(s.stars, s.camera, 80, 900, 0, 1080); s.o = orchard(sc); s.o.g.position.set(0, -2.2, 0); s.o.g.scale.setScalar(.95);
  s.chip = chip(s.layer, 'Surah Al-Fajr 89:16', 226);
  s.rl = el(s.layer, 'Akar masih hidup', 'cloudlab', { fontSize: '32px', background: '#1f9a4a', color: '#fff' });
  const a = S(25.92), c = S(28.22), d = S(30.18), e = S(31.22);
  s.pan = ayahPanel(s, [16], 304, [[16, 0, 3, a, c], [16, 4, 6, c, d], [16, 7, 7, d, e], [16, 8, 9, e, 99]], [[16, 3]],
    [['“Dan apabila Dia mengujinya,', a], ['lalu disempitkan rezekinya,', c], ['dia berkata:', d], ['Tuhanku telah menghinakan aku.”', e]], 72);
  const D0 = { top: 0x0a1240, mid: 0x1a2a68, bot: 0x8a7a9a }, D1 = { top: 0x0a1034, mid: 0x1c2450, bot: 0x6a5a58 };
  s.update = t => {
    spin(s.stars, t); s.pan(t); const dry = eio(p(t, c - .6, d)), drop = p(t, c - .3, e + .3); s.o.set(t, dry, drop); s.bg.mix(D0, D1, dry); s.L.dir.intensity = lerp(2.4, 1.6, dry);
    s.o.fruit.forEach((m, i) => { const q = p(t, c - .2 + i * .09, c + .35 + i * .09); m.position.y = lerp(m.userData.y ??= m.position.y, .1, q * q); m.scale.setScalar(Math.max(.001, 1 - p(t, d + i * .05, d + .6 + i * .05))); });
    const g = eio(p(t, e, e + .9)), pu = 1 + .2 * Math.sin(t * 4); s.o.rootM.emissive.setRGB(.1 * g * pu, .34 * g * pu, .08 * g); s.o.rg.forEach(q => { q.material.opacity = .42 * g * pu; });
    const sad = eio(p(t, d - .4, e + .4)); s.o.ch.setPose(blend({ ...idle(t), neckX: -.25, neckY: .35 }, { ...idle(t * .6), spineX: .3, neckX: .5, neckZ: .06, lHand: [.36, -.08, .22], rHand: [-.36, -.08, .22] }, sad));
    s.o.g.rotation.y = lerp(.06, -.06, p(t, B[3], B[4])); fx(s.chip, 1); s.o.g.updateMatrixWorld(true); tag(s.rl, s.o.g.localToWorld(V(-1.2, -.36, 1.15)), s.camera, pop(t, e + .7, .4));
  };
}

// ======================================================================
// Babak 5 — Dua kertas, satu cop: UJIAN
function buildS5() {
  const s = addScene(B[4], B[5]), sc = s.scene;
  s.bg = skyBg(0x241a5c, 0x3a2a78, 0x2a1c54, { vig: .8 }); sc.add(s.bg.mesh); lights(sc, { sky: 0xfff0e0, ground: 0x4a3a50, hemi: 1.9, dirCol: 0xfff0d0, dirI: 1.9, dir: [-3, 8, 3] });
  for (let i = 0; i < 9; i++) sc.add(box(1.55, .3, 18, M([0x8a5a3a, 0x7c4f32, 0x946240][i % 3]), -6.3 + i * 1.57, -.2, 0));
  const PW = 640, PH = 900, SW = 1.86, SD = SW * PH / PW, st = [S(37.54), S(39.04)];
  const draw = (g, i, k) => {
    g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, PW, PH); g.fillStyle = i ? '#6a5a8a' : '#2f9a45'; g.fillRect(0, 0, PW, 150); g.fillStyle = '#fff'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i ? 'Sempit' : 'Senang', PW / 2, 80);
    g.strokeStyle = '#cfd9ee'; g.lineWidth = 4; for (let y = 640; y < PH - 40; y += 62) { g.beginPath(); g.moveTo(50, y); g.lineTo(PW - 50, y); g.stroke(); }
    // jar icon, full or almost empty
    g.save(); g.translate(PW / 2, 390); g.fillStyle = '#dcebf6'; g.strokeStyle = '#3b2391'; g.lineWidth = 10; g.beginPath(); g.roundRect(-110, -140, 220, 290, 44); g.fill(); g.save(); g.clip(); g.fillStyle = '#f0b030'; const n = i ? 1 : 26; for (let j = 0; j < n; j++) { g.beginPath(); g.arc(i ? 10 : -84 + (j % 5) * 42 + (Math.floor(j / 5) % 2) * 14, 122 - Math.floor(j / 5) * 40, 26, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#b07a10'; g.stroke(); } g.restore(); g.lineWidth = 10; g.strokeStyle = '#3b2391'; g.beginPath(); g.roundRect(-110, -140, 220, 290, 44); g.stroke(); g.fillStyle = '#3b2391'; g.fillRect(-92, -176, 184, 34); g.restore();
    if (k) { g.save(); g.translate(PW / 2, 560); g.rotate(-.2); g.globalAlpha = .93; g.strokeStyle = g.fillStyle = '#d8302a'; g.lineWidth = 16; g.beginPath(); g.roundRect(-245, -88, 490, 176, 26); g.stroke(); g.lineWidth = 5; g.beginPath(); g.roundRect(-224, -68, 448, 136, 16); g.stroke(); g.font = '800 128px Poppins'; g.fillText('UJIAN', 0, 8); g.restore(); }
  };
  const side = M(0xe0d8c4); s.pp = [0, 1].map(i => { const tex = canvasTex(PW, PH, g => draw(g, i, 0)), t2 = canvasTex(PW, PH, g => draw(g, i, 1)), mat = new THREE.MeshBasicMaterial({ map: tex }), m = add(sc, new THREE.BoxGeometry(SW, .04, SD), [side, side, mat, side, side, side], i ? 1.02 : -1.02, 0, .25); m.rotation.y = i ? -.05 : .06; const sh = add(sc, new THREE.PlaneGeometry(SW * 1.03, SD * 1.03), basicM(0x1a0e20, { transparent: true, opacity: .4 }), m.position.x + .07, -.035, .33); sh.rotation.set(-Math.PI / 2, 0, m.rotation.y); return { m, mat, tex, t2 }; });
  s.st = new THREE.Group(); const wd = M(0x9a5c30), red = M(0xc42c28, { emissive: 0x2a0404 }); s.st.add(box(1.42, .16, .56, red, 0, .08, 0), box(1.5, .2, .64, wd, 0, .26, 0)); add(s.st, cyl(.12, .16, .5, 8), wd, 0, .6, 0); add(s.st, new THREE.IcosahedronGeometry(.27, 1), M(0xb87038), 0, .95, 0); sc.add(s.st);
  s.dust = [...Array(20)].map(() => add(sc, new THREE.OctahedronGeometry(.05, 0), basicM(0xff8a70)));
  s.t1 = title(s.layer, 'Senang = <em>ujian</em>', 262, 78); s.t2 = title(s.layer, 'Sempit = <em>ujian</em>', 356, 78);
  s.k = src2(s, '<span class="ar" style="font-size:54px;font-weight:700;color:#ff9a3a;line-height:1.75">ٱبۡتَلَىٰهُ</span>&nbsp; = Dia mengujinya', 500);
  s.update = t => {
    s.pp.forEach((o, i) => { const m = t >= st[i] ? o.t2 : o.tex; if (o.mat.map !== m) { o.mat.map = m; } });
    const at = i => V(i ? 1.02 : -1.02, 0, .25 + (560 / PH - .5) * SD); const hit = i => { const q = p(t, st[i] - .28, st[i]), o = eo(p(t, st[i] + .16, st[i] + .5)); return t < st[i] ? 1 - q * q * q : o; };
    const mv = eio(p(t, st[0] + .3, st[1] - .4)), en = eo(p(t, B[4] + 1.2, B[4] + 2)), ex = eio(p(t, st[1] + .35, st[1] + 1)); s.st.position.lerpVectors(at(0), at(1), mv); s.st.position.y = .03 + 1.7 * (t < st[0] + .55 ? hit(0) : hit(1)); s.st.position.x += (1 - en) * 5 + ex * 4; s.st.position.z += (1 - en) * 2 + ex * 1.5; s.st.rotation.y = .2;
    const j = t >= st[1] ? 1 : 0, q = p(t, st[j], st[j] + .5), o = at(j); s.dust.forEach((m, i) => { const a = i / 20 * 6.28; m.visible = q > 0 && q < 1; m.position.set(o.x + Math.cos(a) * (.7 + q * .7), .1 + q * .3, o.z + Math.sin(a) * (.4 + q * .7)); m.scale.setScalar(Math.max(.001, 1 - q)); });
    const sh = [0, 1].reduce((a, i) => a + (t > st[i] ? Math.sin((t - st[i]) * 60) * .05 * Math.max(0, 1 - (t - st[i]) * 5) : 0), 0), k = eio(p(t, B[4], B[5])); s.camera.position.set(sh, lerp(10.9, 10.3, k), lerp(4.6, 4.2, k)); s.camera.lookAt(sh, 0, .02);
    fx(s.t1, ...rise(t, S(36.9))); fx(s.t2, ...rise(t, S(38.4))); fx(s.k, vis(t, S(35.5)), 0, .8 + .2 * pop(t, S(35.5), .4));
  };
}

// ======================================================================
// Babak 6–7 — Kalla; tanda harga gugur; tangga taat
function buildS6() {
  const s = addScene(B[5], B[7]), sc = s.scene;
  s.bg = skyBg(0x2a1c6a, 0x6a4a9c, 0xf0a07c, { midPos: .42, vig: .55 }); sc.add(s.bg.mesh); lights(sc, { sky: 0xffeedd, ground: 0x5a4a4a, hemi: 1.9, dirCol: 0xffe4bc, dirI: 2.3, dir: [-4, 6, 7] });
  s.stars = stars(sc, 26, 8, [12, 10]); s.stars.forEach(m => { m.position.y += 6; m.position.z -= 6; });
  const isl = island(4.4, { seed: 31, h: 1.2, seg: 13 }); isl.position.z = -.6; sc.add(isl); add(sc, cyl(4.15, 4.1, .2, 13), M(0x7cb860), 0, -.19, -.6); [[-2.6, -1.4, 0], [2.7, -1.3, 1], [-3.1, .6, 2], [3.2, .5, 3]].forEach(([x, z, i]) => { const q = i % 2 ? palm(60 + i, 1.15) : tree(60 + i, 1.15); q.position.set(x, 0, z); sc.add(q); });
  // rich and poor, then the same white baju for both
  s.X = [-.72, .72]; s.a = [makeChar('kaya'), makeChar('fakir')]; s.b = [makeChar('main'), makeChar('main')]; [...s.a, ...s.b].forEach(c => sc.add(c.root));
  const gold = M(0xe3ad3e, { emissive: 0x3a2200 }); add(s.a[0].hips, cyl(.37, .41, .3, 10), M(0xd9a441, { emissive: 0x2a1600 }), 0, -.06); const nk = add(s.a[0].spine, new THREE.TorusGeometry(.2, .035, 5, 12), gold, 0, .72, .1); nk.rotation.x = 1.2; add(s.a[0].spine, new THREE.OctahedronGeometry(.07, 0), M(0xd84a5a), 0, .53, .3);
  [[.12, .3, .3, 0x7a6a54, .2], [-.14, .02, .33, 0x6a7a68, -.3], [.02, .55, .27, 0x8a6a5a, .5]].forEach(([x, y, z, c, r]) => { const q = box(.15, .14, .02, M(c), x, y, z); q.rotation.z = r; s.a[1].spine.add(q); });
  const plate = (txt, c) => { const g = new THREE.Group(), tex = canvasTex(420, 240, (q, w, h) => { q.fillStyle = '#fffaf0'; q.fillRect(0, 0, w, h); q.strokeStyle = c; q.lineWidth = 16; q.strokeRect(14, 14, w - 28, h - 28); q.fillStyle = c; q.font = '800 118px Poppins'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, w / 2, h / 2 + 4); }), sd = M(0xd8d0bc); g.add(new THREE.Mesh(new THREE.BoxGeometry(.78, .45, .04), [sd, sd, sd, sd, basicM(0xffffff, { map: tex }), sd])); g.children[0].position.y = -.38; for (const x of [-.13, .13]) { const l = box(.015, .24, .015, M(0xe8dcc0), x * .6, -.05, 0); l.rotation.z = x > 0 ? .5 : -.5; g.add(l); } sc.add(g); return g; };
  s.tg = [plate('mulia', '#b07a10'), plate('hina', '#7a3a3a')]; s.ft = [S(47.9), S(51.05)];
  // staircase
  const N = 9, SH = .3, SD = .5, Z0 = -1.5; s.stp = [...Array(N)].map((_, i) => { const m = box(3.2, SH, SD + .02, M(0xe8dcc8), 0, 0, Z0 - i * SD), u = box(3.2, SH * (i + 1), SD, M(0xb8a088), 0, 0, Z0 - i * SD); sc.add(m, u); return { m, u }; });
  s.top = glow(0xffe08a, 6); sc.add(s.top); s.dk = glow(0x5a2a6a, 3.4, false); sc.add(s.dk);
  s.spk = [...Array(28)].map((_, i) => add(sc, new THREE.OctahedronGeometry(.055, 0), basicM(i % 2 ? 0xffe08a : 0xffffff)));
  shade(s, 660); s.t1 = title(s.layer, 'Kaya ≠ <em>tanda mulia</em>', 262, 68); s.t2 = title(s.layer, 'Fakir ≠ <em>tanda hina</em>', 348, 68); s.t3 = title(s.layer, 'Mulia dengan <em>taat</em>', 262, 72); s.t4 = title(s.layer, 'Hina dengan <em style="color:#ff9a86">maksiat</em>', 352, 72);
  s.src = src2(s, 'Surah Al-Fajr 89:17 · Tafsir Al-Baghawi', 456); s.src7 = src2(s, 'Sumber: Tafsir Al-Baghawi', 462);
  s.night = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 42%, #18266a 0%, #0c1440 55%, #080d2c 100%)' });
  s.kl = el(s.layer, AYAT[17][0].replace('ۖ', ''), 'ar kalla', { top: '540px' }); s.km = title(s.layer, 'Sekali-kali <em>tidak!</em>', 1090, 88); s.kc = chip(s.layer, 'Surah Al-Fajr 89:17', 290);
  const K0 = S(41.3) - .05, K1 = S(43.2), sw = S(52.75), up0 = S(53.3), up1 = S(55.5), dn0 = S(56.0), dn1 = S(57.6), rise0 = S(52.45);
  s.update = t => {
    spin(s.stars, t); const swp = t >= sw; s.a.forEach(c => { c.root.visible = !swp; }); s.b.forEach(c => { c.root.visible = swp; });
    const g = eio(p(t, rise0, rise0 + .8)); s.stp.forEach(({ m, u }, i) => { const h = SH * (i + 1) * g; m.visible = u.visible = g > 0; m.position.y = h - SH * .5 * 1; u.scale.y = Math.max(.001, g); u.position.y = h / 2 - .02; m.scale.setScalar(1); m.position.y = h - .06; m.scale.y = .42;
      const a = eio(p(t, up0, up1)) * (N - 1), li = clamp(a - i + .6) * clamp(p(t, up0, up0 + .2)), dk = eio(p(t, dn0, dn0 + .5)); m.material.color.setHex(0xe8dcc8).lerp(new THREE.Color(0xd9a54a), li); m.material.emissive.setRGB(.14 * li, .08 * li, 0).multiplyScalar(1 - .45 * dk); });
    const A = eio(p(t, up0, up1)) * (N - 1), D = eio(p(t, dn0, dn1)) * (N - 2.5), on = i => ({ y: i < 0 ? 0 : SH * (i + 1), z: Z0 - i * SD });
    [0, 1].forEach(i => {
      const c = swp ? s.b[i] : s.a[i], q = i ? A - D : A, go = p(t, up0 - .35, up0), base = q <= 0 && t < up0 + .05; const yz = base ? { y: 0, z: lerp(0, Z0 + .3, eio(go)) } : { y: SH * (q + 1), z: Z0 - q * SD };
      const st = Math.floor(q), fr = q - st; if (!base) { yz.y = SH * (st + 1 + eio(clamp(fr * 1.6))) ; if (t < up0 + .25) yz.y *= p(t, up0, up0 + .25); }
      c.root.position.set(s.X[i], yz.y + .03, yz.z); const turnU = eio(p(t, up0 - .45, up0)), trn = i ? eio(p(t, dn0 - .25, dn0 + .25)) : eio(p(t, up1, up1 + .5)); c.root.rotation.y = (i ? -.12 : .12) * (1 - turnU) + Math.PI * turnU * (1 - trn);
      const mvg = (t > up0 - .35 && t < up1) || (i && t > dn0 && t < dn1), sadd = i ? eio(p(t, dn0 + .2, dn1)) : 0; let ps = blend(i ? { ...idle(t, i), spineX: .16, neckX: .26, lHand: [.3, .02, .3], rHand: [-.3, .02, .3] } : { ...idle(t), spineX: -.08, neckX: -.12, lHand: [.44, .08, .0], rHand: [-.44, .08, 0], lPole: [1.2, .1, -.4], rPole: [-1.2, .1, -.4] }, idle(t, i), eio(p(t, s.ft[i], s.ft[i] + .6))); if (mvg) ps = blend(ps, walk(t, 1.35, i), .9); ps = blend(ps, { ...ps, spineX: .3, neckX: .45 }, sadd); c.setPose(i ? ps : blend(ps, DOA, eio(p(t, up1 + .2, up1 + .8))));
      // price tag
      const f = p(t, s.ft[i], s.ft[i] + .55), tgp = s.tg[i]; tgp.visible = t < sw; const px = s.X[i]; tgp.position.set(px + (i ? -.1 : .1) * f, lerp(1.62, .52, f * f) + (f >= 1 ? 0 : 0), .5 + .35 * f); tgp.rotation.set(lerp(0, -1.35, eo(p(t, s.ft[i] + .35, s.ft[i] + .65))), 0, Math.sin(t * 2.3 + i) * .05 * (1 - f) + (i ? -.4 : .4) * f); if (f >= 1) { tgp.position.y = lerp(.52, .24, eo(p(t, s.ft[i] + .55, s.ft[i] + .7))); tgp.position.z = lerp(.85, 2.2, eo(p(t, s.ft[i] + .55, s.ft[i] + .8))); }
    });
    s.top.position.set(0, SH * N + 1.1, Z0 - N * SD - .3); s.top.material.opacity = .8 * eio(p(t, up0 + .4, up1)); s.dk.material.opacity = .5 * eio(p(t, dn0 + .3, dn1)); s.dk.position.copy(s.b[1].root.position).add(V(.1, 1, -.6));
    const j = t < sw - .2 ? (t > s.ft[1] ? [s.ft[1], .72, 1.4] : [s.ft[0], -.72, 1.4]) : null; s.spk.forEach((m, i) => { const [t0, x, y] = j || [sw - .05, s.X[i % 2], 1.2], q = p(t, t0, t0 + .7), a = i * 2.4; m.visible = q > 0 && q < 1; m.position.set(x + Math.cos(a) * (.4 + q * .55), y + Math.sin(a) * (.5 + q * .5), .55); m.scale.setScalar(Math.max(.001, 1 - q)); m.rotation.set(t * 6, t * 5, 0); });
    const u = eio(p(t, up0, up1)), dd = eio(p(t, dn0, dn1)), h = u - .08 * dd, bk = eio(p(t, rise0 - .1, up0 + .5)); s.camera.position.set(0, lerp(2.2, 2.7, bk) + 1.7 * h, 8.4 - 1.2 * h); s.camera.lookAt(0, lerp(1.42, 1.62, bk) + 2.3 * h, lerp(0, -2.4, bk));
    const nk = vis(t, 0, K1, .01, .35); s.night.style.opacity = nk; fx(s.kl, vis(t, K0, K1, .35, .3), 0, .8 + .2 * eo(p(t, K0, K0 + .8))); fx(s.km, ...rise(t, S(41.72), K1)); fx(s.kc, vis(t, B[5] + .1, K1));
    fx(s.t1, ...rise(t, S(46.76), rise0 - .1)); fx(s.t2, ...rise(t, S(50.04), rise0 - .1)); fx(s.src, vis(t, S(43.6), rise0 - .1)); fx(s.t3, ...rise(t, S(54.06))); fx(s.t4, ...rise(t, S(56.74))); fx(s.src7, vis(t, rise0 + .2));
  };
}

// ======================================================================
// Babak 8 — Pintu yang bertutup. Rumah yang sama terbuka dalam babak 12.
function bigHouse() { // origin: ground, centre of the front wall
  const g = new THREE.Group(), wall = M(0x9a6a8a), wall2 = M(0x8a5c7e), tr = M(0xf0dcc0), rf = M(0x8a3a48), lit = 0xffcf78; g.userData.win = [];
  g.add(box(3.5, .26, 2.3, M(0x7a6a78), 0, .13, -1), box(3.3, 1.55, 2, wall, 0, 1.0, -1.0), box(3.44, .12, 2.14, tr, 0, 1.82, -1), box(3.0, 1.2, 1.8, wall2, 0, 2.45, -1.0)); const r = hip(3.8, 1.0, 2.7, rf); r.position.set(0, 3.03, -1); g.add(r);
  for (const x of [-1.62, -.62, .62, 1.62]) g.add(box(.12, 1.55, .12, tr, x, 1.0, .06)); g.add(box(1.5, .1, .7, rf, 0, 1.72, .3), box(1.1, .1, .5, M(0x8a7a86), 0, .18, .35), box(1.3, .1, .8, M(0x7a6a78), 0, .06, .45));
  const inn = add(g, new THREE.PlaneGeometry(.78, 1.32), basicM(0xfff0c0), 0, .94, .012); g.userData.inn = inn; g.add(box(.08, 1.4, .1, tr, -.43, .96, .03), box(.08, 1.4, .1, tr, .43, .96, .03), box(.94, .08, .1, tr, 0, 1.64, .03));
  const d = new THREE.Group(); d.position.set(-.39, .27, .05); d.add(box(.78, 1.34, .06, M(0x6a3a22), .39, .67, 0), box(.3, .5, .07, M(0x824a2c), .22, .95, .005), box(.3, .5, .07, M(0x824a2c), .56, .95, .005), box(.62, .38, .07, M(0x824a2c), .39, .32, .005)); add(d, new THREE.IcosahedronGeometry(.045, 0), M(0xe3ad3e), .7, .62, .06); g.add(d); g.userData.door = d;
  const win = (x, y, z = .0) => { const w = curtainWin(); w.position.set(x, y, z); g.add(w); g.userData.win.push(w); }; win(-.85, 2.45, -.08); win(.85, 2.45, -.08); for (const x of [-1.12, 1.12]) g.add(box(.6, .74, .03, tr, x, 1.08, .02), box(.5, .64, .05, basicM(lit), x, 1.08, .02), box(.04, .66, .07, tr, x, 1.08, .02), box(.52, .04, .07, tr, x, 1.08, .02));
  return g;
}
function curtainWin() { // lit window, neighbour in silhouette, two curtain halves
  const g = new THREE.Group(), tr = M(0xf0dcc0), sil = basicM(0x3a2450), cu = M(0xb8485a, { emissive: 0x3a1018 }); g.add(box(.78, .84, .04, tr, 0, 0, 0), box(.66, .72, .05, basicM(0xffd68a), 0, 0, .005));
  add(g, new THREE.CircleGeometry(.13, 10), sil, 0, .02, .034); add(g, cyl(.11, .11, .1, 10), sil, 0, .16, .0).scale.z = .35; const b = add(g, new THREE.CircleGeometry(.24, 10, 0, Math.PI), sil, 0, -.36, .034); g.add(box(.74, .05, .1, M(0x7a4a3a), 0, .4, .03), box(.8, .06, .12, tr, 0, -.42, .03));
  const c = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s * .35, 0, .05); for (let i = 0; i < 4; i++) h.add(box(.088, .76, .03, i % 2 ? cu : M(0xa03a4c, { emissive: 0x300c14 }), -s * (.044 + i * .088), 0, (i % 2) * .012)); g.add(h); return h; }); g.userData.close = k => c.forEach(h => { h.scale.x = lerp(.22, 1, k); }); g.userData.close(0); return g;
}
function platter() { const g = new THREE.Group(); add(g, cyl(.24, .15, .06, 10), M(0xe8ecf4), 0, 0, 0); add(g, cyl(.19, .17, .02, 10), M(0xc8d0e0), 0, .025, 0); return g; }
function buildS8() {
  const s = addScene(B[7], B[8]), sc = s.scene;
  s.bg = skyBg(0x080e36, 0x121e58, 0x2a3470, { paper: .2, noise: .03, vig: .8, midPos: .4 }); sc.add(s.bg.mesh); lights(sc, { sky: 0xaab4f0, ground: 0x4a4458, hemi: 2.0, dirCol: 0xc8d0ff, dirI: 1.4, dir: [-4, 6, 6] });
  s.stars = stars(sc, 36, 63); s.camera.position.set(0, 0, 10); s.camera.lookAt(0, 0, 0); clearText(s.stars, s.camera, 80, 860, 0, 1080);
  const g = s.g = new THREE.Group(); g.position.set(0, -3.12, 0); g.scale.setScalar(.72); sc.add(g); const gr = add(g, jitter(new THREE.BoxGeometry(16, .3, 9, 16, 1, 9), .1, 4), M(0x2f5a50), 0, -.17, 1); 
  for (let i = 0; i < 7; i++) add(g, cyl(.32, .36, .06, 7), M(0x6a6e88), Math.sin(i) * .1, .01, .95 + i * .5);
  s.h = bigHouse(); g.add(s.h); s.nb = [-1, 1].map(d => { const h = new THREE.Group(); h.add(box(1.9, 1.5, 1.4, M(0x4a4a78), 0, .75, -.7)); const r = hip(2.3, .8, 1.9, M(0x5a3048)); r.position.set(0, 1.5, -.7); h.add(r); const w = curtainWin(); w.position.set(d * -.32, .85, .02); h.add(w); h.position.set(d * 2.95, 0, -.9); h.rotation.y = -d * .25; g.add(h); return w; });
  [[-2.05, .3, .8, 0], [2.1, .25, .85, 1]].forEach(([x, z, k, i]) => { const q = i ? palm(50 + i, k) : pine(50 + i, k, 0x2f6a58); q.position.set(x, 0, z); g.add(q); });
  s.w = [s.nb[0], s.h.userData.win[1], s.nb[1], s.h.userData.win[0]]; const hg = glow(0xffc060, 5.5); hg.position.set(0, 1.4, -.2); hg.material.opacity = .42; g.add(hg);
  const lt = glow(0xffd890, 1.5); lt.position.set(0, 1.55, .5); lt.material.opacity = .55; g.add(lt);
  s.kid = makeChar('kid'); s.kid.root.scale.setScalar(.62); g.add(s.kid.root); silhouette(s.kid.root, 0x241c48, 0x0e0a22); s.old = whiteBeard(makeChar('fakir')); s.old.root.scale.setScalar(.88); g.add(s.old.root); silhouette(s.old.root, 0x241c48, 0x0e0a22); s.pl = platter(); s.old.spine.add(s.pl);
  s.chip = chip(s.layer, 'Surah Al-Fajr 89:17–18', 226); s.l1 = el(s.layer, 'Anak yatim', 'cloudlab', { fontSize: '34px', background: '#ffc845', color: '#3b2391', fontWeight: 800, whiteSpace: 'nowrap' }); s.l2 = el(s.layer, 'Orang miskin', 'cloudlab', { fontSize: '34px', background: '#ffc845', color: '#3b2391', fontWeight: 800, whiteSpace: 'nowrap' });
  const a = S(61.7), b = S(63.92), c = S(65.58), d = S(66.04), e = S(62.88);
  s.pan = ayahPanel(s, [17, 18], 300, [[17, 1, 3, a, e], [17, 4, 4, e, b], [18, 0, 1, b, c], [18, 2, 3, c, d], [18, 4, 4, d, 999]], [[17, 4], [18, 4]],
    [['“Kamu tidak memuliakan', a], ['anak yatim.', e], ['Kamu tidak saling menggalakkan', b], ['memberi makan', c], ['orang miskin.”', d]], 66);
  s.cl = [S(62.9), S(64.3), S(65.3), S(66.2)]; s.kn = [S(59.0), S(60.6), S(62.1), S(63.9)];
  s.update = t => {
    spin(s.stars, t); s.pan(t); s.w.forEach((w, i) => w.userData.close(eio(p(t, s.cl[i], s.cl[i] + .7)))); s.h.userData.door.rotation.y = 0;
    const kn = s.kn.reduce((q, x) => Math.max(q, vis(t, x - .25, x + .85, .2, .25)), 0), bt = Math.max(0, Math.sin((t - s.kn[0]) * 15)) * kn;
    s.kid.root.position.set(.14, .23, .62); s.kid.root.rotation.y = Math.PI + .25; s.kid.setPose(blend({ ...idle(t), neckX: -.18 }, { ...idle(t), neckX: -.2, rHand: [-.1, .74, .42 + .1 * bt], rPole: [-1, -.6, 0] }, kn));
    const w = eio(p(t, S(62.6), S(65.2))); s.old.root.position.set(lerp(2.3, .98, w), .0, 1.35); s.old.root.rotation.y = lerp(-Math.PI / 2, -.55, eio(p(t, S(64.9), S(65.6)))); const hold = { spineX: .16, neckX: .08, lHand: [.17, .3, .42], rHand: [-.17, .3, .42], lPole: [1, -1, -.3], rPole: [-1, -1, -.3] }; s.old.setPose({ ...(w > 0 && w < 1 ? walk(t, .8) : idle(t, 2)), ...hold }); s.pl.position.set(0, .38, .46); s.old.root.visible = w > 0;
    g.rotation.y = lerp(.05, -.05, p(t, B[7], B[8])); g.updateMatrixWorld(true); tag(s.l1, g.localToWorld(V(-.75, 1.05, 1.2)), s.camera, pop(t, e, .4)); tag(s.l2, g.localToWorld(V(1.0, 2.3, 1.35)), s.camera, pop(t, d - .1, .4)); fx(s.chip, 1);
  };
}

// ======================================================================
// Babak 9 — Geran dibahagi dua, ditarik sekali gus
function grabHand() { // sleeve from the right, fingers curl over the paper
  const g = new THREE.Group(), sk = M(0xf1c29a), sl = M(0x1f7a80); add(g, jitter(new THREE.BoxGeometry(.62, .2, .56, 2, 1, 2), .05, 3), sk, .1, .14, 0);
  g.userData.f = [...Array(4)].map((_, i) => { const f = new THREE.Group(); f.position.set(-.2, .17, -.21 + i * .14); const a = add(f, new THREE.CapsuleGeometry(.065, .22, 2, 6), sk, -.13, 0, 0); a.rotation.z = Math.PI / 2; const e = new THREE.Group(); e.position.x = -.27; const b = add(e, new THREE.CapsuleGeometry(.06, .16, 2, 6), sk, -.09, 0, 0); b.rotation.z = Math.PI / 2; f.add(e); g.add(f); f.userData.e = e; return f; });
  const th = add(g, new THREE.CapsuleGeometry(.075, .24, 2, 6), sk, -.12, .12, .36); th.rotation.set(0, .6, Math.PI / 2);
  const wr = add(g, cyl(.17, .19, .5, 8), sk, .55, .16, 0); wr.rotation.z = Math.PI / 2; const cf = add(g, cyl(.27, .27, .14, 9), M(0xe3ad3e, { emissive: 0x2a1600 }), .82, .2, 0); cf.rotation.z = Math.PI / 2; const s = add(g, cyl(.38, .26, 4, 9), sl, 2.85, .24, 0); s.rotation.z = -Math.PI / 2;
  g.userData.curl = k => g.userData.f.forEach(f => { f.rotation.z = lerp(-.05, .28, k); f.userData.e.rotation.z = lerp(.1, 1.0, k); }); return g;
}
function buildS9() {
  const s = addScene(B[8], B[9]), sc = s.scene;
  s.bg = skyBg(0x0a1034, 0x141a48, 0x1a1438, { paper: .2, vig: .8 }); sc.add(s.bg.mesh); lights(sc, { sky: 0xffe6cc, ground: 0x3a2a40, hemi: 1.5, dirCol: 0xffdca8, dirI: 1.8, dir: [-3, 8, 3] });
  for (let i = 0; i < 7; i++) sc.add(box(1.3, .3, 9.5, M([0x6a4030, 0x5e3829, 0x744836][i % 3]), -3.9 + i * 1.31, -.2, 1.2)); sc.add(box(9.4, .5, .3, M(0x4a2a20), 0, -.3, -3.6));
  const PW = 640, PH = 820, HW = 1.62, HD = HW * PH / PW; s.dash = 1;
  const draw = (g, i, er) => { // er: how much of the dashed line has been rubbed out
    g.fillStyle = '#f3e4bd'; g.fillRect(0, 0, PW, PH); g.fillStyle = i ? 'rgba(255,170,70,.20)' : 'rgba(60,120,90,.14)'; g.fillRect(0, 0, PW, PH); g.strokeStyle = '#8a6a34'; g.lineWidth = 9; g.beginPath(); if (i) { g.moveTo(0, 30); g.lineTo(PW - 30, 30); g.lineTo(PW - 30, PH - 30); g.lineTo(0, PH - 30); } else { g.moveTo(PW, 30); g.lineTo(30, 30); g.lineTo(30, PH - 30); g.lineTo(PW, PH - 30); } g.stroke();
    g.fillStyle = '#5a3f18'; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GERAN'.slice(...(i ? [0, 0] : [0, 0])), PW / 2, 110);
    // half of the plot plan: field rows and a palm mark
    g.save(); g.translate(PW / 2, 330); g.strokeStyle = i ? '#b0702a' : '#3a7a55'; g.lineWidth = 7; g.beginPath(); g.moveTo(-210, 120); g.lineTo(-170, -130); g.lineTo(200, -150); g.lineTo(225, 110); g.closePath(); g.fillStyle = i ? 'rgba(240,160,70,.35)' : 'rgba(90,170,110,.32)'; g.fill(); g.stroke(); g.lineWidth = 4; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(-206 + k * 8, 120 - k * 50); g.lineTo(220 - k * 4, 112 - k * 52); g.stroke(); } g.restore();
    g.fillStyle = '#4a3212'; g.font = '800 82px Poppins'; if (i) { g.fillText('bahagian', PW / 2, 575); g.fillText('anak yatim', PW / 2, 670); } else { g.font = '800 78px Poppins'; g.fillText('bahagiannya', PW / 2 + 6, 622); }
    g.strokeStyle = '#d8302a'; g.lineWidth = 16; g.lineCap = 'round'; const x = i ? 0 : PW; for (let y = 20 + PH * er; y < PH - 10; y += 62) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, Math.min(PH, y + 32)); g.stroke(); }
  };
  const side = M(0xd8c494); s.deed = new THREE.Group(); sc.add(s.deed); s.hf = [0, 1].map(i => { const tex = canvasTex(PW, PH, g => draw(g, i, 0)), m = add(s.deed, new THREE.BoxGeometry(HW, .03, HD), [side, side, basicM(0xffffff, { map: tex }), side, side, side], (i ? 1 : -1) * HW / 2, 0, 0); return { tex, m }; }); const sh = add(s.deed, new THREE.PlaneGeometry(HW * 2.04, HD * 1.05), basicM(0x120818, { transparent: true, opacity: .45 }), .07, -.03, .07); sh.rotation.x = -Math.PI / 2;
  s.hand = grabHand(); s.hand.scale.setScalar(1.35); sc.add(s.hand);
  // brass lamp light, keys, a small kopiah left on the orphan's side
  const kp = add(sc, new THREE.SphereGeometry(.42, 12, 5, 0, 6.29, 0, Math.PI / 2.1), M(0xf4f1ea), -1.0, -.05, 3.3); add(sc, new THREE.TorusGeometry(.41, .035, 4, 14), M(0x8fc6f0), -1.0, .02, 3.3).rotation.x = Math.PI / 2;
  const lg = glow(0xffb860, 7); lg.position.set(-1.8, .8, -1.6); lg.material.opacity = .22; sc.add(lg); const pl = new THREE.PointLight(0xffb060, 14, 9, 1.3); pl.position.set(-1.8, 2.2, -1.2); sc.add(pl);
  s.chip = chip(s.layer, 'Surah Al-Fajr 89:19', 226); const a = S(69.32), b = S(70.34), c = S(71.26);
  s.pan = ayahPanel(s, [19], 304, [[19, 0, 0, a, b], [19, 1, 1, b, c], [19, 2, 3, c, S(72.6)]], [], [['“Dan kamu memakan', a], ['harta warisan', b], ['dengan rakus.”', c]], 80);
  s.src = src2(s, 'Al-Hasan Al-Basri, dinukil dalam<br>Al-Wasit (Al-Wahidi)', 700); let last = -1;
  const g0 = S(74.0), g1 = S(74.8), p1 = S(75.75), p2 = S(77.5);
  s.update = t => {
    s.pan(t); const inn = eo(p(t, g0 - .6, g0 + .25)), gr = eio(p(t, g0 + .2, g1)), pull = p(t, p1, p2), pe = pull * pull * (3 - 2 * pull), jerk = eio(p(t, g1, g1 + .35)) * .16, er = clamp(p(t, g1 + .05, p1 + .5)); if (er !== last) { last = er; s.hf.forEach((o, i) => { draw(o.tex.userData.canvas.getContext('2d'), i, er); o.tex.needsUpdate = true; }); }
    const dx = jerk + pe * 5.2; s.deed.position.set(dx, 0, .62 - .1 * pe); s.deed.rotation.y = -.05 * jerk - .07 * pe; const hx = lerp(5.2, .18, inn) - lerp(0, .75, eio(p(t, g1 + .3, p1))) ; s.hand.position.set(hx + dx, .05 + .5 * (1 - gr) * inn, .72); s.hand.userData.curl(gr); s.hand.rotation.y = .1;
    const k = eio(p(t, B[8], B[9])); s.camera.position.set(0, lerp(9.9, 9.3, k), 6.0); s.camera.lookAt(0, 0, .1); fx(s.chip, 1); fx(s.src, vis(t, S(72.66)));
  };
}

// ======================================================================
// Babak 10 — Dua lorong, satu sejadah
function buildS10() {
  const s = addScene(B[9], B[10]), sc = s.scene;
  sc.background = new THREE.Color(0x4a6a52); lights(sc, { sky: 0xfff2dd, ground: 0x5a5a4a, hemi: 1.8, dirCol: 0xffe6bc, dirI: 2.5, dir: [-5, 8, 4] });
  add(sc, jitter(new THREE.BoxGeometry(9, .4, 22, 9, 1, 22), .14, 5), M(0x62a452), -4.5, -.24, 0); add(sc, jitter(new THREE.BoxGeometry(9, .4, 22, 9, 1, 22), .2, 9), M(0xa08c7c), 4.5, -.24, 0);
  const P = sd => u => V(sd * (1.55 * Math.sin(Math.PI * Math.min(1, .5 + u * .5)) ** 1 * (u < 1 ? 1 : 0) + (0)), .05, lerp(5.6, -2.0, u)), n = 22; s.P = [P(-1), P(1)];
  s.tl = [0, 1].map(j => [...Array(n)].map((_, i) => { const u = i / (n - 1), a = s.P[j](u), b = s.P[j](Math.min(.999, u + .02)), r = rng(i + j * 50), m = add(sc, j ? jitter(cyl(.42, .46, .14, 6), .12, i + 3) : cyl(.44, .47, .12, 8), M(j ? 0x8a7c78 : 0xe0cfa0), a.x + (j ? (r() - .5) * .12 : 0), .0, a.z); return { m, u, c: new THREE.Color(j ? 0x7c706e : 0xcabf98) }; }));
  const r = rng(12); for (let i = 0; i < 44; i++) { const z = 6.4 - r() * 10.5, x = -.35 - r() * 3.6, u = (5.6 - z) / 7.6, px = -1.55 * Math.cos(clamp(u) * Math.PI / 2); if (Math.abs(x - px) < .62 || (z < -1 && x > -1.5)) continue; const q = i % 3 === 0 ? tree(i, .85) : i % 3 === 1 ? add(sc, jitter(new THREE.IcosahedronGeometry(.24, 0), .06, i), M(0x4a9a48)) : null; if (q) { q.position.set(x, i % 3 ? .1 : 0, z); sc.add(q); } else for (let k = 0; k < 3; k++) add(sc, new THREE.IcosahedronGeometry(.09, 0), M([0xff8ab0, 0xffd860, 0xffffff][(i + k) % 3]), x + k * .16, .08, z + (k % 2) * .15); }
  for (let i = 0; i < 46; i++) { const z = 6.4 - r() * 10.5, x = .35 + r() * 3.6, u = (5.6 - z) / 7.6, px = 1.55 * Math.cos(clamp(u) * Math.PI / 2); if (Math.abs(x - px) < .66 || (z < -1 && x < 1.5)) continue; const q = rock(i, .13 + r() * .26, [0x857a80, 0x988a88, 0x6e666e][i % 3]); q.position.set(x, .08, z); sc.add(q); }
  // sejadah
  const tex = canvasTex(420, 720, (g, w, h) => { g.fillStyle = '#8a1f38'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0c050'; g.lineWidth = 14; g.strokeRect(24, 24, w - 48, h - 48); g.lineWidth = 5; g.strokeRect(46, 46, w - 92, h - 92); g.fillStyle = '#1f5a50'; g.beginPath(); g.moveTo(80, h - 80); g.lineTo(80, 300); g.quadraticCurveTo(84, 180, w / 2, 90); g.quadraticCurveTo(w - 84, 180, w - 80, 300); g.lineTo(w - 80, h - 80); g.closePath(); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#f0c050'; g.beginPath(); g.arc(w / 2, 250, 26, 0, 7); g.fill(); g.fillRect(w / 2 - 3, 110, 6, 120); }), sd = M(0x8a1f38);
  s.mat = add(sc, new THREE.BoxGeometry(1.5, .08, 2.5), [sd, sd, new THREE.MeshLambertMaterial({ map: tex, emissive: 0x201008 }), sd, sd, sd], 0, .12, -2.9); s.mg = glow(0xffe6a0, 5); s.mg.position.set(0, 1.5, -4.2); sc.add(s.mg);
  s.ch = [0, 1].map(() => { const c = makeChar('main'); c.root.scale.setScalar(.92); sc.add(c.root); return c; }); s.fl = [0, 1].map(j => [...Array(14)].map(() => { const g = glow(j ? 0xffc070 : 0xc8ff90, .9); sc.add(g); return g; }));
  shade(s, 640); s.t1 = title(s.layer, `Nikmat ${AR} <em>syukur</em>`, 262, 74); s.t2 = title(s.layer, `Sempit ${AR} <em>sabar</em>`, 356, 74); s.src = src2(s, 'Sumber: Ta’wilat Ahl As-Sunnah (Al-Maturidi)', 474);
  const w0 = [S(79.4), S(82.3)], arr = S(85.2), Lc = [new THREE.Color(0xd8d870), new THREE.Color(0xe0a860)];
  s.update = t => {
    const wu = [lerp(.2, .56, eio(p(t, w0[0], w0[1]))) + .52 * eio(p(t, w0[1], arr)), lerp(.2, .24, p(t, w0[0], w0[1])) + .84 * eio(p(t, w0[1], arr))].map(x => Math.min(1.08, x));
    s.tl.forEach((l, j) => { const f = eo(p(t, w0[j], w0[j] + 1.3)) * 1.2; l.forEach(o => { const k = clamp((f - o.u) / .15); o.m.material.color.copy(o.c).lerp(Lc[j], k); o.m.material.emissive.setRGB(.16 * k, (j ? .08 : .15) * k, .02 * k); }); s.fl[j].forEach((g, i) => { const u = (i / 14 + t * .12) % 1, q = s.P[j](Math.min(.98, u)); g.position.set(q.x, .3, q.z); g.material.opacity = u < f ? .28 * Math.sin(u * Math.PI) : 0; }); });
    const done = wu.every(x => x >= 1.075); s.ch.forEach((c, j) => { const u = wu[j], q = u < 1 ? s.P[j](u) : V(0, .05, lerp(-2.0, -2.75, (u - 1) / .08)); if (u >= 1) q.y = .17; const q2 = s.P[j](Math.min(.99, u + .03)), mv = t > w0[j] - .1 && !done; c.root.position.copy(q); if (u < .985) q.x *= 1; c.root.rotation.y = u < .97 ? Math.atan2(q2.x - q.x, q2.z - q.z) : Math.PI; c.setPose(blend(mv ? walk(t, 1.1, j) : idle(t), DOA, eio(p(t, arr, arr + .5)))); c.root.visible = !(j && done); });
    s.mg.material.opacity = 0 + .55 * eio(p(t, arr - .6, arr + .3)); const k = eio(p(t, S(82.6), S(85.6))); setCam(s, 0, [[0, 0, lerp(12.4, 5.4, k), lerp(7.6, 3.4, k), 0, lerp(0, 1.75, k), lerp(-1.0, -2.6, k)]]);
    fx(s.t1, ...rise(t, S(79.96))); fx(s.t2, ...rise(t, S(82.84))); fx(s.src, vis(t, S(78.28)));
  };
}

// ======================================================================
// Babak 11 — Apa di tangan kita
function openHand() { // palm up, fingers pointing away from the viewer; curl 1 = fist, 0 = open
  const g = new THREE.Group(), sk = M(0xf1c29a), sk2 = M(0xe8b48a), sl = M(0xf7f5ef);
  add(g, jitter(new THREE.BoxGeometry(.86, .24, .86, 3, 1, 3), .05, 8), sk, 0, 0, 0); const pad = add(g, new THREE.IcosahedronGeometry(.24, 1), sk2, .3, .08, .2); pad.scale.set(1, .5, 1.3);
  g.userData.f = [-.32, -.11, .1, .31].map((x, i) => { const L = [.27, .33, .35, .3][i], f = new THREE.Group(); f.position.set(x, .02, -.42); add(f, new THREE.CapsuleGeometry(.092, L, 3, 7), sk, 0, 0, -L / 2 - .03).rotation.x = Math.PI / 2; const e = new THREE.Group(); e.position.z = -L - .08; add(e, new THREE.CapsuleGeometry(.084, L * .75, 3, 7), sk, 0, 0, -L * .4).rotation.x = Math.PI / 2; f.add(e); f.userData.e = e; g.add(f); return f; });
  const th = new THREE.Group(); th.position.set(.42, .04, .18); const tm = add(th, new THREE.CapsuleGeometry(.105, .36, 3, 7), sk, .02, .0, -.24); tm.rotation.x = Math.PI / 2; g.add(th); g.userData.th = th;
  const wr = add(g, cyl(.27, .3, .6, 9), sk, 0, -.03, .7); wr.rotation.x = Math.PI / 2; const cf = add(g, cyl(.42, .42, .14, 10), M(0xd8d4c8), 0, -.05, 1.0); cf.rotation.x = Math.PI / 2; const sv = add(g, cyl(.6, .42, 3, 10), sl, 0, -.1, 2.5); sv.rotation.x = -Math.PI / 2; sv.rotation.x = Math.PI / 2; sv.scale.y = 1; 
  g.userData.curl = k => { g.userData.f.forEach((f, i) => { const q = clamp(k * 1.25 - i * .06); f.rotation.x = lerp(.1, 1.75, q); f.userData.e.rotation.x = lerp(.08, 1.45, q); }); th.rotation.set(lerp(.1, .55, k), lerp(-.75, 1.0, k), 0); }; return g;
}
function buildS11() {
  const cut = S(88.95), s = addScene(B[10], cut), sc = s.scene, k = s.k = kitchen(sc);
  s.jar = makeJar(60); s.jar.position.set(-.52, TY, .35); s.jar.userData.fill(3 / 60); sc.add(s.jar); s.coin = makeCoin(.11); sc.add(s.coin); s.cg = glow(0xffd070, .9); sc.add(s.cg); shade(s, 600); s.t = title(s.layer, 'Bukan <em>isi dompet</em>', 280, 86);
  const g0 = S(86.6), g1 = S(87.3), g2 = S(88.5), C0 = V(.42, TY + .02, .45);
  s.update = t => {
    k.tick(t); const go = eio(p(t, g0, g1)), up = eio(p(t, g1 + .1, g2)), tgt = V(.4, 1.06, -.05).lerp(C0.clone().add(V(0, .08, -.06)), go).lerp(V(.12, 1.62, -.12), up); reach(k.ch, { ...SITT, spineX: .08 + .16 * go * (1 - up), neckX: .28, neckY: lerp(-.3, .15, go) }, { l: tgt, r: V(-.36, 1.06, -.02) });
    const h = wpos(k.ch.arms.l.hand); s.coin.position.copy(up > 0 ? h.add(V(0, .1, .05)) : C0); s.coin.rotation.set(up > 0 ? 1.1 * up : 0, 0, 0); s.cg.position.copy(s.coin.position); s.cg.material.opacity = .5;
    const z = eio(p(t, B[10], cut)); setCam(s, 0, [[0, lerp(-.1, .1, z), 2.75, lerp(5.2, 4.3, z), lerp(-.06, .08, z), lerp(1.66, 1.62, z), 0]]); fx(s.t, ...rise(t, S(87.0)));
  };
  const c = addScene(cut, B[11]), cs = c.scene, kk = kitchen(cs); kk.ch.root.visible = false; kk.pl.intensity = 5; const J = makeJar(60); J.position.set(-.62, TY, -.1); J.userData.fill(3 / 60); cs.add(J);
  c.h = openHand(); cs.add(c.h); c.coin = makeCoin(.22); cs.add(c.coin); c.g = glow(0xffd878, 3); cs.add(c.g); c.pl = new THREE.PointLight(0xffd890, 0, 4, 1.2); cs.add(c.pl); c.spk = [...Array(16)].map((_, i) => add(cs, new THREE.OctahedronGeometry(.03, 0), basicM(i % 2 ? 0xffe08a : 0xffffff)));
  shade(c, 900); c.t = title(c.layer, 'Apa yang kita buat<br>dengan apa yang ada<br><em>di tangan</em>', 270, 80); const o0 = S(90.5), o1 = S(91.9);
  c.update = t => {
    kk.tick(t); const o = eio(p(t, o0, o1)), z = eio(p(t, cut, B[11])); c.h.scale.setScalar(.88); c.h.position.set(0, 1.42 + Math.sin(t * 1.6) * .012, 1.55); c.h.rotation.set(.42, 0, 0); c.h.userData.curl(1 - o); c.h.updateMatrixWorld(true);
    c.coin.position.copy(c.h.localToWorld(V(-.04, .16 + .03 * o, -.06))); c.coin.rotation.copy(c.h.rotation); c.g.position.copy(c.coin.position).add(V(0, .2, .1)); c.g.material.opacity = .3 * o; c.g.scale.setScalar(1.2 + 1.5 * o); c.pl.position.copy(c.coin.position).add(V(0, .7, .3)); c.pl.intensity = 1.2 * o;
    c.spk.forEach((m, i) => { const q = ((t - o1) * .35 + i / 16) % 1; m.visible = t > o1 - .2 && q > 0; const a = i * 2.4; m.position.copy(c.coin.position).add(V(Math.cos(a) * .4, q * 1.1, Math.sin(a) * .2)); m.scale.setScalar(Math.max(.001, Math.sin(q * Math.PI))); m.rotation.set(t * 3, t * 2, 0); });
    setCam(c, 0, [[0, 0, lerp(3.75, 3.55, z), lerp(5.15, 4.65, z), 0, lerp(1.72, 1.66, z), lerp(1.2, 1.25, z)]]); fx(c.t, ...rise(t, S(89.35)));
  };
}

// ======================================================================
// Babak 12 — Hari ni: roti dibelah dua, pintu terbuka, tunas pertama
function loaf(half = 0) { // 0 whole, ±1 half
  const g = new THREE.Group(), cr = M(0xc87a34, { emissive: 0x1a0a00 }), tp = M(0xdf9a4c, { emissive: 0x1a0a00 }), w = half ? .23 : .46; g.add(box(w, .15, .22, cr, 0, 0, 0)); const t = add(g, new THREE.CylinderGeometry(.13, .13, w, 7, 1, false, 0, Math.PI), tp, 0, .06, 0); t.rotation.set(0, 0, Math.PI / 2); t.rotation.order = 'ZYX'; if (half) g.add(box(.02, .15, .2, M(0xfff0d0), -half * (w / 2 + .005), .02, 0)); return g;
}
function buildS12() {
  const s = addScene(B[11], B[12]), sc = s.scene;
  s.bg = skyBg(0x1a2460, 0x6a5aa0, 0xf4b088, { midPos: .45, vig: .5, paper: .1 }); sc.add(s.bg.mesh); s.L = lights(sc, { sky: 0xe6e4ff, ground: 0x5a4a4a, hemi: 1.7, dirCol: 0xffe0b0, dirI: 2.2, dir: [-4, 6, 6] });
  s.stars = stars(sc, 40, 71, [20, 12]); s.stars.forEach(m => { m.position.y += 9; m.position.z -= 8; });
  add(sc, jitter(new THREE.BoxGeometry(34, .3, 16, 34, 1, 14), .1, 4), M(0x4f8a62), 0, -.17, 0); for (let i = 0; i < 6; i++) { const h = mound(70 + i, 0x4a4a8a, 3.4, 2, 1.4); h.position.set(-10 + i * 4.2, -.1, -7.5); sc.add(h); } for (let i = 0; i < 17; i++) add(sc, cyl(.5, .55, .06, 7), M(i % 2 ? 0xc8b48c : 0xbca880), -6 + i * .75, .0, 1.85 + Math.sin(i * 1.7) * .1);
  // bread stall
  const st = new THREE.Group(); st.position.set(-4.7, 0, .3); sc.add(st); st.add(box(2.0, .95, .75, M(0xa8703c), 0, .48, 0), box(2.14, .08, .88, M(0xd8a868), 0, .98, 0)); for (const x of [-1, 1]) st.add(box(.08, 2.9, .08, M(0x6e4526), x, 1.45, -.45)); for (let i = 0; i < 8; i++) { const q = box(.29, .06, 1.3, M(i % 2 ? 0xf8f0e0 : 0xd8503a), -1.02 + i * .29, 2.82, .0); q.rotation.x = .28; st.add(q); }
  for (let i = 0; i < 5; i++) { const b = loaf(); b.position.set(-.72 + i * .3, 1.1, .12); b.rotation.y = 1.35; b.scale.setScalar(.95); if (i !== 3) st.add(b); } s.sell = makeChar('ustaz'); s.sell.root.position.set(-4.2, 0, -.5); sc.add(s.sell.root);
  // the same house, door open; the same tree, budding
  s.h = bigHouse(); s.h.scale.setScalar(1.18); s.h.position.set(.0, 0, -1.3); sc.add(s.h); s.h.userData.win.forEach(w => w.userData.close(0)); s.dl = new THREE.PointLight(0xffd080, 0, 8, 1.1); s.dl.position.set(0, 1.4, .5); sc.add(s.dl); s.dg = glow(0xffe0a0, 4); s.dg.position.set(0, 1.2, -.6); sc.add(s.dg);
  const fan = new THREE.Shape(); fan.moveTo(-.42, 0); fan.lineTo(.42, 0); fan.lineTo(1.9, -3.6); fan.lineTo(-1.9, -3.6); s.fan = add(sc, new THREE.ShapeGeometry(fan), basicM(0xffe09a, { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 0, .1, -.7); s.fan.rotation.x = -Math.PI / 2;
  const tw = new THREE.Group(); sc.add(tw); s.o = orchard(tw); s.o.ch.root.visible = false; tw.position.set(4.6, .02, -.4); s.o.g.children.forEach((m, i) => { if (i < 3) m.visible = false; }); s.o.g.traverse(m => { if (m.isMesh && m.parent === s.o.g && m.position.y < .06) m.visible = false; }); s.o.rg.forEach(q => { q.visible = false; }); s.o.g.scale.setScalar(1.35); s.o.fall.forEach(m => { m.visible = false; }); s.o.fruit.forEach(m => { m.visible = false; }); s.o.leaf.forEach(m => { m.visible = false; }); s.o.tuft.forEach(m => { m.visible = false; });
  const gm = M(0x8ae05a, { emissive: 0x1a4a08 }); s.bud = [[-.05, 1.36, .12], [-.62, 1.32, .05], [.66, 1.38, .05], [-.3, 1.97, .02], [.28, 1.93, .02], [-.86, 1.2, .02], [.89, 1.22, .02], [.1, 1.42, .42], [-.35, 1.08, .06], [.36, 1.08, .06]].map(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(x, y, z); for (const d of [-1, 1]) { const l = add(g, new THREE.OctahedronGeometry(.13, 0), gm, d * .09, .1, 0); l.scale.set(.55, 1.15, .3); l.rotation.z = -d * .75; } s.o.tr.add(g); return g; }); s.bg2 = glow(0xb0ff80, 1.6); s.o.tr.add(s.bg2); s.bg2.position.copy(s.bud[7].position);
  s.ch = makeChar('main'); s.kid = makeChar('kid'); s.kid.root.scale.setScalar(.7); sc.add(s.ch.root, s.kid.root); s.coin = makeCoin(.13); s.lo = loaf(); s.h1 = loaf(-1); s.h2 = loaf(1); sc.add(s.coin, s.lo, s.h1, s.h2); s.cr = [...Array(10)].map(() => add(sc, new THREE.TetrahedronGeometry(.03, 0), M(0xffe0a0)));
  shade(s, 640); s.t1 = title(s.layer, 'Sedang senang?<br><em>Bantu seorang.</em>', 262, 78); s.t2 = title(s.layer, 'Sedang sempit? Ini <em>ujian</em>,<br>bukan tanda hina.', 262, 66);
  const b0 = S(93.75), b1 = S(94.35), w0 = S(94.7), w1 = S(96.2), sp = S(96.9), gv = S(97.35), t0 = S(97.9), t1 = S(99.6), bd = S(101.98);
  s.update = t => {
    spin(s.stars, t); const buy = p(t, b0, b1), wk = p(t, w0, w1), x = lerp(-5.15, -.62, eio(wk)), mv = wk > 0 && wk < 1;
    s.ch.root.position.set(x, .05, lerp(1.35, 1.25, wk)); s.ch.root.rotation.y = t < w0 ? lerp(Math.PI - .75, Math.PI / 2, eio(p(t, w0 - .3, w0))) : lerp(Math.PI / 2, .95, eio(p(t, w1 - .15, w1 + .25)));
    const hx = eio(p(t, b0 + .1, b1)), tk = eio(p(t, b1, w0 - .1)), split = eio(p(t, sp, sp + .4)), give = eio(p(t, gv, gv + .5));
    const base = mv ? walk(t, 1.5) : idle(t), kr = s.kid.root; kr.position.set(.5, .05, 1.2); kr.rotation.y = -.85; const top = V(-4.78, 1.06, .56);
    const gb = V(-4.52, 1.1, .42), carry = s.ch.root.position.clone().add(V(Math.sin(s.ch.root.rotation.y) * .5, 1.42, Math.cos(s.ch.root.rotation.y) * .5)), L = gb.clone().lerp(carry, tk);
    const off = V(Math.cos(s.ch.root.rotation.y), 0, -Math.sin(s.ch.root.rotation.y)), hl = L.clone().addScaledVector(off, .22 + .12 * split), hr = L.clone().addScaledVector(off, -.22 - .12 * split); const kidT = V(.22, 1.0, 1.52), hg = hl.clone().lerp(kidT, give);
    if (t < b1) reach(s.ch, idle(t), { r: V(-4.78, 1.2, .7) }, quad(t, b0 - .2, b0 + .15, b1 - .05, b1 + .2)); else reach(s.ch, { ...base, neckX: .15 + .1 * split }, { l: hg, r: hr }, eio(p(t, b1, b1 + .2)));
    s.coin.visible = t < b0 + .5; s.coin.position.copy(wpos(s.ch.arms.r.hand)).add(V(0, .1, 0)); if (t > b0 + .15) s.coin.position.lerp(top, eio(p(t, b0 + .15, b0 + .4))); s.coin.rotation.set(1.3 * (1 - p(t, b0 + .15, b0 + .4)), 0, 0);
    s.lo.visible = t < sp; s.h1.visible = s.h2.visible = t >= sp; s.lo.position.copy(L); s.lo.rotation.y = lerp(1.35, s.ch.root.rotation.y, tk); s.h1.position.copy(hr).addScaledVector(off, .1); s.h2.position.copy(hg).addScaledVector(off, -.1 * (1 - give)); s.h1.rotation.set(0, s.ch.root.rotation.y, .25 * split); s.h2.rotation.set(0, s.ch.root.rotation.y, -.25 * split); const cq = p(t, sp, sp + .6); s.cr.forEach((m, i) => { m.visible = cq > 0 && cq < 1; m.position.copy(L).add(V(Math.sin(i * 2) * .2 * cq, .1 - cq * cq * .9 + Math.sin(i) * .1, Math.cos(i * 3) * .2 * cq)); });
    const kg = eio(p(t, gv + .05, gv + .5)); reach(s.kid, { ...idle(t, 1), neckX: -.28 }, { l: kidT.clone().add(V(-.05, -.05, .1)), r: kidT.clone().add(V(-.0, -.05, -.18)) }, kg);
    s.sell.setPose({ ...idle(t, 2), neckX: .1, rHand: lerpA([-.44, -.09, .06], [-.3, .5, .5], quad(t, b1 - .2, b1 + .1, w0, w0 + .4)) });
    const od = eio(p(t, w0 + .2, w1 - .1)); s.h.userData.door.rotation.y = -1.9 * od; s.dl.intensity = 4 * od; s.dg.material.opacity = .28 * od; s.fan.material.opacity = .2 * od; s.fan.scale.set(1, Math.max(.01, od), 1);
    s.bud.forEach((g, i) => { const q = i === 7 ? .35 * eio(p(t, t1, bd - .3)) + .95 * pop(t, bd, .5) : .3 * p(t, t1, bd) + .7 * pop(t, bd + .25 + i * .08, .45); g.scale.setScalar(Math.max(.001, q)); g.children.forEach((l, j) => { l.rotation.z = (j ? -1 : 1) * lerp(.12, .85, clamp(q)); }); }); s.bg2.material.opacity = .8 * eo(p(t, bd, bd + .4)); s.L.dir.intensity = 2.2 + .8 * eio(p(t, bd, bd + 1));
    setCam(s, t, [[B[11], -4.6, 2.3, 7.8, -4.6, 1.62, 0], [w0, -4.55, 2.3, 7.8, -4.55, 1.62, 0], [w1, -.05, 2.2, 6.9, -.05, 1.62, 0], [t0 + .1, -.05, 2.1, 6.3, -.05, 1.6, 0], [t1 + .2, 4.95, 2.3, 7.6, 4.95, 1.95, -.2], [bd - .2, 4.95, 2.4, 6.6, 4.95, 2.02, -.2], [B[12], 4.95, 2.5, 6.0, 4.95, 2.05, -.2]]);
    fx(s.t1, ...rise(t, S(94.34), t0 - .1)); fx(s.t2, ...rise(t, S(98.0)));
  };
}

// ======================================================================
// Babak 13 — CTA: ilmu mengalir ke masjid, syiling RM1, QR
function buildS13() {
  const T0 = B[12], TC = S(107.0);              // TC: he turns to the tabung
  const s = addScene(T0, DURATION + 1), sc = s.scene;
  s.bg = skyBg(0x141c56, 0x5a4a98, 0xe89a80, { midPos: .45, vig: .5 }); sc.add(s.bg.mesh);
  lights(sc, { sky: 0xffe8cc, ground: 0x5a4a3a, hemi: 2.0, dirCol: 0xffd8a8, dirI: 2.8, dir: [-5, 6, 6] });
  s.stars = stars(sc, 50, 91, [14, 12]); s.stars.forEach(m => { m.position.y += 8; m.position.z -= 4; }); s.camera.position.set(-.2, 3.2, 18); s.camera.lookAt(0, 1.05, .4); clearText(s.stars, s.camera, 200, 520);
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
  // open mushaf in front; its light runs to the mosque ("ilmu yang terus mengalir")
  s.q = mushaf(); s.q.scale.setScalar(1.25); s.q.position.set(-.15, .62, 4.15); s.q.rotation.x = .35; sc.add(s.q); s.karc = bez(V(-.15, 1.4, 4.1), V(-2.6, 4.6, 2.2), V(0, 3.4, -1.0));
  s.kn = [...Array(30)].map((_, i) => { const g = glow(i % 2 ? 0xfff0a0 : 0xb8ffc0, .5); g.userData.ph = i / 30; sc.add(g); return g; });
  // DOM
  s.t0 = title(s.layer, 'Setiap ayat yang difahami,<br><em>ilmu yang terus mengalir</em>', 280, 60);
  s.t = title(s.layer, 'Jom infaq serendah <em>RM1</em>', 290, 68);
  s.dim = el(s.layer, '', '', { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,22,110,.92) 0%, rgba(30,16,80,.86) 55%, rgba(20,60,40,.9) 100%)' });
  s.ctaT = el(s.layer, 'Infaq <em>RM1</em> untuk<br>Masjid Saujana Impian (MSI)', 'title', { top: '235px', fontSize: '60px' });
  s.qr = el(s.layer, `<img src="${K.A}qr_phone.png" style="height:780px;display:block">`, '', { position: 'absolute', left: '50%', top: '430px', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,.45))' });
  s.qr.dataset.base = 'translateX(-50%)';
  s.acct = el(s.layer, `<div style="font-size:28px;font-weight:600;color:#6a5aa8;letter-spacing:2px">BANK ISLAM · No. Akaun</div>
    <div style="font-size:58px;font-weight:800;color:#3b2391;letter-spacing:2px;line-height:1.15">1209 201 000 4744</div>
    <div style="font-size:28px;font-weight:600;color:#2f9a45">MASJID SAUJANA IMPIAN</div>`, 'card', { left: '130px', right: '130px', top: '1235px', padding: '18px 10px', textAlign: 'center' });
  s.end = el(s.layer, 'Sedikit dari kita, <em>besar manfaatnya</em><br>untuk rumah Allah.', 'title', { top: '1500px', fontSize: '50px' });
  s.update = (t) => {
    spin(s.stars, t); s.q.position.y = .62 + Math.sin(t * 1.5) * .05; s.q.userData.open(eio(p(t, T0 + .1, T0 + .9))); const kf = vis(t, T0 + .5, S(109.0), .5); s.kn.forEach(g => { const ph = (g.userData.ph + (t - T0) * .3) % 1; g.position.copy(s.karc(ph)); g.material.opacity = kf * .9 * Math.sin(ph * Math.PI); }); fx(s.t0, ...rise(t, T0 + .35, TC - .1));
    const k = eio(p(t, T0, TC + 1));
    s.camera.position.set(lerp(2.2, -.4, k), lerp(3.6, 3.0, k), lerp(19.5, 17.0, k)); s.camera.lookAt(0, lerp(1.0, 1.1, k), .4);
    const top = new THREE.Vector3(0, 1.62, 0); s.tab.localToWorld(top);
    const reach = eio(p(t, TC + .4, TC + 1.0)) * (1 - eio(p(t, TC + 1.9, TC + 2.3)));
    const turn = eio(p(t, TC + .2, TC + .6)) * (1 - eio(p(t, TC + 2.0, TC + 2.5)));
    s.ch.root.rotation.y = lerp(.15, 1.25, turn);
    const base = blend(idle(t), DOA, eo(p(t, TC + 2.2, TC + 2.7)));
    s.ch.setPose(base); s.ch.root.updateMatrixWorld(true);
    const above = top.clone(); above.y += .32;
    const loc = s.ch.spine.worldToLocal(above.clone());
    s.ch.setPose(blend(base, { ...base, lHand: loc.toArray(), lPole: [1, -.4, -.6] }, reach));
    s.ch.root.updateMatrixWorld(true);
    const hand = new THREE.Vector3(); s.ch.arms.l.hand.getWorldPosition(hand);
    const d0 = TC + 1.5, d1 = TC + 1.82;
    const c = p(t, d0, d1), ce = c * c;
    s.coin.visible = t > TC + .25 && t < d1 + .03;
    const enter = vis(t, TC + .25, 999, .3);
    const from = t < d0 ? hand.clone().add(V(0, .12, 0)) : above.clone().add(V(0, -.2, 0));
    s.coin.position.copy(t < d0 ? from : from.lerp(top, ce));
    s.coin.rotation.set(Math.PI / 2, t * 2, 0); s.coin.scale.setScalar(Math.max(.001, enter));
    s.coinGlow.position.copy(s.coin.position); s.coinGlow.material.opacity = s.coin.visible ? enter * .8 : 0;
    const fl = vis(t, d1, 999, .4);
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
    const C0 = S(109.0), cta = vis(t, C0, 999, .45);
    fx(s.t, rise(t, TC + .1, C0 + .05)[0], rise(t, TC + .1)[1]);
    s.dim.style.opacity = cta;
    fx(s.ctaT, ...rise(t, C0 + .1));
    fx(s.qr, vis(t, C0 + .25, 999, .45), (1 - eo(p(t, C0 + .25, C0 + .9))) * 60);
    fx(s.acct, ...rise(t, C0 + .6));
    fx(s.end, ...rise(t, S(111.3)));
  };
}

// ======================================================================
// captions + transitions
const capEl = document.getElementById('cap');
const CAP_OFF = [[S(14.8), B[3]], [S(25.8), B[4]], [S(41.5), S(43.35)], [S(61.5), B[8]], [S(69.2), S(72.6)], [S(108.95), 999]];
let capIdx = -1;
function updateCaptions(t) {
  let g = -1; for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].s <= t + .05) g = i;
  const off = CAP_OFF.some(([a, b]) => t >= a && t < b), cur = CAPTIONS[g], next = CAPTIONS[g + 1];
  const show = cur && !off && t < cur.e + .7 && (!next || t < next.s); capEl.style.opacity = show ? 1 : 0; if (!show) return;
  if (g !== capIdx) { capEl.innerHTML = cur.w.map(w => `<span>${w[2]}</span>`).join(''); capIdx = g; }
  cur.w.forEach((w, i) => capEl.children[i].classList.toggle('on', t >= w[0] - .03));
  capEl.style.transform = `translateY(${(1 - clamp((t - cur.s + .05) / .15)) * 12}px)`;
}
const wipe = document.getElementById('wipe'), WIPES = [B[4], B[5], B[7], B[9], B[10], B[11], B[12]];
function updateWipe(t) {
  const w = WIPES.find(b => Math.abs(t - b) < .32); if (w === undefined) { wipe.style.display = 'none'; return; }
  wipe.style.display = 'block'; wipe.style.transform = `translateY(${lerp(1920, -2700, eio((t - w + .32) / .64))}px) skewY(-8deg)`;
}
const fade = document.getElementById('fade'), flash = document.getElementById('flash');
function updateFade(t) {
  const dip = [B[3], B[8]].reduce((a, q) => Math.max(a, 1 - Math.abs(t - q) / .3), 0); fade.style.opacity = Math.max(.6 * (1 - p(t, 0, .3)), dip, p(t, DURATION - .6, DURATION));
  flash.style.opacity = t < B[2] ? eio(p(t, B[2] - .75, B[2] - .05)) : 1 - eo(p(t, B[2], B[2] + .7)); // light of the mushaf leads into babak 3
}
function renderAt(t) {
  const s = scenes.find(x => t >= x.start && t < x.end) || scenes[scenes.length - 1];
  for (const o of scenes) o.layer.style.display = o === s ? 'block' : 'none';
  s.update(t); renderer.render(s.scene, s.camera); updateCaptions(t); updateWipe(t); updateFade(t);
}
async function init() {
  await Promise.all([loadImg('logo', 'logo.png'), ...['800 50px Poppins', '600 50px Poppins', '500 50px Poppins', '700 50px Amiri', '400 50px Amiri'].map(f => document.fonts.load(f, 'Aaعسر'))]);
  await document.fonts.ready;
  buildS1(); buildS2(); buildS3(); buildS4(); buildS5(); buildS6(); buildS8(); buildS9(); buildS10(); buildS11(); buildS12(); buildS13();
  for (const s of scenes) { s.update(s.start + .01); renderer.compile(s.scene, s.camera); }
  renderAt(0);
}
window.DURATION = DURATION; window.renderAt = renderAt; window.ready = init().then(() => true);

if (!new URLSearchParams(location.search).has('render')) {
  window.ready.then(() => {
    const audio = new Audio('../out/audio_mix.m4a'); let t0 = null;
    document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
    const loop = () => { renderAt((t0 === null ? 0 : (performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop();
  });
}
