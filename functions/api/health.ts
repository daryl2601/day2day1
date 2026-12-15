// Public GET reveals nothing. Signed-in GET returns setup status; ?probe=1 makes one tiny real call. No secret is ever returned.
import { json, verifyUser, type Env } from '../_shared/auth';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  if (!(await verifyUser(request, env))) return json({ ok: true });
  const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const out: Record<string, unknown> = {
    ok: true,
    aiKeySet: !!env.GEMINI_API_KEY,
    supabaseUrlSet: /^https?:\/\//.test(env.PUBLIC_SUPABASE_URL ?? ''),
    supabaseAnonSet: !!env.PUBLIC_SUPABASE_ANON_KEY,
    leadsEmail: !!(env as any).RESEND_API_KEY,
  };
  if (url.searchParams.get('probe') === '1') {
    if (!env.GEMINI_API_KEY) return json({ ...out, probe: 'no key' });
    try {
      const r = await fetch(`${env.GEMINI_BASE || 'https://generativelanguage.googleapis.com'}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with the single word: ok' }] }], generationConfig: { maxOutputTokens: 256 } }),
      });
      const j: any = await r.json().catch(() => ({}));
      out.probe = r.ok ? 'ok' : 'failed';
      out.status = r.status;
      if (!r.ok) out.reason = String(j?.error?.message ?? '').replace(/key[=:]?\s*\S+/gi, 'key …').slice(0, 160);
    } catch { out.probe = 'network error'; }
  }
  return json(out);
};
