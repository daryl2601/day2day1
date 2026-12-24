import { TOOLS, LIFE, toolsFor } from '../lib/tools';
import { usePins } from '../lib/pins';
import ToolIcon from './ToolIcon';

export default function ToolGrid() {
  const { pins, toggle } = usePins();
  const pinned = pins.map((s) => TOOLS.find((t) => t.slug === s)).filter(Boolean) as typeof TOOLS;
  const card = (t: (typeof TOOLS)[number]) => (
    <li key={t.slug} className="tcard">
      <a href={`/tools/${t.slug}/`} className="tcard__main"><span className="tcard__ic" aria-hidden="true"><ToolIcon slug={t.slug} size={52} /></span><h3>{t.name}</h3><p>{t.short}</p><em>Open tool <span aria-hidden="true">→</span></em></a>
      <button className="tcard__pin" aria-pressed={pins.includes(t.slug)} aria-label={`${pins.includes(t.slug) ? 'Unpin' : 'Pin'} ${t.name}`} onClick={() => toggle(t.slug)}>{pins.includes(t.slug) ? '★' : '☆'}</button>
    </li>
  );
  return (
    <div className="tgrid">
      {pinned.length > 0 && <section aria-labelledby="pin-h"><h2 id="pin-h">★ Your pinned tools</h2><ul className="tcards">{pinned.map(card)}</ul></section>}
      {LIFE.map((g) => <section key={g} aria-labelledby={`g-${g.replace(/ /g, "-")}`}><h2 id={`g-${g.replace(/ /g, "-")}`}>{g}</h2><ul className="tcards">{toolsFor(g).map(card)}</ul></section>)}
    </div>
  );
}
