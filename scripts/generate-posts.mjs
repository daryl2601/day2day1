#!/usr/bin/env node
// Writes new, sourced blog posts (lifestyle, entertainment, world news) into src/data/auto/*.json.
// How: it reads public RSS feeds, lets the AI pick one story, downloads those articles, and has the AI write an
// ORIGINAL summary from them. The credited sources are the real articles it was given, never invented.
// Runs on GitHub Actions each day. Needs CEREBRAS_API_KEY (a GitHub secret, never in the repo or the browser).
// Photos: Pixabay (PIXABAY_API_KEY), then Pexels (PEXELS_API_KEY), then Wikimedia Commons, then a branded cover.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const KEY = process.env.CEREBRAS_API_KEY;
const MODEL = process.env.CEREBRAS_MODEL || 'gpt-oss-120b';
const AI = process.env.CEREBRAS_BASE || 'https://api.cerebras.ai';
const COMMONS = process.env.COMMONS_API || 'https://commons.wikimedia.org/w/api.php';
const PEXELS = process.env.PEXELS_BASE || 'https://api.pexels.com';
const PEXELS_KEY = process.env.PEXELS_API_KEY;
const PIXABAY = process.env.PIXABAY_BASE || 'https://pixabay.com';
const PIXABAY_KEY = process.env.PIXABAY_API_KEY;
const ROOT = process.env.POST_ROOT || process.cwd();
const DATA = path.join(ROOT, 'src/data/auto');
const IMG = path.join(ROOT, 'public/blog/auto');
const PER = Math.max(1, Math.min(3, Number(process.env.POSTS_PER_CATEGORY) || 1));
const UA = 'Mozilla/5.0 (compatible; day2day.fun blog bot; +https://day2day.fun)';
if (!KEY) { console.error('CEREBRAS_API_KEY is not set'); process.exit(1); }

const today = new Date().toISOString().slice(0, 10);
const nice = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const COMMON = `You write for day2day.fun, a friendly free daily-life app popular in Nigeria and across Africa. Audience: students, young professionals, families. Today is ${nice}.
You are given SOURCE MATERIAL (real articles). Write an original post in your own words that explains and adds useful context for our readers. Use ONLY facts that appear in the source material. Never copy sentences (quote at most a short phrase of under 12 words, in quotation marks, attributed). Attribute claims to their outlet ("according to ..."). Warm, clear, specific, no clickbait, no hype, no filler. 650 to 900 words. Use "## " headings (3 to 5) and short paragraphs. Do not invent facts, quotes, statistics, names or dates. Do not mention any AI model or company. Never reproduce song lyrics.`;

const CATS = {
  lifestyle: { label: 'Lifestyle', angle: 'LIFESTYLE: habits, wellbeing, money, food, study or work routines, family, everyday tech. Add practical steps that work in Nigeria and Africa (data costs, power, transport, budgets).' },
  entertainment: { label: 'Entertainment', angle: 'ENTERTAINMENT: music (Afrobeats and global), film and TV (including Nollywood), streaming, gaming, culture. Report facts and what to watch or listen to. No gossip about private lives, no rumours.' },
  'world-news': { label: 'World news', angle: 'WORLD NEWS: a calm explainer. What happened, why it matters, what happens next. Neutral tone, no opinion, no speculation, no graphic detail, no advice on how to vote.' },
};

