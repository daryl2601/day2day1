import { createClient } from '@supabase/supabase-js';

const url = String(import.meta.env.PUBLIC_SUPABASE_URL ?? '').trim();
const key = String(import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

/** False until real Supabase keys are set, so the UI can explain instead of crashing. */
export const isConfigured = Boolean(/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(url) && key && !url.includes('YOUR-PROJECT'));

// Implicit flow on purpose: a confirmation or reset link opened on a different device
// than the one that requested it (very common on phones) still works.
export const supabase = isConfigured
  ? createClient(url as string, key as string, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' },
    })
  : null;

export const siteOrigin = (): string =>
  typeof window !== 'undefined' ? window.location.origin : (import.meta.env.PUBLIC_SITE_URL ?? 'https://day2day.fun');

/** Turn Supabase's technical messages into something a person can act on. */
export function friendlyError(message: string | undefined, code?: string): string {
  const m = (message ?? '').toLowerCase();
  if (code === 'over_email_send_rate_limit' || m.includes('rate limit') || m.includes('security purposes'))
    return 'Too many emails requested. Give it a minute, then try again.';
  if (m.includes('invalid login credentials')) return 'That email and password do not match.';
  if (m.includes('email not confirmed')) return 'Confirm your email first. We sent you a link when you signed up.';
  if (m.includes('already registered')) return 'That email already has an account. Try logging in instead.';
  if (m.includes('password should be at least')) return 'Pick a password with at least 8 characters.';
  if (m.includes('same as the old')) return 'Choose a password you have not used before.';
  if (m.includes('failed to fetch') || m.includes('network')) return 'Could not reach the server. Check your connection and retry.';
  if (m.includes('expired') || m.includes('invalid')) return 'That link has expired. Request a fresh one.';
  return message || 'Something went wrong. Please try again.';
}

/** 0-4 score used by the password meter. */
export function passwordScore(pw: string): number {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}
