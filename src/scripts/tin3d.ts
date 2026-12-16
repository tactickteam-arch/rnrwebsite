/**
 * RNR tin — a 3D navy tin of Donne Biryani that lifts its lid, steams,
 * and travels between [data-tin-anchor] slots as the page scrolls.
 * The rice surface is textured from RNR's own photography; 3D grains,
 * mutton, egg and steam are generated procedurally (no external models).
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import emblemGold from '../assets/img/emblem-gold.png';

export type TinHandle = { destroy(): void };

const R = 1;          // tin radius
const H = 0.86;       // tin height
const RIN = R * 0.975;
const FOV = 26;
const CAM_Z = 14;

/* ---------- small helpers ---------- */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);
let seed = 1953;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const rr = (a: number, b: number) => a + rand() * (b - a);

function hash(x: number, y: number, z: number) {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
}
function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (a: number, b: number, d: number) => hash(xi + a, yi + b, zi + d);
  const x1 = lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v);
  const x2 = lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v);
  return lerp(x1, x2, w);
}

/** Height of the rice mound (tin-local space). */
function riceY(x: number, z: number) {
  const r = Math.min(1, Math.hypot(x, z) / RIN);
  return H / 2 - 0.035 + 0.2 * Math.pow(1 - r * r, 1.25)
    + 0.035 * (noise3(x * 3.1, 0.5, z * 3.1) - 0.5)
    + 0.014 * (noise3(x * 9, 2.5, z * 9) - 0.5);
}

function mkCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')!] as const;
}
function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src;
  });
}
/** Emblem recoloured to a flat colour (for metalness/roughness masks). */
function tint(img: HTMLImageElement, color: string) {
  const [c, g] = mkCanvas(img.width, img.height);
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  return c;
}

/* Material masks: G = roughness, B = metalness */
const MR_NAVY = 'rgb(0,84,150)';
const MR_GOLD = 'rgb(0,52,255)';

function goldFill(g: CanvasRenderingContext2D, y0: number, y1: number) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, '#f2d27a'); gr.addColorStop(0.5, '#d1a23c'); gr.addColorStop(1, '#a87a22');
  return gr;
}

function spaced(g: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number, align: 'center' | 'left' = 'center') {
  const widths = [...text].map((ch) => g.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1);
  let cx = align === 'center' ? x - total / 2 : x;
  g.textAlign = 'left';
  [...text].forEach((ch, i) => { g.fillText(ch, cx, y); cx += widths[i] + spacing; });
}

