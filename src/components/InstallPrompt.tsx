import { useEffect, useState } from 'react';
import Icon from './Icon';

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const DISMISS = 'd2d-install-dismissed';
/** Offers "add to home screen" only after someone has finished something useful (a download, a copy, a saved habit). Never on first load. */
export default function InstallPrompt() {
  const [ev, setEv] = useState<BIP | null>(null); const [show, setShow] = useState(false); const [ios, setIos] = useState(false);
  useEffect(() => {
    if (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone) return;
    try { if (localStorage.getItem(DISMISS)) return; } catch { /* storage blocked */ }
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent));
    const bip = (e: Event) => { e.preventDefault(); setEv(e as BIP); };
    const win = () => setShow(true);
    addEventListener('beforeinstallprompt', bip); addEventListener('d2d:success', win);
    return () => { removeEventListener('beforeinstallprompt', bip); removeEventListener('d2d:success', win); };
  }, []);
  const hide = () => { setShow(false); try { localStorage.setItem(DISMISS, String(Date.now())); } catch { /* storage blocked */ } };
  if (!show || (!ev && !ios)) return null;
  return (
    <aside className="install glass" role="dialog" aria-label="Add day2day to your home screen">
      <span className="install__ic" aria-hidden="true"><Icon name="download" size={22} /></span>
      <div><b>Nice, that worked.</b><p>{ev ? 'Add day2day to your home screen so your tools are one tap away.' : 'To add day2day to your home screen, tap Share, then Add to Home Screen.'}</p></div>
      <div className="install__b">
        {ev && <button className="btn" onClick={async () => { await ev.prompt(); hide(); }}>Install</button>}
        <button className="btn btn--ghost" onClick={hide}>Not now</button>
      </div>
    </aside>
  );
}
