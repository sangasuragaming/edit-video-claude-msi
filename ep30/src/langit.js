// What makes EP30 one shot: a sky dome shared by every set, camera paths without stops, and the golden leaf the camera follows.
import { THREE, W, H, M, rng, jitter, glow, clamp, lerp, p, eio, v3 } from '../../src/lib.js';
import { mesh } from '../../ep9/src/props.js';
import { gl } from '../../ep20/src/benda.js';

// ---------------------------------------------------------------- path through keys [t, a, b, ...]: smooth at every key, never overshoots (monotone cubic)
export function jalur(keys, def = []) {
  const n = keys.length, m = Math.max(...keys.map(k => k.length)) - 1, T = keys.map(k => k[0]), Y = keys.map(k => [...Array(m)].map((_, j) => k[j + 1] ?? def[j] ?? 0)), D = Y.map(() => new Array(m).fill(0));
  for (let i = 1; i < n; i++) if (T[i] <= T[i - 1]) throw new Error(`jalur: key ${i} at ${T[i]} is not after ${T[i - 1]}`);
  for (let j = 0; j < m; j++) for (let i = 1; i < n - 1; i++) { const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], d0 = (Y[i][j] - Y[i - 1][j]) / h0, d1 = (Y[i + 1][j] - Y[i][j]) / h1; if (d0 * d1 > 0) { const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; D[i][j] = (w1 + w2) / (w1 / d0 + w2 / d1); } }
  return t => { if (t <= T[0]) return Y[0].slice(); if (t >= T[n - 1]) return Y[n - 1].slice(); let i = 0; while (t >= T[i + 1]) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u; return Y[i].map((a, j) => (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * D[i][j] + (3 * u2 - 2 * u3) * Y[i + 1][j] + (u3 - u2) * h * D[i + 1][j]); };
}

