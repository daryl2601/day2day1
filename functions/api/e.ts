import type { Env } from '../_shared/auth';

// Receives anonymous event counts. No cookies, no IP stored by us, no user ids, no typed content.
// TODO(owner): choose where counts go (Cloudflare Analytics Engine, a Supabase table, or a provider). For now they appear in the Pages function logs.
const OK = new Set(['tool_start', 'tool_complete', 'result_download', 'download_copy', 'signup', 'return_visit', 'ad_viewable', 'ad_click']);
export const onRequestPost: PagesFunction<Env> = async ({ request }) => {
  try {
    const b = (await request.json()) as { e?: string; tool?: string; page?: string; slot?: string };
    if (b.e && OK.has(b.e)) console.log(JSON.stringify({ e: b.e, tool: b.tool, page: b.page, slot: b.slot }));
  } catch { /* ignore bad bodies */ }
  return new Response(null, { status: 204 });
};
