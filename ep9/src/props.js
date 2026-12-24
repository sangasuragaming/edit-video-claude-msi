// Household props of EP9: clocks, window, doors, bed, char dressed for the night. All low-poly, all pure functions of their inputs.
import { THREE, M, W, H, jitter, rng, glow, canvasTex, box, clamp } from '../../src/lib.js';
import { makeChar } from '../../src/char.js';
import { V, basic } from '../../ep8/src/kit.js';
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); return q; };
export const cyl = (a, b, h, mat, x = 0, y = 0, z = 0, n = 10) => mesh(new THREE.CylinderGeometry(a, b, h, n), mat, x, y, z);

// wall clock; set(hour as decimal, second-hand angle in seconds)
export function wallClock(r = 1) {
  const g = new THREE.Group(), face = canvasTex(1024, 1024, c => {
    c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, 1024, 1024); c.translate(512, 512); c.fillStyle = '#3b2391'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 118px Poppins';
    for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * Math.PI / 30); c.fillStyle = i % 5 ? '#b9b0d8' : '#3b2391'; c.fillRect(i % 5 ? -3 : -8, -470, i % 5 ? 6 : 16, i % 5 ? 26 : 50); c.restore(); }
    for (let n = 1; n <= 12; n++) c.fillText(n, Math.sin(n * Math.PI / 6) * 355, -Math.cos(n * Math.PI / 6) * 355 + 8);
  });
  const rim = mesh(new THREE.TorusGeometry(r * 1.03, r * .09, 8, 28), M(0x8a5230)), back = mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, r * .1, 28), M(0x6a3c20), 0, 0, -.06 * r); back.rotation.x = Math.PI / 2;
  g.add(back, rim, mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshLambertMaterial({ map: face })));
  const hand = (l, w, c, z) => { const q = new THREE.Group(); q.position.z = z * r; q.add(box(w * r, l * r, .02 * r, M(c), 0, l * r * .38, 0)); g.add(q); return q; };
  const h = hand(.55, .075, 0x2b2446, .05), m = hand(.86, .05, 0x2b2446, .08), s = hand(1.05, .022, 0xe04a3a, .11);
  const cap = cyl(.055 * r, .055 * r, .05 * r, M(0xe04a3a), 0, 0, .13 * r); cap.rotation.x = Math.PI / 2; g.add(cap);
  return { g, set(hr, sec) { h.rotation.z = -hr * Math.PI / 6; m.rotation.z = -(hr % 1) * 2 * Math.PI; s.rotation.z = -sec * Math.PI / 30; } };
}
// bedside clock with a glowing display
export function digital(times) {
  const g = new THREE.Group(); g.add(box(1.5, .72, .5, M(0x2b2446), 0, .4, 0), box(1.36, .56, .02, M(0x100a16), 0, .41, .25), box(.3, .07, .2, M(0xffc845), .35, .79, 0)); for (const x of [-.55, .55]) g.add(box(.14, .08, .4, M(0x1a1530), x, .03, 0));
  const tex = times.map(s => canvasTex(640, 256, c => { c.fillStyle = '#12080c'; c.fillRect(0, 0, 640, 256); c.shadowColor = '#ff5a30'; c.shadowBlur = 34; c.fillStyle = '#ff8a4a'; c.font = '800 220px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 320, 142); c.shadowBlur = 0; c.fillStyle = '#ffd0a0'; c.globalAlpha = .55; c.fillText(s, 320, 142); }));
  const scr = mesh(new THREE.PlaneGeometry(1.3, .52), basic(0xffffff, { map: tex[0] }), 0, .41, .265), gl = glow(0xff6a38, 2.6); gl.position.set(0, .45, .4); g.add(scr, gl);
  return { g, gl, set(i) { scr.material.map = tex[i]; } };
}
// window on the street of terrace houses; set(0 = night .. 1 = subuh)
export function windowSky(w, h, frame = 0xf1e6cf) {
  const g = new THREE.Group(), r = rng(5), pt = [...Array(60)].map(() => [r(), r() * .6, r()]);
  const sky = (a, b, c, star, roof, wall, lamp) => canvasTex(512, 512, q => { const l = q.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, a); l.addColorStop(.6, b); l.addColorStop(.85, c); q.fillStyle = l; q.fillRect(0, 0, 512, 512); q.fillStyle = '#fff'; pt.forEach(s => { q.globalAlpha = star * (.4 + .6 * s[2]); q.fillRect(s[0] * 512, s[1] * 512, 3 + s[2] * 3, 3 + s[2] * 3); }); q.globalAlpha = 1;
    q.fillStyle = wall; q.fillRect(0, 430, 512, 90); q.fillStyle = roof; for (let i = -1; i < 4; i++) { q.beginPath(); q.moveTo(i * 170 - 6, 436); q.lineTo(i * 170 + 82, 378); q.lineTo(i * 170 + 170, 436); q.fill(); } q.fillStyle = lamp; for (let i = 0; i < 3; i++) q.fillRect(i * 170 + 66, 456, 32, 34); });
  const T = [sky('#070c2c', '#152050', '#2a3670', .9, '#10122e', '#191c40', '#3a3a5c'), sky('#16296c', '#3158a8', '#6f8fd0', .35, '#1a2048', '#262c5a', '#ffcf7a'), sky('#4a78c8', '#f3b7a0', '#ffd996', 0, '#7a4a4a', '#c89a86', '#ffe9a8')];
  const P = T.map((m, i) => { const q = mesh(new THREE.PlaneGeometry(w, h), basic(0xffffff, { map: m, transparent: true }), 0, 0, -.05 + i * .004); q.renderOrder = i; g.add(q); return q; }), f = M(frame), t = .1 * Math.sqrt(w);
  g.add(box(w + 2 * t, t, .2, f, 0, h / 2 + t / 2, 0), box(w + 3 * t, t * 1.3, .3, f, 0, -h / 2 - t / 2, .05), box(t, h, .2, f, -w / 2 - t / 2, 0, 0), box(t, h, .2, f, w / 2 + t / 2, 0, 0), box(t * .5, h, .08, f), box(w, t * .5, .08, f));
  return { g, set(k) { P[1].material.opacity = clamp(k * 2); P[2].material.opacity = clamp(k * 2 - 1); } };
}
// hinged panel door; hinge on the left edge (dir 1) or right edge (dir -1), y = 0 at the floor
export function doorLeaf(w, h, col = 0x9a6238, dir = 1) {
  const g = new THREE.Group(), a = M(col), b = M(new THREE.Color(col).multiplyScalar(.8).getHex()), c = dir * w / 2; g.add(box(w, h, .09, a, c, h / 2, 0));
  for (const z of [-.05, .05]) for (const y of [.27, .72]) g.add(box(w * .68, h * (y < .5 ? .36 : .4), .02, b, c, h * y, z));
  for (const z of [-.12, .12]) g.add(mesh(new THREE.IcosahedronGeometry(.075, 1), M(0xe3ad3e, { emissive: 0x3a2400 }), dir * w * .88, h * .46, z)); return g;
}
// sleeping child seen from behind: hair, ear, shoulder, blanket. No face is modelled.
export function bed() {
  const g = new THREE.Group(), sheet = M(0xdfe4f4), hair = M(0x2a1d15), skin = M(0xf1c29a), pj = M(0x6fb7a8), wood = M(0x8a5a36);
  g.add(box(3.7, .5, 5.6, sheet, 0, -.27, .9), box(3.95, .5, 5.8, wood, 0, -.7, .9), box(3.95, 2.0, .16, wood, 0, .1, -2.0));
  const pil = mesh(jitter(new THREE.BoxGeometry(2.1, .42, 1.05, 6, 2, 4), .07, 3), M(0xfff6e4), .1, .15, -1.25); g.add(pil);
  const hr = mesh(jitter(new THREE.IcosahedronGeometry(.46, 2), .05, 4), hair, .02, .66, -1.36); hr.scale.set(.98, .96, 1.08); g.add(hr);
  for (let i = 0; i < 9; i++) { const a = i * .7 - 1.2, c = mesh(new THREE.ConeGeometry(.12, .3, 4), hair, .02 + Math.cos(a) * .32, .74 + (i % 3) * .1, -1.5 - Math.abs(Math.sin(a)) * .26); c.rotation.set(-1.2, 0, -Math.cos(a) * .9); g.add(c); }
  const nk = cyl(.17, .2, .46, skin, -.02, .55, -.86); nk.rotation.x = 1.45; g.add(nk);
  const body = new THREE.Group(); g.add(body); const tor = mesh(jitter(new THREE.CapsuleGeometry(.44, 1.4, 5, 12), .03, 6), pj, 0, .46, .25); tor.rotation.x = Math.PI / 2; tor.scale.set(1.12, 1, 1); const sh = mesh(jitter(new THREE.IcosahedronGeometry(.3, 2), .02, 7), pj, -.02, .8, -.22), arm = mesh(new THREE.CapsuleGeometry(.2, .9, 4, 9), pj, -.05, .8, .3); arm.rotation.x = 1.5; const col = mesh(new THREE.TorusGeometry(.24, .06, 6, 12), M(0xffffff), -.02, .53, -.69); body.add(tor, sh, arm, col);
  const q = new THREE.PlaneGeometry(4.0, 3.5, 34, 30); q.rotateX(-Math.PI / 2); const P = q.attributes.position, r = rng(9), hf = (x, k) => (1 - .3 * k) * Math.exp(-((Math.abs(x) / (.8 - .1 * k)) ** 3));
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i) + 1.75, k = clamp(z / 2.6); let y = .06 + hf(x, k) * 1.02 * (1 - clamp((z - 2.2) / .9) ** 2) + .035 * Math.sin(x * 4 + z * 3) + r() * .02; if (Math.abs(x) > 1.86) y -= .9; P.setXYZ(i, x, y, z + .72 + .06 * Math.sin(x * 3)); } q.computeVertexNormals();
  g.add(mesh(q, M(0x5a62b8, { side: THREE.DoubleSide }))); const fold = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-1.85, -1.1, -.62, -.3, 0, .3, .62, 1.1, 1.85].map(x => V(x, .1 + 1.02 * hf(x, 0), .74 + .06 * Math.sin(x * 3)))), 40, .09, 6), M(0xffe2a0)); g.add(fold);
  return { g, body };
}
// the parent: series character, barefoot
export function parent(preset = 'main') { const c = makeChar(preset); c.root.traverse(o => { if (o.isMesh && o.material.color?.getHex() === 0x1e1a1a) o.visible = false; }); return c; }
// soft smoke / light puffs
export function smoke(n, col, seed) { const r = rng(seed), g = new THREE.Group(); const l = [...Array(n)].map(() => { const s = glow(col, 1, false); s.userData = { a: r(), b: r(), c: r() }; g.add(s); return s; }); return { g, l }; }
// additive wedge of light on a floor or wall
export const spillTex = () => canvasTex(64, 256, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#000'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, a, b); });
export function shadows(sc, L, half = 6, map = 1024) { L.castShadow = true; Object.assign(L.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: .1, far: 50 }); L.shadow.mapSize.set(map, map); L.shadow.bias = -.0012; L.shadow.normalBias = .03; L.shadow.radius = 3; sc.traverse(m => { if (m.isMesh && m.material.isMeshLambertMaterial) m.castShadow = m.receiveShadow = true; }); }