// ---------------------------------------------------------------- the dome: colour by direction, so tilting the camera really tilts the sky
// mood: { top, mid, hor, em (height of mid), sun: [dir], sc (colour), sp (strength), sw (width), st (stars), hs, hg, hi (hemisphere), dc, di (key light), n, f (fog) }
export function kubah() {
  const u = { pi: { value: new THREE.Matrix4() }, cw: { value: new THREE.Matrix4() }, top: { value: v3(0) }, mid: { value: v3(0) }, hor: { value: v3(0) }, em: { value: .35 }, sun: { value: new THREE.Vector3(0, .3, -1) }, sc: { value: v3(0xffffff) }, sp: { value: 0 }, sw: { value: 8 }, ray: { value: 0 }, tm: { value: 0 }, vig: { value: .34 } };
  const mt = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: `uniform mat4 pi, cw; varying vec3 vD; varying vec2 vU; void main(){ vU = uv; vec4 q = pi * vec4(position.xy, 1., 1.); vD = (cw * vec4(q.xyz / q.w, 0.)).xyz; gl_Position = vec4(position.xy, .9999, 1.); }`,
    fragmentShader: `uniform vec3 top, mid, hor, sun, sc; uniform float em, sp, sw, ray, tm, vig; varying vec3 vD; varying vec2 vU; float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ vec3 d = normalize(vD); float e = asin(clamp(d.y, -1., 1.)) / 1.5708; vec3 c = e > em ? mix(mid, top, clamp((e - em) / (1. - em) * 1.35, 0., 1.)) : mix(hor, mid, smoothstep(0., 1., clamp(e / em, 0., 1.)));
        vec3 s = normalize(sun); float k = max(dot(d, s), 0.), g = pow(k, sw * 6.) * .75 + pow(k, sw) * .45; vec3 a = normalize(cross(s, vec3(0., 1., .01))), b = cross(a, s); float an = atan(dot(d, a), dot(d, b)); float r = .5 + .3 * sin(an * 13. + tm * .13) + .2 * sin(an * 29. - tm * .09 + 1.); g += ray * pow(k, sw * .55) * r * .55; c = mix(c, sc, clamp(g * sp, 0., 1.));
        c += (hash(floor(vU * vec2(1080., 1920.))) - .5) * .02; vec2 q = (vU - .5) * vec2(1., .8); c *= 1. - vig * dot(q, q) * 1.6; gl_FragColor = vec4(c, 1.); }` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mt); q.frustumCulled = false; q.renderOrder = -100; const g = new THREE.Group(); g.add(q);
  // stars: points on a far sphere that moves with the camera
  const r = rng(77), n = 3200, P = new Float32Array(n * 3), A = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = r() * 6.2832, y = r() ** 1.15, k = Math.sqrt(1 - y * y); P.set([Math.cos(a) * k * 160, (y + .015) * 160, Math.sin(a) * k * 160], i * 3); A.set([2.0 + 7.5 * r() ** 6 + r() * 1.8, r() * 6.28], i * 2); }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(P, 3)); ge.setAttribute('a', new THREE.BufferAttribute(A, 2)); const su = { k: { value: 0 }, tm: u.tm };
  const sm = new THREE.ShaderMaterial({ uniforms: su, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, vertexShader: `attribute vec2 a; uniform float tm; varying float vA; void main(){ vA = .62 + .38 * sin(tm * 1.4 + a.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = a.x * 1.9; }`, fragmentShader: `uniform float k; varying float vA; void main(){ vec2 q = gl_PointCoord - .5; float d = length(q); float s = smoothstep(.5, .0, d); gl_FragColor = vec4(vec3(.93, .95, 1.) * s * s * vA * k, 1.); }` });
  const pt = new THREE.Points(ge, sm); pt.frustumCulled = false; pt.renderOrder = -99; g.add(pt); g.u = u; g.putar = 0; // putar: turn of the stars about the zenith, so two sets can share the same stars at a cut
  const C = new THREE.Color(), V = new THREE.Vector3(), mixH = (a, b, k) => new THREE.Color(a).lerp(C.set(b), k); const col = (o, a, b, k) => o.value.lerpVectors(v3(a), v3(b), k);
  // paint the sky and light the scene with the mix of two moods. L = { hemi, dir }, pos = where the key light should aim
  g.set = (sc, cam, L, a, b, k, t, aim) => { if (g.parent !== sc) sc.add(g); for (const n of ['top', 'mid', 'hor']) col(u[n], a[n], b[n], k); col(u.sc, a.sc, b.sc, k); for (const n of ['em', 'sp', 'sw', 'ray']) u[n].value = lerp(a[n], b[n], k); u.sun.value.set(...a.sun).normalize().lerp(V.set(...b.sun).normalize(), k); u.tm.value = t; su.k.value = lerp(a.st, b.st, k); pt.visible = su.k.value > .01; pt.position.copy(cam.position); pt.rotation.y = g.putar; u.pi.value.copy(cam.projectionMatrixInverse); u.cw.value.copy(cam.matrixWorld);
    L.hemi.color.copy(mixH(a.hs, b.hs, k)); L.hemi.groundColor.copy(mixH(a.hg, b.hg, k)); L.hemi.intensity = lerp(a.hi, b.hi, k); L.dir.color.copy(mixH(a.dc, b.dc, k)); L.dir.intensity = lerp(a.di, b.di, k); V.set(...a.dd).normalize().lerp(new THREE.Vector3(...b.dd).normalize(), k).normalize().multiplyScalar(L.jauh ?? 24); L.dir.position.copy(aim).add(V); L.dir.target.position.copy(aim); L.dir.target.updateMatrixWorld();
    if (sc.fog) { sc.fog.color.copy(mixH(a.fc ?? a.hor, b.fc ?? b.hor, k)); sc.fog.near = lerp(a.n, b.n, k); sc.fog.far = lerp(a.f, b.f, k); } };
  g.gerak = cam => { pt.position.copy(cam.position); u.pi.value.copy(cam.projectionMatrixInverse); u.cw.value.copy(cam.matrixWorld); };
  return g;
}
export const suasana = o => ({ top: 0x060a2c, mid: 0x1a2064, hor: 0x3c3a78, em: .36, sun: [0, .2, -1], sc: 0xffffff, sp: 0, sw: 8, ray: 0, st: 1, hs: 0xa0aaf4, hg: 0x3a3468, hi: .95, dc: 0xc4ccff, di: 1.0, dd: [-5, 9, 6], n: 30, f: 120, ...o });

