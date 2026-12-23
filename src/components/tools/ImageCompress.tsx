import { useEffect, useRef, useState } from 'react';
import { useGate } from '../../lib/gate';
import GateNote from './GateNote';

type Row = { id: number; name: string; before: number; after: number; url: string; w: number; h: number; ext: string };
let uid = 0;
const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default function ImageCompress() {
  const [rows, setRows] = useState<Row[]>([]);
  const [max, setMax] = useState(1600);
  const [q, setQ] = useState(0.75);
  const [fmt, setFmt] = useState<'image/jpeg' | 'image/webp'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const gate = useGate();
  const urls = useRef<string[]>([]);
  const files = useRef<File[]>([]);
  useEffect(() => () => { urls.current.forEach(URL.revokeObjectURL); }, []);

  const run = async (list: File[], mx = max, qq = q, ff = fmt) => {
    setBusy(true); setMsg(''); const next: Row[] = [];
    for (const f of list) {
      try {
        const src = URL.createObjectURL(f);
        const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
        const k = mx ? Math.min(1, mx / Math.max(img.naturalWidth, img.naturalHeight)) : 1;
        const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!;
        if (ff === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); }
        x.drawImage(img, 0, 0, w, h); URL.revokeObjectURL(src);
        const blob: Blob = await new Promise((r, j) => c.toBlob((b) => (b ? r(b) : j(new Error('x'))), ff, qq));
        const url = URL.createObjectURL(blob); urls.current.push(url);
        next.push({ id: ++uid, name: f.name.replace(/\.[^.]+$/, ''), before: f.size, after: blob.size, url, w, h, ext: ff === 'image/webp' ? 'webp' : 'jpg' });
      } catch { setMsg('One picture could not be read and was skipped.'); }
    }
    setRows(next); setBusy(false);
  };
  const pick = (fl: FileList | null) => { if (!fl) return; if (!gate.canUse) { setMsg('Your free try is used. Sign up free to shrink more pictures.'); return; } gate.consume(); files.current = Array.from(fl).filter((f) => f.type.startsWith('image/')).slice(0, 20); run(files.current); };
  const again = (mx: number, qq: number, ff: typeof fmt) => { setMax(mx); setQ(qq); setFmt(ff); if (files.current.length) run(files.current, mx, qq, ff); };

  return (
    <div className="tl">
      <GateNote gate={gate} />
      <label className="tl__field"><span>Choose pictures (up to 20)</span><input className="input" type="file" disabled={!gate.canUse && !rows.length} accept="image/*" multiple onChange={(e) => { pick(e.target.files); }} /></label>
      <div className="tl__grid">
        <label className="tl__field"><span>Longest side</span>
          <select className="input" value={max} onChange={(e) => again(Number(e.target.value), q, fmt)}>
            <option value={0}>Keep original size</option><option value={2400}>2400 px (large)</option><option value={1600}>1600 px (good for forms)</option><option value={1200}>1200 px (WhatsApp)</option><option value={800}>800 px (small)</option>
          </select></label>
        <label className="tl__field"><span>Quality: <b>{Math.round(q * 100)}%</b></span><input type="range" min={30} max={95} value={Math.round(q * 100)} onChange={(e) => setQ(Number(e.target.value) / 100)} onPointerUp={() => again(max, q, fmt)} onKeyUp={() => again(max, q, fmt)} /></label>
        <label className="tl__field"><span>Format</span>
          <select className="input" value={fmt} onChange={(e) => again(max, q, e.target.value as typeof fmt)}><option value="image/jpeg">JPG (works everywhere)</option><option value="image/webp">WebP (smaller)</option></select></label>
      </div>
      {busy && <p className="tl__sub" role="status">Shrinking…</p>}
      {rows.length > 0 && <ul className="ipdf" aria-live="polite">
        {rows.map((r) => <li key={r.id}>
          <img src={r.url} alt={r.name} width="56" height="56" />
          <span className="ipdf__n">{r.name}.{r.ext} · {r.w}×{r.h} · {kb(r.before)} → <b>{kb(r.after)}</b>{r.after < r.before ? ` (${Math.round((1 - r.after / r.before) * 100)}% smaller)` : ''}</span>
          <a className="btn btn--ghost" href={r.url} download={`${r.name}-small.${r.ext}`}>Download</a>
        </li>)}
      </ul>}
      {msg && <p className="tl__sub" role="status">{msg}</p>}
      <p className="tl__sub">Pictures are shrunk on your device and are never uploaded. Handy for job portals, school forms and WhatsApp when data is tight.</p>
    </div>
  );
}
