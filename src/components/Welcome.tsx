import { useEffect, useState } from 'react';
import { supabase, isConfigured } from '../lib/supabase';

// Landing spot for the confirmation link in the signup email.
export default function Welcome() {
  const [state, setState] = useState<'checking' | 'ok' | 'failed'>('checking');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (!supabase) { setState('failed'); return; }
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const hadError = hash.get('error') || hash.get('error_code');
    if (hadError) { setState('failed'); return; }
    const t = setTimeout(async () => {
      const { data } = await supabase!.auth.getSession();
      if (data.session) { setEmail(data.session.user.email ?? ''); setState('ok'); }
      else setState((s) => (s === 'checking' ? 'failed' : s));
    }, 900);
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s) { setEmail(s.user.email ?? ''); setState('ok'); }
    });
    return () => { clearTimeout(t); data.subscription.unsubscribe(); };
  }, []);

  return (
    <div className="glass auth">
      <div className="sent" role="status">
        {state === 'checking' && (<><div className="envelope" aria-hidden="true">✨</div><p className="auth__sub">Confirming your email…</p></>)}
        {state === 'ok' && (
          <>
            <div className="envelope" aria-hidden="true">🎉</div>
            <h3>You’re confirmed</h3>
            <p className="auth__sub">{email ? <><b>{email}</b> is verified. </> : ''}Welcome to day2day. We’ll write to you when the first tools open.</p>
            <a className="btn" href="/profile/">Set up your profile →</a> <a className="btn btn--ghost" href="/">Back to the day</a>
          </>
        )}
        {state === 'failed' && (
          <>
            <div className="envelope" aria-hidden="true">🤔</div>
            <h3>That link didn’t work</h3>
            <p className="auth__sub">{isConfigured ? 'It may have expired or already been used. If you can log in, you are already confirmed.' : 'Accounts are not switched on yet (Supabase keys missing).'}</p>
            <a className="btn" href="/login/">Try logging in</a>
          </>
        )}
      </div>
    </div>
  );
}
