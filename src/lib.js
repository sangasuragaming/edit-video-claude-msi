// Shared helpers: easing, seeded random, low-poly builders, backdrop shaders.
import * as THREE from './three.module.min.js';
export { THREE };

export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const p = (t, a, b) => clamp((t - a) / (b - a));
export const eio = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eo = x => 1 - Math.pow(1 - x, 3);
export const eback = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const pop = (t, a, d = .45) => (t < a ? 0 : eback(p(t, a, a + d)));
// visible in [a, b) with fades
export const vis = (t, a, b = 1e9, fi = .35, fo = .3) => p(t, a, a + fi) * (1 - p(t, b - fo, b));

export function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const v3 = h => new THREE.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
export const M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o });

export function jitter(geo, amt, seed) {
  const r = rng(seed), pos = geo.attributes.position, map = new Map();
  for (let i = 0; i < pos.count; i++) {
    const k = pos.getX(i).toFixed(3) + ',' + pos.getY(i).toFixed(3) + ',' + pos.getZ(i).toFixed(3);
    let o = map.get(k);
    if (!o) { o = [(r() - .5) * amt, (r() - .5) * amt, (r() - .5) * amt]; map.set(k, o); }
    pos.setXYZ(i, pos.getX(i) + o[0], pos.getY(i) + o[1], pos.getZ(i) + o[2]);
  }
  geo.computeVertexNormals();
  return geo;
}

export function camera(fov = 40) { return new THREE.PerspectiveCamera(fov, W / H, .1, 200); }
export function lights(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky ?? 0xdfe8ff, o.ground ?? 0x6b5a4a, o.hemi ?? 1.8);
  const dir = new THREE.DirectionalLight(o.dirCol ?? 0xfff1d6, o.dirI ?? 2.6);
  dir.position.set(...(o.dir ?? [4, 7, 6]));
  scene.add(hemi, dir);
  return { hemi, dir };
}

// ---------- textures ----------
let GLOW;
export function glowTex() {
  if (GLOW) return GLOW;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, 'rgba(255,255,255,.6)');
  gr.addColorStop(.55, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  GLOW = new THREE.CanvasTexture(c); GLOW.colorSpace = THREE.SRGBColorSpace; return GLOW;
}
export function glow(color, size, additive = true) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.set(size, size, 1); return s;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t;
}

// image billboard; origin at bottom centre
export function imgPlane(tex, h) {
  const a = tex.image.width / tex.image.height;
  const g = new THREE.PlaneGeometry(h * a, h); g.translate(0, h / 2, 0);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .03, depthWrite: false }));
}

// ---------- fullscreen backdrops ----------
const QUAD_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, .9999, 1.0); }`;
const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }`;
function quad(mat) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  m.frustumCulled = false; m.renderOrder = -100; return m;
}
export function skyBg(top, mid, bot, o = {}) {
  const u = { top: { value: v3(top) }, mid: { value: v3(mid) }, bot: { value: v3(bot) }, midPos: { value: o.midPos ?? .45 },
    noise: { value: o.noise ?? .018 }, paper: { value: o.paper ?? 0 }, vig: { value: o.vig ?? .5 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: QUAD_VS, fragmentShader: `
    uniform vec3 top, mid, bot; uniform float midPos, noise, paper, vig; varying vec2 vUv; ${NOISE}
    void main(){ float y = vUv.y; vec3 c = y > midPos ? mix(mid, top, (y-midPos)/(1.-midPos)) : mix(bot, mid, y/midPos);
      c += (hash(floor(vUv*vec2(1080.,1920.))) - .5) * noise;
      float fib = vnoise(vUv*vec2(18.,32.))*.6 + vnoise(vUv*vec2(70.,120.))*.4; c *= 1. + (fib-.5)*paper;
      vec2 d = (vUv-.5)*vec2(1.,.8); c *= 1. - vig*dot(d,d)*1.6; gl_FragColor = vec4(c, 1.); }` });
  const mesh = quad(mat);
  return { mesh, u, set(top2, mid2, bot2) { u.top.value.copy(v3(top2)); u.mid.value.copy(v3(mid2)); u.bot.value.copy(v3(bot2)); },
    mix(a, b, k) { for (const n of ['top', 'mid', 'bot']) u[n].value.lerpVectors(v3(a[n]), v3(b[n]), k); } };
}
export function imageBg(tex, o = {}) {
  tex.colorSpace = THREE.NoColorSpace;
  const u = { map: { value: tex }, aspect: { value: tex.image.width / tex.image.height }, zoom: { value: 1 },
    focus: { value: new THREE.Vector2(...(o.focus ?? [.5, .5])) }, sat: { value: o.sat ?? 1 }, bright: { value: o.bright ?? 1 },
    tint: { value: new THREE.Vector3(...(o.tint ?? [1, 1, 1])) }, vig: { value: o.vig ?? .4 }, blur: { value: o.blur ?? 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: QUAD_VS, fragmentShader: `
    uniform sampler2D map; uniform float aspect, zoom, sat, bright, vig, blur; uniform vec2 focus; uniform vec3 tint; varying vec2 vUv;
    void main(){ float sa = 1080./1920.; vec2 sc = aspect > sa ? vec2(sa/aspect, 1.) : vec2(1., aspect/sa);
      vec2 uv = (vUv-.5)*sc/zoom + focus; vec3 c = vec3(0.);
      if (blur > 0.) { for (int i=-2;i<=2;i++) for (int j=-2;j<=2;j++) c += texture2D(map, uv + vec2(float(i), float(j))*blur*.0018).rgb; c /= 25.; }
      else c = texture2D(map, uv).rgb;
      float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat) * bright * tint;
      vec2 d = (vUv-.5)*vec2(1.,.8); c *= 1. - vig*dot(d,d)*1.6; gl_FragColor = vec4(c, 1.); }` });
  return { mesh: quad(mat), u };
}

