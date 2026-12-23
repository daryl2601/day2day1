import { useEffect, useState } from 'react';
import { supabase, isConfigured } from './supabase';

const KEY = 'd2d-free-try-v1';

/**
 * One free try for every visitor, then a free account to keep going.
 * This is a friendly nudge kept on the device (it is not security): the tools themselves run in the browser.
 * If accounts are not switched on, nothing is locked.
 */
export function useGate() {
  const [signedIn, setSignedIn] = useState(false);
  const [used, setUsed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setUsed(localStorage.getItem(KEY) === '1'); } catch { /* blocked storage: treat as unused */ }
    if (!supabase) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => { setSignedIn(!!data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => data.subscription.unsubscribe();
  }, []);
  const canUse = !isConfigured || signedIn || !used;
  const consume = () => { if (signedIn || !isConfigured) return; try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ } setUsed(true); };
  return { canUse, signedIn, used, ready, consume, gated: isConfigured && !signedIn };
}
export type Gate = ReturnType<typeof useGate>;
