import ToolIcon from './ToolIcon';
import { TOOLS } from '../lib/tools';
import { usePins } from '../lib/pins';

/** Home-page strip: your starred tools, or three popular ones for new visitors. */
export default function PinnedBar() {
  const { pins } = usePins();
  const mine = pins.map((s) => TOOLS.find((t) => t.slug === s)).filter(Boolean) as typeof TOOLS;
  const list = (mine.length ? mine : TOOLS.filter((t) => ['say-it-right', 'whats-for-dinner', 'kind-act-of-the-day', 'gratitude-jar'].includes(t.slug))).slice(0, 4);
  return (
    <section className="pinbar wrap" aria-labelledby="pb-h">
      <div className="pinbar__head"><h2 id="pb-h">{mine.length ? 'Your tools' : 'Try a quick tool'}</h2><a href="/tools/">All free tools <span aria-hidden="true">→</span></a></div>
      <ul>{list.map((t) => <li key={t.slug}><a href={`/tools/${t.slug}/`}><span aria-hidden="true"><ToolIcon slug={t.slug} size={44} /></span><b>{t.name}</b><small>{t.short}</small></a></li>)}</ul>
    </section>
  );
}