// ---------- low-poly props ----------
export function island(r, o = {}) {
  const g = new THREE.Group(), h = o.h ?? .9, seed = o.seed ?? 1;
  const top = new THREE.Mesh(jitter(new THREE.CylinderGeometry(r, r * .96, .28, o.seg ?? 11, 1), .1, seed), M(o.grass ?? 0x7cb860));
  top.position.y = -.14;
  const bot = new THREE.Mesh(jitter(new THREE.CylinderGeometry(r * .96, r * .5, h, o.seg ?? 11, 2), .2, seed + 7), M(o.dirt ?? 0x8a5a3a));
  bot.position.y = -.28 - h / 2;
  g.add(top, bot); return g;
}
export function tree(seed, s = 1, col = 0x5fae4e) {
  const g = new THREE.Group();
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.06 * s, .1 * s, .7 * s, 5), M(0x7a5232)); tr.position.y = .35 * s;
  const f = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.48 * s, 0), .14 * s, seed), M(col)); f.position.y = .98 * s;
  const f2 = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.32 * s, 0), .1 * s, seed + 3), M(col)); f2.position.set(.28 * s, .8 * s, .1 * s);
  g.add(tr, f, f2); return g;
}
export function pine(seed, s = 1, col = 0x3f8f4a) {
  const g = new THREE.Group();
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.05 * s, .08 * s, .4 * s, 5), M(0x6b4528)); tr.position.y = .2 * s;
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(jitter(new THREE.ConeGeometry((.5 - i * .12) * s, .6 * s, 6), .05 * s, seed + i), M(col));
    c.position.y = (.55 + i * .32) * s; g.add(c);
  }
  g.add(tr); return g;
}
export function palm(seed, s = 1) {
  const g = new THREE.Group(), r = rng(seed); let y = 0, x = 0;
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(.07 * s, .09 * s, .42 * s, 5), M(0x8b6a43));
    seg.position.set(x, y + .21 * s, 0); seg.rotation.z = -.06 * i; g.add(seg); y += .4 * s; x += .03 * i * s;
  }
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + r() * .3;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(.12 * s, 1.1 * s, 3), M(i % 2 ? 0x5fae4e : 0x4c9a42));
    leaf.geometry.translate(0, .55 * s, 0);
    leaf.position.set(x, y, 0); leaf.rotation.set(0, a, 0); leaf.rotateZ(1.25 + r() * .3); g.add(leaf);
  }
  return g;
}
export function rock(seed, s = 1, col = 0x8d8a98, detail = 0) {
  return new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(s, detail), .22 * s, seed), M(col));
}
export function cloud(seed, col = 0x8f95a8, n = 5) {
  const r = rng(seed), g = new THREE.Group(), mat = M(col);
  for (let i = 0; i < n; i++) {
    const s = .34 + r() * .28, k = i - (n - 1) / 2;
    const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(s, 1), .09, seed * 10 + i), mat);
    m.position.set(k * .36 + (r() - .5) * .1, (r() - .2) * .2 - Math.abs(k) * .09, (r() - .5) * .3); g.add(m);
  }
  g.userData.mat = mat; return g;
}
export function lamp(seed = 1) {
  const g = new THREE.Group(), brass = M(0xd9a441, { emissive: 0x2a1600 }), brass2 = M(0xc58a2a);
  const pts = [[0, 0], [.22, .01], [.4, .1], [.46, .2], [.4, .3], [.22, .36], [.12, .44], [0, .45]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), brass);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(.2, .26, .1, 8), brass2); foot.position.y = -.03;
  const spout = new THREE.Mesh(new THREE.ConeGeometry(.1, .5, 6), brass2); spout.rotation.z = -1.15; spout.position.set(.52, .3, 0);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.15, .045, 4, 8), brass2); handle.position.set(-.5, .26, 0);
  const flame = new THREE.Group(); flame.position.set(.73, .44, 0);
  const f1 = new THREE.Mesh(new THREE.ConeGeometry(.1, .34, 6), new THREE.MeshBasicMaterial({ color: 0xffa630 })); f1.position.y = .17;
  const f2 = new THREE.Mesh(new THREE.ConeGeometry(.055, .2, 6), new THREE.MeshBasicMaterial({ color: 0xfff4c2 })); f2.position.set(0, .12, .03);
  flame.add(f1, f2);
  const gl = glow(0xffb347, 2.2); gl.position.set(.73, .6, .05);
  const light = new THREE.PointLight(0xffb85a, 0, 7, 1.4); light.position.set(.73, .7, .3);
  g.add(body, foot, spout, handle, flame, gl, light);
  g.userData = { flame, gl, light, seed, body: brass };
  return g;
}
export function setLamp(l, on, t, size = 2.4, li = 9) {
  const u = l.userData, f = 1 + .07 * Math.sin(t * 17 + u.seed) + .05 * Math.sin(t * 31 + u.seed * 2);
  const k = Math.max(0, on);
  u.flame.scale.set(k * (2 - f), k * f, k * (2 - f));
  u.gl.material.opacity = Math.min(1, k); u.gl.scale.setScalar(size * k * f);
  u.light.intensity = li * k; u.body.emissive.setHex(0x2a1600).multiplyScalar(.5 + k);
}
// hip roof: rectangular pyramid, base at y=0
export function hip(w, h, d, mat) {
  const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, .5, 0);
  const m = new THREE.Mesh(g, mat); m.scale.set(w, h, d); return m;
}
export function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m;
}

