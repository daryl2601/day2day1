import { ALL, CATS, countByCat } from '../lib/posts';
import { TOOLS } from '../lib/tools';

// Every URL ends in a slash, exactly like each page's canonical link, so Google never meets a redirect.
export function GET() {
  const base = 'https://day2day.fun';
  const latest = ALL[0]?.date ?? '2026-12-24';
  const info = '2026-12-24';
  const mod = (u: string) => (u.startsWith('/blog/') && u !== '/blog/' && !u.startsWith('/blog/category/') ? ALL.find((p) => `/blog/${p.slug}/` === u)?.date ?? latest : u === '/' || u === '/blog/' || u.startsWith('/blog/category/') ? latest : info);
  const paths = ['/', '/about/', '/how-it-works/', '/faq/', '/pricing/', '/blog/', '/tools/', ...TOOLS.map((t) => `/tools/${t.slug}/`), '/contact/', '/privacy/', '/terms/', '/cookies/', '/accessibility/', '/security/', ...ALL.map((p) => `/blog/${p.slug}/`), ...CATS.filter((c) => countByCat(c.id) > 0).map((c) => `/blog/category/${c.id}/`)];
  const rows = paths.map((u) => `  <url><loc>${base}${u}</loc><lastmod>${mod(u)}</lastmod></url>`);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
