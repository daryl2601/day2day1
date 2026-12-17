import { ALL, CATS, countByCat } from '../lib/posts';
import { TOOLS } from '../lib/tools';
export function GET() {
  const base = 'https://day2day.fun';
  const urls = ['/', '/about', '/how-it-works', '/faq', '/pricing', '/blog', '/tools', ...TOOLS.map((t) => `/tools/${t.slug}`), '/contact', '/privacy', '/terms', '/cookies', '/accessibility', ...ALL.map((p) => `/blog/${p.slug}`), ...CATS.filter((c) => countByCat(c.id) > 0).map((c) => `/blog/category/${c.id}`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
