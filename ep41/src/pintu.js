// EP41: the doors (babak 10, 11, 12). A dark space; one wooden door opens and light comes in, then three more, then doors on every side.
// Only doors and light: no angel is shown in any form, not even as a shadow or a shape inside the light.
import { THREE, M, box, lerp, clamp, p, eio, rng, glow, canvasTex } from '../../src/lib.js';
import { V, basic } from '../../ep8/src/kit.js';
import { mesh, cyl, doorLeaf } from '../../ep9/src/props.js';
import { gl } from '../../ep20/src/benda.js';
import { bakar } from '../../ep36/src/benda.js';
import { tambah, baji } from './rumah.js';

export const DW = 1.7, DH = 3.3;
const KAYU = [0xb8703c, 0xa8623a, 0xc4804a, 0x9a5a34];
// the four doors that open with the verse: x, y, z, turn
export const EMPAT = [[-1.36, 0, 0, .05], [1.36, 0, 0, -.05], [-4.05, 0, .6, .26], [4.05, 0, .6, -.26]];
const SINAR = canvasTex(256, 256, (c, w, h) => { const q = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.42)'); q.addColorStop(.6, 'rgba(255,255,255,.10)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = q; c.fillRect(0, 0, w, h); });

function kusen() { const g = new THREE.Group(), k = M(0x7c4c2c), e = M(0xc98a4a); for (const s of [-1, 1]) g.add(box(.20, DH + .1, .30, k, s * (DW / 2 + .09), DH / 2, 0), box(.05, DH, .34, e, s * (DW / 2 + .20), DH / 2, 0)); g.add(box(DW + .52, .24, .34, k, 0, DH + .13, 0), box(DW + .66, .07, .40, e, 0, DH + .28, 0), box(DW + .30, .07, .36, k, 0, -.02, 0)); return g; }

