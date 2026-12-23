import { ALL, CATS, countByCat } from '../lib/posts';
import { TOOLS } from '../lib/tools';

// Same list as sitemap.xml, as plain text: a second way for Google to find every page.
export function GET() {
  const base = 'https://day2day.fun';
  const paths = ['/', '/about/', '/how-it-works/', '/faq/', '/pricing/', '/blog/', '/tools/', ...TOOLS.map((t) => `/tools/${t.slug}/`), '/contact/', '/privacy/', '/terms/', '/cookies/', '/accessibility/', ...ALL.map((p) => `/blog/${p.slug}/`), ...CATS.filter((c) => countByCat(c.id) > 0).map((c) => `/blog/category/${c.id}/`)];
  return new Response(paths.map((u) => base + u).join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
