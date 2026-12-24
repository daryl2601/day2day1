// Cookie and ad choices. Nothing personalised loads before a clear "yes".
// Global Privacy Control and Do Not Track count as "no".
export interface Consent { v: 1; analytics: boolean; ads: boolean; ts: number }
const KEY = 'd2d-consent-v1';

export const privacySignal = (): boolean => {
  try {
    const n = navigator as Navigator & { globalPrivacyControl?: boolean; doNotTrack?: string };
    return n.globalPrivacyControl === true || n.doNotTrack === '1' || (window as unknown as { doNotTrack?: string }).doNotTrack === '1';
  } catch { return false; }
};
export function getConsent(): Consent | null {
  if (privacySignal()) return { v: 1, analytics: false, ads: false, ts: 0 };
  try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); return r && r.v === 1 ? r : null; } catch { return null; }
}
export function setConsent(c: { analytics: boolean; ads: boolean }) {
  const v: Consent = { v: 1, ...c, ts: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked */ }
  window.dispatchEvent(new CustomEvent('d2d:consent', { detail: v }));
}
