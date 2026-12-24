// Welcome-kit sign-ups. Saves the email to Supabase `leads` and, if Resend is configured, emails the kit link.
import { clip, json, type Env } from '../_shared/auth';
import { KIT_DAYS } from '../../src/lib/kit';

interface LEnv extends Env { RESEND_API_KEY?: string; CONTACT_FROM?: string; SITE_URL?: string; LEADS_NOTIFY?: string; }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

const kitHtml = (site: string) => `<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto;padding:24px;color:#1a1530"><h1 style="margin:0 0 8px;font-size:24px">Your 7-Day Fresh Start Kit</h1><p style="margin:0 0 18px;color:#555">One small thing a day for seven days. Do them in order.</p>${KIT_DAYS.map(([t, d, a]) => `<h2 style="font-size:16px;margin:20px 0 4px">${esc(t)}</h2><p style="margin:0 0 4px">${esc(d)}</p><p style="margin:0;color:#777;font-size:13px">${esc(a)}</p>`).join('')}<p style="margin:26px 0"><a href="${esc(site)}/fresh-start/" style="display:inline-block;background:#1a1530;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600">Open the kit on day2day</a></p><p style="color:#777;font-size:12px">You asked for this kit at day2day.fun. We will only email you when something useful is new. Reply with "unsubscribe" and we will remove you.</p></div>`;
const kitText = (site: string) => `Your 7-Day Fresh Start Kit\n\n${KIT_DAYS.map(([t, d, a]) => `${t}\n${d}\n${a}`).join('\n\n')}\n\nOpen it online: ${site}/fresh-start/\n\nYou asked for this at day2day.fun. Reply "unsubscribe" to be removed.`;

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
          subject: 'Your 7-Day Fresh Start Kit',
          html: kitHtml(site),
          text: kitText(site),
          reply_to: env.LEADS_NOTIFY || undefined,
        }),
      });
      emailed = r.ok;
    } catch {}
  }
  return json({ ok: true, saved, emailed });
};
