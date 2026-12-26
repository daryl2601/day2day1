import { useMemo } from 'react';
import { usePersist } from '../../lib/persist';

interface Item { d: string; q: number; p: number }
const CUR: Record<string, string> = { NGN: '₦', USD: '$', GBP: '£', EUR: '€', CAD: 'CA$', GHS: 'GH₵', KES: 'KSh ', ZAR: 'R' };
// Local calendar date. toISOString() is UTC and shows the wrong day near midnight outside Greenwich.
const localDate = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const init = () => ({ kind: 'Invoice', no: 'INV-001', date: localDate(), due: '', cur: 'NGN', from: '', fromInfo: '', to: '', toInfo: '', tax: 0, disc: 0, pay: '', note: 'Thank you for your business.', items: [{ d: '', q: 1, p: 0 }] as Item[] });

export default function Invoice() {
  const [v, setV] = usePersist('d2d-invoice-v1', init());
  const set = (k: string, x: unknown) => setV({ ...v, [k]: x });
  const setItem = (i: number, k: keyof Item, x: string | number) => set('items', v.items.map((it, j) => (j === i ? { ...it, [k]: x } : it)));
  const t = useMemo(() => { const sub = v.items.reduce((a, i) => a + (Number(i.q) || 0) * (Number(i.p) || 0), 0); const disc = sub * (v.disc / 100); const tax = (sub - disc) * (v.tax / 100); return { sub, disc, tax, total: sub - disc + tax }; }, [v]);
  const money = (n: number) => `${CUR[v.cur] ?? ''}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const isR = v.kind === 'Receipt';
  return (
    <div className="inv">
      <form className="tl inv__form" onSubmit={(e) => e.preventDefault()} aria-label="Invoice details">
        <div className="seg" role="radiogroup" aria-label="Document type">
          {['Invoice', 'Receipt'].map((k) => <button type="button" key={k} role="radio" aria-checked={v.kind === k} className={v.kind === k ? 'is-on' : ''} onClick={() => setV({ ...v, kind: k, no: k === 'Receipt' ? v.no.replace('INV', 'RCT') : v.no.replace('RCT', 'INV') })}>{k}</button>)}
        </div>
        <div className="tl__grid">
          <label className="tl__field"><span>Number</span><input className="input" value={v.no} onChange={(e) => set('no', e.target.value)} /></label>
          <label className="tl__field"><span>Currency</span><select className="input" value={v.cur} onChange={(e) => set('cur', e.target.value)}>{Object.keys(CUR).map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="tl__field"><span>Date</span><input className="input" type="date" value={v.date} onChange={(e) => set('date', e.target.value)} /></label>
          {!isR && <label className="tl__field"><span>Due date</span><input className="input" type="date" value={v.due} onChange={(e) => set('due', e.target.value)} /></label>}
        </div>
        <label className="tl__field"><span>Your business / name</span><input className="input" value={v.from} onChange={(e) => set('from', e.target.value)} autoComplete="organization" /></label>
        <label className="tl__field"><span>Your contact details</span><textarea className="input" rows={2} value={v.fromInfo} onChange={(e) => set('fromInfo', e.target.value)} placeholder="Address, phone, email" /></label>
        <label className="tl__field"><span>Client name</span><input className="input" value={v.to} onChange={(e) => set('to', e.target.value)} /></label>
        <label className="tl__field"><span>Client details</span><textarea className="input" rows={2} value={v.toInfo} onChange={(e) => set('toInfo', e.target.value)} /></label>
        <fieldset className="tl__fs"><legend>Items</legend>
          {v.items.map((it, i) => (
            <div className="inv__item" key={i}>
              <label className="tl__field"><span>Description</span><input className="input" value={it.d} onChange={(e) => setItem(i, 'd', e.target.value)} /></label>
              <label className="tl__field tl__field--s"><span>Qty</span><input className="input" type="number" min={0} inputMode="decimal" value={it.q} onChange={(e) => setItem(i, 'q', e.target.value === '' ? 0 : Number(e.target.value))} /></label>
              <label className="tl__field tl__field--s"><span>Price</span><input className="input" type="number" min={0} inputMode="decimal" value={it.p} onChange={(e) => setItem(i, 'p', e.target.value === '' ? 0 : Number(e.target.value))} /></label>
              <button type="button" className="inv__rm" aria-label={`Remove item ${i + 1}`} disabled={v.items.length === 1} onClick={() => set('items', v.items.filter((_, j) => j !== i))}>✕</button>
            </div>))}
          <button type="button" className="btn btn--ghost" onClick={() => set('items', [...v.items, { d: '', q: 1, p: 0 }])}>+ Add item</button>
        </fieldset>
        <div className="tl__grid">
          <label className="tl__field"><span>Tax %</span><input className="input" type="number" min={0} max={100} inputMode="decimal" value={v.tax} onChange={(e) => set('tax', Number(e.target.value) || 0)} /></label>
          <label className="tl__field"><span>Discount %</span><input className="input" type="number" min={0} max={100} inputMode="decimal" value={v.disc} onChange={(e) => set('disc', Number(e.target.value) || 0)} /></label>
        </div>
        <label className="tl__field"><span>{isR ? 'Payment method' : 'Payment details'}</span><textarea className="input" rows={2} value={v.pay} onChange={(e) => set('pay', e.target.value)} placeholder={isR ? 'Cash, transfer, card' : 'Bank name, account number'} /></label>
        <label className="tl__field"><span>Note</span><textarea className="input" rows={2} value={v.note} onChange={(e) => set('note', e.target.value)} /></label>
        <div className="tl__actions"><button type="button" className="btn" onClick={() => window.print()}>Save as PDF</button>
          <button type="button" className="btn btn--ghost" onClick={() => { if (confirm('Clear this document?')) setV(init()); }}>Clear</button></div>
        <p className="hint">In the print window, choose “Save as PDF” as the destination. Nothing you type leaves your device.</p>
      </form>
      <section className="invoice-sheet" aria-label={`${v.kind} preview`}>
        <header><div><h3>{v.kind}</h3><p>{v.no} · {v.date}{!isR && v.due ? ` · Due ${v.due}` : ''}</p></div><div className="invoice-sheet__from"><b>{v.from || 'Your business'}</b><pre>{v.fromInfo}</pre></div></header>
        <div className="invoice-sheet__to"><small>{isR ? 'Received from' : 'Bill to'}</small><b>{v.to || 'Client name'}</b><pre>{v.toInfo}</pre></div>
        <table><thead><tr><th>Description</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
          <tbody>{v.items.map((i, k) => <tr key={k}><td>{i.d || '—'}</td><td>{i.q}</td><td>{money(Number(i.p) || 0)}</td><td>{money((Number(i.q) || 0) * (Number(i.p) || 0))}</td></tr>)}</tbody></table>
        <dl><div><dt>Subtotal</dt><dd>{money(t.sub)}</dd></div>{v.disc > 0 && <div><dt>Discount ({v.disc}%)</dt><dd>−{money(t.disc)}</dd></div>}{v.tax > 0 && <div><dt>Tax ({v.tax}%)</dt><dd>{money(t.tax)}</dd></div>}<div className="tot"><dt>{isR ? 'Total paid' : 'Total due'}</dt><dd>{money(t.total)}</dd></div></dl>
        {v.pay && <div className="invoice-sheet__pay"><small>{isR ? 'Paid by' : 'Pay to'}</small><pre>{v.pay}</pre></div>}
        {v.note && <p className="invoice-sheet__note">{v.note}</p>}
      </section>
    </div>
  );
}
