import { useEffect, useState, type FormEvent } from 'react';
import { supabase, isConfigured, friendlyError, passwordScore } from '../lib/supabase';

type Phase = 'checking' | 'ready' | 'invalid' | 'done';

export default function ResetPassword() {
  const [phase, setPhase] = useState<Phase>('checking');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!supabase) { setPhase('invalid'); return; }
    // The recovery link lands here with tokens in the URL hash; the client turns them into a session.
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setPhase('ready');
    });
    const t = setTimeout(async () => {
      const { data: s } = await supabase!.auth.getSession();
      setPhase((p) => (p === 'checking' ? (s.session ? 'ready' : 'invalid') : p));
    }, 1200);
    return () => { data.subscription.unsubscribe(); clearTimeout(t); };
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr('');
    if (pw.length < 8) return setErr('Use at least 8 characters.');
    if (pw !== pw2) return setErr('The two passwords do not match.');
    setBusy(true);
    const { error } = await supabase!.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setErr(friendlyError(error.message, (error as any).code));
    setPhase('done');
    await supabase!.auth.signOut();
  }

  const score = passwordScore(pw);

  return (
    <div className="glass auth">
      {phase === 'checking' && (
        <div className="sent"><div className="envelope" aria-hidden="true">🔐</div><p className="auth__sub">Checking your link…</p></div>
      )}

      {phase === 'invalid' && (
        <div className="sent">
          <div className="envelope" aria-hidden="true">⏳</div>
          <h3>This link has expired</h3>
          <p className="auth__sub">{isConfigured ? 'Reset links work once and only for a short while. Ask for a fresh one.' : 'Accounts are not switched on yet (Supabase keys missing).'}</p>
          <a className="btn" href="/login/?forgot=1">Request a new link</a>
        </div>
      )}

      {phase === 'ready' && (
        <>
          <h3>Choose a new password</h3>
          <p className="auth__sub">Make it one you have not used elsewhere.</p>
          <form className="form" onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="np">New password</label>
              <div className="pw">
                <input id="np" className="input" type={show ? 'text' : 'password'} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} minLength={8} required />
                <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show}>{show ? 'Hide' : 'Show'}</button>
              </div>
              <div className="meter" data-s={score} aria-hidden="true"><i /><i /><i /><i /></div>
            </div>
            <div className="field">
              <label htmlFor="np2">Confirm password</label>
              <input id="np2" className="input" type={show ? 'text' : 'password'} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} required />
            </div>
            {err && <div className="notice notice--err" role="alert">{err}</div>}
            <button className="btn" disabled={busy}>{busy ? <span className="spinner" aria-label="Saving" /> : 'Save new password'}</button>
          </form>
        </>
      )}

      {phase === 'done' && (
        <div className="sent" role="status">
          <div className="envelope" aria-hidden="true">✅</div>
          <h3>Password updated</h3>
          <p className="auth__sub">You can log in with your new password now.</p>
          <a className="btn" href="/login/">Go to log in</a>
        </div>
      )}
    </div>
  );
}
