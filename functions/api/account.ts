import { json, verifyUser, type Env } from '../_shared/auth';

// Self serve account deletion.
// Needs one extra secret on Cloudflare Pages: SUPABASE_SERVICE_ROLE_KEY (Supabase > Project settings > API > service_role).
// Never expose that key in the browser. Without it this route answers 501 and the page tells the person to email us.
interface E2 extends Env { SUPABASE_SERVICE_ROLE_KEY?: string }

export const onRequestPost: PagesFunction<E2> = async ({ request, env }) => {
  const uid = await verifyUser(request, env);
  if (!uid) return json({ error: 'Please log in again and retry.' }, 401);
  const body = (await request.json().catch(() => ({}))) as { confirm?: string };
  if (body.confirm !== 'DELETE') return json({ error: 'Type DELETE to confirm.' }, 400);
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  const base = (env.PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '');
  if (!key || !base) return json({ error: 'not_configured' }, 501);
  const h = { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json' };
  // 1. synced data, 2. the login itself
  const a = await fetch(`${base}/rest/v1/user_state?user_id=eq.${encodeURIComponent(uid)}`, { method: 'DELETE', headers: h });
  const b = await fetch(`${base}/auth/v1/admin/users/${encodeURIComponent(uid)}`, { method: 'DELETE', headers: h });
  if (!a.ok && a.status !== 404) return json({ error: 'Could not remove your synced data. Nothing was deleted. Please email hello@day2day.fun.' }, 502);
  if (!b.ok) return json({ error: 'Your data was removed but the login could not be. Please email hello@day2day.fun.' }, 502);
  return json({ ok: true });
};
