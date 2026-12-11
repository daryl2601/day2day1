// Where is this visitor, roughly? Cloudflare already knows from the network, free, with no permission prompt.
// It is city-level and can be off on mobile data, so the app offers an exact fix the person approves themselves.
import { json } from '../_shared/auth';

export const onRequestGet: PagesFunction = async ({ request }) => {
  const cf = (request as unknown as { cf?: Record<string, string | number> }).cf ?? {};
  const num = (v: unknown) => (v === undefined || v === '' || isNaN(Number(v)) ? null : Math.round(Number(v) * 100) / 100);
  return json({
    approx: true,
    city: (cf.city as string) || null,
    region: (cf.region as string) || null,
    country: (cf.country as string) || null,
    timezone: (cf.timezone as string) || null,
    lat: num(cf.latitude),
    lon: num(cf.longitude),
  });
};
