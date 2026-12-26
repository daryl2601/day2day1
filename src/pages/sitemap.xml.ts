import { sitemapXml } from '../lib/sitemap';

// The one sitemap. Every URL is an https apex URL ending in a slash, like each page's canonical link.
export function GET() {
  return new Response(sitemapXml(), { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600, must-revalidate' } });
}
