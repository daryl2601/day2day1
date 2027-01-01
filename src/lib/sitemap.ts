import { ALL } from './posts';
import { TOOLS } from './tools';

export const SITE = 'https://day2day.fun';
const INFO_DATE = '2026-12-24';

// Dated news posts (auto-generated) are kept reachable but noindexed, so they stay out of the sitemap.
export const isIndexable = (p: { auto?: boolean }) => !p.auto;

export interface Entry { loc: string; lastmod: string }

export function sitemapEntries(): Entry[] {
  const guides = ALL.filter(isIndexable);
  const latestGuide = guides[0]?.date ?? INFO_DATE;
  const entries: Entry[] = [
    ...['/', '/about/', '/how-it-works/', '/faq/', '/pricing/', '/tools/', '/contact/', '/privacy/', '/terms/', '/cookies/', '/accessibility/', '/security/', '/licenses/'].map((p) => ({ loc: p, lastmod: p === '/' ? latestGuide : INFO_DATE })),
    { loc: '/blog/', lastmod: latestGuide },
    ...TOOLS.filter((t) => !t.canonicalSlug).map((t) => ({ loc: `/tools/${t.slug}/`, lastmod: INFO_DATE })),
    ...guides.map((p) => ({ loc: `/blog/${p.slug}/`, lastmod: p.date })),
  ];
  return entries.map((e) => ({ loc: SITE + e.loc, lastmod: e.lastmod }));
}

export function sitemapXml() {
  const rows = sitemapEntries().map((e) => `  <url><loc>${e.loc}</loc><lastmod>${e.lastmod}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}
