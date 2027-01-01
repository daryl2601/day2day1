import { TOOLS, lifeNeed } from '../lib/tools';
export const GET = () => new Response(JSON.stringify(TOOLS.map((t) => ({ s: t.slug, n: t.name, d: t.short, g: lifeNeed(t.slug) }))), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
