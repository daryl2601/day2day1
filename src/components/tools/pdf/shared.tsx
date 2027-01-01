import { useEffect, useRef, useState, type ReactNode } from 'react';
import { kb } from '../../../lib/imgtools';

export const PRIVACY = 'Files never leave your device. No upload, no sign-up, no watermark.';
export type Item = { id: number; file: File; pages?: number; extra?: string };
let uid = 0; export const nextId = () => ++uid;

/** Drag and drop, paste, or browse. Shows each file with size and page count; reorder with arrows or by dragging. */
export function DropZone({ accept, multiple = true, items, onAdd, onRemove, onMove, extra, label = 'Drop PDF files here, paste, or browse', hint }: {
  accept: RegExp; multiple?: boolean; items: Item[]; onAdd: (f: File[]) => void; onRemove: (id: number) => void; onMove?: (from: number, to: number) => void;
  extra?: (it: Item) => ReactNode; label?: string; hint?: string;
}) {
  const [over, setOver] = useState(false); const [drag, setDrag] = useState<number | null>(null); const input = useRef<HTMLInputElement>(null);
  const take = (fl: FileList | File[] | null) => {
    const ok = Array.from(fl ?? []).filter((f) => accept.test(f.name) || accept.test(f.type)); if (ok.length) onAdd(multiple ? ok : ok.slice(0, 1));
  };
  useEffect(() => {
    const on = (e: ClipboardEvent) => take(e.clipboardData?.files ?? null);
    window.addEventListener('paste', on); return () => window.removeEventListener('paste', on);
  });
  return (
    <div className="dzw">
      <div className={`dz${over ? ' dz--over' : ''}`} role="button" tabIndex={0} aria-label={label}
        onClick={() => input.current?.click()} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.current?.click(); } }}
        onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}>
        <b>{label}</b><span>{hint ?? 'Tap to choose a file'}</span>
        <input ref={input} type="file" hidden multiple={multiple} accept={accept.source.includes('pdf') ? 'application/pdf,.pdf' : accept.source.includes('png') ? 'image/png,.png' : undefined} onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
      </div>
      {items.length > 0 && (
        <ol className="ipdf dz__list">
          {items.map((it, i) => (
            <li key={it.id} draggable={!!onMove && items.length > 1} onDragStart={() => setDrag(i)} onDragOver={(e) => { if (drag !== null) e.preventDefault(); }}
              onDrop={() => { if (drag !== null && drag !== i) onMove?.(drag, i); setDrag(null); }}>
              <span className="ipdf__n"><b>{i + 1}. {it.file.name}</b> · {kb(it.file.size)}{it.pages ? ` · ${it.pages} page${it.pages > 1 ? 's' : ''}` : ''}</span>
              {extra?.(it)}
              {onMove && <>
                <button className="btn btn--ghost" aria-label={`Move ${it.file.name} up`} disabled={i === 0} onClick={() => onMove(i, i - 1)}>↑</button>
                <button className="btn btn--ghost" aria-label={`Move ${it.file.name} down`} disabled={i === items.length - 1} onClick={() => onMove(i, i + 1)}>↓</button>
              </>}
              <button className="btn btn--ghost" aria-label={`Remove ${it.file.name}`} onClick={() => onRemove(it.id)}>Remove</button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function JobProgress({ label, pct, onCancel }: { label: string; pct?: number; onCancel: () => void }) {
  return (
    <div className="job" role="status" aria-live="polite">
      <div className="job__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct === undefined ? undefined : Math.round(pct)} aria-label={label}><i style={{ width: `${pct === undefined ? 100 : Math.max(3, pct)}%`, opacity: pct === undefined ? 0.35 : 1 }} /></div>
      <div className="job__row"><span>{label}</span><button className="btn btn--ghost" onClick={onCancel}>Cancel</button></div>
    </div>
  );
}

export type Result = { name: string; blob: Blob; before?: number; note?: string; warn?: boolean };
export function ResultCard({ r, onAgain }: { r: Result; onAgain: () => void }) {
  const [url, setUrl] = useState('');
  useEffect(() => { const u = URL.createObjectURL(r.blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [r.blob]);
  return (
    <div className={`res${r.warn ? ' res--warn' : ''}`} aria-live="polite">
      <div className="res__size">
        {r.before ? <><span>{kb(r.before)}</span><i aria-hidden="true">→</i></> : null}<b>{kb(r.blob.size)}</b>
        {r.before ? <small>{r.blob.size < r.before ? `${Math.round((1 - r.blob.size / r.before) * 100)}% smaller` : 'not smaller'}</small> : null}
      </div>
      {r.note && <p className="tl__sub" role="status">{r.note}</p>}
      <div className="tl__row"><a className="btn" href={url} download={r.name}>Download {r.name}</a><button className="btn btn--ghost" onClick={onAgain}>Do another</button></div>
    </div>
  );
}

/** Asks for a PDF password locally. The password is held in memory only, for the one open call. */
export function usePassword() {
  const [ask, setAsk] = useState<{ wrong: boolean; done: (p: string | null) => void } | null>(null);
  const [pw, setPw] = useState('');
  const request = (wrong: boolean) => new Promise<string | null>((res) => { setPw(''); setAsk({ wrong, done: (p) => { setAsk(null); setPw(''); res(p); } }); });
  const node = ask && (
    <form className="pw" onSubmit={(e) => { e.preventDefault(); ask.done(pw); }}>
      <label className="tl__field"><span>{ask.wrong ? 'That password did not work. Try again.' : 'This PDF is password protected. Enter the password to open it.'}</span>
        <input className="input" type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" /></label>
      <div className="tl__row"><button className="btn" type="submit" disabled={!pw}>Unlock</button><button type="button" className="btn btn--ghost" onClick={() => ask.done(null)}>Cancel</button></div>
      <p className="tl__sub">The password stays in this browser tab and is never stored or sent.</p>
    </form>
  );
  return { request, node };
}