// rain: line segments whose positions are a pure function of t
export function rain(n, box, seed = 3, o = {}) {
  const r = rng(seed), seeds = [];
  const pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) seeds.push([lerp(box[0], box[1], r()), r(), lerp(box[4], box[5], r()), .8 + r() * .5]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: o.color ?? 0xbfd3ff, transparent: true, opacity: o.opacity ?? .55, depthWrite: false });
  const lines = new THREE.LineSegments(geo, mat); lines.frustumCulled = false;
  const len = o.len ?? .35, speed = o.speed ?? 9, slant = o.slant ?? .06;
  lines.userData.update = (t, blocker) => {
    const hgt = box[3] - box[2];
    for (let i = 0; i < n; i++) {
      const [x0, ph, z, sp] = seeds[i];
      let y = box[3] - ((ph * hgt + t * speed * sp) % hgt);
      let x = x0 + slant * y;
      if (blocker && blocker(x, y, z)) y = -999;
      pos.set([x, y, z, x + slant * len, y + len, z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return lines;
}

export function project(v, cam) {
  const q = v.clone().project(cam);
  return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H];
}

// ---------- DOM helpers ----------
export function el(parent, html, cls = '', style = {}) {
  const e = document.createElement('div'); if (cls) e.className = cls; e.innerHTML = html;
  Object.assign(e.style, style); parent.appendChild(e); return e;
}
// fade + rise
export function fx(e, o, dy = 0, sc = 1) {
  e.style.opacity = o.toFixed(3);
  e.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
  const base = e.dataset.base || '';
  e.style.transform = `${base} translateY(${dy.toFixed(1)}px) scale(${sc.toFixed(4)})`;
}
export const rise = (t, a, b = 1e9, d = 40) => [vis(t, a, b), (1 - eo(p(t, a, a + .45))) * d];
