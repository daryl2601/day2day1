import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

// Runs against the built site: `npm run build` first.
const dist = new URL('../dist/', import.meta.url);
const ready = existsSync(new URL('sitemap.xml', dist));
const xml = ready ? readFileSync(new URL('sitemap.xml', dist), 'utf8') : '';
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

test('sitemap is built', { skip: !ready && 'run npm run build first' }, () => assert.ok(locs.length > 20));

test('every loc is an apex https URL ending in a slash', { skip: !ready }, () => {
  for (const u of locs) {
    assert.match(u, /^https:\/\/day2day\.fun\//, u);
    assert.doesNotMatch(u, /pages\.dev|www\./, u);
    assert.ok(u.endsWith('/'), u);
  }
});

test('no duplicates', { skip: !ready }, () => assert.equal(new Set(locs).size, locs.length));

test('every tool page is listed, and counts match', { skip: !ready }, () => {
  const toolDirs = readdirSync(new URL('tools/', dist), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const listed = locs.filter((u) => /\/tools\/[^/]+\/$/.test(u));
  // a page that names another page as its canonical is a deliberate near duplicate and stays out of the sitemap
  const dupes = toolDirs.filter((d) => { const h = readFileSync(new URL(`tools/${d}/index.html`, dist), 'utf8'); const c = h.match(/<link rel="canonical" href="([^"]+)"/)?.[1]; return c && !c.endsWith(`/tools/${d}/`); });
  assert.equal(listed.length, toolDirs.length - dupes.length);
  for (const d of dupes) assert.ok(!locs.includes(`https://day2day.fun/tools/${d}/`), d);
});

test('noindexed pages stay out of the sitemap', { skip: !ready }, () => {
  const blog = readdirSync(new URL('blog/', dist), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'category');
  for (const d of blog) {
    const f = new URL(`blog/${d.name}/index.html`, dist);
    if (!existsSync(f)) continue;
    const noindex = /<meta name="robots" content="noindex/.test(readFileSync(f, 'utf8'));
    assert.equal(locs.includes(`https://day2day.fun/blog/${d.name}/`), !noindex, d.name);
  }
  assert.ok(!locs.some((u) => u.includes('/blog/category/')));
});
