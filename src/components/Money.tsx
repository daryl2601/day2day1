import { useEffect, useState, type FormEvent } from 'react';
import type { Intent } from '../lib/intent';
import { usePersist, today } from '../lib/persist';

const CATS = [
  { id: 'food', label: 'Food', c: '#ffb066' },
  { id: 'move', label: 'Transport', c: '#6fd3ff' },
  { id: 'fun', label: 'Fun', c: '#ff8fb3' },
  { id: 'home', label: 'Home', c: '#7dffb2' },
] as const;
type CatId = (typeof CATS)[number]['id'];
type Entry = { id: number; cat: CatId; amt: number; day: string };

const SEED: Entry[] = [
  { id: 1, cat: 'food', amt: 6.4, day: 'demo' },
  { id: 2, cat: 'move', amt: 3.1, day: 'demo' },
  { id: 3, cat: 'home', amt: 14.8, day: 'demo' },
];

const CURS = [['USD', '$'], ['NGN', '₦'], ['GBP', '£'], ['EUR', '€'], ['INR', '₹'], ['KES', 'KSh'], ['GHS', 'GH₵'], ['ZAR', 'R'], ['JPY', '¥'], ['CAD', 'CA$'], ['AUD', 'A$']] as const;
function guessCur(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const m: Record<string, string> = { 'Africa/Lagos': 'NGN', 'Africa/Nairobi': 'KES', 'Africa/Accra': 'GHS', 'Africa/Johannesburg': 'ZAR', 'Europe/London': 'GBP', 'Asia/Kolkata': 'INR', 'Asia/Calcutta': 'INR', 'Asia/Tokyo': 'JPY', 'America/Toronto': 'CAD', 'Australia/Sydney': 'AUD', 'Australia/Melbourne': 'AUD' };
    return m[tz] ?? (tz.startsWith('Europe/') ? 'EUR' : 'USD');
  } catch { return 'USD'; }
}

export default function Money({ demo = false }: { demo?: boolean }) {
  const [entries, setEntries] = usePersist<Entry[]>('d2d-money-v2', demo ? SEED : [], demo);
  const [amt, setAmt] = useState('');
  const [cur, setCur] = useState('USD');
  useEffect(() => { let c = guessCur(); try { c = localStorage.getItem('d2d-currency') || c; } catch {} setCur(c); }, []);
  const sym = CURS.find((x) => x[0] === cur)?.[1] ?? cur;
  const pickCur = (c: string) => { setCur(c); try { localStorage.setItem('d2d-currency', c); } catch {} };
  const day = demo ? 'demo' : today();

  // Smart Add can log a spend.
  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<Intent>).detail;
      if (i.kind === 'spend') setEntries((l) => [{ id: Date.now(), cat: i.cat, amt: i.amount, day: demo ? 'demo' : today() }, ...l].slice(0, 300));
    };
    window.addEventListener('d2d:intent', on);
    return () => window.removeEventListener('d2d:intent', on);
  }, [demo]);

  const fmt = (v: number) => v.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  // The demo's sample amounts are written in dollars; scale them so they look normal in the chosen currency.
  const RATE: Record<string, number> = { NGN: 1500, KES: 130, GHS: 15, INR: 85, JPY: 150, ZAR: 18 };
  const k = demo ? RATE[cur] ?? 1 : 1;
  const money = (v: number) => `${sym}${fmt(k > 1 ? Math.round(v * k / 10) * 10 : v)}`;
  const log = (cat: CatId) => {
    const v = parseFloat(amt.replace(/,/g, ''));
    if (!isFinite(v) || v <= 0) {
      if (!demo) return;
      const r = Math.round((2 + Math.random() * 14) * 10) / 10;
      setEntries((l) => [{ id: Date.now(), cat, amt: r, day }, ...l].slice(0, 12));
      return;
    }
    setEntries((l) => [{ id: Date.now(), cat, amt: Math.min(v, 1e9), day }, ...l].slice(0, 300));
    setAmt('');
  };
  const submit = (e: FormEvent) => e.preventDefault();

  const todays = entries.filter((e) => e.day === day);
  const total = todays.reduce((s, e) => s + e.amt, 0);
  const week = demo ? 0 : entries.filter((e) => (Date.parse(today()) - Date.parse(e.day)) / 86400000 < 7).reduce((s, e) => s + e.amt, 0);
  const by = CATS.map((c) => ({ ...c, sum: todays.filter((e) => e.cat === c.id).reduce((s, e) => s + e.amt, 0) }));
  const label = (id: CatId) => CATS.find((c) => c.id === id)!;

  return (
    <div className="glass widget spot" data-tilt>
      <div className="widget__head"><b>Spending<select className="money__cur" value={cur} onChange={(e) => pickCur(e.target.value)} aria-label="Currency">{CURS.map((c) => <option key={c[0]} value={c[0]}>{c[0]}</option>)}</select></b><span>{demo ? 'tap to log' : week ? `${money(week)} this week` : 'type an amount, pick a type'}</span></div>
      <div className="money__total"><b>{money(total)}</b><small>spent today</small></div>
      <div className="money__bar" aria-hidden="true">
        {by.map((c) => <i key={c.id} style={{ background: c.c, flexGrow: c.sum, flexBasis: 0 }} />)}
      </div>
      {!demo && (
        <form onSubmit={submit} style={{ margin: '14px 0 4px' }}>
          <input className="input" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder={`Amount in ${cur}, e.g. 2500`} aria-label="Amount spent" maxLength={12} />
        </form>
      )}
      <div className="chips">
        {CATS.map((c) => <button key={c.id} className="chip" style={{ ['--c' as string]: c.c }} onClick={() => log(c.id)}><i /> + {c.label}</button>)}
      </div>
      <ul className="ledger" aria-live="polite">
        {todays.slice(0, 4).map((e) => (
          <li key={e.id} style={{ ['--c' as string]: label(e.cat).c }}>
            <span><i />{label(e.cat).label}</span>
            <b>−{money(e.amt)} {!demo && <button aria-label="Remove entry" onClick={() => setEntries((l) => l.filter((x) => x.id !== e.id))} style={{ opacity: .5, marginLeft: 6 }}>×</button>}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
