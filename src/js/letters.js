// Devět písmen MAKEWORKS jako devět funkčních strojů.
// Každé písmeno se vejde do boxu 3 × 4 (x −1.5…1.5, y −2…2) a stojí na stěně z = 0.
// build(ctx) vrací { group, update(t, dt, energy) }.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const TILES = {
  M: '#e5432a', A: '#b9a5e6', K: '#c6ccca', E: '#1c7a58',
  W: '#2447dc', O: '#1a1b1f', R: '#f5bd16', K2: '#f3c3cf', S: '#1d1850',
  DOT: '#f1f2ef',
};

const TAU = Math.PI * 2;
const std = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, metalness: 0, ...o });
const chrome = () => std('#e9ebee', { metalness: 1, roughness: 0.16 });
const steel = (c = '#8b8f96') => std(c, { metalness: 1, roughness: 0.34 });

function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
// válec s osou k divákovi
const disc = (r, d, seg = 64) => new THREE.CylinderGeometry(r, r, d, seg).rotateX(Math.PI / 2);

function shapeOf(points, holes = []) {
  const s = new THREE.Shape(points.map(p => new THREE.Vector2(...p)));
  holes.forEach(h => s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p)))));
  return s;
}
const extrude = (shape, depth, bevel = 0.05) => new THREE.ExtrudeGeometry(shape, {
  depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
  bevelOffset: -bevel, bevelSegments: 5, curveSegments: 48,
}).translate(0, 0, bevel);

function canvasTex(w, h, draw, repeatY = false) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeatY) t.wrapT = THREE.RepeatWrapping;
  return t;
}

// tah písmene mezi dvěma body: skupina, jejíž osa y vede z a do b
function stroke(parent, a, b, z = 0) {
  const g = new THREE.Group();
  g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z);
  g.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2;
  parent.add(g);
  return { g, len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
}

/* ---------- M: běžící film ---------- */
function M({ images }) {
  const group = new THREE.Group();
  const frames = 4, FW = 256, FH = 224;
  const tex = canvasTex(FW, FH * frames, (c, w, h) => {
    c.fillStyle = '#16100f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < frames; i++) {
      const img = images.film[i % images.film.length], y = i * FH;
      const dw = w - 84, dh = FH - 18, k = Math.max(dw / img.width, dh / img.height);
      c.save(); c.beginPath(); c.roundRect(42, y + 9, dw, dh, 10); c.clip();
      c.drawImage(img, 42 + (dw - img.width * k) / 2, y + 9 + (dh - img.height * k) / 2, img.width * k, img.height * k);
      c.restore();
      c.fillStyle = TILES.M;
      for (let p = 0; p < 4; p++) for (const x of [11, w - 29]) {
        c.beginPath(); c.roundRect(x, y + 14 + p * 56, 18, 30, 5); c.fill();
      }
    }
  }, true);
  const pts = [[-1.14, -1.62], [-1.14, 1.62], [0, -0.45], [1.14, 1.62], [1.14, -1.62]];
  const strips = [];
  for (let i = 0; i < 4; i++) {
    const { g, len } = stroke(group, pts[i], pts[i + 1], i % 2 ? 0.42 : 0.3);
    const t = tex.clone();
    t.repeat.set(1, len / (0.6 * (FH * frames / FW)));
    add(g, new THREE.BoxGeometry(0.6, len, 0.03), std('#ffffff', { map: t, roughness: 0.25, clearcoat: 0.6 }));
    strips.push(t);
  }
  const reelShape = new THREE.Shape().absarc(0, 0, 0.36, 0, TAU);
  for (let k = 0; k < 5; k++) {
    const a = k * TAU / 5;
    reelShape.holes.push(new THREE.Path().absarc(Math.cos(a) * 0.215, Math.sin(a) * 0.215, 0.082, 0, TAU));
  }
  const reelGeo = extrude(reelShape, 0.1, 0.02), hub = disc(0.07, 0.62), axle = disc(0.12, 0.5);
  const cm = chrome(), body = std(TILES.M, { clearcoat: 0.4 });
  const reels = pts.map(([x, y]) => {
    add(group, axle, body, x, y, 0.25);
    const r = add(group, reelGeo, cm, x, y, 0.5);
    add(group, hub, body, x, y, 0.36);
    return r;
  });
  return {
    group,
    update(t, dt, e) {
      const v = dt * (0.22 + e * 0.9);
      strips.forEach(s => { s.offset.y = (s.offset.y - v * 0.5) % 1; });
      reels.forEach((r, i) => { r.rotation.z += v * 3.2 * (i % 2 ? 1 : -1); });
    },
  };
}

