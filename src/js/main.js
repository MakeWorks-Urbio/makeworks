import * as THREE from 'three';
import { LETTERS, TILES } from './letters.js';
import { frameTime, nextStop, spring, stateAt, tuneRatio } from './scroll.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const root = document.documentElement;
const touch = matchMedia('(pointer: coarse)').matches;
const mac = /Mac/.test(navigator.platform);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- vypínač strojů ---------- */
const power = $('#power');
let running = !reduced.matches;
const showPower = () => {
  power.classList.toggle('off', !running);
  power.title = running ? power.dataset.pause : power.dataset.play;
  power.setAttribute('aria-label', power.title);
};
power.addEventListener('click', () => { running = !running; showPower(); });
showPower();

/* ---------- živé spuštění projektu přímo ve stránce ---------- */
$$('[data-live]').forEach(btn => btn.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = btn.dataset.live; f.title = btn.dataset.title; f.allow = 'fullscreen';
  const stage = btn.closest('.stage'), close = $('.close', stage);
  stage.append(f);
  stage.classList.add('live');
  stage.scrollIntoView();
  close.hidden = false;
  close.onclick = () => { f.remove(); stage.classList.remove('live'); close.hidden = true; btn.focus(); };
  f.focus({ preventScroll: true });
}));

/* ---------- video v závěru jen když je vidět ---------- */
const film = $('#film');
if (film) new IntersectionObserver(([e]) => { e.isIntersecting && running ? film.play().catch(() => {}) : film.pause(); }).observe(film);

const base = root.dataset.base;
const once = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Nenačteno: ' + src)); i.src = base + src; });
const pause = ms => new Promise(r => setTimeout(r, ms));
const load = src => once(src).catch(() => pause(600).then(() => once(src))).catch(() => pause(2000).then(() => once(src)));
const all = list => Promise.all(list.map(load));

