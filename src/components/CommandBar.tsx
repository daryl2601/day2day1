import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';
import ToolIcon from './ToolIcon';
import { loadIndex, type ToolRow } from '../lib/toolindex';
import { useRecent } from '../lib/recent';
import { usePins } from '../lib/pins';

type Row = { key: string; label: string; hint?: string; href?: string; run?: () => void; slug?: string; icon?: string; group: string };
const PAGES: Row[] = [
  { key: 'p-today', label: 'My day', hint: 'Plan today', href: '/today/', icon: 'sun', group: 'Go to' },
  { key: 'p-tools', label: 'All tools', href: '/tools/', icon: 'search', group: 'Go to' },
  { key: 'p-blog', label: 'Blog', href: '/blog/', icon: 'note', group: 'Go to' },
  { key: 'p-profile', label: 'Profile and settings', hint: 'Accent colour, city, theme', href: '/profile/', icon: 'palette', group: 'Go to' },
  { key: 'p-faq', label: 'FAQ and help', href: '/faq/', icon: 'chat', group: 'Go to' },
  { key: 'p-contact', label: 'Contact', href: '/contact/', icon: 'phone', group: 'Go to' },
];
const words = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);

/** Search everything with Ctrl or Cmd + K, or press /. Recent and favourite tools show before you type. */
export default function CommandBar() {
  const [open, setOpen] = useState(false); const [q, setQ] = useState(''); const [i, setI] = useState(0); const [idx, setIdx] = useState<ToolRow[]>([]);
  const input = useRef<HTMLInputElement>(null); const back = useRef<HTMLElement | null>(null); const recent = useRecent(); const { pins } = usePins();
  const close = () => { setOpen(false); setQ(''); back.current?.focus?.(); };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); back.current = document.activeElement as HTMLElement; setOpen((o) => !o); }
      else if (e.key === '/' && !typing && !open) { e.preventDefault(); back.current = document.activeElement as HTMLElement; setOpen(true); }
    };
    const ext = () => { back.current = document.activeElement as HTMLElement; setOpen(true); };
    addEventListener('keydown', on); addEventListener('d2d:search', ext); return () => { removeEventListener('keydown', on); removeEventListener('d2d:search', ext); };
  }, [open]);
  useEffect(() => { if (open) { loadIndex().then(setIdx); setTimeout(() => input.current?.focus(), 20); setI(0); } }, [open]);

  const rows = useMemo<Row[]>(() => {
    const by = new Map(idx.map((t) => [t.s, t])); const tool = (t: ToolRow, group: string): Row => ({ key: `${group}-${t.s}`, label: t.n, hint: t.d, href: `/tools/${t.s}/`, slug: t.s, group });
    const actions: Row[] = [
      { key: 'a-theme', label: 'Switch light or dark', icon: 'moon', group: 'Actions', run: () => (document.querySelector('.theme-sw') as HTMLElement | null)?.click() },
      { key: 'a-dayo', label: 'Ask Dayo', hint: 'Answers right now, no sign-in', icon: 'spark', group: 'Actions', run: () => (document.querySelector('.genie, [data-genie]') as HTMLElement | null)?.click() },
    ];
    const w = words(q);
    if (!w.length) {
      const r = (recent ?? []).map((s) => by.get(s)).filter(Boolean).slice(0, 4).map((t) => tool(t!, 'Recently used'));
      const f = pins.map((s) => by.get(s)).filter(Boolean).filter((t) => !(recent ?? []).includes(t!.s)).slice(0, 4).map((t) => tool(t!, 'Favourites'));
      const sug = ['compress-pdf', 'merge-pdf', 'heic-to-jpg', 'qr-code-generator'].map((s) => by.get(s)).filter(Boolean).map((t) => tool(t!, 'Popular'));
      return [...r, ...f, ...(r.length || f.length ? [] : sug), ...PAGES.slice(0, 4), ...actions];
    }
    const score = (h: string, n: string) => (n.toLowerCase().startsWith(w[0]) ? 3 : n.toLowerCase().includes(w[0]) ? 2 : 1);
    const t = idx.map((x) => ({ x, h: `${x.n} ${x.d} ${x.s.replace(/-/g, ' ')} ${x.g}`.toLowerCase() })).filter(({ h }) => w.every((k) => h.includes(k))).sort((a, b) => score(b.h, b.x.n) - score(a.h, a.x.n)).slice(0, 8).map(({ x }) => tool(x, 'Tools'));
    const o = [...PAGES, ...actions].filter((r) => w.every((k) => `${r.label} ${r.hint ?? ''}`.toLowerCase().includes(k)));
    return [...t, ...o];
  }, [q, idx, recent, pins]);
  useEffect(() => setI(0), [q]);
  const go = (r: Row) => { if (r.run) { close(); setTimeout(r.run, 30); } else if (r.href) location.href = r.href; };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(n + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(n - 1, 0)); }
    else if (e.key === 'Enter' && rows[i]) { e.preventDefault(); go(rows[i]); }
    else if (e.key === 'Tab') { e.preventDefault(); input.current?.focus(); }
  };
  useEffect(() => { document.getElementById(`cmd-${i}`)?.scrollIntoView({ block: 'nearest' }); }, [i]);
  let last = '';
  return (
    <>
      <button type="button" className="cmd-btn" aria-label="Search tools and pages" aria-keyshortcuts="Control+K Meta+K /" onClick={() => { back.current = document.activeElement as HTMLElement; setOpen(true); }}>
        <Icon name="search" size={17} /><span className="cmd-btn__t">Search</span><kbd>Ctrl K</kbd>
      </button>
      {open && (
        <div className="cmd" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="cmd__box glass" role="dialog" aria-modal="true" aria-label="Search" onKeyDown={onKey}>
            <div className="cmd__in"><Icon name="search" size={20} /><input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools, pages, actions…" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-activedescendant={rows[i] ? `cmd-${i}` : undefined} autoComplete="off" spellCheck={false} /><kbd>Esc</kbd></div>
            <ul id="cmd-list" className="cmd__list" role="listbox">
              {rows.map((r, n) => { const head = r.group !== last; last = r.group; return (
                <li key={r.key} role="presentation">
                  {head && <div className="cmd__g" role="presentation">{r.group}</div>}
                  <a id={`cmd-${n}`} role="option" aria-selected={n === i} href={r.href ?? '#'} className={`cmd__r${n === i ? ' is-on' : ''}`} onMouseMove={() => setI(n)} onClick={(e) => { e.preventDefault(); go(r); }}>
                    <span className="cmd__ic" aria-hidden="true">{r.slug ? <ToolIcon slug={r.slug} size={30} /> : <Icon name={r.icon ?? 'arrow'} size={20} />}</span>
                    <span className="cmd__tx"><b>{r.label}</b>{r.hint && <small>{r.hint}</small>}</span>
                  </a>
                </li>); })}
              {!rows.length && <li className="cmd__none">Nothing matches “{q}”. Try a shorter word, like “pdf” or “qr”.</li>}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
