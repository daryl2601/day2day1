// Public GET reveals nothing. Signed-in GET returns setup status; ?probe=1 makes one tiny real call. No secret is ever returned.
import { AI_MODEL, completeAI, json, verifyUser, type Env } from '../_shared/auth';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  if (!(await verifyUser(request, env))) return json({ ok: true });
  const out: Record<string, unknown> = {
    ok: true,
    aiKeySet: !!env.CEREBRAS_API_KEY,
    aiModel: AI_MODEL(env),
    supabaseUrlSet: /^https?:\/\//.test(env.PUBLIC_SUPABASE_URL ?? ''),
    supabaseAnonSet: !!env.PUBLIC_SUPABASE_ANON_KEY,
    leadsEmail: !!(env as any).RESEND_API_KEY,
  };
  if (url.searchParams.get('probe') === '1') {
    if (!env.CEREBRAS_API_KEY) return json({ ...out, probe: 'no key' });
    try {
      const t = await completeAI(env, [{ role: 'user', content: 'Reply with the single word: ok' }], { maxTokens: 256, temperature: 0 });
      out.probe = t ? 'ok' : 'empty';
    } catch (e) { out.probe = 'failed'; out.reason = String((e as Error).message).replace(/key[=:]?\s*\S+/gi, 'key …').slice(0, 60); }
  }
  return json(out);
};
