import { ALL, CATS, countByCat } from '../lib/posts';
import { TOOLS } from '../lib/tools';

// Every URL ends in a slash, exactly like each page's canonical link, so Google never meets a redirect.
export function GET() {
  const base = 'https://day2day.fun';
  const today = new Date().toISOString().slice(0, 10);
  const paths = ['/', '/about/', '/how-it-works/', '/faq/', '/pricing/', '/blog/', '/tools/', ...TOOLS.map((t) => `/tools/${t.slug}/`), '/contact/', '/privacy/', '/terms/', '/cookies/', '/accessibility/', ...ALL.map((p) => `/blog/${p.slug}/`), ...CATS.filter((c) => countByCat(c.id) > 0).map((c) => `/blog/category/${c.id}/`)];
  const rows = paths.map((u) => `  <url><loc>${base}${u}</loc><lastmod>${today}</lastmod></url>`);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
