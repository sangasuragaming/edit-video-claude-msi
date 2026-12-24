// The one paddy field of EP10: instanced rice whose season, wind and rain are pure functions of the inputs.
import { THREE, clamp, lerp, rng, jitter, M, box, hip, cloud, palm, tree, glow, rain, skyBg, island } from '../../src/lib.js';
import { mesh, cyl } from '../../ep9/src/props.js';
import { V, stars } from '../../ep8/src/kit.js';
const C = h => new THREE.Color(h);

// ---------------------------------------------------------------- season keys: a = root colour, b = tip colour, h = height, dr = droop, gr = grain, cr = crushed flat, gd = ground
export const SEASON = {
  muda: { a: 0x2f7d34, b: 0x9be05a, h: .8, dr: .28, gr: 0, cr: 0, gd: 0x4d6a4a },
  hijau: { a: 0x2c7a34, b: 0x86d24e, h: 1, dr: .36, gr: .55, cr: 0, gd: 0x4a6644 },
  layu: { a: 0x6d7a34, b: 0xb9b758, h: .93, dr: .85, gr: .7, cr: .06, gd: 0x6a6a46 },
  kuning: { a: 0x9a6c24, b: 0xf2c04a, h: .9, dr: .95, gr: 1, cr: .06, gd: 0x8a6a40 },
  hancur: { a: 0x7a5a34, b: 0xb99a62, h: .42, dr: 1.2, gr: 0, cr: .92, gd: 0x7a5c40 },
};
export function season(list, x) { // list of names, x = 0..n-1
  const i = Math.min(list.length - 2, Math.floor(clamp(x, 0, list.length - 1))), k = clamp(x - i), A = SEASON[list[i]], B = SEASON[list[i + 1]] || A, o = {};
  for (const n of ['h', 'dr', 'gr', 'cr']) o[n] = lerp(A[n], B[n], k); for (const n of ['a', 'b', 'gd']) o[n] = C(A[n]).lerp(C(B[n]), k); return o;
}
// ---------------------------------------------------------------- rice clump
function clumpGeo(blades, seg, grains, seed) {
  const r = rng(seed), pos = [], cen = [], kind = [];
  const tri = (p, c, k) => { for (const q of p) { pos.push(...q); cen.push(...(c || q)); kind.push(k); } };
  for (let i = 0; i < blades; i++) {
    const a = i / blades * 6.283 + r() * .7, H = .72 + r() * .28, w = .034 + r() * .016, out = .1 + r() * .16, dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, x0 = dx * .05, z0 = dz * .05;
    const P = k => { const y = k * H, o = out * k * k, ww = w * (1 - k * .92) * (k < .3 ? .7 + k : 1); return [[x0 + dx * o + sx * ww, y, z0 + dz * o + sz * ww], [x0 + dx * o - sx * ww, y, z0 + dz * o - sz * ww]]; };
    for (let j = 0; j < seg; j++) { const [p, q] = P(j / seg), [s, t] = P((j + 1) / seg); tri([p, q, s], null, 0); if (j < seg - 1) tri([q, t, s], null, 0); }
  }
  for (let i = 0; i < grains; i++) { // a drooping ear: a short chain of little diamonds
    const a = r() * 6.283, dx = Math.cos(a), dz = Math.sin(a), n = 4;
    for (let j = 0; j < n; j++) { const k = j / (n - 1), c = [dx * (.1 + k * .2), .98 - k * k * .24 + (i % 2) * .04, dz * (.1 + k * .2)], s = .032 * (1 - k * .35), T = [c[0], c[1] + s * 1.5, c[2]], D = [c[0], c[1] - s * 1.5, c[2]], q = [0, 2.09, 4.19].map(b => [c[0] + Math.cos(b) * s, c[1], c[2] + Math.sin(b) * s]); for (let m = 0; m < 3; m++) { tri([q[m], q[(m + 1) % 3], T], c, 1); tri([q[(m + 1) % 3], q[m], D], c, 1); } }
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('cen', new THREE.Float32BufferAttribute(cen, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1)); return g;
}
const VS = `attribute vec3 cen, iPos; attribute vec4 iRnd; attribute float kind; uniform float uH, uDr, uGr, uCr, uT, uGust; uniform vec2 uLay; varying vec3 vP; varying float vK, vG, vR, vD;
void main(){
  vec3 q = mix(cen, position, kind > .5 ? uGr : 1.); float c = cos(iRnd.x), s = sin(iRnd.x); q.xz = mat2(c, s, -s, c) * q.xz; float k = clamp(q.y, 0., 1.1);
  q.xz *= 1. + uDr * k * k * 1.15; q.y -= uDr * k * k * k * .26; q *= iRnd.y; q.y *= uH;
  float g = sin(iPos.x * .55 + iPos.z * .35 + uT * 2.1) * .5 + .5; g = mix(g, sin(iPos.x * 1.9 - iPos.z * 1.3 + uT * 4.7 + iRnd.w * 2.) * .5 + .5, .3);
  vec2 d = uLay * (.75 + .25 * iRnd.z) + (uLay * .5 + vec2(.05, .02)) * uGust * (g - .4) + vec2(cos(iRnd.w * 6.283), sin(iRnd.w * 6.283)) * uCr * 1.25;
  float L = length(d), a = min(L, 1.5); vec2 n = L > .001 ? d / L : vec2(0.); float y = q.y; q.xz += n * sin(a * (.45 + .55 * k)) * y; q.y = y * cos(a * (.45 + .55 * k)) + .02;
  vec4 mv = viewMatrix * modelMatrix * vec4(iPos + q, 1.); vP = mv.xyz; vK = k; vG = kind; vR = iRnd.z; vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const FS = `uniform vec3 uA, uB, uG, uSky, uGnd, uSun, uFog, uDir; uniform vec2 uFr; varying vec3 vP; varying float vK, vG, vR, vD;
void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float d = .38 + .62 * abs(dot(n, normalize(uDir))); vec3 c = mix(uA, uB, smoothstep(.05, .95, vK)); c = mix(c, uG, vG); c *= .8 + .4 * vR;
  c *= (mix(uGnd, uSky, .45 + .55 * vK) + uSun * d * (.35 + .65 * vK)) * mix(.42, 1., smoothstep(0., .6, vK));
  c = mix(c, uFog, smoothstep(uFr.x, uFr.y, vD)); gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;
export function rice(pts, o = {}) {
  const g = clumpGeo(o.blades ?? 9, o.seg ?? 3, o.grains ?? 3, o.seed ?? 5), r = rng(77), ip = new Float32Array(pts.length * 3), ir = new Float32Array(pts.length * 4);
  pts.forEach((p, i) => { ip.set([p[0], p[1] ?? 0, p[2]], i * 3); ir.set([r() * 6.283, (o.size ?? .95) * (.85 + r() * .3), r(), r()], i * 4); });
  g.setAttribute('iPos', new THREE.InstancedBufferAttribute(ip, 3)); g.setAttribute('iRnd', new THREE.InstancedBufferAttribute(ir, 4)); g.instanceCount = pts.length;
  const U = {}; for (const n of ['uH', 'uDr', 'uGr', 'uCr', 'uT', 'uGust']) U[n] = { value: 0 }; for (const n of ['uA', 'uB', 'uG', 'uSky', 'uGnd', 'uSun', 'uFog']) U[n] = { value: new THREE.Color() }; U.uLay = { value: new THREE.Vector2() }; U.uFr = { value: new THREE.Vector2(20, 90) }; U.uDir = { value: V(0, 1, 0) };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide })); m.frustumCulled = false;
  return { m, U, set(s, md, w, t, cam) { U.uH.value = s.h; U.uDr.value = s.dr; U.uGr.value = s.gr; U.uCr.value = s.cr; U.uT.value = t; U.uGust.value = w.gust; U.uLay.value.set(...w.lay); U.uA.value.copy(s.a); U.uB.value.copy(s.b); U.uG.value.copy(s.b).lerp(C(0xffd878), .35); U.uSky.value.copy(md.hs).multiplyScalar(md.hi * .32); U.uGnd.value.copy(md.hg).multiplyScalar(md.hi * .32); U.uSun.value.copy(md.dc).multiplyScalar(md.di * .3); U.uFog.value.copy(md.fog); U.uFr.value.set(...md.fr); U.uDir.value.set(...md.dp).normalize().transformDirection(cam.matrixWorldInverse); } };
}
export function patch(x0, x1, z0, z1, step, seed, skip = .75) { const r = rng(seed), out = []; for (let z = z0; z > z1; z -= step) for (let x = x0; x <= x1; x += step) { const q = x + (r() - .5) * step * .55; if (Math.abs(q) < skip) continue; out.push([q, 0, z + (r() - .5) * step * .5]); } return out; }

