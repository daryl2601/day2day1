import { useEffect, useRef, useState } from 'react';
import { kb, loadImage, draw, toBlob, jpegUnder, baseName } from '../../lib/imgtools';

type Out = { id: number; name: string; url: string; note: string; warn?: boolean };
let uid = 0;
const useUrls = () => {
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach(URL.revokeObjectURL), []);
  return (b: Blob) => { const u = URL.createObjectURL(b); urls.current.push(u); return u; };
};

function Results({ rows }: { rows: Out[] }) {
  if (!rows.length) return null;
  return (
    <ul className="ipdf" aria-live="polite">
      {rows.map((r) => (
        <li key={r.id}>
          <span className="ipdf__n"><b>{r.name}</b> · {r.note}</span>
          <a className="btn btn--ghost" href={r.url} download={r.name}>Download</a>
        </li>
      ))}
    </ul>
  );
}
const PRIV = 'Your files are processed on your device and are never uploaded.';
const Privacy = () => <p className="tl__sub">{PRIV}</p>;

/* ---------- compress an image to an exact size ---------- */
function ToKb({ target }: { target: number }) {
  const [rows, setRows] = useState<Out[]>([]); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const url = useUrls();
  const go = async (fl: FileList | null) => {
    if (!fl?.length) return; setBusy(true); setMsg(''); const next: Out[] = [];
    for (const f of Array.from(fl).slice(0, 20)) {
      try {
        const img = await loadImage(f);
        const r = await jpegUnder(img, img.naturalWidth, img.naturalHeight, target * 1024 - 512);
        next.push({ id: ++uid, name: `${baseName(f.name)}-${target}kb.jpg`, url: url(r.blob), warn: !r.met,
          note: `${kb(f.size)} → ${kb(r.blob.size)} · ${r.w}×${r.h}px${r.met ? '' : ` · could not reach ${target} KB without making it unreadable`}` });
      } catch { setMsg('One file could not be read as a picture and was skipped.'); }
    }
    setRows(next); setBusy(false);
  };
  return (
    <div className="tl">
      <label className="tl__field"><span>Choose pictures (up to 20)</span><input className="input" type="file" accept="image/*" multiple onChange={(e) => go(e.target.files)} /></label>
      {busy && <p className="tl__sub" role="status">Shrinking to {target} KB…</p>}
      <Results rows={rows} />{msg && <p className="tl__sub" role="status">{msg}</p>}
      <p className="tl__sub">Aim: under {target} KB. Quality is lowered only as far as needed, and the size drops only if quality alone cannot get there. {PRIV}</p>
    </div>
  );
}

/* ---------- format converters ---------- */
function Convert({ from, to }: { from: 'webp' | 'heic'; to: 'jpg' | 'png' }) {
  const [rows, setRows] = useState<Out[]>([]); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const url = useUrls();
  const go = async (fl: FileList | null) => {
    if (!fl?.length) return; setBusy(true); setMsg(''); const next: Out[] = [];
    for (const f of Array.from(fl).slice(0, 30)) {
      try {
        let blob: Blob;
        if (from === 'heic') {
          const heic2any = (await import('heic2any')).default;
          const r = await heic2any({ blob: f, toType: 'image/jpeg', quality: 0.9 });
          blob = Array.isArray(r) ? r[0] : r;
        } else {
          const img = await loadImage(f);
          blob = await toBlob(draw(img, img.naturalWidth, img.naturalHeight, to === 'jpg'), to === 'jpg' ? 'image/jpeg' : 'image/png', 0.92);
        }
        next.push({ id: ++uid, name: `${baseName(f.name)}.${to}`, url: url(blob), note: `${kb(f.size)} → ${kb(blob.size)}` });
      } catch { setMsg(`${f.name} could not be converted. Check that it really is a ${from.toUpperCase()} file.`); }
    }
    setRows(next); setBusy(false);
  };
  return (
    <div className="tl">
      <label className="tl__field"><span>Choose {from.toUpperCase()} files</span><input className="input" type="file" accept={from === 'heic' ? '.heic,.heif,image/heic,image/heif' : '.webp,image/webp'} multiple onChange={(e) => go(e.target.files)} /></label>
      {busy && <p className="tl__sub" role="status">Converting…</p>}
      <Results rows={rows} />{msg && <p className="tl__sub" role="status">{msg}</p>}
      <Privacy />
    </div>
  );
}

