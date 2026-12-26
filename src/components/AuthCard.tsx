import { useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { track } from '../lib/track';
import { supabase, isConfigured, siteOrigin, friendlyError, passwordScore } from '../lib/supabase';

type Mode = 'signup' | 'login' | 'forgot';
type Msg = { kind: 'err' | 'ok' | 'warn'; text: string } | null;

export default function AuthCard({ initial = 'signup' as Mode }: { initial?: Mode }) {
  const [mode, setMode] = useState<Mode>(initial);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [sentTo, setSentTo] = useState<{ email: string; kind: 'confirm' | 'reset' } | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [trap, setTrap] = useState('');
  const [news, setNews] = useState(true);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('forgot') === '1') setMode('forgot');
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      // already signed in: no reason to show the form
      if (data.session && new URLSearchParams(window.location.search).get('forgot') !== '1' && location.pathname.startsWith('/login')) location.replace('/today/');
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setMsg(null);
    setSentTo(null);
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (trap) return; // bots fill the hidden field
    if (!supabase) {
      setMsg({ kind: 'warn', text: 'Accounts are not switched on yet. Add your Supabase keys (see README) and this form comes alive.' });
      return;
    }
    const mail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(mail)) return setMsg({ kind: 'err', text: 'That email does not look right.' });
    if (mode !== 'forgot' && password.length < 8) return setMsg({ kind: 'err', text: 'Use at least 8 characters for your password.' });

    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: mail,
          password,
          options: { emailRedirectTo: `${siteOrigin()}/welcome`, data: { ref: (() => { try { return localStorage.getItem('d2d-ref') || undefined; } catch { return undefined; } })() } },
        });
        if (error) throw error;
        track("signup");
        if (news) {
          // marketing opt-in: saved as a lead (best effort, never blocks signup)
          fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: mail, consent: true, source: 'signup', ref: (() => { try { return localStorage.getItem('d2d-ref') || ''; } catch { return ''; } })() }) }).catch(() => {});
        }
        if (data.user && data.user.identities?.length === 0) {
          setMsg({ kind: 'warn', text: 'That email already has an account. Log in, or reset your password.' });
        } else if (data.session) {
          setMsg({ kind: 'ok', text: 'You are in. Welcome to day2day.' });
        } else {
          setSentTo({ email: mail, kind: 'confirm' });
          setCooldown(45);
        }
      } else if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: mail, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: `${siteOrigin()}/reset-password` });
        if (error) throw error;
        setSentTo({ email: mail, kind: 'reset' });
        setCooldown(45);
      }
    } catch (err: any) {
      setMsg({ kind: 'err', text: friendlyError(err?.message, err?.code) });
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (!supabase || !sentTo || cooldown > 0) return;
    setBusy(true);
    const { error } =
      sentTo.kind === 'confirm'
        ? await supabase.auth.resend({ type: 'signup', email: sentTo.email, options: { emailRedirectTo: `${siteOrigin()}/welcome` } })
        : await supabase.auth.resetPasswordForEmail(sentTo.email, { redirectTo: `${siteOrigin()}/reset-password` });
    setBusy(false);
    if (error) setMsg({ kind: 'err', text: friendlyError(error.message, (error as any).code) });
    else { setMsg({ kind: 'ok', text: 'Sent again. Check spam too.' }); setCooldown(45); }
  }

  /* ---- signed in ---- */
  if (session) {
    return (
      <div className="glass auth" id="auth-card">
        <div className="sent">
          <div className="envelope" aria-hidden="true">🌅</div>
          <h3>You’re in</h3>
          <p className="auth__sub">Signed in as <b>{session.user.email}</b>. Your day syncs across devices. Dayo’s AI planner needs an account, so it is on for you.</p>
          <a className="btn" href="/today/">Open my day →</a>
          <button className="btn btn--ghost" onClick={() => supabase?.auth.signOut()}>Sign out</button>
        </div>
      </div>
    );
  }

  /* ---- email sent ---- */
  if (sentTo) {
    return (
      <div className="glass auth" id="auth-card">
        <div className="sent" role="status">
          <div className="envelope" aria-hidden="true">📬</div>
          <h3>{sentTo.kind === 'confirm' ? 'Confirm your email' : 'Check your inbox'}</h3>
          <p className="auth__sub">
            {sentTo.kind === 'confirm' ? 'We sent a confirmation link to ' : 'If an account exists for '}
            <b>{sentTo.email}</b>
            {sentTo.kind === 'confirm' ? '. Tap it to finish joining.' : ', a reset link is on its way.'}
          </p>
          {mode === 'signup' && (
          <label className="lead__ok"><input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} /> Send me tips, new features and offers by email. Unsubscribe any time.</label>
        )}

        {msg && <div className={`notice notice--${msg.kind}`}>{msg.text}</div>}
          <button className="btn btn--ghost" onClick={resend} disabled={busy || cooldown > 0}>
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend email'}
          </button>
          <button className="linkbtn" onClick={() => switchMode(mode === 'signup' ? 'signup' : 'login')}>Use a different email</button>
        </div>
      </div>
    );
  }

  const score = passwordScore(password);
  const titles: Record<Mode, [string, string]> = {
    signup: ['Join day2day', 'An account is optional. It saves your day and syncs it across devices.'],
    login: ['Welcome back', 'Pick up where your day left off.'],
    forgot: ['Reset your password', 'Enter your email and we’ll send a link.'],
  };

  return (
    <div className="glass auth" id="auth-card">
      {mode !== 'forgot' && (
        <div className="tabs" data-tab={mode} role="tablist" aria-label="Account">
          <i aria-hidden="true" />
          <button role="tab" aria-selected={mode === 'signup'} onClick={() => switchMode('signup')}>Sign up</button>
          <button role="tab" aria-selected={mode === 'login'} onClick={() => switchMode('login')}>Log in</button>
        </div>
      )}
      <h3>{titles[mode][0]}</h3>
      <p className="auth__sub">{titles[mode][1]}</p>

      {!isConfigured && (
        <div className="notice notice--warn" style={{ marginBottom: 16 }}>
          Preview mode: add Supabase keys to make this form live.
        </div>
      )}

      <form className="form" onSubmit={submit} noValidate>
        <div className="hp" aria-hidden="true">
          <label>Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" className="input" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>

        {mode !== 'forgot' && (
          <div className="field">
            <label htmlFor="password">
              Password
              {mode === 'login' && <a href="#" onClick={(e) => { e.preventDefault(); switchMode('forgot'); }}>Forgot?</a>}
            </label>
            <div className="pw">
              <input id="password" className="input" type={show ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
            </div>
            {mode === 'signup' && (
              <>
                <div className="meter" data-s={score} aria-hidden="true"><i /><i /><i /><i /></div>
                <span className="hint">{['Try a short sentence you will remember', 'Getting there', 'Good', 'Strong', 'Excellent'][score]}</span>
              </>
            )}
          </div>
        )}

        {msg && <div className={`notice notice--${msg.kind}`} role={msg.kind === 'err' ? 'alert' : 'status'}>{msg.text}</div>}

        <button className="btn" type="submit" disabled={busy} data-magnetic>
          {busy ? <span className="spinner" aria-label="Working" /> : (
            <>
              {mode === 'signup' ? 'Create my account' : mode === 'login' ? 'Log in' : 'Send reset link'}
              <span className="arrow" aria-hidden="true">→</span>
            </>
          )}
        </button>

        {mode === 'forgot' ? (
          <p className="fine"><button type="button" className="linkbtn" onClick={() => switchMode('login')}>← Back to log in</button></p>
        ) : (
          <p className="fine">By continuing you agree to our <a href="/terms/">Terms</a> and <a href="/privacy/">Privacy Policy</a>.</p>
        )}
      </form>
    </div>
  );
}