/* ---------- A: hodinový strojek, který jede sám ---------- */
function gearShape(r, teeth, depth, hole) {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = i * TAU / teeth, st = TAU / teeth;
    [[0, r - depth], [0.22, r - depth], [0.34, r], [0.62, r], [0.74, r - depth]].forEach(([k, rr], j) => {
      const x = Math.cos(a + st * k) * rr, y = Math.sin(a + st * k) * rr;
      i || j ? s.lineTo(x, y) : s.moveTo(x, y);
    });
  }
  s.closePath();
  if (hole) for (let k = 0; k < 5; k++) {
    const a = k * TAU / 5;
    s.holes.push(new THREE.Path().absarc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.17, 0, TAU));
  }
  return s;
}
function A() {
  const group = new THREE.Group();
  const body = std('#a994df', { roughness: 0.35, clearcoat: 0.5 });
  const s = shapeOf(
    [[-1.48, -1.95], [-0.84, -1.95], [-0.6, -1.12], [0.6, -1.12], [0.84, -1.95], [1.48, -1.95], [0.38, 1.95], [-0.38, 1.95]],
    [[[-0.43, -0.55], [0, 1.02], [0.43, -0.55]]],
  );
  add(group, extrude(s, 0.42, 0.07), body);
  const brass = std('#e8b65a', { metalness: 1, roughness: 0.26 });
  const g1 = add(group, extrude(gearShape(0.5, 18, 0.09, true), 0.12, 0.015), brass, -0.3, -0.84, 0.44);
  const g2 = add(group, extrude(gearShape(0.3, 11, 0.09, false), 0.12, 0.015), chrome(), 0.4, -0.7, 0.46);
  add(group, disc(0.07, 0.24), chrome(), -0.3, -0.84, 0.54);
  add(group, disc(0.06, 0.24), brass, 0.4, -0.7, 0.54);
  const arm = new THREE.Group();
  arm.position.set(0, 1.5, 0.78);
  group.add(arm);
  add(group, disc(0.13, 0.5), chrome(), 0, 1.5, 0.6);
  add(arm, new THREE.CylinderGeometry(0.03, 0.03, 2.7, 16), chrome(), 0, -1.35, 0);
  add(arm, new THREE.SphereGeometry(0.34, 48, 32), std('#e5432a', { roughness: 0.18, clearcoat: 1 }), 0, -2.65, 0);
  let phase = 0;
  return {
    group,
    update(t, dt, e) {
      phase += dt * (1.9 + e * 2.6);
      const swing = Math.sin(phase);
      arm.rotation.z = swing * 0.36;
      // krokové kolo: skočí o zub při každém kyvu
      const step = Math.floor(phase / Math.PI), f = Math.min(1, ((phase / Math.PI) % 1) * 5);
      const a = (step + 1 - (1 - f) ** 3) * (TAU / 18);
      g1.rotation.z = -a;
      g2.rotation.z = a * 18 / 11 + 0.2;
    },
  };
}