/* ---------- merge PDF ---------- */
function Merge() {
  const [files, setFiles] = useState<{ id: number; f: File }[]>([]); const [out, setOut] = useState<Out[]>([]); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const url = useUrls();
  const add = (fl: FileList | null) => { if (fl) setFiles((a) => [...a, ...Array.from(fl).filter((f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)).map((f) => ({ id: ++uid, f }))]); setOut([]); };
  const move = (i: number, d: number) => setFiles((a) => { const b = [...a]; const j = i + d; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; });
  const merge = async () => {
    setBusy(true); setMsg('');
    try {
      const { PDFDocument } = await import('pdf-lib'); const doc = await PDFDocument.create();
      for (const { f } of files) {
        const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: false });
        (await doc.copyPages(src, src.getPageIndices())).forEach((p) => doc.addPage(p));
      }
      const blob = new Blob([await doc.save() as BlobPart], { type: 'application/pdf' });
      setOut([{ id: ++uid, name: 'merged.pdf', url: url(blob), note: `${doc.getPageCount()} pages · ${kb(blob.size)}` }]);
    } catch { setMsg('One of the PDFs could not be merged. Password protected files must be unlocked first.'); }
    setBusy(false);
  };
  return (
    <div className="tl">
      <label className="tl__field"><span>Add PDF files, in any order</span><input className="input" type="file" accept="application/pdf,.pdf" multiple onChange={(e) => { add(e.target.files); e.target.value = ''; }} /></label>
      {files.length > 0 && <ol className="ipdf">{files.map((x, i) => (
        <li key={x.id}><span className="ipdf__n">{i + 1}. {x.f.name} · {kb(x.f.size)}</span>
          <button className="btn btn--ghost" aria-label={`Move ${x.f.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
          <button className="btn btn--ghost" aria-label={`Move ${x.f.name} down`} disabled={i === files.length - 1} onClick={() => move(i, 1)}>↓</button>
          <button className="btn btn--ghost" aria-label={`Remove ${x.f.name}`} onClick={() => { setFiles((a) => a.filter((y) => y.id !== x.id)); setOut([]); }}>Remove</button></li>))}</ol>}
      <button className="btn" disabled={files.length < 2 || busy} onClick={merge}>{busy ? 'Merging…' : 'Merge PDFs'}</button>
      <Results rows={out} />{msg && <p className="tl__sub" role="status">{msg}</p>}
      <Privacy />
    </div>
  );
}

/* ---------- compress a PDF ---------- */
const STEPS: [number, number][] = [[1.5, 0.72], [1.25, 0.62], [1.0, 0.52], [0.8, 0.45], [0.65, 0.4], [0.5, 0.35]];
function PdfShrink({ mb }: { mb: number }) {
  const [out, setOut] = useState<Out[]>([]); const [busy, setBusy] = useState(''); const [msg, setMsg] = useState('');
  const url = useUrls();
  const go = async (fl: FileList | null) => {
    const f = fl?.[0]; if (!f) return; setBusy('Reading the PDF…'); setMsg(''); setOut([]);
    try {
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
      const { PDFDocument } = await import('pdf-lib');
      const src = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
      const n = Math.min(src.numPages, 40); const limit = mb * 1048576 * 0.97;
      if (f.size <= limit) { setMsg(`This file is already under ${mb} MB (${kb(f.size)}). No change needed.`); setBusy(''); return; }
      let best: Blob | null = null;
      for (const [scale, q] of STEPS) {
        const doc = await PDFDocument.create();
        for (let p = 1; p <= n; p++) {
          setBusy(`Page ${p} of ${n} at quality step ${STEPS.findIndex((s) => s[0] === scale) + 1}…`);
          const page = await src.getPage(p); const vp = page.getViewport({ scale });
          const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
          const ctx = c.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport: vp, canvas: c } as never).promise;
          const jpg = await doc.embedJpg(new Uint8Array(await (await toBlob(c, 'image/jpeg', q)).arrayBuffer()));
          const base = page.getViewport({ scale: 1 }); doc.addPage([base.width, base.height]).drawImage(jpg, { x: 0, y: 0, width: base.width, height: base.height });
        }
        const blob = new Blob([await doc.save() as BlobPart], { type: 'application/pdf' });
        if (!best || blob.size < best.size) best = blob;
        if (blob.size <= limit) break;
      }
      const met = best!.size <= limit;
      setOut([{ id: ++uid, name: `${baseName(f.name)}-under-${mb}mb.pdf`, url: url(best!), warn: !met, note: `${kb(f.size)} → ${kb(best!.size)}${met ? '' : ` · still over ${mb} MB`}${src.numPages > n ? ` · first ${n} pages only` : ''}` }]);
      if (!met) setMsg(`Could not reach ${mb} MB without making the pages unreadable. Try splitting the document, or remove pages you do not need.`);
    } catch { setMsg('This PDF could not be read. If it has a password, unlock it first.'); }
    setBusy('');
  };
  return (
    <div className="tl">
      <label className="tl__field"><span>Choose a PDF</span><input className="input" type="file" accept="application/pdf,.pdf" onChange={(e) => go(e.target.files)} /></label>
      {busy && <p className="tl__sub" role="status">{busy}</p>}
      <Results rows={out} />{msg && <p className="tl__sub" role="status">{msg}</p>}
      <p className="tl__sub"><b>Quality warning:</b> to get under {mb} MB, each page is turned into a picture. Text will look the same on screen but can no longer be selected or searched, and small print may soften. Keep your original file. {PRIV}</p>
    </div>
  );
}

/* ---------- resize for passport and application photos ---------- */
// Sizes below come from the issuing governments' own pages (checked 26 Dec 2026). Rules change: always check your form.
const PRESETS: Record<string, { label: string; w: number; h: number; src: string }> = {
  us: { label: 'US passport, 2 × 2 in (51 × 51 mm)', w: 1000, h: 1000, src: 'travel.state.gov, updated 24 March 2026' },
  uk: { label: 'UK passport online, 35 × 45 mm ratio (min 600 × 750 px)', w: 900, h: 1125, src: 'gov.uk/photos-for-passports, updated 2026' },
  custom: { label: 'Custom size in pixels', w: 600, h: 600, src: '' },
};
function Passport() {
  const [file, setFile] = useState<HTMLImageElement | null>(null); const [key, setKey] = useState('us');
  const [cw, setCw] = useState(600); const [ch, setCh] = useState(600); const [zoom, setZoom] = useState(1); const [ox, setOx] = useState(0.5); const [oy, setOy] = useState(0.4);
  const [maxKb, setMaxKb] = useState(0); const [res, setRes] = useState<{ url: string; size: number; w: number; h: number; met: boolean } | null>(null);
  const cv = useRef<HTMLCanvasElement>(null); const url = useUrls(); const name = useRef('photo');
  const p = PRESETS[key]; const W = key === 'custom' ? cw : p.w, H = key === 'custom' ? ch : p.h;
  const crop = (img: HTMLImageElement) => {
    const r = W / H; let sw = img.naturalWidth, sh = sw / r; if (sh > img.naturalHeight) { sh = img.naturalHeight; sw = sh * r; }
    sw /= zoom; sh /= zoom; return [(img.naturalWidth - sw) * ox, (img.naturalHeight - sh) * oy, sw, sh] as const;
  };
  useEffect(() => {
    if (!file || !cv.current) return; const c = cv.current; const s = Math.min(1, 320 / Math.max(W, H)); c.width = Math.round(W * s); c.height = Math.round(H * s);
    const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); const [a, b, d, e] = crop(file); x.drawImage(file, a, b, d, e, 0, 0, c.width, c.height);
  }, [file, W, H, zoom, ox, oy]);
  const make = async () => {
    if (!file) return; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const [a, b, d, e] = crop(file); x.drawImage(file, a, b, d, e, 0, 0, W, H);
    let blob = await toBlob(c, 'image/jpeg', 0.92), met = true;
    if (maxKb) { /* keep the exact pixel size: only quality moves */
      let lo = 0.2, hi = 0.95, ok: Blob | null = null; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2, t = await toBlob(c, 'image/jpeg', m); if (t.size <= maxKb * 1024) { ok = t; lo = m; } else hi = m; }
      if (ok) blob = ok; else { blob = await toBlob(c, 'image/jpeg', 0.2); met = blob.size <= maxKb * 1024; } }
    setRes({ url: url(blob), size: blob.size, w: W, h: H, met });
  };
  return (
    <div className="tl">
      <label className="tl__field"><span>Choose a photo</span><input className="input" type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; name.current = baseName(f.name); try { setFile(await loadImage(f)); setRes(null); } catch { setFile(null); } }} /></label>
      <div className="tl__grid">
        <label className="tl__field"><span>Size</span><select className="input" value={key} onChange={(e) => { setKey(e.target.value); setRes(null); }}>{Object.entries(PRESETS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
        {key === 'custom' && <><label className="tl__field"><span>Width (px)</span><input className="input" type="number" min={50} max={4000} value={cw} onChange={(e) => setCw(Math.max(50, Math.min(4000, Number(e.target.value) || 50)))} /></label>
          <label className="tl__field"><span>Height (px)</span><input className="input" type="number" min={50} max={4000} value={ch} onChange={(e) => setCh(Math.max(50, Math.min(4000, Number(e.target.value) || 50)))} /></label></>}
        <label className="tl__field"><span>Maximum file size</span><select className="input" value={maxKb} onChange={(e) => setMaxKb(Number(e.target.value))}><option value={0}>No limit</option><option value={50}>50 KB</option><option value={100}>100 KB</option><option value={200}>200 KB</option><option value={500}>500 KB</option></select></label>
      </div>
      {file && <>
        <canvas ref={cv} style={{ maxWidth: '100%', borderRadius: 12, border: '1px solid var(--line-strong)' }} aria-label="Preview of the cropped photo" />
        <div className="tl__grid">
          <label className="tl__field"><span>Zoom</span><input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /></label>
          <label className="tl__field"><span>Move left or right</span><input type="range" min={0} max={1} step={0.01} value={ox} onChange={(e) => setOx(Number(e.target.value))} /></label>
          <label className="tl__field"><span>Move up or down</span><input type="range" min={0} max={1} step={0.01} value={oy} onChange={(e) => setOy(Number(e.target.value))} /></label>
        </div>
        <button className="btn" onClick={make}>Make my photo</button>
      </>}
      {res && <ul className="ipdf" aria-live="polite"><li><span className="ipdf__n"><b>{name.current}-{res.w}x{res.h}.jpg</b> · {res.w}×{res.h}px · {kb(res.size)}{res.met ? '' : ' · over your size limit'}</span><a className="btn btn--ghost" href={res.url} download={`${name.current}-${res.w}x${res.h}.jpg`}>Download</a></li></ul>}
      {p.src && <p className="tl__sub">Size source: {p.src}. Rules change and some countries add their own, so check your form before you submit. Plain light background, face straight on, no filters.</p>}
      <Privacy />
    </div>
  );
}

export default function FileTool({ slug }: { slug: string }) {
  const kbM = slug.match(/^compress-image-to-(\d+)kb$/); if (kbM) return <ToKb target={Number(kbM[1])} />;
  const pdfM = slug.match(/^compress-pdf-under-(\d)mb$/); if (pdfM) return <PdfShrink mb={Number(pdfM[1])} />;
  if (slug === 'heic-to-jpg') return <Convert from="heic" to="jpg" />;
  if (slug === 'webp-to-jpg') return <Convert from="webp" to="jpg" />;
  if (slug === 'webp-to-png') return <Convert from="webp" to="png" />;
  if (slug === 'merge-pdf') return <Merge />;
  if (slug === 'passport-photo-resizer') return <Passport />;
  return null;
}
