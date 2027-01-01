import { useEffect, useState } from 'react';
import ToolIcon from './ToolIcon';
import { useRecent } from '../lib/recent';
import { usePins } from '../lib/pins';
import { loadIndex, type ToolRow } from '../lib/toolindex';

const START = ['compress-pdf', 'merge-pdf', 'heic-to-jpg', 'qr-code-generator'];
/** Jump back in: recently used tools first, then favourites. New visitors see a few good places to start. */
export default function Dock({ title = 'Jump back in', compact = false }: { title?: string; compact?: boolean }) {
  const recent = useRecent(); const { pins } = usePins(); const [idx, setIdx] = useState<ToolRow[] | null>(null);
  useEffect(() => { loadIndex().then(setIdx); }, []);
  if (recent === null || idx === null) return <div className="dock dock--skel" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className="skel" />)}</div>;
  const by = new Map(idx.map((t) => [t.s, t]));
  const used = [...new Set([...recent, ...pins])].map((s) => by.get(s)).filter(Boolean) as ToolRow[];
  const list = (used.length ? used : START.map((s) => by.get(s)).filter(Boolean) as ToolRow[]).slice(0, compact ? 5 : 8);
  if (!list.length) return null;
  return (
    <nav className="dock" aria-label={used.length ? title : 'Good places to start'}>
      <span className="dock__t">{used.length ? title : 'Start here'}</span>
      <ul>{list.map((t, i) => (
        <li key={t.s} style={{ ['--i' as never]: i }}><a href={`/tools/${t.s}/`}><span aria-hidden="true"><ToolIcon slug={t.s} size={34} /></span><b>{t.n}</b>{pins.includes(t.s) && <i className="dock__pin" title="Favourite" />}</a></li>
      ))}</ul>
    </nav>
  );
}
