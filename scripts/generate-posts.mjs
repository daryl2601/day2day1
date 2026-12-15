#!/usr/bin/env node
// Writes new, sourced blog posts (lifestyle, entertainment, world news) into src/data/auto/*.json.
// Runs on GitHub Actions each day. Needs GEMINI_API_KEY (a GitHub secret, never in the repo or the browser).
// Optional: PEXELS_API_KEY for photos. Without it, free-licence Wikimedia Commons photos are used, then a branded cover.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GEMINI = process.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com';
const COMMONS = process.env.COMMONS_API || 'https://commons.wikimedia.org/w/api.php';
const PEXELS = process.env.PEXELS_BASE || 'https://api.pexels.com';
const PEXELS_KEY = process.env.PEXELS_API_KEY;
const PIXABAY = process.env.PIXABAY_BASE || 'https://pixabay.com';
const PIXABAY_KEY = process.env.PIXABAY_API_KEY;
const ROOT = process.env.POST_ROOT || process.cwd();
const DATA = path.join(ROOT, 'src/data/auto');
const IMG = path.join(ROOT, 'public/blog/auto');
const PER = Math.max(1, Math.min(3, Number(process.env.POSTS_PER_CATEGORY) || 1));
const UA = 'day2day.fun blog bot (https://day2day.fun; hello@day2day.fun)';
if (!KEY) { console.error('GEMINI_API_KEY is not set'); process.exit(1); }

const today = new Date().toISOString().slice(0, 10);
const nice = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const COMMON = `You write for day2day.fun, a friendly free daily-life app popular in Nigeria and across Africa. Audience: students, young professionals, families. Today is ${nice}.
Use Google Search to ground every factual claim in real, current sources. Write in your own words (never copy sentences from a source; quote at most a short phrase). Warm, clear, specific, no clickbait, no hype, no filler. 650 to 900 words. Use "## " headings (3 to 5 of them) and short paragraphs. Do not mention any AI model or company. Do not invent facts, quotes, statistics, names or dates: if you cannot verify it, leave it out. Never reproduce song lyrics.`;

const CATS = {
  lifestyle: { label: 'Lifestyle', prompt: `${COMMON}\nCategory: LIFESTYLE. Choose one useful, timely topic about everyday life: habits, wellbeing, money, food, study or work routines, family, travel, tech for daily life. Prefer angles that work in Nigeria and Africa (data costs, power, transport, budgets). Give concrete steps the reader can use today.` },
  entertainment: { label: 'Entertainment', prompt: `${COMMON}\nCategory: ENTERTAINMENT. Choose one current story from music (Afrobeats and global), film and TV (including Nollywood), streaming, gaming or pop culture from the last few days. Report facts and what to watch or listen to. No gossip about private lives, no rumours, no unverified claims about real people.` },
  'world-news': { label: 'World news', prompt: `${COMMON}\nCategory: TRENDING WORLD NEWS. Choose one major, well-reported story from the last 48 hours. Write a calm explainer: what happened, why it matters, what happens next. Attribute claims to their outlet ("according to ..."). Neutral tone, no opinion, no speculation, no graphic detail, no telling people how to vote. If only one outlet reports it, pick a different story.` },
};

const FORMAT = `Reply in EXACTLY this format and nothing else:
<<<META>>>
{"title":"clear headline under 85 characters","description":"one sentence under 155 characters","imageQuery":"2 to 4 plain words describing a generic, relevant photo (a place, object or scene, never a named private person)","imageAlt":"short factual alt text","takeaways":["point","point","point"]}
<<<BODY>>>
(the article in markdown, with ## headings; do not repeat the title)
If you cannot find a reliable, current, well-sourced story, reply only with: SKIP`;

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 70);
const words = (s) => s.split(/\s+/).filter(Boolean).length;

async function existing() {
  await mkdir(DATA, { recursive: true }); await mkdir(IMG, { recursive: true });
  const out = [];
  for (const f of await readdir(DATA)) if (f.endsWith('.json')) { try { out.push(JSON.parse(await readFile(path.join(DATA, f), 'utf8'))); } catch {} }
  return out;
}

