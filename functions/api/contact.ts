import { json, clip, type Env } from '../_shared/auth';

interface CEnv extends Env { RESEND_API_KEY?: string; CONTACT_TO?: string; CONTACT_FROM?: string; }

export const onRequestPost: PagesFunction<CEnv> = async ({ request, env }) => {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return json({ error: 'not configured' }, 501);
  let b: any;
  try { b = await request.json(); } catch { return json({ error: 'bad json' }, 400); }
  const name = clip(b?.name, 80), email = clip(b?.email, 120), message = clip(b?.message, 2000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) return json({ error: 'invalid' }, 400);
  const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM || 'day2day <onboarding@resend.dev>',
      to: [env.CONTACT_TO], reply_to: email,
      subject: `day2day contact: ${name}`.replace(/[\r\n]/g, ' '),
      html: `<p><b>${esc(name)}</b> (${esc(email)})</p><p>${esc(message).replace(/\n/g, '<br>')}</p>`,
    }),
  });
  return r.ok ? json({ ok: true }) : json({ error: 'send failed' }, 502);
};