// ---------------------------------------------------------------- the golden leaf: two folded halves, a stem, a soft light. length 1 along +Y, centre at the origin
export function daunEmas() {
  const g = new THREE.Group(), E = [[0, 0], [.07, .13], [.2, .27], [.36, .345], [.54, .33], [.72, .235], [.87, .115], [1, 0]], z = (y, s) => .16 * Math.sin(y * 2.6) - .1 + s * .10, pos = [], col = [], A = [0xffcf4a, 0xf6b32c, 0xffdf74, 0xeca21e].map(c => new THREE.Color(c)); let c = 0;
  const tri = (a, b, d, q) => { for (const v of [a, b, d]) { pos.push(...v); col.push(q.r, q.g, q.b); } };
  for (const s of [-1, 1]) for (let i = 0; i < E.length - 1; i++) { const [y0, w0] = E[i], [y1, w1] = E[i + 1], a = [0, y0 - .5, z(y0, 0)], b = [0, y1 - .5, z(y1, 0)], d = [s * w0, y0 - .5 + .02, z(y0, w0 * 2.6)], e = [s * w1, y1 - .5 + .02, z(y1, w1 * 2.6)]; tri(a, d, b, A[c++ % 4]); if (w1) tri(d, e, b, A[(c + 1) % 4]); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); q.computeVertexNormals();
  const mt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, emissive: 0xffa81e, emissiveIntensity: .42, fog: false }), bm = new THREE.MeshLambertMaterial({ color: 0xb86c14, emissive: 0x7a3c04, flatShading: true, fog: false }), b = new THREE.Group(); b.add(new THREE.Mesh(q, mt));
  const st = mesh(new THREE.CylinderGeometry(.012, .02, .34, 5), bm, 0, -.63, z(0, 0) - .03); st.rotation.x = .28; b.add(st); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { const v = mesh(new THREE.BoxGeometry(.012, .26, .008), bm, s * .1, -.5 + .19 * i, z(.19 * i, .28) + .008); v.rotation.z = -s * .85; v.rotation.y = -s * .36; b.add(v); } const mid = mesh(new THREE.BoxGeometry(.02, .96, .012), bm, 0, 0, .045); b.add(mid);
  b.traverse(o => { if (o.isMesh) { o.castShadow = true; } }); g.add(b); g.b = b; g.mt = mt; g.h = gl(0xffb83a, 1, 0, 0, 0, .5); g.h.renderOrder = -1; g.add(g.h); const r = rng(5);
  g.kl = [...Array(16)].map(() => { const s = gl(0xffe08a, .1, 0, 0, 0, 0); s.u = [r(), r(), r()]; return s; });
  // place it: position, length, glow, spin in radians per second is given by the caller through the angles
  g.letak = (v, s, rx, ry, rz, glow_ = .5) => { g.position.copy(v); b.scale.setScalar(s); b.rotation.set(rx, ry, rz); g.h.scale.setScalar(s * 3.1); g.h.material.opacity = glow_; };
  return g;
}

// ---------------------------------------------------------------- clouds: one instanced mesh of faceted puffs. L: [[x, y, z, sx, sy, sz, seed]]
export function awanan(L, col = 0xffffff, seed = 9, detail = 1) {
  const m = new THREE.MeshLambertMaterial({ color: col, flatShading: true, fog: false }), q = new THREE.InstancedMesh(jitter(new THREE.IcosahedronGeometry(1, detail), detail > 1 ? .13 : .22, seed), m, L.length), o = new THREE.Object3D(); q.frustumCulled = false; q.userData.noCast = true; q.o = o; q.L = L;
  q.susun = f => { L.forEach((a, i) => { const v = f ? f(a, i) : a; o.position.set(v[0], v[1], v[2]); o.scale.set(v[3], v[4], v[5]); o.rotation.set(0, i * 1.7, 0); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.instanceMatrix.needsUpdate = true; }; q.susun(); return q;
}
