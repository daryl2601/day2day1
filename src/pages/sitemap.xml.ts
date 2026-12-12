import { POSTS } from '../lib/site';
export function GET() {
  const base = 'https://day2day.fun';
  const urls = ['/', '/about', '/how-it-works', '/faq', '/pricing', '/blog', '/contact', '/privacy', '/terms', '/cookies', '/accessibility', ...POSTS.map((p) => `/blog/${p.slug}`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