/* ---------- textures ---------- */
function sideTextures(emblem: HTMLImageElement) {
  const W = 4096, HH = 512;
  const [c, g] = mkCanvas(W, HH);
  const [m, k] = mkCanvas(W, HH);
  const base = g.createLinearGradient(0, 0, 0, HH);
  base.addColorStop(0, '#26347f'); base.addColorStop(0.55, '#1c2868'); base.addColorStop(1, '#121a4a');
  g.fillStyle = base; g.fillRect(0, 0, W, HH);
  k.fillStyle = MR_NAVY; k.fillRect(0, 0, W, HH);

  const both = (fn: (ctx: CanvasRenderingContext2D, gold: boolean) => void) => { fn(g, true); fn(k, false); };
  const emM = tint(emblem, MR_GOLD);

  // Main mark at u = 0.5
  const cx = W * 0.5;
  both((ctx, gold) => {
    ctx.drawImage(gold ? emblem : emM, cx - 520, 120, 270, 270);
    ctx.fillStyle = gold ? goldFill(ctx, 120, 360) : MR_GOLD;
    ctx.font = '700 250px "Fraunces Variable", Georgia, serif';
    ctx.textBaseline = 'alphabetic';
    spaced(ctx, 'RNR', cx - 210, 330, 6, 'left');
    ctx.fillRect(cx - 205, 356, 540, 6);
    ctx.font = '700 50px "Hanken Grotesk", sans-serif';
    spaced(ctx, 'TASTE OF 1953', cx - 205, 418, 14, 'left');
  });

  // Tin copy (as printed on RNR's real tin) at u ≈ 0.12
  const lines = [
    'We at RNR, bring you a glorious piece of our regional culinary',
    'heritage, which has been preserved as is, with a modern make-over',
    'keeping authenticity, experience & convenience at the centre of',
    'everything that we do!',
    '',
    'Experience “Namma Donne Biryani” in all their glory, with house',
    'special sides & a few brave duos of classic Bengaluru favourites!',
  ];
  both((ctx, gold) => {
    ctx.fillStyle = gold ? '#d8ad4a' : MR_GOLD;
    ctx.font = 'italic 400 38px "Fraunces Variable", Georgia, serif';
    lines.forEach((l, i) => ctx.fillText(l, 180, 150 + i * 46));
  });

  // Small badge at u ≈ 0.8
  both((ctx, gold) => {
    ctx.drawImage(gold ? emblem : emM, W * 0.8 - 60, 150, 120, 120);
    ctx.fillStyle = gold ? '#d8ad4a' : MR_GOLD;
    ctx.font = '700 30px "Hanken Grotesk", sans-serif';
    spaced(ctx, 'NAMMA DONNE BIRYANI', W * 0.8, 330, 10);
    ctx.font = 'italic 400 30px "Fraunces Variable", Georgia, serif';
    spaced(ctx, 'Bengaluru', W * 0.8, 378, 2);
  });

  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const mr = new THREE.CanvasTexture(m); mr.anisotropy = 8;
  return { map, mr };
}

function lidTextures(emblem: HTMLImageElement) {
  const S = 1024;
  const [c, g] = mkCanvas(S, S);
  const [m, k] = mkCanvas(S, S);
  const rg = g.createRadialGradient(S * 0.42, S * 0.38, 40, S / 2, S / 2, S * 0.55);
  rg.addColorStop(0, '#2c3b8c'); rg.addColorStop(1, '#151e55');
  g.fillStyle = rg; g.fillRect(0, 0, S, S);
  k.fillStyle = MR_NAVY; k.fillRect(0, 0, S, S);
  const emM = tint(emblem, MR_GOLD);
  const both = (fn: (ctx: CanvasRenderingContext2D, gold: boolean) => void) => { fn(g, true); fn(k, false); };
  both((ctx, gold) => {
    ctx.save(); ctx.translate(S / 2, S / 2); ctx.rotate(-0.32); ctx.translate(-S / 2, -S / 2);
    ctx.drawImage(gold ? emblem : emM, 150, 330, 230, 230);
    ctx.fillStyle = gold ? goldFill(ctx, 330, 560) : MR_GOLD;
    ctx.font = '700 230px "Fraunces Variable", Georgia, serif';
    spaced(ctx, 'RNR', 410, 540, 4, 'left');
    ctx.fillRect(412, 568, 470, 6);
    ctx.font = '700 46px "Hanken Grotesk", sans-serif';
    spaced(ctx, 'TASTE OF 1953', 414, 628, 12, 'left');
    ctx.restore();
    // thin embossed ring
    ctx.strokeStyle = gold ? 'rgba(210,170,80,.55)' : MR_GOLD;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.475, 0, Math.PI * 2); ctx.stroke();
  });
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const mr = new THREE.CanvasTexture(m);
  return { map, mr };
}

