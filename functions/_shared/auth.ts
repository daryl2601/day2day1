// Shared helpers for the Pages Functions. Files here have no onRequest export, so they are not routes.

export interface Env {
  CEREBRAS_API_KEY?: string;
  CEREBRAS_MODEL?: string;
  /** Test hook only. Leave unset in production. */
  CEREBRAS_BASE?: string;
  PUBLIC_SUPABASE_URL?: string;
  PUBLIC_SUPABASE_ANON_KEY?: string;
}

export const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });

/**
 * Confirms the caller is a signed-in day2day user by asking Supabase to validate their token.
 * Only signed-in people can spend the AI quota, which keeps one free key safe from drive-by abuse.
 */
export async function verifyUser(request: Request, env: Env): Promise<string | null> {
  const auth = request.headers.get('authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !env.PUBLIC_SUPABASE_URL || !env.PUBLIC_SUPABASE_ANON_KEY) return null;
  try {
    const res = await fetch(`${env.PUBLIC_SUPABASE_URL.replace(/\/$/, '')}/auth/v1/user`, {
      headers: { apikey: env.PUBLIC_SUPABASE_ANON_KEY, authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const u = (await res.json()) as { id?: string };
    return typeof u.id === 'string' ? u.id : null;
  } catch {
    return null;
  }
}

export const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '');

export interface ChatTurn { role: 'user' | 'model'; text: string }
export interface ChatResult { text: string; sources: { title: string; url: string }[]; searched: boolean }

export const AI_MODEL = (env: Env) => env.CEREBRAS_MODEL || 'gpt-oss-120b';

/** One chat-completions call to Cerebras. The key never leaves the server. */
export async function completeAI(env: Env, messages: { role: string; content: string }[], opts: { maxTokens: number; temperature: number; json?: boolean; effort?: 'low' | 'medium' | 'high' }): Promise<string> {
  if (!env.CEREBRAS_API_KEY) throw new Error('no key');
  const model = AI_MODEL(env);
  const url = `${env.CEREBRAS_BASE || 'https://api.cerebras.ai'}/v1/chat/completions`;
  const build = (withJson: boolean) => JSON.stringify({
    model, messages, temperature: opts.temperature, max_completion_tokens: opts.maxTokens,
    ...(model.startsWith('gpt-oss') ? { reasoning_effort: opts.effort ?? 'low' } : {}), // lets Dayo think before answering
    ...(withJson ? { response_format: { type: 'json_object' } } : {}),
  });
  const send = (b: string) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${env.CEREBRAS_API_KEY}` }, body: b });
  let res = await send(build(!!opts.json));
  if (res.status === 400 && opts.json) res = await send(build(false)); // some models reject JSON mode; we parse leniently below
  if (!res.ok) throw new Error(`ai ${res.status}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return (data.choices?.[0]?.message?.content ?? '').trim();
}

/** Pulls the first JSON object out of a model reply, tolerating code fences and chatter. */
export function parseLooseJson(text: string): unknown | null {
  const t = text.replace(/^```(?:json)?\s*|\s*```$/g, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; }
}

/** Asks the model for JSON and returns it parsed, or null. */
export async function askAI(env: Env, system: string, user: string, maxTokens = 1100): Promise<unknown | null> {
  maxTokens = Math.max(maxTokens, 1536); // reasoning tokens share this budget, a small cap can return an empty answer
  if (!env.CEREBRAS_API_KEY) return null;
  const text = await completeAI(env, [{ role: 'system', content: system + '\nReply with one JSON object and nothing else.' }, { role: 'user', content: user }], { maxTokens, temperature: 0.4, json: true });
  return parseLooseJson(text);
}

/** Multi-turn chat. The model reasons privately before it answers. */
export async function chatAI(env: Env, system: string, turns: ChatTurn[], _search = false): Promise<ChatResult> {
  const text = await completeAI(env, [{ role: 'system', content: system }, ...turns.map((t) => ({ role: t.role === 'user' ? 'user' : 'assistant', content: t.text }))], { maxTokens: 3500, temperature: 0.75, effort: 'medium' });
  if (!text) throw new Error('empty');
  return { text, sources: [], searched: false };
}