// ---------------------------------------------------------------- weather / time of day
const mood = (top, mid, bot, hs, hg, hi, dc, di, dp, fog, fr, cl, wt, hl) => ({ top, mid, bot, hs, hg, hi, dc, di, dp, fog, fr, cl, wt, hl });
export const MOOD = {
  kering: mood(0x6fa3cc, 0xf6e2b4, 0xe2c186, 0xfff0d4, 0x8a6a40, 1.75, 0xffe2a8, 2.6, [5, 8, 5], 0xf0dcae, [24, 170], 0xfff3dc, 0x9a9474, 0xb7ab7c),
  hujan: mood(0x5b86b6, 0xc4dfe2, 0x9cc0b4, 0xe4f2ff, 0x4a6a4a, 1.9, 0xeaf6ff, 1.7, [-4, 8, 5], 0xbad8d8, [20, 160], 0x9fb2c6, 0x86a9ae, 0x7aa890),
  cerah: mood(0x4e97dc, 0xd2efee, 0xa8d8b4, 0xeaf6ff, 0x5a7a4a, 1.9, 0xfff0cc, 2.5, [-4, 8, 5], 0xc6e6dc, [24, 170], 0xffffff, 0x8cc0cc, 0x7fb590),
  senja: mood(0x1c1c4e, 0xcf7a5c, 0x8a4a4a, 0xc8a8d8, 0x4a3040, 1.25, 0xffa468, 1.7, [6, 3, -3], 0xb5705c, [20, 150], 0x7a5272, 0x8a5a60, 0x5c3c58),
  fajar: mood(0x35589c, 0xffcf96, 0xe8a878, 0xffe6d0, 0x6a5040, 1.55, 0xffc890, 2.4, [-3, 4, -6], 0xf6c698, [20, 160], 0xf4c4cc, 0xd8a890, 0x8a7a94),
  ribut: mood(0x161e30, 0x5c6c80, 0x3e4a56, 0xa8bcd8, 0x3a3a3a, 1.25, 0xc0d0e8, 1.0, [-5, 7, 3], 0x55657a, [14, 110], 0x39445a, 0x4c5a6a, 0x38455a),
  reda: mood(0x6d9ccc, 0xf4e6cc, 0xd6bc90, 0xf4f0ff, 0x7a6a4a, 1.6, 0xffe6bc, 2.2, [-4, 7, 4], 0xe8d8bc, [20, 160], 0xe8ecf4, 0xa8b8b8, 0x9aa89a),
};
export function mixMood(a, b, k) { const A = MOOD[a], B = MOOD[b], o = {}; for (const n of ['hs', 'hg', 'dc', 'fog', 'cl', 'wt', 'hl']) o[n] = C(A[n]).lerp(C(B[n]), k); for (const n of ['hi', 'di']) o[n] = lerp(A[n], B[n], k); for (const n of ['dp', 'fr']) o[n] = A[n].map((v, i) => lerp(v, B[n][i], k)); o.A = A; o.B = B; o.k = k; return o; }