/* ---------- K: klávesnice ---------- */
function K() {
  const group = new THREE.Group();
  const rows = ['X...X', 'X..X.', 'X.X..', 'XX...', 'X.X..', 'X..X.', 'X...X'];
  const legends = ['esc', '{', '}', '<', '/>', ';', '( )', '=>', '&&', '#', 'K', '[ ]', '++', '↵'];
  const P = 0.565;
  const cap = new THREE.BufferGeometry().copy(box(0.52, 0.52, 0.36, 0.09));
  const p = cap.attributes.position;
  for (let i = 0; i < p.count; i++) { // zúžení nahoru a miskovitý vršek
    const z = p.getZ(i) + 0.18, k = 1 - z * 0.62;
    const x = p.getX(i) * k, y = p.getY(i) * k;
    p.setXYZ(i, x, y, z > 0.3 ? z - 0.03 + (x * x + y * y) * 0.5 : z);
  }
  cap.computeVertexNormals();
  const light = std('#dfe3e1', { roughness: 0.5 }), dark = std('#5e6764', { roughness: 0.5 }), hot = std('#ff5a1f', { roughness: 0.45 });
  const plateMat = std('#aab2af', { roughness: 0.4 }), keys = [];
  const plate = box(0.6, 0.6, 0.12, 0.05);
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch !== 'X') return;
    const n = keys.length, x = (c - 2) * P, y = (3 - r) * P;
    add(group, plate, plateMat, x, y, 0.06);
    const mat = n === 0 || n === 13 ? hot : n % 4 === 3 ? dark : light;
    const k = add(group, cap, mat, x, y, 0.24);
    const tex = canvasTex(128, 128, ctx => {
      ctx.fillStyle = mat === light ? '#23302b' : '#fff';
      ctx.font = '600 50px "Mona Sans Variable", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(legends[n], 64, 66);
    });
    const l = add(k, new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), 0, 0, 0.375);
    l.castShadow = l.receiveShadow = false;
    keys.push({ k, down: 0, n });
  }));
  let next = 0.5, cursor = 0;
  return {
    group,
    update(t, dt, e) {
      next -= dt * (1 + e * 3);
      if (next < 0) {
        cursor = (cursor + 1 + Math.floor(Math.random() * 6)) % keys.length;
        keys[cursor].down = 1;
        next = 0.1 + Math.random() * 0.22;
      }
      for (const key of keys) {
        key.down = Math.max(0, key.down - dt * 4.5);
        key.k.position.z = 0.24 - Math.sin(Math.min(1, key.down) * Math.PI) * 0.15;
      }
    },
  };
}

/* ---------- E: serverový rack ---------- */
function E() {
  const group = new THREE.Group();
  const body = std('#176b4c', { roughness: 0.4, clearcoat: 0.3 }), face = std('#0f3d2d', { roughness: 0.5 });
  add(group, box(0.92, 3.9, 0.62, 0.08), body, -0.9, 0, 0.31);
  const fans = [], blade = shapeOf([[0.06, -0.03], [0.3, -0.13], [0.33, 0.02], [0.08, 0.07]]);
  const bladeGeo = extrude(blade, 0.04, 0.008), cm = chrome(), black = std('#0a1f18', { roughness: 0.8 });
  for (const y of [-1.27, 0, 1.27]) {
    add(group, disc(0.38, 0.04), black, -0.9, y, 0.61);
    add(group, new THREE.TorusGeometry(0.38, 0.03, 16, 64), cm, -0.9, y, 0.63);
    const f = new THREE.Group();
    f.position.set(-0.9, y, 0.65);
    for (let i = 0; i < 7; i++) add(f, bladeGeo, cm).rotation.z = i * TAU / 7;
    add(f, disc(0.09, 0.1), body, 0, 0, 0.02);
    group.add(f); fans.push(f);
  }
  const drawers = [], leds = [], ledGeo = disc(0.034, 0.03, 16), slot = box(0.055, 0.42, 0.03, 0.012);
  [[1.45, 1.85], [0, 1.5], [-1.45, 1.85]].forEach(([y, w], i) => {
    const d = new THREE.Group();
    d.position.set(-0.45, y, 0);
    add(d, box(w, 0.92, 0.5, 0.06), body, w / 2, 0, 0.27);
    add(d, box(w - 0.16, 0.74, 0.06, 0.03), face, w / 2, 0, 0.52);
    const n = Math.floor((w - 0.85) / 0.115);
    for (let s = 0; s < n; s++) add(d, slot, cm, 0.3 + s * 0.115, 0, 0.56);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const m = new THREE.MeshBasicMaterial({ color: '#9dff6b', toneMapped: false });
      const l = add(d, ledGeo, m, w - 0.42 + c * 0.11, 0.18 - r * 0.18, 0.56);
      l.castShadow = false;
      leds.push({ m, s: 1.5 + Math.random() * 6, o: Math.random() * 9, warn: r === 2 && c === 2 });
    }
    group.add(d); drawers.push(d);
  });
  const on = new THREE.Color('#a8ff74'), off = new THREE.Color('#1c4a35'), amber = new THREE.Color('#ffb02e');
  let ph = 0; // fáze se sčítá; t * (1 + e) by po delším běhu při každé změně e přeskakovalo
  return {
    group,
    update(t, dt, e) {
      fans.forEach((f, i) => { f.rotation.z -= dt * (3 + i + e * 12); });
      drawers.forEach((d, i) => { d.position.x = -0.45 + Math.max(0, Math.sin(t * 0.7 + i * 2.1)) ** 3 * 0.12; });
      ph += dt * (1 + e);
      leds.forEach(l => l.m.color.copy(Math.sin(ph * l.s + l.o) > -0.2 ? (l.warn ? amber : on) : off));
    },
  };
}