export function pintuPintu() {
  const g = new THREE.Group(), r = rng(412), L = EMPAT.map(([x, y, z, a], i) => ({ pos: V(x, y, z), q: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a), s: 1, i, ring: 0 }));
  // the others stand on every side: on shells around the point the camera draws back from, all of them turned towards it
  const PUSAT = V(0, 1.9, -9), o = new THREE.Object3D(); let n = 4;
  for (let j = 0; j < 7; j++) for (let i = -4; i <= 4; i++) { const jr = 13 + 2.2 * Math.abs(i) * .4 + 5.5 * r(), x = i * 3.7 + (j % 2 ? 1.85 : 0) + (r() - .5) * .8, y = (j - 3) * 5.0 + 1.2 + (r() - .5) * 1.4 + (i % 2 ? .9 : -.6), z = -13 - jr * .35 - 1.6 * r() + .34 * Math.hypot(x, y - 1) * .9; if (Math.abs(x) < 6.2 && y > -2.2 && y < 6.2) continue; o.position.set(x, y - DH / 2, z); o.up.set(0, 1, 0); o.lookAt(x * .35, y - DH / 2 + (1.9 - y) * -.18, 24); L.push({ pos: o.position.clone(), q: o.quaternion.clone(), s: .92 + .25 * r(), i: n++, ring: Math.hypot(x, (y - 1.5) * .8) }); }
  const N = L.length, jumlah = (geo, mt) => { const m = new THREE.InstancedMesh(geo, mt, N); m.frustumCulled = false; g.add(m); return m; };
  const kb = bakar(kusen()), dl = doorLeaf(DW - .03, DH - .02, 0xffffff, 1), lb = bakar(dl), K = jumlah(kb.geometry, kb.material), D = jumlah(lb.geometry, lb.material); K.castShadow = K.receiveShadow = D.castShadow = D.receiveShadow = false; const C = new THREE.Color(); L.forEach((d, i) => { D.setColorAt(i, C.setHex(KAYU[i % 4])); K.setColorAt(i, C.setHex(0xffffff)); });
  // the light behind each door: a warm sheet, brighter towards the middle
  const cahaya = jumlah(new THREE.PlaneGeometry(DW, DH).translate(0, DH / 2, -.10), new THREE.ShaderMaterial({ uniforms: {}, vertexShader: 'varying vec2 v; varying float k; void main(){ v = uv; k = instanceColor.r; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; varying float k; void main(){ vec2 q = (v - vec2(.5, .48)) * vec2(1.5, 1.); float d = length(q); vec3 c = mix(vec3(1., .95, .80), vec3(1., .63, .24), smoothstep(.05, .72, d)); gl_FragColor = vec4(c * (.02 + .98 * k), 1.); }' })); L.forEach((d, i) => cahaya.setColorAt(i, C.setRGB(0, 0, 0))); cahaya.material.vertexColors = false;
  const hl = jumlah(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: SINAR, ...tambah() })); hl.renderOrder = 5; L.forEach((d, i) => hl.setColorAt(i, C.setRGB(0, 0, 0)));
  // the light that falls out over the floor in front of the first four
  g.bj = L.slice(0, 4).map(d => { const m = baji(4.0, 5.2, 0xffc870); m.position.copy(d.pos).add(V(0, .02, 0)); m.quaternion.copy(d.q); m.renderOrder = 2; g.add(m); return m; }); g.lt = mesh(new THREE.PlaneGeometry(220, 150).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x232a78, transparent: true }), 0, -.05, 0); g.add(g.lt);
  g.P = L.slice(0, 4).map(d => { const q = new THREE.PointLight(0xffc878, 0, 11, 1.2); q.position.copy(d.pos).add(V(0, 1.9, 1.5).applyQuaternion(d.q)); g.add(q); return q; });
  // sparks that leave the doors and meet in the middle (12)
  const NS = 420, ps = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: SINAR, color: 0xffd488, ...tambah({ depthTest: false }) }), NS); ps.frustumCulled = false; ps.renderOrder = 9; g.add(ps); const S = [...Array(NS)].map((_, i) => ({ d: L[i % N], a: r(), b: r(), c: r(), f: r() * 6.28 })); g.bola = gl(0xffd890, 1, 0, 0, 0, 0); g.bola.renderOrder = 10; g.bola.material.depthTest = false; g.bola2 = gl(0xfff6dc, 1, 0, 0, 0, 0); g.bola2.renderOrder = 11; g.bola2.material.depthTest = false; g.add(g.bola, g.bola2);
  const m4 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), HG = V(-DW / 2 + .015, .01, 0), AY = V(0, 1, 0), sk = V(1, 1, 1);
  g.L = L; g.N = N;
  // buka: (door) -> 0..1 how far it is open; padam: 0..1 the doors give their light away; kumpul: 0..1 the sparks on their way; tuju: where they meet; lantai: 0..1
  g.set = ({ t, cam, buka, muncul = () => 1, padam = 0, kumpul = 0, tuju = V(0, 0, 0), lantai = 1, bola = 0 }) => {
    L.forEach((d, i) => { const a = clamp(muncul(d)), k = clamp(buka(d)), z = d.s * a; sk.setScalar(Math.max(.0001, z)); m4.compose(d.pos, d.q, sk); K.setMatrixAt(i, m4); cahaya.setMatrixAt(i, m4); cahaya.setColorAt(i, C.setRGB((.10 * (k > .01 ? 1 : 0) + .90 * k) * (1 - .93 * padam), 0, 0));
      q1.setFromAxisAngle(AY, -1.92 * k).premultiply(d.q); v1.copy(HG).multiplyScalar(z).applyQuaternion(d.q).add(d.pos); m4.compose(v1, q1, sk); D.setMatrixAt(i, m4);
      v2.set(0, DH * .5, .35).multiplyScalar(z).applyQuaternion(d.q).add(d.pos); m4.compose(v2, cam.quaternion, sk.setScalar(z * (5.0 + .25 * Math.sin(t * 1.3 + i)))); hl.setMatrixAt(i, m4); const e = .34 * k * (1 - padam) * (i < 4 ? 1 : .8); hl.setColorAt(i, C.setRGB(e, e * .62, e * .30)); });
    for (const m of [K, D, cahaya, hl]) m.instanceMatrix.needsUpdate = true; cahaya.instanceColor.needsUpdate = hl.instanceColor.needsUpdate = true;
    g.bj.forEach((m, i) => { const k = clamp(buka(L[i])); m.material.opacity = .95 * k * lantai * (1 - padam); m.scale.set(.55 + .45 * k, 1, .4 + .6 * k); g.P[i].intensity = 16 * k * (1 - padam); }); g.lt.material.opacity = lantai; g.lt.visible = lantai > .01;
    ps.visible = kumpul > 0 && kumpul < 1; if (ps.visible) S.forEach((s, i) => { const u = clamp((kumpul - .42 * s.a) / .56), e = u * u * (3 - 2 * u); v1.set((s.b - .5) * DW, s.c * DH, .3).multiplyScalar(s.d.s).applyQuaternion(s.d.q).add(s.d.pos); v2.copy(tuju).sub(v1); const l = v2.length(); v1.addScaledVector(v2, e); v1.x += Math.sin(s.f) * l * .10 * Math.sin(Math.PI * e); v1.y += Math.cos(s.f) * l * .10 * Math.sin(Math.PI * e); sk.setScalar(u > 0 && u < 1 ? (.22 + .38 * s.c) * Math.min(1, u * 6) * (1 - .45 * e) : .0001); m4.compose(v1, cam.quaternion, sk); ps.setMatrixAt(i, m4); }); ps.instanceMatrix.needsUpdate = true;
    for (const [b, z, o_] of [[g.bola, 9, .75], [g.bola2, 3.4, 1]]) { b.position.copy(tuju); b.scale.setScalar(z * (.25 + .75 * bola) * (1 + .03 * Math.sin(t * 3))); b.material.opacity = o_ * bola; b.visible = bola > .01; }
  }; return g;
}
void p; void eio; void glow; void basic; void cyl;
