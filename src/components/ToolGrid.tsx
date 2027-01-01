import { useMemo, useState } from 'react';
import { TOOLS, LIFE, toolsFor } from '../lib/tools';
import { usePins } from '../lib/pins';
import ToolIcon from './ToolIcon';
import Icon from './Icon';
import Dock from './Dock';

type Cat = 'all' | 'fav' | (typeof LIFE)[number];
export default function ToolGrid() {
  const { pins, toggle } = usePins();
  const [q, setQ] = useState(''); const [cat, setCat] = useState<Cat>('all');
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (t: (typeof TOOLS)[number]) => w.every((k) => `${t.name} ${t.short} ${t.slug.replace(/-/g, ' ')}`.toLowerCase().includes(k));
  const groups = useMemo(() => LIFE.map((g) => ({ g, list: toolsFor(g).filter(match).filter((t) => cat !== 'fav' || pins.includes(t.slug)) })).filter((x) => x.list.length && (cat === 'all' || cat === 'fav' || cat === x.g)), [q, cat, pins]);
  const total = groups.reduce((n, x) => n + x.list.length, 0);
  const card = (t: (typeof TOOLS)[number], i = 0) => (
    <li key={t.slug} className="tcard" style={{ ['--i' as never]: Math.min(i, 12) }}>
      <a href={`/tools/${t.slug}/`} className="tcard__main"><span className="tcard__ic" aria-hidden="true"><ToolIcon slug={t.slug} size={52} /></span><h3>{t.name}</h3><p>{t.short}</p><em>Open tool <span aria-hidden="true">→</span></em></a>
      <button className="tcard__pin" aria-pressed={pins.includes(t.slug)} aria-label={`${pins.includes(t.slug) ? 'Remove from favourites' : 'Add to favourites'}: ${t.name}`} onClick={() => toggle(t.slug)}><Icon name="star" size={18} /></button>
    </li>
  );
  const chips: [Cat, string][] = [['all', 'All'], ['fav', `Favourites${pins.length ? ` (${pins.length})` : ''}`], ...LIFE.map((g) => [g, g] as [Cat, string])];
  return (
    <div className="tgrid">
      <Dock />
      <div className="tfilter">
        <label className="tfilter__s"><Icon name="search" size={18} /><span className="sr-only">Search tools</span>
          <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${TOOLS.length} tools, like “pdf”, “qr” or “invoice”`} /></label>
        <div className="tfilter__c" role="group" aria-label="Filter by category">{chips.map(([id, label]) => <button key={id} type="button" className={`chip${cat === id ? ' chip--on' : ''}`} aria-pressed={cat === id} onClick={() => setCat(id)}>{label}</button>)}</div>
        <p className="tl__sub" role="status" aria-live="polite">{total} tool{total === 1 ? '' : 's'}{q ? ` matching “${q}”` : ''}</p>
      </div>
      {groups.map(({ g, list }) => <section key={g} aria-labelledby={`g-${g.replace(/ /g, '-')}`}><h2 id={`g-${g.replace(/ /g, '-')}`}>{g}</h2><ul className="tcards">{list.map((t, i) => card(t, i))}</ul></section>)}
      {!total && <p className="tl__sub">{cat === 'fav' ? 'No favourites yet. Tap the star on any tool to keep it here.' : 'Nothing matches that. Try a shorter word, or clear the filter.'}</p>}
    </div>
  );
}