/* ---------- W: rolující weby ---------- */
function W({ images }) {
  const group = new THREE.Group();
  const pts = [[-1.22, 1.72], [-0.66, -1.68], [0, 1.0], [0.66, -1.68], [1.22, 1.72]];
  const frame = std('#3a5cf0', { roughness: 0.3, clearcoat: 0.6 });
  const screens = [];
  for (let i = 0; i < 4; i++) {
    const { g, len } = stroke(group, pts[i], pts[i + 1], i % 2 ? 0.42 : 0.18);
    if (i % 2 === 0) g.rotation.z += Math.PI; // stránka vždy hlavou nahoru
    const H = len + 0.34, w = 0.54;
    add(g, box(w, H, 0.18, 0.08), frame);
    const t = new THREE.Texture(images.pages[i]);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true;
    const sw = w - 0.1, sh = H - 0.12;
    t.repeat.set(1, (sh / sw) * (images.pages[i].width / images.pages[i].height));
    const scr = add(g, new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: t, color: '#e4e4e4' }), 0, 0, 0.0915);
    scr.castShadow = false;
    screens.push({ t, g, dir: i % 2 ? 1 : -1, z: g.position.z });
  }
  return {
    group,
    update(t, dt, e) {
      screens.forEach((s, i) => {
        s.t.offset.y = (s.t.offset.y - dt * (0.022 + e * 0.1) * s.dir) % 1;
        s.g.position.z = s.z + Math.sin(t * 0.9 + i * 1.4) * 0.04;
      });
    },
  };
}

