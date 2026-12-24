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
  const canUse = true; // tools are free for everyone; an account only saves and syncs
  const consume = () => { /* no limit: kept so tools can still call it */ };
  return { canUse, signedIn, used, ready, consume, gated: false };
}
export type Gate = ReturnType<typeof useGate>;
