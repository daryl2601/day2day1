import { useEffect, useRef, useState } from 'react';
import { useGate } from '../../lib/gate';
import GateNote from './GateNote';
import { saveFile, listFiles, deleteFile, type SavedFile } from '../../lib/files';

type Item = { id: number; file: File; url: string };
type Page = { w: number; h: number; iw: number; ih: number; pad: number; jpg: Uint8Array };
const SIZES: Record<string, [number, number] | null> = { a4: [595, 842], letter: [612, 792], fit: null };
let uid = 0;

const loadImg = (url: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('bad image')); i.src = url; });

async function toJpeg(url: string, maxSide: number, q = 0.88) {
  const img = await loadImg(url);
  const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
  const blob: Blob = await new Promise((r, j) => c.toBlob((b) => (b ? r(b) : j(new Error('encode'))), 'image/jpeg', q));
  return { w, h, jpg: new Uint8Array(await blob.arrayBuffer()) };
}

/** A small hand-written PDF writer: one JPEG per page, no libraries, nothing leaves the device. */
function buildPdf(pages: Page[]) {
  const enc = new TextEncoder(); const parts: Uint8Array[] = []; const offs: number[] = []; let len = 0;
  const put = (d: string | Uint8Array) => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
  const obj = (n: number, body: string | (() => void)) => { offs[n] = len; put(`${n} 0 obj\n`); typeof body === 'string' ? put(body) : body(); put('\nendobj\n'); };
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  pages.forEach((p, i) => {
    const pn = 3 + i * 3, cn = pn + 1, im = pn + 2;
    obj(pn, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.w} ${p.h}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${cn} 0 R >>`);
    const sc = Math.min((p.w - p.pad * 2) / p.iw, (p.h - p.pad * 2) / p.ih); const dw = p.iw * sc, dh = p.ih * sc;
    const cs = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${((p.w - dw) / 2).toFixed(2)} ${((p.h - dh) / 2).toFixed(2)} cm /Im0 Do Q`;
    obj(cn, `<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
    obj(im, () => { put(`<< /Type /XObject /Subtype /Image /Width ${p.iw} /Height ${p.ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`); put(p.jpg); put('\nendstream'); });
  });
  const n = 3 + pages.length * 3; const xref = len;
  put(`xref\n0 ${n}\n0000000000 65535 f \n`);
  for (let i = 1; i < n; i++) put(`${String(offs[i]).padStart(10, '0')} 00000 n \n`);
  put(`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

export default function ImagePdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [size, setSize] = useState('a4');
  const [margin, setMargin] = useState(true);
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState(0);
  const [msg, setMsg] = useState('');
  const [out, setOut] = useState<{ url: string; kb: number } | null>(null);
  const [name, setName] = useState('day2day-pictures');
  const [lib, setLib] = useState<SavedFile[]>([]);
  const gate = useGate();
  const refresh = () => listFiles().then(setLib).catch(() => {});
  useEffect(() => { refresh(); }, []);
  const urls = useRef<string[]>([]);
  useEffect(() => () => { urls.current.forEach(URL.revokeObjectURL); }, []);

  const add = (files: FileList | null) => {
    if (!files) return;
    const ok = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (ok.length < files.length) setMsg('Some files were skipped. Only pictures (JPG, PNG, WebP) work here.'); else setMsg('');
    const more = ok.map((file) => { const url = URL.createObjectURL(file); urls.current.push(url); return { id: ++uid, file, url }; });
    setItems((a) => [...a, ...more].slice(0, 40)); setOut(null);
  };
  const move = (i: number, d: number) => setItems((a) => { const b = [...a]; const j = i + d; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; });
  const drop = (id: number) => { setItems((a) => a.filter((x) => x.id !== id)); setOut(null); };

  const make = async () => {
    if (!items.length) return;
    if (!gate.canUse) { setMsg('Your free try is used. Sign up free to make more PDFs.'); return; }
    setBusy(true); setMsg(''); setOut(null);
    try {
      // With a size limit, step the picture quality down until the PDF fits. Without one, one pass at high quality.
      const steps: [number, number][] = limit ? [[2400, 0.85], [1800, 0.72], [1400, 0.62], [1100, 0.52], [900, 0.45], [700, 0.4]] : [[2400, 0.88]];
      let blob!: Blob;
      for (const [side, qual] of steps) {
        const pages: Page[] = [];
        for (const it of items) {
          const j = await toJpeg(it.url, side, qual); const fixed = SIZES[size]; let w: number, h: number;
          if (fixed) { const land = j.w > j.h; [w, h] = land ? [fixed[1], fixed[0]] : fixed; } else { const k = 842 / Math.max(j.w, j.h); w = j.w * k; h = j.h * k; }
          pages.push({ w: Math.round(w), h: Math.round(h), iw: j.w, ih: j.h, pad: margin && fixed ? 28 : 0, jpg: j.jpg });
        }
        blob = buildPdf(pages);
        if (!limit || blob.size <= limit * 1048576 * 0.97) break;
      }
      if (limit && blob.size > limit * 1048576) setMsg(`This PDF is still over ${limit} MB. Remove a few pictures or split it into two files.`);
      const url = URL.createObjectURL(blob); urls.current.push(url);
      setOut({ url, kb: Math.round(blob.size / 1024) });
      gate.consume();
      const clean = (name.trim() || 'day2day-pictures').replace(/[^\w\- ]+/g, '').slice(0, 60) || 'day2day-pictures';
      try { await saveFile({ id: `${Date.now()}`, name: `${clean}.pdf`, created: Date.now(), size: blob.size, blob }); refresh(); } catch { /* storage full or blocked: the download still works */ }
    } catch { setMsg('Could not read one of the pictures. Try removing it and run again.'); }
    setBusy(false);
  };

  return (
    <div className="tl">
      <label className="tl__field"><span>Add pictures (you can pick several)</span><input className="input" type="file" accept="image/*" multiple onChange={(e) => { add(e.target.files); e.target.value = ''; }} /></label>
      {items.length > 0 && <ul className="ipdf" aria-label="Pages in order">
        {items.map((it, i) => <li key={it.id}>
          <img src={it.url} alt={`Page ${i + 1}: ${it.file.name}`} width="56" height="56" />
          <span className="ipdf__n">Page {i + 1} · {it.file.name}</span>
          <span className="ipdf__b">
            <button type="button" className="btn btn--ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move page ${i + 1} up`}>Up</button>
            <button type="button" className="btn btn--ghost" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move page ${i + 1} down`}>Down</button>
            <button type="button" className="btn btn--ghost" onClick={() => drop(it.id)} aria-label={`Remove page ${i + 1}`}>Remove</button>
          </span>
        </li>)}
      </ul>}
      <div className="seg" role="radiogroup" aria-label="Page size">
        {[['a4', 'A4'], ['letter', 'Letter'], ['fit', 'Fit picture']].map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={size === k} aria-pressed={size === k} onClick={() => { setSize(k); setOut(null); }}>{l}</button>)}
      </div>
      <label className="tl__field" style={{ gridAutoFlow: 'column', justifyContent: 'start', alignItems: 'center' }}><input type="checkbox" checked={margin} onChange={(e) => { setMargin(e.target.checked); setOut(null); }} /><span>Leave a small margin on A4 and Letter</span></label>
      <label className="tl__field"><span>Maximum PDF size</span><select className="input" value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setOut(null); }}><option value={0}>No limit (best quality)</option><option value={1}>Under 1 MB</option><option value={2}>Under 2 MB</option></select></label>
      <label className="tl__field"><span>File name</span><input className="input" type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <GateNote gate={gate} />
      <div className="ipdf__go">
        <button type="button" className="btn" onClick={make} disabled={!items.length || busy || !gate.canUse}>{busy ? 'Making your PDF…' : `Make PDF${items.length ? ` (${items.length} page${items.length > 1 ? 's' : ''})` : ''}`}</button>
        {out && <a className="btn btn--ghost" href={out.url} download={`${(name.trim() || 'day2day-pictures').replace(/[^\w\- ]+/g, '')}.pdf`}>Download PDF ({out.kb} KB)</a>}
      </div>
      {msg && <p className="tl__sub" role="status">{msg}</p>}
      {lib.length > 0 && <section className="lib" aria-label="Your saved PDFs">
        <h3>Your saved PDFs</h3>
        <p className="tl__sub">Kept on this device, so they are here when you come back. Clearing your browser data removes them, so download the ones you need.</p>
        <ul className="ipdf">
          {lib.map((f) => <LibRow key={f.id} f={f} onDelete={async () => { await deleteFile(f.id); refresh(); }} />)}
        </ul>
      </section>}
      <p className="tl__sub">Your pictures never leave this device. The PDF is built right here in your browser.</p>
    </div>
  );
}

function LibRow({ f, onDelete }: { f: SavedFile; onDelete: () => void }) {
  const [url, setUrl] = useState('');
  useEffect(() => { const u = URL.createObjectURL(f.blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [f]);
  const file = () => new File([f.blob], f.name, { type: 'application/pdf' });
  const canShare = typeof navigator !== 'undefined' && 'canShare' in navigator && (() => { try { return navigator.canShare({ files: [file()] }); } catch { return false; } })();
  return (
    <li>
      <span className="ipdf__n"><b>{f.name}</b><br />{new Date(f.created).toLocaleDateString()} · {Math.max(1, Math.round(f.size / 1024))} KB</span>
      <span className="ipdf__b">
        {url && <a className="btn btn--ghost" href={url} download={f.name}>Download</a>}
        {url && <a className="btn btn--ghost" href={url} target="_blank" rel="noopener">Open</a>}
        {canShare && <button type="button" className="btn btn--ghost" onClick={() => navigator.share({ files: [file()], title: f.name }).catch(() => {})}>Share</button>}
        <button type="button" className="btn btn--ghost" onClick={onDelete} aria-label={`Delete ${f.name}`}>Delete</button>
      </span>
    </li>
  );
}