// Public RSS feeds. Any feed that fails is skipped. Override with FEEDS_JSON='{"lifestyle":["https://..."]}'.
const FEEDS = process.env.FEEDS_JSON ? JSON.parse(process.env.FEEDS_JSON) : {
  lifestyle: ['https://feeds.npr.org/510307/rss.xml', 'https://zenhabits.net/feed/', 'https://lifehacker.com/feed/rss', 'https://www.theguardian.com/lifeandstyle/rss', 'https://techcabal.com/feed/'],
  entertainment: ['https://thenativemag.com/feed/', 'https://variety.com/feed/', 'https://deadline.com/feed/', 'https://pitchfork.com/feed/feed-news/rss', 'https://www.theguardian.com/culture/rss'],
  'world-news': ['https://www.aljazeera.com/xml/rss/all.xml', 'https://rss.dw.com/rdf/rss-en-all', 'https://www.france24.com/en/rss', 'https://www.premiumtimesng.com/feed', 'https://www.channelstv.com/feed/', 'https://punchng.com/feed/'],
};

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 70);
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const decode = (t) => (t || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&#x27;/g, "'").replace(/&nbsp;/g, ' ').replace(/&#8217;/g, '’').replace(/\s+/g, ' ').trim();

async function existing() {
  await mkdir(DATA, { recursive: true }); await mkdir(IMG, { recursive: true });
  const out = [];
  for (const f of await readdir(DATA)) if (f.endsWith('.json')) { try { out.push(JSON.parse(await readFile(path.join(DATA, f), 'utf8'))); } catch {} }
  return out;
}

/** One chat call. The free tier allows only a few requests a minute, so a 429 waits and retries. */
let lastErr = '';
async function ai(system, user, maxTokens = 7000) {
  const body = JSON.stringify({ model: MODEL, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], temperature: 0.6, max_completion_tokens: maxTokens, ...(MODEL.startsWith('gpt-oss') ? { reasoning_effort: 'medium' } : {}) });
  for (let i = 0; i < 4; i++) {
    const res = await fetch(`${AI}/v1/chat/completions`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` }, body });
    if (res.ok) return ((await res.json()).choices?.[0]?.message?.content || '').trim();
    const raw = await res.text().catch(() => ''); let msg = raw.slice(0, 240); try { const j = JSON.parse(raw); msg = j.message || j.error?.message || msg; } catch {}
    lastErr = `${MODEL} -> ${res.status}: ${msg}`; console.warn('  ' + lastErr);
    if (res.status === 429 || res.status >= 500) { await sleep(Number(process.env.RETRY_MS ?? 20000) * (i + 1)); continue; }
    break;
  }
  throw new Error(`ai refused (${lastErr.slice(0, 160)})`);
}

async function timed(url, opt = {}, ms = 10000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, { ...opt, signal: ctl.signal, headers: { 'user-agent': UA, accept: 'application/rss+xml, application/xml, text/xml, text/html;q=0.8, */*;q=0.5', ...(opt.headers || {}) } }); } finally { clearTimeout(t); }
}

/** Reads RSS/Atom items from the last few days. */
async function readFeed(url) {
  try {
    const r = await timed(url); if (!r.ok) { console.log(`  feed ${new URL(url).hostname}: HTTP ${r.status}`); return []; }
    const xml = await r.text(); const host = new URL(url).hostname.replace(/^www\./, '');
    const out = [];
    for (const m of xml.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)) {
      const it = m[0];
      const title = decode(it.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1]);
      const link = (it.match(/<link[^>]*href="([^"]+)"/)?.[1]) || decode(it.match(/<link[^>]*>([\s\S]*?)<\/link>/)?.[1]) || decode(it.match(/<guid[^>]*>([\s\S]*?)<\/guid>/)?.[1]);
      const when = Date.parse(decode(it.match(/<(?:pubDate|published|updated|dc:date)[^>]*>([\s\S]*?)<\//)?.[1]) || '');
      const desc = decode(it.match(/<(?:description|summary)[^>]*>([\s\S]*?)<\/(?:description|summary)>/)?.[1]).slice(0, 260);
      if (!title || !/^https?:\/\//.test(link || '')) continue;
      if (when && Date.now() - when > Number(process.env.MAX_AGE_DAYS || 5) * 864e5) continue;
      out.push({ title: title.slice(0, 150), url: link, outlet: host, desc, when: when || 0 });
    }
    return out.slice(0, 12);
  } catch (e) { console.log(`  feed ${url}: ${e.message}`); return []; }
}

/** Downloads an article and extracts its readable paragraphs (best effort). */
async function articleText(url) {
  try {
    const r = await timed(url, {}, 12000); if (!r.ok) return '';
    const html = (await r.text()).slice(0, 400000).replace(/<(script|style|nav|footer|aside|header|form)[\s\S]*?<\/\1>/gi, ' ');
    const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => decode(m[1])).filter((t) => t.split(' ').length >= 8 && !/cookie|subscribe|newsletter|sign up|all rights reserved/i.test(t));
    return paras.join('\n').slice(0, 5000);
  } catch { return ''; }
}

const FORMAT = `Reply in EXACTLY this format and nothing else:
<<<META>>>
{"title":"clear headline under 85 characters","description":"one sentence under 155 characters","imageQuery":"2 to 4 plain words describing a generic, relevant photo (a place, object or scene, never a named private person)","imageAlt":"short factual alt text","takeaways":["point","point","point"]}
<<<BODY>>>
(the article in markdown, with ## headings; do not repeat the title)`;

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

async function makeOne(cat, recent, used) {
  const lists = await Promise.all((FEEDS[cat] || []).map(readFeed));
  let items = lists.flat().filter((i) => !used.has(i.url));
  const seenT = new Set(); items = items.filter((i) => { const k = i.title.toLowerCase().slice(0, 50); if (seenT.has(k)) return false; seenT.add(k); return true; });
  items.sort((a, b) => b.when - a.when); items = items.slice(0, 30);
  if (items.length < 3) { console.log(`  ${cat}: only ${items.length} fresh feed items, skipping`); return null; }
  const avoid = recent.slice(0, 40).map((p) => `- ${p.title}`).join('\n') || '(none yet)';
  const menu = items.map((i, n) => `${n}. [${i.outlet}] ${i.title}${i.desc ? ' — ' + i.desc : ''}`).join('\n');
  const pick = await ai('You are an editor. Reply with JSON only.', `${CATS[cat].angle}\nFrom the numbered list, choose ONE story for a post and 2 to 3 items that cover it or a closely related theme (prefer different outlets). Skip anything graphic, defamatory, a rumour, or already covered below.\nAlready covered:\n${avoid}\n\nLIST:\n${menu}\n\nReply: {"indices":[n,n],"why":"short"}`, 3000);
  let idx; try { idx = JSON.parse(pick.slice(pick.indexOf('{'), pick.lastIndexOf('}') + 1)).indices; } catch { idx = null; }
  idx = [...new Set((idx || []).map(Number).filter((n) => Number.isInteger(n) && items[n]))].slice(0, 3);
  if (idx.length < 2) { console.log(`  ${cat}: no usable pick`); return null; }
  const chosen = idx.map((n) => items[n]);
  const texts = await Promise.all(chosen.map((c) => articleText(c.url)));
  const have = chosen.map((c, i) => ({ ...c, text: texts[i] || c.desc })).filter((c) => (c.text || '').length > 200);
  if (have.length < 2) { console.log(`  ${cat}: could not read 2 articles`); return null; }
  await sleep(Number(process.env.PACE_MS ?? 14000));
  const material = have.map((c, i) => `SOURCE ${i + 1} — ${c.outlet} — "${c.title}"\n${c.text}`).join('\n\n----\n\n');
  const text = await ai(`${COMMON}\nCategory: ${CATS[cat].angle}`, `${FORMAT}\n\nSOURCE MATERIAL:\n${material}`);
  const parsed = parse(text); if (!parsed) { console.log(`  ${cat}: bad format from model`); return null; }
  const { meta, body } = parsed;
  const title = String(meta.title || '').trim().slice(0, 100); if (title.length < 12) return null;
  const lines = body.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean).filter((l) => !/^#\s/.test(l)).map((l) => l.replace(/^\*{2}(.+)\*{2}$/, '$1'));
  const n = words(lines.join(' '));
  if (n < 400) { console.log(`  ${cat}: too short (${n} words)`); return null; }
  if (!lines.some((l) => l.startsWith('## '))) { console.log(`  ${cat}: no headings`); return null; }
  const sources = have.map((c) => ({ title: c.title, url: c.url, outlet: c.outlet }));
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

const all = await existing();
const used = new Set(all.flatMap((p) => (p.sources || []).map((x) => x.url)));
let made = 0, dead = false;
for (const cat of Object.keys(CATS)) {
  if (dead) break;
  let got = 0;
  for (let attempt = 0; attempt < PER + 1 && got < PER; attempt++) {
    try {
      if (made) await sleep(Number(process.env.PACE_MS ?? 14000));
      const p = await makeOne(cat, all, used);
      if (p) { await writeFile(path.join(DATA, `${p.slug}.json`), JSON.stringify(p, null, 2)); all.unshift(p); p.sources.forEach((x) => used.add(x.url)); got++; made++; console.log(`  + ${cat}: ${p.title} (${p.sources.length} sources, image: ${p.image ? 'yes' : 'cover'})`); }
    } catch (e) { console.warn(`  ${cat} attempt failed: ${e.message}`); if (/ai refused/.test(e.message)) { dead = true; break; } }
  }
}
console.log(`Done. ${made} new post(s).`);
if (!made) process.exit(1);
