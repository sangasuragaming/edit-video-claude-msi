// EP42: the thread of the episode, a ring of 31 points of light, one for every time the question is asked in Surah Ar-Rahman.
// The same object is used flat over the picture (pixels, y downwards) and as real things in a set (metres): the caller gives the place and the size of every point.
import { THREE, W, H, lerp, clamp, glow, rng, canvasTex } from '../../src/lib.js';
import { tambah } from '../../ep41/src/rumah.js';

export const N31 = 31, sudut = i => i / N31 * Math.PI * 2; // point 0 is at the top, then clockwise
const GEM_V = 'attribute vec2 aL; varying vec3 vP; varying vec2 vL; void main(){ vL = aL; vec4 q = modelViewMatrix * instanceMatrix * vec4(position, 1.); vP = q.xyz; gl_Position = projectionMatrix * q; }';
const GEM_F = `varying vec3 vP; varying vec2 vL; void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float d = .5 + .5 * dot(n, normalize(vec3(-.45, .75, .55))), r = pow(1. - abs(n.z), 2.); vec3 a = mix(vec3(.20, .26, .50), vec3(.52, .62, .92), d) + r * .10, b = mix(vec3(.98, .62, .16), vec3(1., .93, .66), d) + r * .08; gl_FragColor = vec4(mix(a, b, vL.x), vL.y); }`;
export function cincin(tepat = false) { // tepat: depth test, for a ring that stands among other things
  const g = new THREE.Group(), geo = new THREE.OctahedronGeometry(1, 0).scale(.82, 1.06, .82), aL = new THREE.InstancedBufferAttribute(new Float32Array(N31 * 2), 2); geo.setAttribute('aL', aL);
  const m = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ vertexShader: GEM_V, fragmentShader: GEM_F, transparent: true, depthTest: tepat, depthWrite: false }), N31); m.frustumCulled = false; m.renderOrder = 41; m.userData.noCast = true; g.add(m);
  const h = [...Array(N31)].map(() => { const q = glow(0xffb84a, 1), k = glow(0xfff0c0, 1); for (const s of [q, k]) { s.material.fog = false; s.material.depthTest = tepat; s.renderOrder = 40; g.add(s); } return [q, k]; });
  const D = new THREE.Object3D(), DIM = new THREE.Color(0x6f86e0), LIT = new THREE.Color(0xffb040), C = new THREE.Color();
  // P: [x, y, z][]; s: size of a point (a number or i => number); L, A: i => 0..1 light and opacity; kilat: i => 0..1 short flash
  g.set = ({ P, s, L, A = () => 1, kilat = () => 0, t = 0, halo = 1, malap = .30 }) => {
    for (let i = 0; i < N31; i++) { const z = typeof s === 'number' ? s : s(i), l = clamp(L(i)), a = clamp(A(i)), f = kilat(i), e = z * (.80 + .28 * l + .55 * f) * Math.max(.001, a); D.position.set(...P[i]); D.rotation.set(.35 * Math.sin(t * .7 + i), t * .5 + i * 1.3, .2 * Math.sin(t * .5 + i * 2)); D.scale.setScalar(e); D.updateMatrix(); m.setMatrixAt(i, D.matrix); aL.setXY(i, l, a);
      const n = 1 + .07 * Math.sin(t * 2.3 + i * 1.9), [q, k] = h[i]; q.position.set(...P[i]); k.position.copy(q.position); q.scale.setScalar(z * (lerp(3.4, 6.6, l) + 7 * f) * n); q.material.color.copy(C.copy(DIM).lerp(LIT, l)); q.material.opacity = a * halo * (lerp(malap, .72, l) + .28 * f); k.scale.setScalar(z * (2.6 + 3.4 * f)); k.material.opacity = a * halo * l * (.62 + .38 * f); q.visible = a > .003; k.visible = a * l > .003; }
    m.instanceMatrix.needsUpdate = true; aL.needsUpdate = true; };
  return g;
}
// ---------------------------------------------------------------- the layer in front of the picture: pixels, x to the right, y downwards
export const lapis = () => { const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, W, 0, -H, -900, 900); cam.position.z = 0; return { sc, cam }; };
export const px = (x, y, z = 0) => [x, -y, z];
// 31 points on a circle; putar: turn of the ring (radians), condong: how much it leans away from us
export const bulat = (x, y, r, putar = 0, condong = 0) => [...Array(N31)].map((_, i) => { const a = sudut(i) + putar; return px(x + r * Math.sin(a), y - r * Math.cos(a) * Math.cos(condong), 0); });
// the soft ring of breath: a band of light with a slow drift. set({ x, y, r, w (width), k (strength), c (0 cool .. 1 gold), t })
export function pita() {
  const u = { r: { value: 1 }, w: { value: 1 }, k: { value: 0 }, c: { value: 0 }, tm: { value: 0 }, isi: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.ShaderMaterial({ uniforms: u, ...tambah({ depthTest: false }), vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float r, w, k, c, tm, isi; varying vec2 v; void main(){ float d = length(v), a = atan(v.x, v.y); float n = .5 + .5 * sin(a * 5. + tm * .55) * sin(a * 3. - tm * .38 + 1.3), m = .5 + .5 * sin(a * 11. - tm * .9 + 2.); float rr = r * (1. + .012 * sin(a * 4. + tm * .8) + .008 * sin(a * 7. - tm * 1.1)); float e = (d - rr) / w; float s = exp(-e * e) * (.62 + .38 * n) + .42 * exp(-abs(e) * .42) * (.55 + .45 * m) + .16 * exp(-abs(e) * .13); float q = smoothstep(rr * 1.02, 0., d) * isi; vec3 A = mix(vec3(.42, .58, 1.), vec3(1., .66, .22), c), B = mix(vec3(.86, .94, 1.), vec3(1., .94, .74), c); gl_FragColor = vec4(k * (mix(A, B, clamp(exp(-e * e * 1.6), 0., 1.)) * s + A * q * .20), 1.); }` }));
  m.renderOrder = 38; m.frustumCulled = false; m.set = ({ x, y, r, w = 16, k = 1, c = 0, t = 0, isi = 0 }) => { m.visible = k > .002; m.position.set(x, -y, -5); u.r.value = r; u.w.value = w; u.k.value = k; u.c.value = c; u.tm.value = t; u.isi.value = isi; }; return m;
}
// small splinters of light that move with the breath: in with the inhale, out with the exhale. set({ x, y, r, k, u (0 far .. 1 on the ring), c })
export function serpih(n = 90, seed = 5) {
  const r = rng(seed), geo = new THREE.TetrahedronGeometry(1, 0), m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ ...tambah({ depthTest: false }) }), n), D = new THREE.Object3D(), C = new THREE.Color(), Q = [...Array(n)].map(() => [r() * 6.283, .55 + r() * 1.5, r(), r(), r()]); m.frustumCulled = false; m.renderOrder = 39;
  m.set = ({ x, y, r: R, k, u, c = 0, t }) => { m.visible = k > .004; Q.forEach(([a, f, b, z, q], i) => { const e = clamp(u * 1.25 - b * .25), d = R * (1 + f * (1 - e) + .06 * (b - .5)), an = a + .9 * (1 - e) * (q > .5 ? 1 : -1) + t * .05; D.position.set(x + d * Math.sin(an), -(y - d * Math.cos(an)), 0); D.rotation.set(t * (1 + b) + i, t * (.7 + z), i); D.scale.setScalar((3.2 + 7 * z * z) * (.7 + .3 * Math.sin(t * 2 + i))); D.updateMatrix(); m.setMatrixAt(i, D.matrix); const s = k * Math.sin(Math.PI * clamp(.12 + .80 * e)) * (.45 + .55 * q); C.setRGB(lerp(.55, 1, c) * s, lerp(.72, .78, c) * s, lerp(1, .36, c) * s); m.setColorAt(i, C); }); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }; return m;
}
// a round dark plate behind words in the middle of the ring
export function cakera(warna = 'rgba(10,14,52,', tepi = .93) { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, map: canvasTex(512, 512, (c, a) => { const g = c.createRadialGradient(a / 2, a / 2, 0, a / 2, a / 2, a / 2); g.addColorStop(0, warna + '.90)'); g.addColorStop(tepi - .12, warna + '.86)'); g.addColorStop(1, warna + '0)'); c.fillStyle = g; c.fillRect(0, 0, a, a); }) })); q.renderOrder = 37; q.set = (x, y, r, k) => { q.visible = k > .003; q.position.set(x, -y, -10); q.scale.setScalar(r); q.material.opacity = k; }; return q; }