/* ---------- O: objektiv s clonou ---------- */
function O({ images }) {
  const group = new THREE.Group();
  const black = std('#24262b', { roughness: 0.45, clearcoat: 0.3 }), satin = std('#33363d', { metalness: 0.7, roughness: 0.38 });
  const lathe = (pts, mat) => add(group, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 128).rotateX(Math.PI / 2), mat);
  lathe([[1.0, 0.02], [1.47, 0.02], [1.47, 0.3], [1.43, 0.34], [1.0, 0.34]], satin);
  lathe([[0.98, 0.7], [1.0, 0.98], [1.06, 1.02], [1.24, 1.02], [1.29, 0.97], [1.29, 0.3]], black);
  // vnitřní vroubky tubusu
  for (let i = 0; i < 5; i++) add(group, new THREE.TorusGeometry(1.0 - i * 0.012, 0.022, 12, 128), black, 0, 0, 0.92 - i * 0.07);
  add(group, new THREE.TorusGeometry(1.27, 0.018, 12, 128), std('#e5432a', { roughness: 0.3 }), 0, 0, 0.4);
  // zaostřovací prstenec s vroubkováním
  const ring = new THREE.Group();
  const N = 72, ribs = new THREE.InstancedMesh(box(0.062, 0.1, 0.34, 0.02), satin, N), m4 = new THREE.Matrix4();
  for (let i = 0; i < N; i++) {
    const a = i * TAU / N;
    m4.makeRotationZ(a).setPosition(-Math.sin(a) * 1.36, Math.cos(a) * 1.36, 0.62);
    ribs.setMatrixAt(i, m4);
  }
  ribs.castShadow = ribs.receiveShadow = true;
  ring.add(ribs); group.add(ring);
  // fotografie na „snímači“
  const photo = new THREE.Texture(images.photo);
  photo.colorSpace = THREE.SRGBColorSpace; photo.needsUpdate = true;
  const ar = images.photo.width / images.photo.height;
  photo.repeat.set(1 / ar, 1); photo.offset.set((1 - 1 / ar) / 2, 0);
  const pic = add(group, new THREE.CircleGeometry(1.0, 96), new THREE.MeshBasicMaterial({ map: photo }), 0, 0, 0.3);
  pic.castShadow = false;
  images.lens.addEventListener('playing', () => {
    const v = new THREE.VideoTexture(images.lens), a = images.lens.videoWidth / images.lens.videoHeight;
    v.colorSpace = THREE.SRGBColorSpace;
    v.repeat.set(1 / a, 1); v.offset.set((1 - 1 / a) / 2, 0);
    pic.material.map = v;
  }, { once: true });
  // clona: 9 lamel přepočítávaných každý snímek
  const B = 9, SEG = 8, R = 1.02;
  const pos = new Float32Array(B * SEG * 9), irisGeo = new THREE.BufferGeometry();
  irisGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  irisGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length), 3));
  add(group, irisGeo, std('#4b4e57', { metalness: 0.85, roughness: 0.36, side: THREE.DoubleSide }), 0, 0, 0.36).frustumCulled = false;
  const hit = (ax, ay, dx, dy) => { // průsečík paprsku s kružnicí R
    const b = ax * dx + ay * dy, c = ax * ax + ay * ay - R * R, k = -b + Math.sqrt(b * b - c);
    return [ax + dx * k, ay + dy * k];
  };
  const nrm = irisGeo.attributes.normal.array;
  function iris(h) {
    const twist = (1 - h) * 1.5, V = [];
    for (let i = 0; i < B; i++) { const a = twist + i * TAU / B; V.push([Math.cos(a) * h, Math.sin(a) * h]); }
    let o = 0;
    for (let i = 0; i < B; i++) {
      const v0 = V[i], v1 = V[(i + 1) % B], prev = V[(i + B - 1) % B];
      const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
      const p0 = hit(...v0, ...dir(prev, v0)), p1 = hit(...v1, ...dir(v0, v1));
      const a0 = Math.atan2(p0[1], p0[0]); let a1 = Math.atan2(p1[1], p1[0]);
      while (a1 < a0) a1 += TAU;
      const poly = [v0];
      for (let s = 0; s < SEG; s++) { const a = a0 + (a1 - a0) * s / (SEG - 1); poly.push([Math.cos(a) * R, Math.sin(a) * R]); }
      poly.push(v1);
      const mid = i * TAU / B + twist, nx = Math.cos(mid + 1.2) * 0.32, ny = Math.sin(mid + 1.2) * 0.32, nz = Math.sqrt(1 - nx * nx - ny * ny);
      for (let s = 0; s < SEG; s++) for (const q of [poly[0], poly[s + 1], poly[s + 2]]) {
        pos[o] = q[0]; pos[o + 1] = q[1]; pos[o + 2] = 0;
        nrm[o] = nx; nrm[o + 1] = ny; nrm[o + 2] = nz; o += 3;
      }
    }
    irisGeo.attributes.position.needsUpdate = irisGeo.attributes.normal.needsUpdate = true;
  }
  // přední čočka: jen odlesky, sčítají se s obrazem
  const cap = new THREE.SphereGeometry(1.9, 96, 32, 0, TAU, 0, Math.asin(1 / 1.9)).rotateX(Math.PI / 2);
  const glass = add(group, cap, std('#000', {
    roughness: 0.02, clearcoat: 1, iridescence: 0.45, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }), 0, 0, 0.9 - Math.sqrt(1.9 * 1.9 - 1));
  glass.castShadow = glass.receiveShadow = false;
  let ph = 0;
  return {
    group,
    update(t, dt, e) {
      ph += dt * (0.75 + e * 1.8);
      const s = 0.5 - 0.5 * Math.cos(ph);
      iris(0.2 + 0.72 * (s * s * (3 - 2 * s)));
      ring.rotation.z = Math.sin(ph * 0.5) * 0.7;
    },
  };
}

