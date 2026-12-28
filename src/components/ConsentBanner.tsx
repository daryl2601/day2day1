import { useEffect, useState } from 'react';
import { getConsent, setConsent, privacySignal } from '../lib/consent';
import { trackReturn } from '../lib/track';
import { ADS } from '../lib/ads.config';

/** A small bar at the bottom, not a blocking modal. One choice, remembered. Reopen with any [data-consent-open] button. */
export default function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);
  useEffect(() => {
    if (!getConsent()) { const t = setTimeout(() => setOpen(true), 1500); return () => clearTimeout(t); }
    trackReturn();
  }, []);
  useEffect(() => {
    const reopen = (e: Event) => { if ((e.target as HTMLElement).closest('[data-consent-open]')) { const c = getConsent(); setAnalytics(!!c?.analytics); setAds(!!c?.ads); setMore(true); setOpen(true); } };
    document.addEventListener('click', reopen);
    return () => document.removeEventListener('click', reopen);
  }, []);
  const save = (a: boolean, d: boolean) => { setConsent({ analytics: a, ads: d }); setOpen(false); setMore(false); if (a) trackReturn(); };
  useEffect(() => { document.body.classList.toggle('has-consent-bar', open); return () => document.body.classList.remove('has-consent-bar'); }, [open]);
  if (!open) return null;
  const locked = privacySignal();
  return (
    <div className="consent" role="region" aria-label="Cookie choices">
      <p><b>Your choice.</b> We use the cookies the site needs. With your permission we also count tool use{ADS.enabled ? ' and show ads that fit you' : ''}. <a href="/cookies/">Read more</a></p>
      {locked && <p className="consent__note">Your browser sends a privacy signal, so we treat both as off.</p>}
      {more && (
        <div className="consent__opts">
          <label><input type="checkbox" checked disabled /> Needed for the site to work</label>
          <label><input type="checkbox" checked={analytics} disabled={locked} onChange={(e) => setAnalytics(e.target.checked)} /> Count which tools are used</label>
          {ADS.enabled && <label><input type="checkbox" checked={ads} disabled={locked} onChange={(e) => setAds(e.target.checked)} /> Personalised ads</label>}
        </div>
      )}
      <div className="consent__go">
        {more ? <button className="btn" onClick={() => save(analytics, ads)}>Save choices</button> : <button className="btn" onClick={() => save(true, true)}>Accept all</button>}
        <button className="btn btn--ghost" onClick={() => save(false, false)}>Reject all</button>
        {!more && <button className="linkbtn" onClick={() => setMore(true)}>Choices</button>}
      </div>
    </div>
  );
}
