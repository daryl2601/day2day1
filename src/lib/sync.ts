// Cloud sync, kept deliberately simple: the handful of keys the widgets save locally are mirrored into ONE private
// row per person (see supabase/schema.sql). Newest write per key wins. Signed out, everything still works on the device.
import { supabase } from './supabase';
import { SYNC_KEYS } from './persist';

type Doc = Record<string, { v: string; t: number }>;
const META = 'd2dsync-meta';
let uid: string | null = null;
let timer: number | undefined;

const status = (state: 'off' | 'syncing' | 'synced' | 'error') => {
  (window as unknown as { __d2dSync?: string }).__d2dSync = state;
  window.dispatchEvent(new CustomEvent('d2d:sync-status', { detail: { state } }));
};

const readMeta = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(META) || '{}'); } catch { return {}; } };
const writeMeta = (m: Record<string, number>) => { try { localStorage.setItem(META, JSON.stringify(m)); } catch {} };

const browser = typeof window !== 'undefined' && typeof Storage !== 'undefined';
const nativeSet = browser ? Storage.prototype.setItem : (() => {}) as unknown as Storage['setItem'];
const nativeRemove = browser ? Storage.prototype.removeItem : (() => {}) as unknown as Storage['removeItem'];

async function push() {
  if (!supabase || !uid) return;
  status('syncing');
  const meta = readMeta();
  const doc: Doc = {};
  for (const k of SYNC_KEYS) {
    const v = localStorage.getItem(k);
    if (v !== null) doc[k] = { v, t: meta[k] ?? Date.now() };
  }
  const { error } = await supabase.from('user_state').upsert({ user_id: uid, data: doc, updated_at: new Date().toISOString() });
  status(error ? 'error' : 'synced');
}

const schedule = () => { clearTimeout(timer); timer = window.setTimeout(push, 1800); };

async function pull() {
  if (!supabase || !uid) return;
  status('syncing');
  const { data, error } = await supabase.from('user_state').select('data').eq('user_id', uid).maybeSingle();
  if (error) return status('error');
  const remote = (data?.data ?? {}) as Doc;
  const meta = readMeta();
  let changed = false;
  let needPush = !data;
  for (const k of SYNC_KEYS) {
    const r = remote[k];
    const lt = meta[k] ?? 0;
    if (r && r.t > lt) {
      nativeSet.call(localStorage, k, r.v);
      meta[k] = r.t;
      changed = true;
    } else if (localStorage.getItem(k) !== null && (!r || lt > r.t)) needPush = true;
  }
  writeMeta(meta);
  if (changed) window.dispatchEvent(new Event('d2d:synced'));
  if (needPush) await push(); else status('synced');
}

const OWNER_KEY = 'd2dsync-owner';
function wipeLocal() {
  try {
    for (const k of SYNC_KEYS) nativeRemove.call(localStorage, k);
    nativeRemove.call(localStorage, 'd2dsync-meta');
    sessionStorage.removeItem('d2dgenie-chat');
  } catch {}
}

function start() {
  if (!supabase || !browser) return;
  // Notice every local write to a synced key and stamp it, so the newest copy can win later.
  Storage.prototype.setItem = function (k: string, v: string) {
    nativeSet.call(this, k, v);
    if (this === localStorage && (SYNC_KEYS as readonly string[]).includes(k)) {
      const m = readMeta(); m[k] = Date.now(); writeMeta(m);
      if (uid) schedule();
    }
  };
  Storage.prototype.removeItem = function (k: string) { nativeRemove.call(this, k); };

  supabase.auth.getSession().then(({ data }) => {
    uid = data.session?.user.id ?? null;
    if (uid) pull(); else status('off');
  });
  supabase.auth.onAuthStateChange((evt, session) => {
    const next = session?.user.id ?? null;
    if (next && next !== uid) {
      // a different person signing in on this device must never inherit the last person's data
      let owner: string | null = null;
      try { owner = localStorage.getItem(OWNER_KEY); } catch {}
      if (owner && owner !== next) { wipeLocal(); window.dispatchEvent(new Event('d2d:synced')); }
      try { nativeSet.call(localStorage, OWNER_KEY, next); } catch {}
      uid = next; pull();
    }
    if (!next) { uid = null; status('off'); }
    if (evt === 'SIGNED_OUT') {
      status('off');
      // signing out clears this device, the data stays safe in the account
      wipeLocal();
      try { localStorage.removeItem(OWNER_KEY); } catch {}
      if (!location.pathname.startsWith('/login')) location.assign('/');
    }
  });
  window.addEventListener('online', () => uid && push());
  window.addEventListener('d2d:sync-retry', () => { if (uid) pull(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && uid) push(); });
}

export async function authToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

start();
