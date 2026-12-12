// Shared helpers for the Pages Functions. Files here have no onRequest export, so they are not routes.

export interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  /** Test hook only. Leave unset in production. */
  GEMINI_BASE?: string;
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
 * Only signed-in people can spend the Gemini quota, which keeps one free key safe from drive-by abuse.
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

/** Calls Gemini and returns the parsed JSON the model produced, or null. The key never leaves the server. */
export async function askGemini(env: Env, system: string, user: string, maxTokens = 1100): Promise<unknown | null> {
  maxTokens = Math.max(maxTokens, 1536); // thinking tokens share this budget, a small cap can return an empty answer
  if (!env.GEMINI_API_KEY) return null;
  const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const res = await fetch(`${env.GEMINI_BASE || 'https://generativelanguage.googleapis.com'}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.4, maxOutputTokens: maxTokens },
    }),
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  try {
    return JSON.parse(text.replace(/^```json\s*|\s*```$/g, ''));
  } catch {
    return null;
  }
}

export const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '');


export interface ChatTurn { role: 'user' | 'model'; text: string }
export interface ChatResult { text: string; sources: { title: string; url: string }[]; searched: boolean }

/** Multi-turn chat. Tries Google Search grounding first when asked, and quietly retries without it if that is refused. */
export async function chatGemini(env: Env, system: string, turns: ChatTurn[], search: boolean): Promise<ChatResult> {
  if (!env.GEMINI_API_KEY) throw new Error('no key');
  const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const url = `${env.GEMINI_BASE || 'https://generativelanguage.googleapis.com'}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const call = async (withSearch: boolean) => {
    const body: Record<string, unknown> = {
      systemInstruction: { parts: [{ text: system }] },
      contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
      generationConfig: { temperature: 0.75, maxOutputTokens: 3000 },
    };
    if (withSearch) body.tools = [{ google_search: {} }];
    return fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY! }, body: JSON.stringify(body) });
  };
  let searched = search;
  let res = await call(search);
  if (!res.ok && search) { searched = false; res = await call(false); }
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const data = (await res.json()) as any;
  const cand = data.candidates?.[0];
  const text = (cand?.content?.parts ?? []).map((p: any) => p.text ?? '').join('').trim();
  if (!text) throw new Error('empty');
  const seen = new Set<string>();
  const sources: { title: string; url: string }[] = [];
  for (const c of cand?.groundingMetadata?.groundingChunks ?? []) {
    const u = String(c?.web?.uri ?? '');
    if (!/^https:\/\//.test(u) || seen.has(u)) continue;
    seen.add(u);
    sources.push({ title: clip(c?.web?.title || new URL(u).hostname, 70), url: u });
    if (sources.length >= 4) break;
  }
  return { text, sources, searched: searched && sources.length > 0 };
}
