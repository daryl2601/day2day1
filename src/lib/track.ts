import { getConsent } from './consent';

// Counts only. Names are allowlisted and values are short labels, so nothing a person types can be sent.
const EVENTS = ['tool_start', 'tool_complete', 'result_download', 'download_copy', 'signup', 'return_visit', 'ad_viewable', 'ad_click'] as const;
export type EventName = (typeof EVENTS)[number];

export function track(name: EventName, props: { tool?: string; page?: string; slot?: string } = {}) {
  try {
    if (!EVENTS.includes(name) || !getConsent()?.analytics) return;
    const clean = (v?: string) => (v ? v.replace(/[^a-z0-9/_-]/gi, '').slice(0, 60) : undefined);
    const body = JSON.stringify({ e: name, tool: clean(props.tool), page: clean(props.page ?? location.pathname), slot: clean(props.slot) });
    if (!navigator.sendBeacon?.('/api/e', new Blob([body], { type: 'application/json' }))) fetch('/api/e', { method: 'POST', body, keepalive: true });
  } catch { /* analytics must never break the page */ }
}

/** Once a day on a repeat visit. */
export function trackReturn() {
  try {
    const first = localStorage.getItem('d2d-first-seen');
    const today = new Date().toDateString();
    if (!first) { localStorage.setItem('d2d-first-seen', today); localStorage.setItem('d2d-last-seen', today); return; }
    if (localStorage.getItem('d2d-last-seen') !== today) { localStorage.setItem('d2d-last-seen', today); track('return_visit'); }
  } catch { /* ignore */ }
}