// Tries each model in turn. A 429 (quota) or 404 (model not available on this key) moves on to the next one.
const MODELS = [...new Set([MODEL, ...(process.env.GEMINI_FALLBACKS || 'gemini-3.1-flash-lite,gemini-3.6-flash,gemini-3.8-flash').split(',').map((m) => m.trim()).filter(Boolean)])];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastErr = '';
async function gemini(system, user) {
  const body = JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.7, maxOutputTokens: 8000 } });
  for (const model of MODELS) {
    for (let wait = 0; wait < 2; wait++) {
      const res = await fetch(`${GEMINI}/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY }, body });
      if (res.ok) {
        const d = await res.json(); const c = d.candidates?.[0];
        return { text: (c?.content?.parts || []).map((p) => p.text || '').join(''), chunks: c?.groundingMetadata?.groundingChunks || [] };
      }
      const raw = await res.text().catch(() => '');
      let msg = raw.slice(0, 300); try { msg = JSON.parse(raw).error?.message?.slice(0, 300) || msg; } catch {}
      lastErr = `${model} -> ${res.status}: ${msg}`; console.warn('  ' + lastErr);
      const delay = Number((raw.match(/retry in ([\d.]+)s/i) || raw.match(/"retryDelay":\s*"(\d+)s"/) || [])[1]);
      if (res.status === 429 && wait === 0 && delay > 0 && delay <= 45) { await sleep((delay + 1) * 1000); continue; } // short per-minute limit: wait once
      break;
    }
  }
  throw new Error(`all models refused (${lastErr.slice(0, 160)})`);
}

async function timed(url, opt = {}, ms = 8000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, { ...opt, signal: ctl.signal, headers: { 'user-agent': UA, ...(opt.headers || {}) } }); } finally { clearTimeout(t); }
}

/** Grounding links are Google redirects. Resolve them to the real article and read its title for the credit. */
async function resolveSources(chunks) {
  const seen = new Set(); const out = [];
  for (const c of chunks) {
    const w = c.web; if (!w?.uri) continue;
    let url = w.uri;
    try {
      if (/vertexaisearch\.cloud\.google\.com|google\.com\/grounding/.test(url)) {
        const r = await timed(url, { redirect: 'manual' }, 6000);
        const loc = r.headers.get('location'); if (loc) url = loc;
      }
      const u = new URL(url); if (!/^https?:$/.test(u.protocol)) continue;
      if (/vertexaisearch|google\.com$/.test(u.hostname)) continue;
      const key = u.hostname + u.pathname; if (seen.has(key)) continue; seen.add(key);
      let title = '';
      try {
        const r = await timed(url, {}, 6000); const html = (await r.text()).slice(0, 60000);
        title = (html.match(/<title[^>]*>([^<]{3,200})<\/title>/i)?.[1] || '').replace(/\s+/g, ' ').trim();
      } catch {}
      const host = u.hostname.replace(/^www\./, '');
      out.push({ title: (title || w.title || host).replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').slice(0, 140), url: u.toString(), outlet: host });
    } catch {}
    if (out.length >= 8) break;
  }
  return out;
}

const strip = (h) => (h || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function download(url, file) {
  const r = await timed(url, {}, 20000); if (!r.ok) throw new Error('img ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer()); if (buf.length < 5000 || buf.length > 6e6) throw new Error('img size');
  await writeFile(file, buf);
}

async function pexels(q, slug, alt) {
  if (!PEXELS_KEY) return null;
  const r = await timed(`${PEXELS}/v1/search?query=${encodeURIComponent(q)}&per_page=8&orientation=landscape`, { headers: { authorization: PEXELS_KEY } });
  if (!r.ok) return null;
  const p = (await r.json()).photos?.find((x) => x.width >= 1200);
  if (!p) return null;
  await download(p.src.large2x || p.src.large, path.join(IMG, `${slug}.jpg`));
  return { src: `/blog/auto/${slug}.jpg`, alt, credit: `Photo by ${p.photographer} on Pexels`, creditUrl: p.url, license: 'Pexels License' };
}

async function pixabay(q, slug, alt) {
  if (!PIXABAY_KEY) return null;
  const r = await timed(`${PIXABAY}/api/?key=${encodeURIComponent(PIXABAY_KEY)}&q=${encodeURIComponent(q)}&image_type=photo&orientation=horizontal&safesearch=true&min_width=1000&per_page=10&order=popular`);
  if (!r.ok) return null;
  const h = (await r.json()).hits?.find((x) => x.largeImageURL && x.imageWidth >= 1000);
  if (!h) return null;
  await download(h.largeImageURL, path.join(IMG, `${slug}.jpg`)); // Pixabay asks you to host images yourself, not hotlink
  return { src: `/blog/auto/${slug}.jpg`, alt, credit: `Image by ${h.user} from Pixabay`, creditUrl: h.pageURL, license: 'Pixabay Content License' };
}

async function commons(q, slug, alt) {
  const u = `${COMMONS}?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1200`;
  const r = await timed(u); if (!r.ok) return null;
  const pages = Object.values((await r.json()).query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  for (const pg of pages) {
    const ii = pg.imageinfo?.[0]; if (!ii || ii.mime !== 'image/jpeg' || ii.width < 1000 || !ii.thumburl) continue;
    const m = ii.extmetadata || {}; const lic = strip(m.LicenseShortName?.value);
    if (!/^(CC BY(-SA)? [\d.]+|CC0|Public domain|PD)/i.test(lic) || /NC|ND/i.test(lic)) continue;
    if (/\b(logo|map|flag|diagram|portrait of)\b/i.test(pg.title)) continue;
    try { await download(ii.thumburl, path.join(IMG, `${slug}.jpg`)); } catch { continue; }
    const artist = strip(m.Artist?.value) || 'Wikimedia Commons contributor';
    return { src: `/blog/auto/${slug}.jpg`, alt, credit: `${artist.slice(0, 80)} / Wikimedia Commons (${lic})`, creditUrl: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(pg.title)}`, license: lic };
  }
  return null;
}