// sky half dark, half light (babak 5): light only, nothing is depicted
function splitSky() {
  const u = { a: { value: 0 }, t: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, blending: THREE.CustomBlending, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, .9998, 1.); }', fragmentShader: `uniform float a, t; varying vec2 v;
    void main(){ float w = sin(v.y * 7. + t * .25) * .035 + sin(v.y * 17. - t * .2) * .014; float k = smoothstep(.36, .64, v.x + w + (v.y - .6) * .12);
      vec3 d = mix(vec3(.10, .055, .13), vec3(.018, .02, .055), smoothstep(.33, .95, v.y)); vec3 l = mix(vec3(1., .80, .50), vec3(1., .95, .80), smoothstep(.33, .95, v.y)); vec3 c = mix(d, l, k); c += vec3(1., .72, .35) * .22 * exp(-pow((k - .5) * 3.2, 2.)); gl_FragColor = vec4(c, a); }` }));
  m.frustumCulled = false; m.renderOrder = -99; return { m, u };
}

export function buildSawah() {
  const s = { sc: new THREE.Scene() }, sc = s.sc; s.bg = skyBg(0, 0, 0, { midPos: .55, vig: .34 }); sc.add(s.bg.mesh); s.split = splitSky(); sc.add(s.split.m);
  s.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); s.dir = new THREE.DirectionalLight(0xffffff, 1); sc.add(s.hemi, s.dir); sc.fog = new THREE.Fog(0xffffff, 20, 90);
  const soil = M(0x9a7048), soil2 = M(0x84603e), grass = s.grassM = M(0x86b858, { vertexColors: true });
  const tint = (g, sd) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, c = new Float32Array(n * 3), r = rng(sd); for (let i = 0; i < n; i += 3) { const v = .8 + r() * .34, w = r() < .14 ? .8 : 1; for (let j = 0; j < 3; j++) c.set([v, v * w, v * w * .95], (i + j) * 3); } q.setAttribute('color', new THREE.BufferAttribute(c, 3)); return q; };
  // ground of the near petak / far petak, canal in front
  s.gN = M(0x6a6a46); s.gF = M(0x6a6a46); s.wt = M(0x8cc0cc);
  const flat = (w, d, m, x, y, z, j = 0) => { const g = new THREE.PlaneGeometry(w, d, 18, 14); g.rotateX(-Math.PI / 2); if (j) { const P = g.attributes.position, r = rng(3); for (let i = 0; i < P.count; i++) P.setY(i, (r() - .5) * j); g.computeVertexNormals(); } const q = mesh(g, m, x, y, z); sc.add(q); return q; };
  flat(16.5, 14, s.gN, 0, -.04, -7.6, .1); flat(260, 150, s.gF, 0, -.06, -89.7, .1); for (const x of [-60, 60]) flat(103, 14, s.gF, x, -.05, -7.6, .1); { const g = new THREE.PlaneGeometry(26, 10, 44, 18); g.rotateX(-Math.PI / 2); s.wg = g.toNonIndexed(); s.wo = s.wg.attributes.position.array.slice(); s.water = mesh(s.wg, s.wt, 0, -.1, 5.2); sc.add(s.water); s.ring = [...Array(26)].map(() => { const m = mesh(new THREE.RingGeometry(.9, 1, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); sc.add(m); return m; }); }
  // bunds: one across in front, one down the middle, cross bunds further out
  const bund = (w, l, x, z, y = 0, seed = 1) => { const n = Math.max(4, Math.round(l / 1.1)), g = jitter(new THREE.BoxGeometry(w, .42, l, 3, 1, n), .1, seed), m = mesh(g, soil, x, y + .06, z); const t = mesh(tint(jitter(new THREE.BoxGeometry(w * .86, .12, l, 4, 1, n * 2), .08, seed + 5), seed), grass, x, y + .27, z); sc.add(m, t); return m; };
  bund(1.15, 78, 0, -38.6, 0, 2); bund(1.15, 11, 0, 6.0, 0, 3); const cross = (l, w, z, seed) => { const g = new THREE.Group(), n = Math.round(l / 1.1); g.add(mesh(jitter(new THREE.BoxGeometry(l, .42, w, n, 1, 3), .1, seed), soil2, 0, .05, 0), mesh(tint(jitter(new THREE.BoxGeometry(l, .12, w * .85, n * 2, 1, 4), .07, seed + 9), seed), grass, 0, .27, 0)); g.position.z = z; sc.add(g); };
  cross(24, 1.25, 0, 11); cross(50, 1.1, -15, 12); cross(76, 1.1, -34.5, 13); cross(110, 1.2, -62, 14); for (const x of [-8.6, 8.6]) bund(1, 14, x, -7.6, 0, 20 + x);
  // rice: the petak of the story, and the petaks beyond it
  s.near = rice(patch(-7.9, 7.9, -1.0, -14.2, .4, 11), { blades: 10, seg: 3, grains: 3, seed: 5 });
  const far = [...patch(-7, 7, -16, -33.8, .42, 12), ...patch(-24, -7, -16, -33.8, .75, 13), ...patch(7, 24, -16, -33.8, .75, 14), ...patch(-34, 34, -36, -61, 1.0, 15), ...patch(-22, -9.4, -1, -14, .7, 16), ...patch(9.4, 22, -1, -14, .7, 17)];
  s.far = rice(far, { blades: 8, seg: 2, grains: 3, seed: 6, size: 1.0 }); sc.add(s.near.m, s.far.m);
  // grass tufts on the front bund's near edge
  s.tuft = rice([...Array(70)].map((_, i) => { const r = rng(i + 40); r(); return [-4 + r() * 8, .1, .72 + r() * .35]; }), { blades: 7, seg: 2, grains: 0, seed: 9, size: .34 }); sc.add(s.tuft.m);
  s.fore = rice([...patch(-4, 4, 5.2, 3.3, .36, 19, .82)], { blades: 10, seg: 3, grains: 3, seed: 7, size: .92 }); sc.add(s.fore.m);
  { const r = rng(21), l = []; for (let i = 0; i < 420; i++) { const z = 7 - Math.pow(r(), 1.4) * 44, sd = r() < .5 ? -1 : 1; l.push([sd * (.36 + r() * .2), .22, z]); } s.edge = rice(l, { blades: 6, seg: 2, grains: 0, seed: 10, size: .2 }); sc.add(s.edge.m); }
  // horizon: palms, trees, a hut on stilts, hills
  const r = rng(8); s.trees = []; for (let i = 0; i < 26; i++) { const x = -40 + i * 3.2 + r() * 2, q = i % 3 ? tree(600 + i, 3.2 + r() * 1.6, 0x5d9a58) : palm(600 + i, 2.6 + r()); if (Math.abs(x) < 5) continue; q.position.set(x, -.1, -66 - r() * 6); sc.add(q); }
  s.hl = [M(0x7fb590), M(0x7fb590)]; [[-44, 13, 34], [-14, 8, 26], [22, 10, 30], [52, 15, 36], [2, 5, 30]].forEach(([x, h, w], i) => { const m = mesh(jitter(new THREE.IcosahedronGeometry(1, 2), .16, 90 + i), s.hl[i % 2], x, -1, -112 - i * 3); m.scale.set(w, h, 12); m.material.fog = false; sc.add(m); });
  const hut = new THREE.Group(), wd = M(0x9a6a40), wd2 = M(0x7c5230), rf = hip(3.4, 1.3, 3, M(0xb08a4a)); hut.add(box(2.4, .16, 2, wd2, 0, 1.1, 0), box(2.3, .75, .1, wd, 0, 1.5, -.95), box(.1, .75, 1.9, wd, -1.15, 1.5, 0)); for (const x of [-1.1, 1.1]) for (const z of [-.9, .9]) hut.add(box(.14, 2.6, .14, wd2, x, 1.3, z)); rf.position.y = 2.5; hut.add(rf); hut.position.set(-6.2, 0, -30.5); hut.rotation.y = .35; hut.scale.setScalar(1.15); sc.add(hut); s.hut = hut;
  s.clm = []; s.clouds = [[-17, 17, -78, 5], [19, 23, -84, 6.5], [-4, 41, -92, 7], [-26, 33, -86, 7], [25, 13, -80, 4.4]].map(([x, y, z, k], i) => { const c = cloud(30 + i, 0xffffff, 6); c.scale.set(k, k * .8, k * .5); c.userData.x = x; c.position.set(x, y, z); c.userData.mat.fog = false; s.clm.push(c.userData.mat); sc.add(c); return c; });
  s.sun = glow(0xffe2a0, 60); s.sun.position.set(0, 3, -100); s.sun.material.fog = false; s.sun2 = glow(0xfff6dc, 18); s.sun2.position.set(0, 2.6, -99); s.sun2.material.fog = false; sc.add(s.sun, s.sun2);
  s.rain = rain(620, [-9, 9, 0, 11, -16, 5.5], 3, { len: .42, speed: 13, slant: .05, opacity: .5, color: 0xe8f4ff }); sc.add(s.rain);
  s.gale = rain(900, [-14, 14, 0, 12, -18, 5], 4, { len: .55, speed: 17, slant: -.42, opacity: .42, color: 0xc8d8ee }); s.galeG = new THREE.Group(); s.galeG.add(s.gale); sc.add(s.galeG);
  s.chaff = [...Array(46)].map((_, i) => { const m = mesh(new THREE.PlaneGeometry(.09, .022), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xf4d890 : 0xd8b060, side: THREE.DoubleSide, transparent: true })); sc.add(m); return m; });
  // o: { near, far, md, wind: {lay, gust}, rain, gale, sun, split, chaff, flash }
  s.draw = (t, o, cam) => {
    const m = o.md; s.bg.mix(m.A, m.B, m.k); s.split.u.a.value = o.split || 0; s.split.m.visible = !!o.split; s.split.u.t.value = t; const fl = o.flash || 0;
    s.hemi.color.copy(m.hs); s.hemi.groundColor.copy(m.hg); s.hemi.intensity = m.hi * (1 + fl); s.dir.color.copy(m.dc); s.dir.intensity = m.di * (1 + fl); s.dir.position.set(...m.dp); sc.fog.color.copy(m.fog); [sc.fog.near, sc.fog.far] = m.fr;
    const md = fl ? { ...m, hi: m.hi * (1 + fl) } : m, w = o.wind || { lay: [.04, 0], gust: .3 }; s.near.set(o.near, md, w, t, cam); s.far.set(o.far, md, w, t, cam); s.fore.m.visible = cam.position.z > 7; s.fore.set(o.near, md, w, t, cam); s.edge.set({ ...SEASON.hijau, a: C(0x4a7a34), b: grass.color.clone().multiplyScalar(1.15), h: 1, dr: .5, gr: 0, cr: 0 }, md, w, t, cam);
    { const P = s.wg.attributes.position, a = s.wo, k = .035 + .05 * (o.rain || 0); for (let i = 0; i < P.count; i++) { const x = a[i * 3], z = a[i * 3 + 2]; P.setY(i, k * (Math.sin(x * 2.1 + t * 1.3) + Math.sin(z * 2.9 - t * 1.1 + x))); } P.needsUpdate = true; s.wg.computeVertexNormals(); s.ring.forEach((m, i) => { const u = (i * .37 + t * 1.1) % 1, c = Math.floor(i * .37 + t * 1.1), h = Math.abs(Math.sin(i * 91.7 + c * 47.3)) * 1, q = Math.abs(Math.sin(i * 33.1 + c * 17.9)); m.visible = o.rain > .02; m.position.set(-3.6 + h * 7.2, .06, 1 + q * 2.3); m.scale.setScalar(.03 + u * .22); m.material.opacity = .55 * (1 - u) * (o.rain || 0); }); } s.tuft.set({ ...SEASON.hijau, a: C(0x4a7a34), b: grass.color.clone(), h: 1, dr: .4, gr: 0, cr: 0 }, md, w, t, cam);
    s.gN.color.copy(o.near.gd); s.gF.color.copy(o.far.gd); s.wt.color.copy(m.wt); grass.color.copy(C(0x86b858)).lerp(o.near.gd, .25).lerp(o.near.b, .35); s.clm.forEach(q => { q.color.copy(m.cl); q.emissive.copy(m.cl).multiplyScalar(.3); }); s.hl[0].color.copy(m.hl); s.hl[1].color.copy(m.hl).lerp(m.fog, .3);
    s.clouds.forEach((c, i) => { c.position.x = c.userData.x + t * (.12 + i * .03) - 6; c.visible = !o.split; });
    s.sun.material.opacity = .75 * (o.sun || 0); s.sun2.material.opacity = o.sun || 0; s.sun.visible = s.sun2.visible = o.sun > 0;
    s.rain.visible = o.rain > .01; s.rain.material.opacity = .5 * (o.rain || 0); if (s.rain.visible) s.rain.userData.update(t); s.gale.visible = o.gale > .01; s.gale.material.opacity = .42 * (o.gale || 0); s.galeG.position.z = cam.position.z - 8; s.galeG.position.x = 2; if (s.gale.visible) s.gale.userData.update(t);
    const ch = o.chaff || 0; s.chaff.forEach((q, i) => { q.visible = ch > .01; if (!q.visible) return; const u = (i * .618 + t * (.16 + (i % 5) * .03)) % 1; q.position.set(-5 + u * 10, .7 + (i * .377 % 1) * 2.3 + Math.sin(t * 2 + i) * .18, cam.position.z - 3.5 - (i * .271 % 1) * 9); q.rotation.set(t * 3 + i, t * 2 + i * 2, i); q.material.opacity = ch * Math.sin(u * Math.PI); });
  };
  return s;
}