async function start() {
  const [film, pages, planets, photo] = await Promise.all([
    all(['img/tex/film0.webp', 'img/tex/film1.webp', 'img/tex/film2.webp', 'img/tex/film3.webp']),
    all(['img/tex/page0.webp', 'img/tex/page1.webp', 'img/tex/page2.webp', 'img/tex/page3.webp']),
    all(['earth_day', 'mars', 'jupiter', 'neptune', 'venus_surface', 'saturn'].map(p => `img/tex/${p}.webp`)),
    load('img/tex/film0.webp'),
    document.fonts.load('600 50px "Mona Sans Variable"'),
  ]);
  const lens = document.createElement('video'); // les v objektivu, bez něj zůstane fotka
  Object.assign(lens, { src: base + 'img/lens.mp4', muted: true, loop: true, playsInline: true, preload: 'none' });
  const images = { film, pages, planets, photo, lens };

  await window.introDone; // sestavení scény na chvíli zabere procesor, animace loga by se trhala
  const canvas = $('#scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.autoClear = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(TILES.DOT);
  const H = 10, FOV = 24, DIST = H / 2 / Math.tan(FOV * Math.PI / 360);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camera.position.z = DIST;

  // ateliér: šedá místnost se softboxy, slouží jen pro odlesky
  const studio = new THREE.Scene();
  studio.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.42, 0.42, 0.44), side: THREE.BackSide })));
  const soft = (x, y, z, w, h, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
  };
  soft(-7, 5, 5, 4, 8, 7); soft(8, 2, 4, 1.4, 11, 6); soft(0, 9, 3, 10, 3, 4); soft(2, -8, 6, 8, 1.2, 2.2);
  soft(-1.5, 2.6, 9.5, 11, 6.5, 1.9); soft(3, -4, 9, 7, 2, 0.8); // čelní panely, aby se kov díval do světla
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, 0.02).texture;
  scene.environmentIntensity = 0.55;

  const sun = new THREE.DirectionalLight('#fff', 2.1);
  sun.position.set(-7, 9, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(touch || !mac ? 1024 : 2048);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  scene.add(sun, sun.target);

  const plane = new THREE.PlaneGeometry(1, 1);
  const wall = color => {
    const m = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ color, roughness: 0.95, envMapIntensity: 0.9 }));
    m.receiveShadow = true;
    return m;
  };
  const mods = LETTERS.map(([key, build], i) => {
    const m = build({ images }), tile = wall(TILES[key]), holder = new THREE.Group(), rootG = new THREE.Group();
    holder.add(m.group); rootG.add(tile, holder); scene.add(rootG);
    return { key, i, m, tile, holder, root: rootG, cell: null, energy: 0, hover: 0 };
  });
  const dot = wall(TILES.DOT);
  scene.add(dot);

  /* ---------- rozvržení: mozaika kopíruje mřížku v CSS ---------- */
  let W = 16, portrait = false, vh = 1, stops = [], pitch = 1;
  const quality = { ratio: Math.min(devicePixelRatio, touch ? 2 : mac ? 1.75 : 1.25) };
  const sections = $$('.stop'), hero = $('.hero'), logo = $('.brand > a');
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    vh = h;
    renderer.setPixelRatio(quality.ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    W = H * camera.aspect; portrait = camera.aspect < 1;
    const cols = portrait ? 3 : 5, rows = portrait ? 4 : 2, cw = W / cols, ch = H / rows;
    const cellAt = n => ({ x: -W / 2 + cw * (n % cols + 0.5), y: H / 2 - ch * (Math.floor(n / cols) + 0.5), w: cw, h: ch });
    const px = H / h;
    mods.forEach((o, i) => {
      o.cell = cellAt(portrait || i < 4 ? i : i + 1);
      // místo pro písmeno: nahoře lišta (první řada), dole štítek
      const top = (i < cols ? logo.offsetHeight + 14 : 14) * px, bottom = (portrait ? 34 : 52) * px, room = ch - top - bottom;
      o.s = Math.min(cw / 3.55, room / 4.1);
      o.dy = (bottom - top) / 2;
    });
    if (portrait) { dot.position.set(0, -H / 2 + ch / 2, 0); dot.scale.set(W, ch, 1); }
    else { const c = cellAt(4); dot.position.set(c.x, c.y, 0); dot.scale.set(cw, ch, 1); }
    const c = sun.shadow.camera, e = Math.max(W, H) * 0.62;
    c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 1; c.far = 40; c.updateProjectionMatrix();
    stops = sections.map(s => s.offsetTop); pitch = hero.offsetHeight;
  }
  new ResizeObserver(layout).observe(canvas);
  layout();

  /* ---------- vstupy ---------- */
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  let jump = null, focusNext = null, state = { from: -1, to: -1, e: 1 };
  $$('.tile').forEach((a, i) => {
    const o = mods[i];
    a.addEventListener('pointerenter', () => { o.hover = 1; });
    a.addEventListener('pointerleave', () => { o.hover = 0; });
    a.addEventListener('focus', () => { o.hover = 1; });
    a.addEventListener('blur', () => { o.hover = 0; });
    a.addEventListener('click', ev => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      ev.preventDefault();
      o.hover = 0;
      jump = { from: state.to < 0 || state.e < 0.5 ? state.from : state.to, to: i, e: 0 };
      scrollTo({ top: stops[i] + 1, behavior: 'instant' });
      history.pushState(null, '', a.hash);
      focusNext = sections[i].querySelector('h2');
    });
  });

  // I krátký swipe dojede na další písmeno: to, ze kterého se odchází, přestane na dobu gesta přitahovat zpět.
  if (touch) {
    const snaps = [hero, ...sections, $('#projekty')];
    let startY = 0, decided = true;
    addEventListener('touchstart', e => { startY = e.touches[0].clientY; decided = e.touches.length > 1; }, { passive: true });
    addEventListener('touchmove', e => {
      const d = startY - e.touches[0].clientY;
      if (decided || Math.abs(d) < 4) return;
      decided = true;
      const last = snaps.at(-1), now = scrollY - d, cur = snaps.findIndex(s => Math.abs(s.offsetTop - now) < pitch / 2);
      const swiping = cur >= 0 && !(snaps[cur] === last && d > 0);
      snaps.forEach((s, i) => s.classList.toggle('leaving', swiping && i === cur));
      root.classList.toggle('swiping', swiping);
    }, { passive: true });
  }

  // Myš s cvakacím kolečkem mimo Mac posouvá o pevných ~100 px, na písmeno by bylo třeba mnoho cvaknutí: jedno cvaknutí = jedno písmeno.
  let step = null;
  if (!touch && !mac) {
    root.style.setProperty('--pitch', '45vh'); // touchpady a jemná kolečka jedou běžně, jen po kratší dráze
    layout();
    let last = 0, lastDir = 0, smoothAt = -1e3;
    addEventListener('wheel', e => {
      if (e.ctrlKey || !e.deltaY) return;
      const now = performance.now(), notch = e.deltaMode === 1 || Math.abs(e.wheelDeltaY) % 120 === 0;
      if (!notch) smoothAt = now;
      if (now - smoothAt < 200) { step = null; return; }
      const dir = Math.sign(e.deltaY), to = nextStop(step ? step.to : scrollY, [0, ...stops, $('#projekty').offsetTop], dir);
      if (to === undefined && !step) return;
      e.preventDefault();
      if (to === undefined || (dir === lastDir && now - last < 160)) return;
      last = now; lastDir = dir;
      step = { pos: step ? step.pos : scrollY, v: step ? step.v : 0, to };
    }, { passive: false });
    for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { step = null; });
  }

  let y = scrollY;
  function readScroll(dt) {
    if (step) {
      if (reduced.matches) step.pos = step.to; else spring(step, dt);
      y = step.pos;
      scrollTo({ top: y, behavior: 'instant' });
      if (y === step.to) step = null;
      return stateNow();
    }
    const target = scrollY;
    // na telefonu dojíždí scéna měkčeji, kolečko myši se vyhladí jen lehce
    y = reduced.matches || Math.abs(target - y) > vh * 1.6 ? target : mix(y, target, 1 - Math.exp(-dt * (touch ? 13 : mac ? 20 : 10)));
    if (jump) {
      jump.e = reduced.matches ? 1 : Math.min(1, jump.e + dt / 0.95);
      y = target;
      const s = { ...jump };
      if (jump.e >= 1) jump = null;
      return s;
    }
    return stateNow();
  }
  function stateNow() {
    const s = stateAt(y, stops, pitch, touch ? 0.92 : mac ? 0.72 : 0.95);
    if (reduced.matches) s.e = s.e > 0.5 ? 1 : 0;
    return s;
  }

  /* ---------- HTML vrstva: texty, štítky, barva navigace ---------- */
  const texts = $$('.stop .copy'), heroUi = $('#hero-ui');
  const inks = sections.map(s => s.dataset.ink);
  let lastInk = '';
  const bar = $('.bar'), webs = $('.flight'), lead = $('.lead');
  function dom(st) {
    bar.classList.toggle('solid', webs.getBoundingClientRect().top < 60 || (lead.classList.contains('live') && lead.getBoundingClientRect().top < 60));
    texts.forEach((el, i) => {
      const o = i === st.to ? smooth(0.45, 0.85, st.e) : i === st.from ? 1 - smooth(0.02, 0.35, st.e) : 0;
      el.style.opacity = o; el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    });
    const h = st.to < 0 ? 1 : st.from < 0 ? 1 - smooth(0, 0.2, st.e) : 0;
    heroUi.style.opacity = h; heroUi.style.visibility = h < 0.01 ? 'hidden' : '';
    const ink = st.to < 0 ? 'dark' : st.e > 0.55 ? inks[st.to] : st.from < 0 ? 'dark' : inks[st.from];
    if (ink !== lastInk) root.dataset.ink = lastInk = ink;
  }

  /* ---------- umístění jednoho modulu; k = 0 v mozaice, 1 přes celou obrazovku ---------- */
  function place(o, k, fromZero, spin, intro) {
    const c = o.cell, q = k * (2 - k), side = o.i % 2 ? 1 : -1;
    const z0 = fromZero ? 0.0001 : 1;
    const fx = portrait ? 0 : side * W * 0.235, fy = portrait ? H * 0.18 : -H * 0.02;
    const fs = portrait ? Math.min(W * 0.84 / 3, H * 0.44 / 4) : Math.min(W * 0.42 / 3, H * 0.8 / 4);
    o.tile.position.set(mix(c.x, 0, q), mix(c.y, 0, q), 0);
    o.tile.scale.set(mix(c.w * z0, W * 1.01, q), mix(c.h * z0, H * 1.01, q), 1);
    const s = mix(o.s * z0, fs, q), pop = 1 + o.energy * 0.05 * (1 - q);
    o.holder.position.set(mix(c.x, fx, q), mix(c.y + o.dy, fy, q), mix(0.02 + o.energy * 0.16, 0.55, q) * s);
    o.holder.scale.set(s * pop, s * pop, s * pop * Math.max(0.001, intro));
    o.holder.rotation.set(
      mix(ptr.sy * 0.05, ptr.sy * 0.16 + 0.04, q),
      mix(ptr.sx * 0.07, ptr.sx * 0.22 + spin * 0.3 - side * 0.1, q), 0);
  }

  const works = $('#projekty');
  const timer = new THREE.Timer();
  const pace = { avg: 0.016, last: 0 };
  let frames = 0, time = 0, speed = running ? 1 : 0, introT = 0, vel = 0, prevY = scrollY, painted = false;
  function frame() {
    requestAnimationFrame(frame);
    const real = timer.update().getDelta(), dt = Math.min(0.1, real);
    // když zařízení nestíhá, ubere se rozlišení místo plynulosti
    const slow = frameTime(pace, real);
    if (painted && ++frames % 40 === 0 && tuneRatio(quality, slow)) { layout(); sun.castShadow = !quality.plain; }
    renderer.shadowMap.autoUpdate = !quality.before || frames % 2 === 0; // na slabší grafice stíny jen každý druhý snímek
    const st = state = readScroll(dt);
    dom(st);
    if (focusNext && st.e === 1) { focusNext.focus({ preventScroll: true }); focusNext = null; } // až je nadpis viditelný
    if (works.getBoundingClientRect().top <= 0 && painted) { prevY = scrollY; return; } // scéna je celá zakrytá
    speed = mix(speed, running ? 1 : 0, 1 - Math.exp(-dt * 2.2)); // stroje se roztáčejí a dobíhají
    if (speed < 0.002) speed = 0;
    vel = mix(vel, clamp(Math.abs(scrollY - prevY) / vh * 8), 0.12); prevY = scrollY;
    ptr.sx = mix(ptr.sx, reduced.matches ? 0 : ptr.x, 0.06); ptr.sy = mix(ptr.sy, reduced.matches ? 0 : ptr.y, 0.06);
    introT = reduced.matches ? 9 : introT + dt;
    time += dt * speed;

    const show = (list, d) => { mods.forEach(o => { o.root.visible = list.includes(o.i); }); dot.visible = d; };
    const run = o => {
      o.energy = mix(o.energy, Math.max(o.hover, vel * 0.7), 0.08);
      o.m.update(time, dt * speed, o.energy);
    };

    renderer.clear();
    if (st.e < 1 || st.to < 0) { // podklad: mozaika, nebo předchozí písmeno
      if (st.from < 0) {
        const vis = mods.filter(o => o.i !== st.to || st.to < 0);
        vis.forEach(o => {
          run(o);
          const k = clamp((introT - 0.15 - o.i * 0.09) / 0.8), pop = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
          place(o, 0, false, 0, pop);
        });
        show(vis.map(o => o.i), true);
      } else { const o = mods[st.from]; run(o); place(o, 1, false, st.e, 1); show([st.from], false); }
      renderer.render(scene, camera);
      renderer.clearDepth();
    }
    if (st.to >= 0) {
      const o = mods[st.to];
      run(o); place(o, st.e, st.from >= 0, st.e - 1, 1);
      show([st.to], false);
      const bg = scene.background; scene.background = null;
      renderer.render(scene, camera);
      scene.background = bg;
    }
    const wantLens = running && (st.to === 5 || st.from === 5);
    if (wantLens && lens.paused) lens.play().catch(() => {});
    if (!wantLens && !lens.paused) lens.pause();
    if (!painted) { painted = true; root.classList.add('ready'); root.classList.remove('intro'); }
  }
  requestAnimationFrame(frame);
}

start().catch(err => { console.error(err); root.classList.add('no-gl'); root.classList.remove('intro'); });