async function getImage(q, slug, alt) {
  for (const f of [pixabay, pexels, commons]) { try { const i = await f(q, slug, alt); if (i) return i; } catch (e) { console.warn('  image source failed:', e.message); } }
  return null;
}

const HUES = { lifestyle: ['#ff9f68', '#7a3cff'], entertainment: ['#ff5d9e', '#3c56ff'], 'world-news': ['#4cc9f0', '#1d2b64'] };
async function brandedCover(cat, slug) {
  const [a, b] = HUES[cat] || HUES.lifestyle; const l = CATS[cat].label.toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><circle cx="930" cy="190" r="170" fill="#fff" opacity=".16"/><circle cx="1010" cy="250" r="90" fill="#fff" opacity=".18"/><circle cx="210" cy="520" r="230" fill="#000" opacity=".14"/><text x="72" y="540" font-family="Georgia,serif" font-size="46" fill="#fff" opacity=".92">day2day · ${l}</text></svg>`;
  await writeFile(path.join(IMG, `${slug}.svg`), svg);
}

function parse(text) {
  if (/^\s*SKIP\b/.test(text)) return null;
  const m = text.match(/<<<META>>>\s*([\s\S]*?)\s*<<<BODY>>>\s*([\s\S]*)$/);
  if (!m) return null;
  let meta; try { meta = JSON.parse(m[1].replace(/^```json\s*|\s*```$/g, '')); } catch { return null; }
  return { meta, body: m[2].trim() };
}

async function makeOne(cat, recent) {
  const avoid = recent.slice(0, 40).map((p) => `- ${p.title}`).join('\n') || '(none yet)';
  const { text, chunks } = await gemini(CATS[cat].prompt + `\nDo NOT repeat or closely re-cover any of these recent posts:\n${avoid}`, FORMAT);
  const parsed = parse(text); if (!parsed) { console.log(`  ${cat}: model skipped or bad format`); return null; }
  const { meta, body } = parsed;
  const title = String(meta.title || '').trim().slice(0, 100); if (title.length < 12) return null;
  const lines = body.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean).filter((l) => !/^#\s/.test(l)).map((l) => l.replace(/^\*{2}(.+)\*{2}$/, '$1'));
  const n = words(lines.join(' '));
  if (n < 400) { console.log(`  ${cat}: too short (${n} words)`); return null; }
  if (!lines.some((l) => l.startsWith('## '))) { console.log(`  ${cat}: no headings`); return null; }
  const sources = await resolveSources(chunks);
  if (sources.length < 2) { console.log(`  ${cat}: fewer than 2 verifiable sources, not published`); return null; }
  const slug = `${today}-${slugify(title)}`;
  const image = await getImage(String(meta.imageQuery || title).slice(0, 80), slug, String(meta.imageAlt || title).slice(0, 140));
  if (!image) await brandedCover(cat, slug);
  return {
    slug, title, description: String(meta.description || '').trim().slice(0, 170), date: today, category: cat,
    read: `${Math.max(2, Math.round(n / 220))} min`, body: lines,
    takeaways: (Array.isArray(meta.takeaways) ? meta.takeaways : []).map((t) => String(t).slice(0, 140)).filter(Boolean).slice(0, 4),
    sources, image, auto: true,
  };
}

async function probe() {
  console.log('--- diagnosis ---');
  for (const [label, tools] of [['without search', undefined], ['with search', [{ google_search: {} }]]]) {
    for (const model of MODELS) {
      try {
        const r = await fetch(`${GEMINI}/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with the single word ok' }] }], ...(tools ? { tools } : {}), generationConfig: { maxOutputTokens: 64 } }) });
        console.log(`  ${model} ${label}: HTTP ${r.status}`);
      } catch (e) { console.log(`  ${model} ${label}: ${e.message}`); }
    }
  }
}

const all = await existing();
let made = 0, dead = false;
for (const cat of Object.keys(CATS)) {
  if (dead) break;
  let got = 0;
  for (let attempt = 0; attempt < PER + 1 && got < PER; attempt++) {
    try {
      if (made) await sleep(15000); // stay under per-minute limits
      const p = await makeOne(cat, all);
      if (p) { await writeFile(path.join(DATA, `${p.slug}.json`), JSON.stringify(p, null, 2)); all.unshift(p); got++; made++; console.log(`  + ${cat}: ${p.title} (${p.sources.length} sources, image: ${p.image ? 'yes' : 'cover'})`); }
    } catch (e) { console.warn(`  ${cat} attempt failed: ${e.message}`); if (/all models refused/.test(e.message)) { dead = true; break; } }
  }
}
console.log(`Done. ${made} new post(s).`);
if (!made) { if (dead) await probe(); process.exit(1); }
