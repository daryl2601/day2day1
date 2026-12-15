// Welcome-kit sign-ups. Saves the email to Supabase `leads` and, if Resend is configured, emails the kit link.
import { clip, json, type Env } from '../_shared/auth';

interface LEnv extends Env { RESEND_API_KEY?: string; CONTACT_FROM?: string; SITE_URL?: string; LEADS_NOTIFY?: string; }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export const onRequestPost: PagesFunction<LEnv> = async ({ request, env }) => {
  let b: any; try { b = await request.json(); } catch { return json({ error: 'bad json' }, 400); }
  if (b?.website) return json({ ok: true }); // honeypot
  const email = clip(b?.email, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'invalid email' }, 400);
  if (b?.consent !== true) return json({ error: 'consent needed' }, 400);
  const source = clip(b?.source, 40) || 'welcome-popup';
  const ref = clip(b?.ref, 12) || null;

  // 1) save the lead (anon key + insert-only policy; the list cannot be read from the site)
  let saved = false;
  const base = (env.PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '');
  if (/^https?:\/\//.test(base) && env.PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const r = await fetch(`${base}/rest/v1/leads?on_conflict=email`, {
        method: 'POST',
        headers: { apikey: env.PUBLIC_SUPABASE_ANON_KEY, authorization: `Bearer ${env.PUBLIC_SUPABASE_ANON_KEY}`, 'content-type': 'application/json', prefer: 'resolution=ignore-duplicates,return=minimal' },
        body: JSON.stringify({ email, source, ref, consent: true, consent_at: new Date().toISOString() }),
      });
      saved = r.ok || r.status === 409;
    } catch {}
  }

  // 2) email the kit if a sender is configured
  let emailed = false;
  if (env.RESEND_API_KEY) {
    const site = (env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '');
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          from: env.CONTACT_FROM || 'day2day <onboarding@resend.dev>',
          to: [email],
          subject: 'Your 7-Day Fresh Start Kit is ready',
          html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;padding:24px"><h1 style="margin:0 0 12px">Your Fresh Start Kit ✨</h1><p>Thanks for joining day2day. One small thing a day for seven days: habits, focus, money and mood.</p><p><a href="${esc(site)}/fresh-start" style="display:inline-block;background:#ff7a5c;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600">Open my kit</a></p><p>Create your free account to keep your streaks across devices: <a href="${esc(site)}/#join">${esc(site)}</a></p><p style="color:#777;font-size:12px">You asked for this at day2day.fun. Reply to this email and ask us to stop at any time.</p></div>`,
        }),
      });
      emailed = r.ok;
    } catch {}
  }
  return json({ ok: true, saved, emailed });
};
