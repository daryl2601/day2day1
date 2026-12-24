import { useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { applyPrefs, AVATARS } from '../lib/prefs';

/** Top-bar profile: shows who is signed in and lets them sign out from any page. */
export default function AccountMenu() {
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); if (data.session) document.documentElement.dataset.auth = 'in'; else delete document.documentElement.dataset.auth; applyPrefs((data.session?.user.user_metadata ?? {}) as { accent?: string }); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); if (s) document.documentElement.dataset.auth = 'in'; else delete document.documentElement.dataset.auth; });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!open) return;
    const off = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', off);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
  }, [open]);

  if (!session) {
    return (<>
      <a href="/login/">Log in</a>
      <a className="cta" href="/#join" data-magnetic>Sign up</a>
    </>);
  }
  const email = session.user.email ?? 'you';
  const name = (session.user.user_metadata?.name as string | undefined) || email.split('@')[0];
  return (
    <div className="acct" ref={box}>
      <button className="acct__btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="acct__av" style={{ background: (session.user.user_metadata?.avatar as string) || AVATARS[0] }} aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
        <span className="acct__nm">{name}</span>
      </button>
      {open && (
        <div className="acct__menu" role="menu">
          <p className="acct__who">Signed in as<br /><b>{email}</b></p>
          <a role="menuitem" href="/today/">My day</a>
          <a role="menuitem" href="/profile/">My profile</a>
          <button role="menuitem" disabled={busy} onClick={async () => { setBusy(true); await supabase?.auth.signOut(); }}>
            {busy ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  );
}
