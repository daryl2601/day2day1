// "Is the AI live?" Public GET says what is configured, never any secret. Signed-in GET ?probe=1 makes one tiny real call.
import { json, verifyUser, type Env } from '../_shared/auth';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const out: Record<string, unknown> = {
    functions: true,
    geminiKeySet: !!env.GEMINI_API_KEY,
    supabaseUrlSet: /^https?:\/\//.test(env.PUBLIC_SUPABASE_URL ?? ''),
    supabaseAnonSet: !!env.PUBLIC_SUPABASE_ANON_KEY,
    model: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  };
  if (url.searchParams.get('probe') === '1') {
    if (!(await verifyUser(request, env))) return json({ ...out, probe: 'sign in first' }, 401);
    if (!env.GEMINI_API_KEY) return json({ ...out, probe: 'no key' });
    try {
      const r = await fetch(`${env.GEMINI_BASE || 'https://generativelanguage.googleapis.com'}/v1beta/models/${encodeURIComponent(out.model as string)}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with the single word: ok' }] }], generationConfig: { maxOutputTokens: 256 } }),
      });
      const j: any = await r.json().catch(() => ({}));
      out.probe = r.ok ? 'ok' : 'failed';
      out.status = r.status;
      if (!r.ok) out.googleSays = String(j?.error?.message ?? '').slice(0, 160); // e.g. wrong model name, invalid key, quota
    } catch { out.probe = 'network error'; }
  }
  return json(out);
};
