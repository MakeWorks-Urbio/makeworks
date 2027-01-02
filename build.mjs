// Statický build: dist/ (cs), dist/en/, dist/de/. Bez frameworku, výstup se dá nahrát kamkoli.
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { site, letters, projects, langs } from './src/content.mjs';

const out = 'dist';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// krátké předložky a spojky nenechávat na konci řádku
const nb = s => esc(s).replace(/(^|[\s(])([ksvzouaiKSVZOUAI]) /g, '$1$2\u00a0');
const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
const logo = readFileSync('src/img/logo.svg', 'utf8').trim().replace(/ aria-label='[^']*'/, ' aria-hidden="true"');
// Úvodní animace loga při každém načtení stránky, klepnutí nebo klávesa ji přeskočí. Scéna se sestavuje až po ní (window.introDone).
const intro = base => `<div id="intro" aria-hidden="true"></div>
<script>{
  const root = document.documentElement;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) window.introDone = new Promise(done => {
    root.classList.add('intro');
    const box = document.getElementById('intro'), skip = () => { root.classList.remove('intro'); done(); };
    // čas animace posouváme sami po snímcích: když prohlížeč nestíhá, zpomalí se, ale přehraje se vždy celá
    fetch('${base}img/intro.svg').then(r => r.text()).then(svg => {
      box.innerHTML = svg;
      const el = box.firstChild, end = 2; // délka animace v sekundách
      let time = 0, last;
      el.pauseAnimations();
      requestAnimationFrame(function step(now) {
        time += Math.min((now - (last ?? now)) / 1000, 0.05);
        last = now;
        el.setCurrentTime(time);
        if (time < end) requestAnimationFrame(step); else setTimeout(done, 400); // hotové logo chvíli podržet
      });
    }).catch(skip);
    for (const e of ['pointerdown', 'keydown']) addEventListener(e, skip, { once: true });
    setTimeout(skip, 9000); // pojistka, kdyby se scéna nenačetla
  });
}</script>`;
const hasFilm = existsSync('src/img/film.mp4');

function page(code) {
  const t = langs[code], base = t.path ? '../' : '', w = t.work, L = projects.lead, F = projects.second;
  const href = c => (base + langs[c].path) || './';
  const tel = site.phone.replace(/\s/g, '');
  return `<!doctype html>
<html lang="${code}" data-base="${base}" data-ink="dark" class="no-gl">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.remove('no-gl')</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${site.origin}/${t.path}">
${Object.entries(langs).map(([c, l]) => `<link rel="alternate" hreflang="${c}" href="${site.origin}/${l.path}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${site.origin}/en/">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:image" content="${site.origin}/img/og.jpg">
<meta property="og:locale" content="${code}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#e5432a">
<link rel="icon" href="${base}img/icon.svg" type="image/svg+xml">
<link rel="preload" href="${base}fonts/mona-sans-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}styles.css">
</head>
<body>
${intro(base)}
<a class="skip" href="#projekty">${esc(t.skip)}</a>
<canvas id="scene" aria-hidden="true"></canvas>

<header class="bar">
  <div class="brand">
    <a href="#top" aria-label="MakeWorks – Technology &amp; Creative Studio">${logo}</a>
    <button id="power" type="button" aria-label="${esc(t.power[0])}" title="${esc(t.power[0])}" data-play="${esc(t.power[1])}" data-pause="${esc(t.power[0])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause" d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/><path class="play" d="M7 3.5v17L21 12z"/></svg></button>
  </div>
  <nav>
    <a class="wide" href="#projekty">${esc(t.nav.work)}</a>
    <a class="wide" href="#kontakt">${esc(t.nav.contact)}</a>
    <span class="langs" role="group" aria-label="${esc(t.nav.langs)}">${Object.entries(langs).map(([c, l]) => `<a href="${href(c)}" hreflang="${c}" lang="${c}" aria-label="${l.name}"${c === code ? ' aria-current="true"' : ''}>${c.toUpperCase()}</a>`).join('')}</span>
  </nav>
</header>

<main>
<section class="hero" id="top">
  <div id="hero-ui">
    ${letters.map((l, i) => `<a class="tile t${i}" href="#${l.id}" data-ink="${l.ink}"><span>${nb(t.tiles[i])}</span></a>`).join('\n    ')}
    <div class="say"><div>
      <h1>${t.h1.split(/(?<=\.) /).map(x => `<span>${nb(x)}</span>`).join(' ')}</h1>
      <p>${nb(t.intro)}</p>
    </div></div>
  </div>
</section>

${letters.map((l, i) => { const [h, p, a] = t.stops[i]; return `<section class="stop s${i}" id="${l.id}" data-ink="${l.ink}">
  <div class="copy"><div>
    <p class="what">${nb(t.tiles[i])}</p>
    <h2 tabindex="-1">${nb(h)}</h2>
    <p>${nb(p)}</p>${l.link ? `
    <a class="btn" href="${l.link}"${ext(l.link)}>${esc(a)}</a>` : ''}
  </div></div>
</section>`; }).join('\n')}

<div id="projekty">
  <section class="stage lead">
    <img src="${base}img/work/${L.img}.webp" width="1920" height="1080" alt="" loading="lazy">
    <div class="cap">
      <p class="big">${nb(w.h)}</p>
      <div>
        <h2>${nb(w.space[0])}</h2>
        <p>${nb(w.space[1])}</p>
        <p class="acts"><button class="btn solid" type="button" data-live="${L.url}" data-title="${esc(w.space[0])}">${esc(w.space[2])}</button>
        <a class="btn" href="${L.url}"${ext(L.url)}>${esc(w.space[3])}</a></p>
      </div>
    </div>
    <button class="btn solid close" type="button" hidden>${esc(w.space[4])}</button>
  </section>

  <section class="flight">
    <img src="${base}img/work/${F.img}.webp" width="1920" height="1080" alt="" loading="lazy">
    <div>
      <h2>${nb(w.flight[0])}</h2>
      <p>${nb(w.flight[1])}</p>
      <p class="state">${esc(w.flight[2])}</p>
    </div>
  </section>

  <section class="webs apps">
    <h2>${esc(w.apps)}</h2>
    <ul>
      ${projects.apps.map(p => `<li>
        <img src="${base}img/work/${p.img}.webp" width="1440" height="900" alt="" loading="lazy">
        <h3>${esc(w.app[p.id][0])}</h3>
        <p>${nb(w.app[p.id][1])}</p>
      </li>`).join('\n      ')}
    </ul>
  </section>

  <section class="webs">
    <h2>${esc(w.webs)}</h2>
    <ul>
      ${projects.webs.map((p, i) => `<li class="w${i}"><a href="${p.url}"${ext(p.url)}>
        <img src="${base}img/work/${p.img}.webp" width="1440" height="900" alt="" loading="lazy">
        <h3>${esc(p.name)}</h3></a>
        <p>${nb(w.desc[p.id])}</p>
      </li>`).join('\n      ')}
      <li class="next"><h3>${nb(w.next[0])}</h3><p>${nb(w.next[1])}</p></li>
    </ul>
  </section>
</div>

<section class="contact" id="kontakt">
  ${hasFilm ? `<video id="film" muted loop playsinline preload="none" poster="${base}img/film.webp" aria-label="${esc(t.contact.film)}"><source src="${base}img/film.mp4" type="video/mp4"></video>` : ''}
  <div>
    <h2>${nb(t.contact.h)}</h2>
    <p>${nb(t.contact.p)}</p>
    <p class="direct"><a href="mailto:${site.email}">${site.email}</a><a href="tel:${tel}">${site.phone}</a></p>
  </div>
</section>
</main>

<footer>
  <p>© 2026 MakeWorks · IČO ${site.ico}</p>
  <p><a href="https://webfotografika.cz"${ext('https:')}>webfotografika.cz</a> <a href="https://opravimpocitac.cz"${ext('https:')}>opravimpocitac.cz</a></p>
  <p>${nb(t.foot)}</p>
</footer>
<script type="module" src="${base}main.js"></script>
</body>
</html>
`;
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync('src/img', `${out}/img`, { recursive: true });
cpSync('src/fonts', `${out}/fonts`, { recursive: true });
cpSync('src/styles.css', `${out}/styles.css`);
for (const code of Object.keys(langs)) {
  mkdirSync(`${out}/${langs[code].path}`, { recursive: true });
  writeFileSync(`${out}/${langs[code].path}index.html`, page(code));
}
writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`);
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.values(langs).map(l => `<url><loc>${site.origin}/${l.path}</loc></url>`).join('\n')}\n</urlset>\n`);
await build({ entryPoints: ['src/js/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: `${out}/main.js` });
