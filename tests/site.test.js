import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { langs, letters, projects } from '../src/content.mjs';

const shape = v => Array.isArray(v) ? v.map(shape) : v && typeof v === 'object'
  ? Object.fromEntries(Object.keys(v).sort().map(k => [k, shape(v[k])])) : typeof v;
const pages = Object.entries(langs).map(([c, l]) => [c, `dist/${l.path}index.html`, readFileSync(`dist/${l.path}index.html`, 'utf8')]);

test('všechny jazyky mají stejnou strukturu textů', () => {
  for (const c of ['en', 'de']) assert.deepEqual(shape(langs[c]), shape(langs.cs), c);
});

test('každé písmeno má název a text, odkaz má popisek', () => {
  assert.equal(letters.map(l => l.ch).join(''), 'MAKEWORKS');
  for (const t of Object.values(langs)) {
    assert.equal(t.tiles.length, 9);
    letters.forEach((l, i) => assert.equal(t.stops[i].length, l.link ? 3 : 2, l.id));
    projects.webs.forEach(p => assert.ok(t.work.desc[p.id], p.id));
    projects.apps.forEach(p => assert.equal(t.work.app[p.id].length, 2, p.id));
  }
});

test('stránky mají správný jazyk, hreflang a jeden h1', () => {
  for (const [c, , html] of pages) {
    assert.match(html, new RegExp(`<html lang="${c}"`));
    assert.equal(html.match(/hreflang="(cs|en|de|x-default)" href="https/g).length, 4);
    assert.equal(html.match(/<h1/g).length, 1);
    assert.doesNotMatch(html, /undefined|\[object/);
    assert.doesNotMatch(html, /petr(em|a)? urban/i); // web vystupuje jen pod značkou MakeWorks
  }
});

test('lokální odkazy a soubory existují', () => {
  for (const [, file, html] of pages) {
    for (const [, u] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(u)) continue;
      if (u.startsWith('#')) { assert.ok(html.includes(`id="${u.slice(1)}"`), u); continue; }
      const p = join(dirname(file), u);
      assert.ok(existsSync(u.endsWith('/') ? join(p, 'index.html') : p), `${file}: ${u}`);
    }
  }
});

test('obrázky a videa, které si bere scéna, jsou v buildu', () => {
  const js = readdirSync('src/js').map(f => readFileSync(`src/js/${f}`, 'utf8')).join('');
  for (const [u] of js.matchAll(/img\/[\w/]+\.(webp|mp4)/g)) assert.ok(existsSync(`dist/${u}`), u);
});

test('úvodní animace je v buildu a čeká se na ni přesně po její délku', () => {
  const svg = readFileSync('dist/img/intro.svg', 'utf8');
  const end = Math.max(...[...svg.matchAll(/begin="([\d.]+)s" dur="([\d.]+)s"/g)].map(m => +m[1] + +m[2]));
  for (const [, file, html] of pages) {
    assert.ok(existsSync(join(dirname(file), html.match(/fetch\('([^']+intro\.svg)'\)/)[1])), file);
    const wait = +html.match(/end = ([\d.]+);/)[1];
    assert.ok(wait >= end && wait < end + 0.2, `${wait} s × ${end} s`);
  }
});

test('stíny se počítají v každém snímku', () => {
  // v Safari na iPhonu stíny v přeskočeném snímku zmizí a celá mozaika pak bliká
  assert.doesNotMatch(readFileSync('src/js/main.js', 'utf8'), /shadowMap\.autoUpdate/);
});