/* ---------- R: tiskový stroj ---------- */
function R() {
  const group = new THREE.Group();
  const body = std('#f2b90f', { roughness: 0.34, clearcoat: 0.5 });
  const s = new THREE.Shape();
  s.moveTo(-1.42, -1.95); s.lineTo(-0.72, -1.95); s.lineTo(-0.72, -0.3); s.lineTo(0.2, -0.3);
  s.absarc(0.24, 0.82, 1.13, -Math.PI / 2, Math.PI / 2);
  s.lineTo(-1.42, 1.95); s.closePath();
  s.holes.push(new THREE.Path().absarc(0.2, 0.82, 0.66, 0, TAU));
  add(group, extrude(s, 0.62, 0.08), body);
  // potištěný papír = noha písmene
  const sheet = canvasTex(512, 1024, (c, w, h) => {
    c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h);
    const ink = ['#00a5d9', '#e4007f', '#ffe100', '#1b1a1c'];
    ink.forEach((k, i) => { c.fillStyle = k; c.fillRect(48 + i * 106, 40, 98, 98); });
    c.globalCompositeOperation = 'multiply';
    [[180, 330, ink[0]], [330, 330, ink[1]], [255, 455, ink[2]]].forEach(([x, y, k]) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, 130, 0, TAU); c.fill(); });
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#1b1a1c'; c.font = '800 200px "Mona Sans Variable", sans-serif'; c.textAlign = 'center';
    c.fillText('Aa', w / 2, 790);
    for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(27,26,28,${(i + 1) / 12})`; c.fillRect(48 + i * 35, 860, 34, 56); }
    c.strokeStyle = '#1b1a1c'; c.lineWidth = 4; c.beginPath(); c.arc(w / 2, 968, 20, 0, TAU); c.moveTo(w / 2 - 34, 968); c.lineTo(w / 2 + 34, 968); c.moveTo(w / 2, 934); c.lineTo(w / 2, 1002); c.stroke();
  }, true);
  const { g, len } = stroke(group, [1.1, -1.72], [0.12, 0.5], 0.42);
  sheet.repeat.set(1, len / (0.78 * 2));
  const paper = new THREE.PlaneGeometry(0.78, len, 1, 40), pp = paper.attributes.position;
  for (let i = 0; i < pp.count; i++) { const k = 0.5 - pp.getY(i) / len; pp.setZ(i, k * k * 0.42 + Math.sin(k * 5) * 0.04 + 0.26); }
  paper.computeVertexNormals();
  add(g, paper, std('#ffffff', { map: sheet, roughness: 0.7, side: THREE.DoubleSide }));
  // válec v oku písmene
  const roll = new THREE.Group();
  roll.position.set(0.2, 0.82, 0);
  add(roll, disc(0.6, 0.86, 96), std('#fbfaf6', { roughness: 0.8 }), 0, 0, 0.43);
  for (let i = 1; i < 9; i++) add(roll, new THREE.TorusGeometry(0.2 + i * 0.048, 0.006, 6, 96), std('#cfccc2'), 0, 0, 0.862);
  add(roll, disc(0.2, 0.92), chrome(), 0, 0, 0.47);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3; add(roll, disc(0.045, 0.06, 24), std('#1b1a1c'), Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.92); }
  group.add(roll);
  const inks = ['#00a5d9', '#e4007f', '#ffe100', '#1b1a1c'].map((c, i) => add(group, disc(0.15, 0.4, 48), std(c, { roughness: 0.2, clearcoat: 1 }), -1.07, 1.35 - i * 0.44, 0.6));
  let ph = 0;
  return {
    group,
    update(t, dt, e) {
      const v = dt * (0.35 + e * 1.3);
      roll.rotation.z -= v * 1.4;
      sheet.offset.y = (sheet.offset.y + v * 0.35) % 1;
      ph += dt * 2.2 * (1 + e);
      inks.forEach((k, i) => { k.position.z = 0.6 + Math.sin(ph - i * 0.9) * 0.08; });
    },
  };
}

/* ---------- K: tři barevné vrstvy, které se skládají ---------- */
function K2() {
  const group = new THREE.Group();
  const s = shapeOf([[-1.4, -1.95], [-0.72, -1.95], [-0.72, -0.72], [-0.36, -0.3], [0.62, -1.95], [1.45, -1.95], [0.12, 0.26], [1.4, 1.95], [0.54, 1.95], [-0.72, 0.28], [-0.72, 1.95], [-1.4, 1.95]]);
  const geo = extrude(s, 0.16, 0.04);
  const layers = ['#27c4f0', '#ff4fa8', '#ffe03a'].map((c, i) => {
    const g = new THREE.Group();
    const tint = add(g, geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.MultiplyBlending, premultipliedAlpha: true, depthWrite: false, toneMapped: false }));
    const gloss = add(g, geo, std('#000', { roughness: 0.06, clearcoat: 1, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    tint.castShadow = gloss.castShadow = tint.receiveShadow = gloss.receiveShadow = false;
    tint.renderOrder = i * 2; gloss.renderOrder = i * 2 + 1;
    group.add(g);
    return g;
  });
  let ph = 1.2;
  return {
    group,
    update(t, dt, e) {
      ph += dt * (0.8 + e * 1.6);
      const k = 0.5 + 0.5 * Math.sin(ph);
      layers.forEach((g, i) => {
        const a = i * TAU / 3 + 0.5 + ph * 0.12;
        g.position.set(Math.cos(a) * 0.24 * k, Math.sin(a) * 0.24 * k, 0.12 + i * (0.12 + 0.3 * k));
      });
    },
  };
}

/* ---------- S: planety na dráze ---------- */
function S({ images }) {
  const group = new THREE.Group();
  const v = (x, y) => new THREE.Vector3(x, y, 0);
  const curve = new THREE.CatmullRomCurve3([
    v(1.12, 1.02), v(0.82, 1.5), v(0.1, 1.66), v(-0.72, 1.44), v(-1.06, 0.92), v(-0.78, 0.36), v(0, 0.02),
    v(0.78, -0.34), v(1.08, -0.94), v(0.74, -1.46), v(-0.06, -1.66), v(-0.82, -1.48), v(-1.14, -0.98),
  ], false, 'centripetal');
  // žlab: profil „U“ vytažený po křivce S (rovinná křivka, stálý rám bez kroucení)
  const L = 220, prof = [[-0.36, 0.02], [-0.36, 0.42], [-0.29, 0.46], [-0.26, 0.4], [-0.2, 0.24], [0, 0.17], [0.2, 0.24], [0.26, 0.4], [0.29, 0.46], [0.36, 0.42], [0.36, 0.02]];
  const pos = [], idx = [], P = prof.length;
  for (let i = 0; i <= L; i++) {
    const p = curve.getPointAt(i / L), t = curve.getTangentAt(i / L);
    for (const [n, z] of prof) pos.push(p.x - t.y * n, p.y + t.x * n, z);
    if (i < L) for (let j = 0; j < P - 1; j++) { const a = i * P + j; idx.push(a, a + P, a + 1, a + 1, a + P, a + P + 1); }
  }
  const trough = new THREE.BufferGeometry();
  trough.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  trough.setIndex(idx); trough.computeVertexNormals();
  add(group, trough, std('#4a3fb8', { roughness: 0.28, clearcoat: 0.8, side: THREE.DoubleSide }));
  const railPts = n => Array.from({ length: 121 }, (_, i) => { const p = curve.getPointAt(i / 120), t = curve.getTangentAt(i / 120); return new THREE.Vector3(p.x - t.y * n, p.y + t.x * n, 0.47); });
  for (const n of [-0.325, 0.325]) add(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts(n)), 240, 0.028, 10), chrome());
  const geo = new THREE.SphereGeometry(1, 48, 32), balls = [];
  images.planets.forEach((img, i) => {
    const map = new THREE.Texture(img); map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true;
    const r = [0.27, 0.19, 0.24, 0.2, 0.28, 0.25][i % 6];
    const b = add(group, geo, std('#fff', { map, roughness: 0.6, emissive: '#fff', emissiveMap: map, emissiveIntensity: 0.18 }));
    b.scale.setScalar(r);
    if (i === 5) { // Saturn dostane prstence
      const ring = add(b, new THREE.RingGeometry(1.25, 1.75, 64), std('#e3cfa0', { side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
      ring.rotation.set(1.15, 0.35, 0);
      b.scale.setScalar(0.19);
    }
    balls.push({ b, r, o: i / images.planets.length });
  });
  const sun = add(group, geo, std('#ff9a1f', { emissive: '#ff9f1a', emissiveIntensity: 0.75, roughness: 0.5 }));
  sun.scale.setScalar(0.26); sun.castShadow = false;
  balls.push({ b: sun, r: 0.26, o: 0 });
  balls.forEach((x, i) => { x.o = i / balls.length; });
  let ph = 0; const axis = new THREE.Vector3(), p = new THREE.Vector3(), tan = new THREE.Vector3(), q = new THREE.Quaternion();
  return {
    group,
    update(t, dt, e) {
      const v = dt * (0.035 + e * 0.13);
      ph += v;
      for (const x of balls) {
        const u = (x.o + ph) % 1;
        curve.getPointAt(u, p); curve.getTangentAt(u, tan);
        const edge = Math.min(1, Math.min(u, 1 - u) * 22);
        x.b.position.set(p.x, p.y, 0.19 + x.r * edge);
        x.b.scale.setScalar((x.b.children.length ? 0.19 : x.r) * Math.max(0.001, edge));
        axis.set(-tan.y, tan.x, 0);
        x.b.quaternion.premultiply(q.setFromAxisAngle(axis, v * 7 / x.r));
      }
    },
  };
}

export const LETTERS = [['M', M], ['A', A], ['K', K], ['E', E], ['W', W], ['O', O], ['R', R], ['K2', K2], ['S', S]];