function shadowTexture() {
  const [c, g] = mkCanvas(256, 256);
  const rg = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  rg.addColorStop(0, 'rgba(0,0,0,.7)'); rg.addColorStop(0.55, 'rgba(0,0,0,.28)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ---------- geometry builders ---------- */
function moundGeometry() {
  const rings = 56, segs = 160;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  pos.push(0, riceY(0, 0), 0); uv.push(0.5, 0.5);
  for (let i = 1; i <= rings; i++) {
    const r = (i / rings) * RIN;
    for (let j = 0; j < segs; j++) {
      const a = (j / segs) * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      pos.push(x, riceY(x, z), z);
      uv.push(0.5 + (x / RIN) * 0.47, 0.5 - (z / RIN) * 0.47);
    }
  }
  for (let j = 0; j < segs; j++) idx.push(0, 1 + ((j + 1) % segs), 1 + j);
  for (let i = 1; i < rings; i++) {
    const a0 = 1 + (i - 1) * segs, a1 = 1 + i * segs;
    for (let j = 0; j < segs; j++) {
      const j1 = (j + 1) % segs;
      idx.push(a0 + j, a0 + j1, a1 + j, a0 + j1, a1 + j1, a1 + j);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function muttonGeometry(s: number) {
  const geo = new THREE.IcosahedronGeometry(1, 14);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  const dark = new THREE.Color('#3b2112'), mid = new THREE.Color('#7f4f2a'), masala = new THREE.Color('#6a6a2a');
  const v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n1 = noise3(v.x * 1.7 + s, v.y * 1.7, v.z * 1.7);
    const n2 = noise3(v.x * 5 + s, v.y * 5, v.z * 5);
    const n3 = noise3(v.x * 14 + s, v.y * 14, v.z * 14);
    v.multiplyScalar(0.72 + 0.5 * n1 + 0.12 * n2 + 0.03 * n3);
    p.setXYZ(i, v.x, v.y, v.z);
    c.copy(dark).lerp(mid, clamp01(n2 * 1.3 - 0.1));
    if (n3 > 0.6) c.lerp(masala, 0.75);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

/* ---------- steam shader ---------- */
const steamVert = /* glsl */ `
  uniform float uTime; uniform float uSeed;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float h = uv.y;
    p.x += sin(h * 2.6 + uTime * 0.45 + uSeed * 4.0) * 0.22 * h * h;
    p.x += sin(h * 6.0 - uTime * 0.8 + uSeed) * 0.04 * h;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const steamFrag = /* glsl */ `
  uniform float uTime; uniform float uSeed; uniform float uAmt; uniform vec3 uColor;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
    return v;
  }
  void main() {
    vec2 uv = vUv;
    float t = uTime;
    // drifting, warped column
    float warp = fbm(vec2(uv.y * 1.4 - t * 0.16, uSeed * 7.0)) - 0.5;
    warp += (noise(vec2(uv.y * 4.0 - t * 0.5, uSeed * 3.0)) - 0.5) * 0.35;
    float x = uv.x - 0.5 + warp * 0.55 * uv.y;
    float width = mix(0.07, 0.36, pow(uv.y, 0.85));
    float column = 1.0 - smoothstep(0.0, width, abs(x));
    column *= column;
    // long vertical wisps rising
    float w1 = fbm(vec2(x * 7.0 + uSeed * 3.0, uv.y * 1.3 - t * 0.38));
    float w2 = fbm(vec2(x * 15.0 - uSeed, uv.y * 2.6 - t * 0.55));
    float wisps = smoothstep(0.42, 0.95, w1 * 0.7 + w2 * 0.45);
    float breathe = 0.65 + 0.35 * noise(vec2(t * 0.35, uSeed * 9.0));
    float a = column * wisps * breathe;
    a *= smoothstep(0.0, 0.16, uv.y) * (1.0 - smoothstep(0.35, 1.0, uv.y));
    gl_FragColor = vec4(uColor, a * uAmt);
  }
`;

/* ---------- main ---------- */
export async function mountTin(): Promise<TinHandle | null> {
  const heroEl = document.querySelector<HTMLElement>('[data-tin-anchor="hero"]');
  if (!heroEl) return null;
  const restEl = document.querySelector<HTMLElement>('[data-tin-anchor="rest"]');

  const canvas = document.createElement('canvas');
  canvas.className = 'tin-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch { return null; }

  let alive = true;
  const mobile = innerWidth < 901;
  const [emblem, riceImg] = await Promise.all([
    loadImage(emblemGold.src),
    loadImage('/3d/biryani-top.jpg'),
    document.fonts?.ready,
  ]);
  if (!alive) return null;

  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.035);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, CAM_Z);

  const key = new THREE.DirectionalLight('#ffe2b6', 2.1); key.position.set(-4, 7, 6); scene.add(key);
  const rim = new THREE.DirectionalLight('#ffc872', 3.2); rim.position.set(5, 4, -5); scene.add(rim);
  const rim2 = new THREE.DirectionalLight('#9fb4ff', 1.2); rim2.position.set(-6, 1, -4); scene.add(rim2);
  scene.add(new THREE.HemisphereLight('#f4e6cc', '#1a1208', 0.4));

  /* rig → tilt → spin */
  const rig = new THREE.Group();
  const tilt = new THREE.Group();
  const spin = new THREE.Group();
  rig.add(tilt); tilt.add(spin); scene.add(rig);

  // Tin body
  const side = sideTextures(emblem);
  const navyMat = new THREE.MeshPhysicalMaterial({ color: '#1c2868', metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.2 });
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map: side.map, metalnessMap: side.mr, roughnessMap: side.mr, metalness: 1, roughness: 1,
    clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.25,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.99, H, 160, 1, true), bodyMat);
  spin.add(body);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.985, R * 0.975, H, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: '#141c4a', metalness: 0.5, roughness: 0.4, side: THREE.BackSide }));
  spin.add(inner);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(R * 0.99, 96), navyMat);
  bottom.rotation.x = Math.PI / 2; bottom.position.y = -H / 2; spin.add(bottom);
  const rimTop = new THREE.Mesh(new THREE.TorusGeometry(R * 0.995, 0.03, 18, 180), navyMat);
  rimTop.rotation.x = Math.PI / 2; rimTop.position.y = H / 2; spin.add(rimTop);
  const bead = new THREE.Mesh(new THREE.TorusGeometry(R * 0.993, 0.016, 12, 180), navyMat);
  bead.rotation.x = Math.PI / 2; bead.position.y = -H / 2 + 0.05; spin.add(bead);
  const bead2 = bead.clone(); bead2.position.y = H / 2 - 0.08; spin.add(bead2);

  // Rice mound (real RNR photo as base texture)
  const riceTex = new THREE.Texture(riceImg);
  riceTex.colorSpace = THREE.SRGBColorSpace; riceTex.anisotropy = 8; riceTex.needsUpdate = true;
  const mound = new THREE.Mesh(moundGeometry(), new THREE.MeshStandardMaterial({
    map: riceTex, bumpMap: riceTex, bumpScale: 2.5, roughness: 0.85, color: '#b4ad9b',
  }));
  spin.add(mound);

  // Mutton pieces + bone
  const meatMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.45, envMapIntensity: 0.5 });
  const meats: THREE.Mesh[] = [];
  const meatSpots: [number, number, number, number, number][] = [
    // x, z, sx, sy, sz
    [-0.34, -0.22, 0.27, 0.15, 0.21],
    [0.02, -0.44, 0.23, 0.14, 0.18],
    [-0.12, 0.12, 0.24, 0.15, 0.2],
    [-0.5, 0.25, 0.18, 0.12, 0.16],
  ];
  meatSpots.forEach(([x, z, sx, sy, sz], i) => {
    const m = new THREE.Mesh(muttonGeometry(i * 3.7), meatMat);
    m.scale.set(sx, sy, sz);
    m.position.set(x, riceY(x, z) + sy * 0.25, z);
    m.rotation.set(rr(-0.4, 0.4), rr(0, Math.PI * 2), rr(-0.3, 0.3));
    spin.add(m); meats.push(m);
  });
  const boneMat = new THREE.MeshStandardMaterial({ color: '#d8c7a2', roughness: 0.55 });
  [[-0.3, -0.22, 0.9], [0.06, -0.42, -0.7]].forEach(([x, z, a]) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.28, 16), boneMat);
    b.position.set(x, riceY(x, z) + 0.11, z); b.rotation.set(0.3, 0, a); spin.add(b);
  });

  // Boiled egg
  const egg = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.MeshPhysicalMaterial({
    color: '#f5f1e8', roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.15, sheen: 0.4, sheenColor: new THREE.Color('#fff3da'),
  }));
  egg.scale.set(0.19, 0.17, 0.26);
  egg.position.set(0.4, riceY(0.4, 0.18) + 0.06, 0.18);
  egg.rotation.set(0.1, -0.7, 0.15);
  spin.add(egg);

  // 3D rice grains — coloured from the real photo
  const [sc, sg] = mkCanvas(256, 256);
  sg.drawImage(riceImg, 0, 0, 256, 256);
  const px = sg.getImageData(0, 0, 256, 256).data;
  const grainCount = mobile ? 2200 : 3600;
  const grainGeo = new THREE.CapsuleGeometry(0.019, 0.05, 3, 8);
  grainGeo.rotateZ(Math.PI / 2);
  const grainMat = new THREE.MeshPhysicalMaterial({ roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.5 });
  const grains = new THREE.InstancedMesh(grainGeo, grainMat, grainCount);
  const ray = new THREE.Raycaster();
  spin.updateMatrixWorld(true);
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  const down = new THREE.Vector3(0, -1, 0);
  let placed = 0, tries = 0;
  while (placed < grainCount && tries < grainCount * 4) {
    tries++;
    const r = RIN * 0.985 * Math.sqrt(rand()), a = rand() * Math.PI * 2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const u = 0.5 + (x / RIN) * 0.47, v = 0.5 + (z / RIN) * 0.47;
    const pi = (Math.floor(v * 255) * 256 + Math.floor(u * 255)) * 4;
    const cr = px[pi], cg = px[pi + 1], cb = px[pi + 2];
    // leave the real onions & mint of the photo visible
    if (cr - cg > 38 || cg - cr > 10 || cr < 95) continue;
    if (Math.hypot(x - 0.4, z - 0.18) < 0.2) continue; // under egg
    let y = riceY(x, z) + rr(0.004, 0.016);
    for (const m of meats) {
      if (Math.hypot(x - m.position.x, z - m.position.z) < m.scale.x * 1.1) {
        if (rand() < 0.88) { y = -1; break; }
        ray.set(new THREE.Vector3(x, 3, z).applyMatrix4(spin.matrixWorld), down.clone().transformDirection(spin.matrixWorld));
        const hit = ray.intersectObject(m)[0];
        if (hit) y = Math.max(y, spin.worldToLocal(hit.point.clone()).y + 0.006);
      }
    }
    if (y < 0) continue;
    tmp.position.set(x, y, z);
    tmp.rotation.set(rr(-0.35, 0.35), rand() * Math.PI * 2, rr(-0.25, 0.25), 'YXZ');
    const s = rr(0.85, 1.15); tmp.scale.set(s, rr(0.9, 1.1), s);
    tmp.updateMatrix();
    grains.setMatrixAt(placed, tmp.matrix);
    const j = rr(0.8, 1.0);
    col.setRGB(Math.min(1, (cr / 255) * j), Math.min(1, (cg / 255) * j), Math.min(1, (cb / 255) * j * 0.96), THREE.SRGBColorSpace);
    col.offsetHSL(0.012, 0.1, -0.03);
    if (rand() < 0.035) col.lerp(new THREE.Color('#d98f32'), 0.55); // saffron
    else if (rand() < 0.05) col.lerp(new THREE.Color('#4d4a1c'), 0.5); // masala
    grains.setColorAt(placed, col);
    placed++;
  }
  grains.count = placed;
  grains.instanceMatrix.needsUpdate = true;
  if (grains.instanceColor) grains.instanceColor.needsUpdate = true;
  spin.add(grains);

  // Lid (child of tilt so it can float independently of spin)
  const lid = new THREE.Group();
  const lidT = lidTextures(emblem);
  const lidH = 0.13;
  const lidTop = new THREE.Mesh(new THREE.CircleGeometry(R * 1.025, 128), new THREE.MeshPhysicalMaterial({
    map: lidT.map, metalnessMap: lidT.mr, roughnessMap: lidT.mr, metalness: 1, roughness: 1, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3,
  }));
  lidTop.rotation.x = -Math.PI / 2; lidTop.position.y = lidH / 2; lid.add(lidTop);
  const lidSide = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.025, R * 1.03, lidH, 160, 1, true), navyMat);
  lid.add(lidSide);
  const lidUnder = new THREE.Mesh(new THREE.CircleGeometry(R * 1.02, 96), new THREE.MeshStandardMaterial({ color: '#b9bccb', metalness: 0.9, roughness: 0.3 }));
  lidUnder.rotation.x = Math.PI / 2; lidUnder.position.y = -lidH / 2 + 0.01; lid.add(lidUnder);
  const lidRim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.025, 0.022, 14, 180), navyMat);
  lidRim.rotation.x = Math.PI / 2; lidRim.position.y = lidH / 2; lid.add(lidRim);
  const lidRim2 = lidRim.clone(); lidRim2.position.y = -lidH / 2; lid.add(lidRim2);
  tilt.add(lid);
  const LID_CLOSED = { x: 0, y: H / 2 + lidH / 2 - 0.03, z: 0, rx: 0, rz: 0 };
  const LID_OPEN = { x: 0.82, y: H / 2 + 0.3, z: -1.3, rx: 1.0, rz: -0.16 };

  // Contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.55 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -H / 2 - 0.01; tilt.add(shadow);

  // Steam: billboards in rig space so they always rise screen-up
  const steam = new THREE.Group();
  rig.add(steam);
  const steamMats: THREE.ShaderMaterial[] = [];
  const columns = [
    { x: -0.38, w: 1.4, h: 3.8, s: 0.13 },
    { x: 0.1, w: 1.7, h: 4.6, s: 0.61 },
    { x: 0.48, w: 1.2, h: 3.4, s: 0.93 },
    { x: -0.08, w: 2.6, h: 4.2, s: 0.37 },
    { x: 0.25, w: 2.0, h: 5.2, s: 0.77 },
  ];
  columns.forEach((c, i) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: steamVert, fragmentShader: steamFrag, transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uSeed: { value: c.s }, uAmt: { value: 0 }, uColor: { value: new THREE.Color('#fff8ec') } },
    });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(c.w, c.h, 1, 48), mat);
    pl.position.set(c.x, c.h / 2 + 0.05, 0.1 - i * 0.05);
    pl.renderOrder = 10 + i;
    steam.add(pl); steamMats.push(mat);
  });

  /* ---------- state & choreography ---------- */
  const st = { lid: 0, steam: 0, travel: 0, intro: 0 };
  const travel = { target: 0 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  const introTl = gsap.timeline({ delay: 0.35 })
    .to(st, { intro: 1, duration: 1.6, ease: 'expo.out' })
    .to(st, { lid: 1, duration: 1.8, ease: 'power3.inOut' }, 0.7)
    .to(st, { steam: 1, duration: 2.4, ease: 'power2.out' }, 1.3);

  const triggers: ScrollTrigger[] = [];
  if (restEl) {
    triggers.push(ScrollTrigger.create({
      trigger: restEl, start: 'top bottom', end: 'center center', scrub: true,
      onUpdate: (s) => { travel.target = s.progress; },
    }));
  }

  const onMove = (e: PointerEvent) => {
    mouse.tx = (e.clientX / innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / innerHeight - 0.5) * 2;
  };
  if (matchMedia('(hover: hover)').matches) window.addEventListener('pointermove', onMove, { passive: true });

  let vw = 0, vh = 0;
  const resize = () => {
    vw = document.documentElement.clientWidth; vh = innerHeight;
    renderer.setSize(vw, vh, false);
    canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
    camera.aspect = vw / vh; camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const visH = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z;
  const slot = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const wpp = visH / vh;
    return {
      x: (r.left + r.width / 2 - vw / 2) * wpp,
      y: -(r.top + r.height / 2 - vh / 2) * wpp,
      s: (Math.min(r.width, r.height * 1.05) * wpp) / 2 / 1.42,
      vis: r.bottom > -vh * 0.3 && r.top < vh * 1.3,
    };
  };

  document.body.appendChild(canvas);
  const clock = new THREE.Clock();
  let shown = false;

  const frame = () => {
    if (!alive || document.hidden) return;
    const t = clock.getElapsedTime();
    st.travel = lerp(st.travel, travel.target, 0.12);
    mouse.x = lerp(mouse.x, mouse.tx, 0.05); mouse.y = lerp(mouse.y, mouse.ty, 0.05);

    const a = slot(heroEl);
    const b = restEl ? slot(restEl) : a;
    const p = ease(st.travel);
    const inTransit = st.travel > 0.01 && st.travel < 0.99;
    if (!a.vis && !b.vis && !inTransit) { canvas.style.visibility = 'hidden'; return; }
    canvas.style.visibility = '';

    // arc between slots
    const arc = Math.sin(p * Math.PI);
    rig.position.set(lerp(a.x, b.x, p), lerp(a.y, b.y, p) + Math.sin(t * 1.1) * 0.04, arc * 1.2);
    const sc = lerp(a.s, b.s, p) * lerp(0.82, 1, ease(st.intro));
    rig.scale.setScalar(sc);
    rig.position.y -= (1 - ease(st.intro)) * 0.6 * sc;

    tilt.rotation.x = lerp(0.5, 0.42, p) - arc * 0.32 + mouse.y * 0.06;
    tilt.rotation.z = arc * -0.12 + mouse.x * -0.03;
    spin.rotation.y = Math.PI + p * Math.PI * 1.25 + t * 0.06 + mouse.x * 0.18 - 0.35;

    // lid: lifts in hero, sails away while travelling
    const l = ease(st.lid);
    lid.position.set(
      lerp(LID_CLOSED.x, LID_OPEN.x, l) + p * 2.2,
      lerp(LID_CLOSED.y, LID_OPEN.y, l) + Math.sin(t * 0.9 + 1) * 0.05 * l + p * 3.5,
      lerp(LID_CLOSED.z, LID_OPEN.z, l),
    );
    lid.rotation.set(lerp(LID_CLOSED.rx, LID_OPEN.rx, l) + p * 0.6, t * 0.05 * l, lerp(LID_CLOSED.rz, LID_OPEN.rz, l) - p * 0.4);

    // steam sits on the rice top, in screen-up direction
    const topLocal = new THREE.Vector3(0, H / 2 + 0.12, 0).applyEuler(tilt.rotation);
    steam.position.copy(topLocal);
    steamMats.forEach((m) => { m.uniforms.uTime.value = t; m.uniforms.uAmt.value = st.steam * (1 - arc * 0.35) * (mobile ? 0.55 : 0.95); });

    renderer.render(scene, camera);
    if (!shown) { shown = true; document.documentElement.classList.add('tin-on'); }
  };
  gsap.ticker.add(frame);

  return {
    destroy() {
      alive = false;
      gsap.ticker.remove(frame);
      introTl.kill();
      triggers.forEach((s) => s.kill());
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.classList.remove('tin-on');
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mm) => {
          Object.values(mm).forEach((v) => { if (v instanceof THREE.Texture) v.dispose(); });
          mm.dispose();
        });
      });
      envRT.dispose(); pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
