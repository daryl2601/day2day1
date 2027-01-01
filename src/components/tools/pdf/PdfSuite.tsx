import { useEffect, useRef, useState } from 'react';
import { DropZone, JobProgress, ResultCard, PRIVACY, nextId, usePassword, type Item, type Result } from './shared';
import { Cancelled, LOCKED, MAX_PIXELS, MAX_TOTAL, TOTAL_WARN, canvasBlob, check, loadLib, openPdf, pageCount, renderPage, stem, tick } from './pdfcore';
import { compressLossless, compressStrong } from './compress';
import { parseGroups, parseRanges } from '../../../lib/fit';
import { kb } from '../../../lib/imgtools';

const PDF = /(\.pdf$|pdf$)/i;
const Privacy = () => <p className="tl__sub">{PRIVACY}</p>;
const PDF_NOTE = 'Everything runs in your browser. Nothing is sent anywhere.';

function useJob() {
  const [job, setJob] = useState<{ label: string; pct?: number } | null>(null); const ctl = useRef<AbortController | null>(null);
  const start = () => { ctl.current = new AbortController(); return ctl.current.signal; };
  const cancel = () => ctl.current?.abort();
  useEffect(() => () => ctl.current?.abort(), []);
  return { job, setJob, start, cancel };
}
const useItems = () => {
  const [items, setItems] = useState<Item[]>([]);
  const add = async (fs: File[], multiple = true) => {
    const fresh = fs.map((file) => ({ id: nextId(), file } as Item));
    setItems((a) => (multiple ? [...a, ...fresh] : fresh));
    for (const it of fresh) { const p = await pageCount(it.file); setItems((a) => a.map((x) => (x.id === it.id ? { ...x, pages: p } : x))); }
  };
  const move = (from: number, to: number) => setItems((a) => { const b = [...a]; const [x] = b.splice(from, 1); b.splice(to, 0, x); return b; });
  const remove = (id: number) => setItems((a) => a.filter((x) => x.id !== id));
  return { items, setItems, add, move, remove };
};
const errText = (e: unknown, fallback: string) => (e instanceof Cancelled ? 'Cancelled. Nothing was changed.' : (e as Error)?.message === 'locked' ? LOCKED : fallback);

/* ---------------- compress ---------------- */
const TARGETS: [string, number][] = [['100 KB', 100 * 1024], ['200 KB', 200 * 1024], ['500 KB', 500 * 1024], ['1 MB', 1048576], ['2 MB', 2 * 1048576]];
function CompressPdf({ target }: { target?: number }) {
  const { items, setItems, add, remove } = useItems(); const { job, setJob, start, cancel } = useJob(); const pw = usePassword();
  const [mode, setMode] = useState<'lossless' | 'strong'>(target ? 'strong' : 'lossless');
  const [tgt, setTgt] = useState(target ?? 500 * 1024); const [custom, setCustom] = useState('');
  const [res, setRes] = useState<Result | null>(null); const [msg, setMsg] = useState('');
  const file = items[0]?.file;
  const run = async () => {
    if (!file) return; const signal = start(); setRes(null); setMsg('');
    try {
      if (file.size > MAX_TOTAL) { setMsg(TOTAL_WARN); return; }
      const data = await file.arrayBuffer();
      setJob({ label: 'Cleaning up the file', pct: 4 });
      let lossless: Blob | null = null;
      try { lossless = await compressLossless(data, loadLib); } catch (e) { if ((e as Error).message === 'locked') { /* strong mode can still unlock it with the password */ if (mode === 'lossless') throw e; } else if (mode === 'lossless') throw e; }
      check(signal);
      if (mode === 'lossless' || (lossless && lossless.size <= tgt)) {
        const keep = lossless && lossless.size < file.size ? lossless : new Blob([data], { type: 'application/pdf' });
        const same = keep.size >= file.size;
        setRes({ name: `${stem(file.name)}-compressed.pdf`, blob: keep, before: file.size, warn: same,
          note: same ? 'This PDF is already tightly packed, so lossless mode could not make it smaller. If you need a smaller file, use strong mode with a target size.' : mode === 'strong' ? 'Lossless mode was enough to reach your target, so text is still selectable.' : 'Lossless: text stays selectable and pages look identical. Metadata was removed.' });
        return;
      }
      setJob({ label: 'Opening the PDF', pct: 8 });
      const pdf = await openPdf(data, pw.request); if (!pdf) { setMsg('No password was entered, so the file was not opened.'); return; }
      const out = await compressStrong(pdf, tgt, (label, pct) => setJob({ label, pct }), signal); pdf.loadingTask.destroy();
      const best = lossless && lossless.size < out.blob.size ? lossless : out.blob;
      setRes({ name: `${stem(file.name)}-${Math.round(tgt / 1024)}kb.pdf`, blob: best, before: file.size, warn: !out.reached,
        note: out.reached ? `Strong mode: ${out.pages} page${out.pages > 1 ? 's' : ''} at about ${out.dpi} dpi, quality ${out.quality}. Text is now part of the picture, so it can no longer be selected or searched, and links may be lost.`
          : `Your target of ${kb(tgt)} was not reachable without making the pages unreadable, so this is the smallest result I could make (${kb(best.size)}). Try splitting the document, removing pages, or choosing a bigger target.` });
    } catch (e) { setMsg(errText(e, 'This PDF could not be read. It may be damaged.')); }
    finally { setJob(null); }
  };
  const reset = () => { setItems([]); setRes(null); setMsg(''); };
  return (
    <div className="tl">
      <DropZone accept={PDF} multiple={false} items={items} onAdd={(f) => { add(f, false); setRes(null); setMsg(''); }} onRemove={(id) => { remove(id); setRes(null); }} label="Drop a PDF here, paste, or browse" hint="One file at a time" />
      <fieldset className="tl__field" style={{ border: 0, padding: 0 }}><span>How to shrink it</span>
        <div className="seg">
          <label><input type="radio" name="cm" checked={mode === 'lossless'} onChange={() => setMode('lossless')} /> Lossless <small>keeps text selectable, small saving</small></label>
          <label><input type="radio" name="cm" checked={mode === 'strong'} onChange={() => setMode('strong')} /> Strong <small>hit a target size, text becomes picture</small></label>
        </div>
      </fieldset>
      {mode === 'strong' && (
        <div className="tl__field"><span>Target size</span>
          <div className="tl__row">
            {TARGETS.map(([l, v]) => <button key={l} type="button" className={`chip${tgt === v ? ' chip--on' : ''}`} aria-pressed={tgt === v} onClick={() => { setTgt(v); setCustom(''); }}>{l}</button>)}
            <input className="input" style={{ maxWidth: 150 }} inputMode="numeric" placeholder="Custom KB" aria-label="Custom target in KB" value={custom} onChange={(e) => { setCustom(e.target.value.replace(/\D/g, '')); const v = parseInt(e.target.value, 10); if (v >= 20) setTgt(v * 1024); }} />
          </div>
          <div className="warnbox" role="note"><b>Strong mode turns text into images;</b> links and selectable text may be lost. Keep your original.</div>
        </div>
      )}
      {pw.node}
      {job ? <JobProgress label={job.label} pct={job.pct} onCancel={cancel} /> : <button className="btn" disabled={!file} onClick={run}>{mode === 'strong' ? `Compress to ${kb(tgt)}` : 'Compress PDF'}</button>}
      {res && <ResultCard r={res} onAgain={reset} />}{msg && <p className="tl__sub" role="status">{msg}</p>}
      <Privacy />
    </div>
  );
}

/* ---------------- merge ---------------- */
function MergePdf() {
  const { items, setItems, add, move, remove } = useItems(); const { job, setJob, start, cancel } = useJob();
  const [res, setRes] = useState<Result | null>(null); const [msg, setMsg] = useState('');
  const total = items.reduce((s, i) => s + i.file.size, 0);
  const go = async () => {
    const signal = start(); setRes(null); setMsg('');
    try {
      if (total > MAX_TOTAL) { setMsg(TOTAL_WARN); return; }
      const { PDFDocument } = await import('pdf-lib'); const out = await PDFDocument.create();
      for (let k = 0; k < items.length; k++) {
        check(signal); const it = items[k]; setJob({ label: `Adding ${it.file.name}`, pct: (k / items.length) * 100 }); await tick();
        const src = await loadLib(await it.file.arrayBuffer());
        let idx = src.getPageIndices();
        if (it.extra?.trim()) { const r = parseRanges(it.extra, src.getPageCount()); if (!r) { setMsg(`The page range for ${it.file.name} is not valid. Use something like 1-3,5 (this file has ${src.getPageCount()} pages).`); return; } idx = r.map((n) => n - 1); }
        (await out.copyPages(src, idx)).forEach((p) => out.addPage(p));
      }
      const blob = new Blob([await out.save({ useObjectStreams: true }) as BlobPart], { type: 'application/pdf' });
      setRes({ name: 'merged.pdf', blob, note: `${out.getPageCount()} pages from ${items.length} files. Text stays selectable.` });
    } catch (e) { setMsg(errText(e, 'One of the PDFs could not be merged. It may be damaged.')); } finally { setJob(null); }
  };
  return (
    <div className="tl">
      <DropZone accept={PDF} items={items} onAdd={(f) => { add(f); setRes(null); }} onRemove={(id) => { remove(id); setRes(null); }} onMove={move}
        extra={(it) => <label className="pr"><span className="sr">Pages to use from {it.file.name}</span><input className="input" placeholder="All pages" aria-label={`Pages to use from ${it.file.name}, for example 1-3,5`} value={it.extra ?? ''} onChange={(e) => setItems((a) => a.map((x) => (x.id === it.id ? { ...x, extra: e.target.value } : x)))} /></label>} />
      {total > MAX_TOTAL && <p className="tl__sub warn" role="alert">{TOTAL_WARN}</p>}
      {job ? <JobProgress label={job.label} pct={job.pct} onCancel={cancel} /> : <button className="btn" disabled={items.length < 2} onClick={go}>Merge {items.length || ''} PDFs</button>}
      {res && <ResultCard r={res} onAgain={() => { setItems([]); setRes(null); }} />}{msg && <p className="tl__sub" role="status">{msg}</p>}
      <Privacy />
    </div>
  );
}

/* ---------------- split ---------------- */
function SplitPdf() {
  const { items, setItems, add, remove } = useItems(); const { job, setJob, start, cancel } = useJob();
  const [mode, setMode] = useState<'ranges' | 'every' | 'extract'>('ranges'); const [text, setText] = useState('');
  const [res, setRes] = useState<Result | null>(null); const [msg, setMsg] = useState('');
  const it = items[0];
  const go = async () => {
    if (!it) return; const signal = start(); setRes(null); setMsg('');
    try {
      const src = await loadLib(await it.file.arrayBuffer()); const n = src.getPageCount();
      const { PDFDocument } = await import('pdf-lib');
      let groups: number[][] | null;
      if (mode === 'every') groups = src.getPageIndices().map((i) => [i + 1]);
      else if (mode === 'extract') { const r = parseRanges(text, n); groups = r ? [r] : null; }
      else groups = parseGroups(text, n);
      if (!groups) { setMsg(`I could not read those pages. Use numbers and ranges like 1-3,5,8-10. This file has ${n} page${n > 1 ? 's' : ''}.`); return; }
      const files: { name: string; blob: Blob }[] = [];
      for (let g = 0; g < groups.length; g++) {
        check(signal); setJob({ label: `Making file ${g + 1} of ${groups.length}`, pct: (g / groups.length) * 90 }); await tick();
        const doc = await PDFDocument.create(); (await doc.copyPages(src, groups[g].map((p) => p - 1))).forEach((p) => doc.addPage(p));
        const label = groups[g].length === 1 ? `page-${groups[g][0]}` : `pages-${groups[g][0]}-${groups[g][groups[g].length - 1]}`;
        files.push({ name: `${stem(it.file.name)}-${mode === 'extract' ? 'extract' : label}.pdf`, blob: new Blob([await doc.save() as BlobPart], { type: 'application/pdf' }) });
      }
      if (files.length === 1) setRes({ ...files[0], note: `${groups[0].length} page${groups[0].length > 1 ? 's' : ''} extracted.` });
      else {
        setJob({ label: 'Packing the ZIP', pct: 95 }); const JSZip = (await import('jszip')).default; const z = new JSZip();
        files.forEach((f) => z.file(f.name, f.blob)); const blob = await z.generateAsync({ type: 'blob', compression: 'STORE' });
        setRes({ name: `${stem(it.file.name)}-split.zip`, blob, note: `${files.length} PDF files in one ZIP.` });
      }
    } catch (e) { setMsg(errText(e, 'This PDF could not be split. It may be damaged.')); } finally { setJob(null); }
  };
  return (
    <div className="tl">
      <DropZone accept={PDF} multiple={false} items={items} onAdd={(f) => { add(f, false); setRes(null); setMsg(''); }} onRemove={(id) => { remove(id); setRes(null); }} label="Drop a PDF here, paste, or browse" hint="One file at a time" />
      <fieldset className="tl__field" style={{ border: 0, padding: 0 }}><span>How to split it</span>
        <div className="seg">
          <label><input type="radio" name="sm" checked={mode === 'ranges'} onChange={() => setMode('ranges')} /> By ranges <small>1-3,5 makes two files</small></label>
          <label><input type="radio" name="sm" checked={mode === 'every'} onChange={() => setMode('every')} /> Every page <small>one file per page, in a ZIP</small></label>
          <label><input type="radio" name="sm" checked={mode === 'extract'} onChange={() => setMode('extract')} /> Extract pages <small>keep chosen pages as one file</small></label>
        </div>
      </fieldset>
      {mode !== 'every' && <label className="tl__field"><span>Pages{it?.pages ? ` (this file has ${it.pages})` : ''}</span><input className="input" placeholder="e.g. 1-3,5,8-10" value={text} onChange={(e) => setText(e.target.value)} /></label>}
      {job ? <JobProgress label={job.label} pct={job.pct} onCancel={cancel} /> : <button className="btn" disabled={!it || (mode !== 'every' && !text.trim())} onClick={go}>{mode === 'extract' ? 'Extract pages' : 'Split PDF'}</button>}
      {res && <ResultCard r={res} onAgain={() => { setItems([]); setRes(null); setText(''); }} />}{msg && <p className="tl__sub" role="status">{msg}</p>}
      <Privacy />
    </div>
  );
}

/* ---------------- PDF to JPG ---------------- */
function PdfToJpg() {
  const { items, setItems, add, remove } = useItems(); const { job, setJob, start, cancel } = useJob(); const pw = usePassword();
  const [dpi, setDpi] = useState(150); const [text, setText] = useState(''); const [res, setRes] = useState<Result | null>(null); const [msg, setMsg] = useState('');
  const it = items[0];
  const go = async () => {
    if (!it) return; const signal = start(); setRes(null); setMsg('');
    try {
      setJob({ label: 'Opening the PDF', pct: 3 });
      const pdf = await openPdf(await it.file.arrayBuffer(), pw.request); if (!pdf) { setMsg('No password was entered, so the file was not opened.'); return; }
      const pages = text.trim() ? parseRanges(text, pdf.numPages) : Array.from({ length: pdf.numPages }, (_, i) => i + 1);
      if (!pages) { setMsg(`I could not read those pages. Use numbers and ranges like 1-3,5. This file has ${pdf.numPages} pages.`); return; }
      const files: { name: string; blob: Blob }[] = []; let shrunk = false;
      for (let k = 0; k < pages.length; k++) {
        check(signal); setJob({ label: `Page ${pages[k]} (${k + 1} of ${pages.length})`, pct: 5 + (k / pages.length) * 90 }); await tick();
        const page = await pdf.getPage(pages[k]); const v = page.getViewport({ scale: 1 }); let s = dpi / 72;
        if (v.width * s * v.height * s > MAX_PIXELS) { s *= Math.sqrt(MAX_PIXELS / (v.width * s * v.height * s)); shrunk = true; }
        const c = await renderPage(page, s); // canvas re-encode drops any embedded metadata
        files.push({ name: `${stem(it.file.name)}-page-${pages[k]}.jpg`, blob: await canvasBlob(c, 'image/jpeg', 0.92) }); c.width = c.height = 1; page.cleanup();
      }
      pdf.loadingTask.destroy();
      const note = `${files.length} image${files.length > 1 ? 's' : ''} at ${dpi} dpi.${shrunk ? ' Some pages were very large, so they were kept under a safe pixel size for your device.' : ''} Embedded metadata is not copied into the pictures.`;
      if (files.length === 1) setRes({ ...files[0], note });
      else { setJob({ label: 'Packing the ZIP', pct: 97 }); const JSZip = (await import('jszip')).default; const z = new JSZip(); files.forEach((f) => z.file(f.name, f.blob)); setRes({ name: `${stem(it.file.name)}-jpg.zip`, blob: await z.generateAsync({ type: 'blob', compression: 'STORE' }), note }); }
    } catch (e) { setMsg(errText(e, 'This PDF could not be converted. It may be damaged.')); } finally { setJob(null); }
  };
  return (
    <div className="tl">
      <DropZone accept={PDF} multiple={false} items={items} onAdd={(f) => { add(f, false); setRes(null); setMsg(''); }} onRemove={(id) => { remove(id); setRes(null); }} label="Drop a PDF here, paste, or browse" hint="One file at a time" />
      <fieldset className="tl__field" style={{ border: 0, padding: 0 }}><span>Picture quality</span>
        <div className="seg">{[72, 150, 300].map((d) => <label key={d}><input type="radio" name="dpi" checked={dpi === d} onChange={() => setDpi(d)} /> {d} dpi <small>{d === 72 ? 'small, for screens' : d === 150 ? 'good for most uses' : 'sharp, for print'}</small></label>)}</div>
      </fieldset>
      <label className="tl__field"><span>Pages{it?.pages ? ` (this file has ${it.pages})` : ''}</span><input className="input" placeholder="All pages, or e.g. 1-3,5" value={text} onChange={(e) => setText(e.target.value)} /></label>
      {pw.node}
      {job ? <JobProgress label={job.label} pct={job.pct} onCancel={cancel} /> : <button className="btn" disabled={!it} onClick={go}>Convert to JPG</button>}
      {res && <ResultCard r={res} onAgain={() => { setItems([]); setRes(null); setText(''); }} />}{msg && <p className="tl__sub" role="status">{msg}</p>}
      <Privacy />
    </div>
  );
}

/* ---------------- sign ---------------- */
const SCRIPTS = [["'Segoe Script','Brush Script MT','Snell Roundhand',cursive", 'Flowing'], ["'Lucida Handwriting','Apple Chancery','URW Chancery L',cursive", 'Formal'], ["'Bradley Hand','Comic Sans MS','Segoe Print',cursive", 'Casual']] as const;
const trim = (c: HTMLCanvasElement) => {
  const x = c.getContext('2d')!; const { width: w, height: h } = c; const d = x.getImageData(0, 0, w, h).data; let t = h, l = w, r = 0, b = 0;
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 8) { if (y < t) t = y; if (y > b) b = y; if (i < l) l = i; if (i > r) r = i; }
  if (r <= l || b <= t) return null; const o = document.createElement('canvas'); const pad = 6; o.width = r - l + 1 + pad * 2; o.height = b - t + 1 + pad * 2;
  o.getContext('2d')!.drawImage(c, l, t, r - l + 1, b - t + 1, pad, pad, r - l + 1, b - t + 1); return o;
};
function SignPdf() {
  const { items, setItems, add, remove } = useItems(); const { job, setJob, start, cancel } = useJob(); const pw = usePassword();
  const [tab, setTab] = useState<'draw' | 'type' | 'upload'>('draw'); const [sig, setSig] = useState<{ url: string; w: number; h: number; blob: Blob } | null>(null);
  const [typed, setTyped] = useState(''); const [font, setFont] = useState(0); const pad = useRef<HTMLCanvasElement>(null); const drawing = useRef(false);
  const [pageNo, setPageNo] = useState(1); const [total, setTotal] = useState(0); const [apply, setApply] = useState<'this' | 'all' | 'list'>('this'); const [list, setList] = useState('');
  const [pos, setPos] = useState({ x: 0.55, y: 0.8, w: 0.28 }); const view = useRef<HTMLCanvasElement>(null); const pdfRef = useRef<import('pdfjs-dist').PDFDocumentProxy | null>(null);
  const [res, setRes] = useState<Result | null>(null); const [msg, setMsg] = useState(''); const [ratio, setRatio] = useState(1.3); const box = useRef<HTMLDivElement>(null);
  const it = items[0];
  useEffect(() => () => { if (sig) URL.revokeObjectURL(sig.url); }, [sig]);
  // open the PDF for preview
  useEffect(() => {
    pdfRef.current?.loadingTask.destroy(); pdfRef.current = null; setTotal(0); setPageNo(1);
    if (!it) return; let dead = false;
    (async () => { const pdf = await openPdf(await it.file.arrayBuffer(), pw.request); if (dead || !pdf) return; pdfRef.current = pdf; setTotal(pdf.numPages); })().catch(() => setMsg('This PDF could not be opened.'));
    return () => { dead = true; };
  }, [it?.id]);
  useEffect(() => {
    const pdf = pdfRef.current; if (!pdf || !total || !view.current) return; let dead = false;
    (async () => { const page = await pdf.getPage(pageNo); const v = page.getViewport({ scale: 1 }); const s = Math.min(1.4, 640 / v.width);
      const c = await renderPage(page, s); if (dead || !view.current) return; view.current.width = c.width; view.current.height = c.height; view.current.getContext('2d')!.drawImage(c, 0, 0); setRatio(v.height / v.width); })();
    return () => { dead = true; };
  }, [pageNo, total]);
  const useCanvas = async (c: HTMLCanvasElement | null) => {
    const t = c && trim(c); if (!t) { setMsg('There is nothing to use yet. Draw, type or choose a signature first.'); return; } setMsg('');
    const blob = await canvasBlob(t, 'image/png'); if (sig) URL.revokeObjectURL(sig.url); setSig({ url: URL.createObjectURL(blob), w: t.width, h: t.height, blob });
  };
  const ptr = (e: React.PointerEvent<HTMLCanvasElement>) => { const c = pad.current!; const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * (c.width / r.width), (e.clientY - r.top) * (c.height / r.height)]; };
  const fromType = () => { const c = document.createElement('canvas'); c.width = 900; c.height = 260; const x = c.getContext('2d')!; x.fillStyle = '#10204a'; x.font = `120px ${SCRIPTS[font][0]}`; x.textBaseline = 'middle'; x.fillText(typed, 20, 135, 860); return useCanvas(c); };
  const fromUpload = async (f: File | undefined) => { if (!f) return; const img = new Image(); img.src = URL.createObjectURL(f); await img.decode(); const c = document.createElement('canvas'); const s = Math.min(1, 900 / img.width); c.width = img.width * s; c.height = img.height * s; c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); useCanvas(c); };
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const move = (e: React.PointerEvent) => { if (!drag.current || !box.current) return; const r = box.current.getBoundingClientRect(); setPos((p) => ({ ...p, x: Math.min(Math.max((e.clientX - r.left - drag.current!.dx) / r.width, 0), 1 - p.w), y: Math.min(Math.max((e.clientY - r.top - drag.current!.dy) / r.height, 0), 0.98) })); };
  const go = async () => {
    if (!it || !sig) return; const signal = start(); setRes(null); setMsg('');
    try {
      const { PDFDocument } = await import('pdf-lib'); const doc = await loadLib(await it.file.arrayBuffer()); const n = doc.getPageCount();
      const pages = apply === 'all' ? doc.getPageIndices().map((i) => i + 1) : apply === 'this' ? [pageNo] : parseRanges(list, n);
      if (!pages) { setMsg(`I could not read those pages. Use numbers and ranges like 1-3,5. This file has ${n} pages.`); return; }
      setJob({ label: 'Adding your signature', pct: 40 }); check(signal);
      const img = await doc.embedPng(new Uint8Array(await sig.blob.arrayBuffer()));
      for (const p of pages) { const page = doc.getPage(p - 1); const { width: pw_, height: ph } = page.getSize(); const w = pos.w * pw_; const h = (w * sig.h) / sig.w; page.drawImage(img, { x: pos.x * pw_, y: ph - pos.y * ph - h, width: w, height: h }); }
      const blob = new Blob([await doc.save() as BlobPart], { type: 'application/pdf' }); void PDFDocument;
      setRes({ name: `${stem(it.file.name)}-signed.pdf`, blob, before: it.file.size, note: `Signature placed on ${pages.length} page${pages.length > 1 ? 's' : ''}. This is a simple signature image, not a certified digital signature.` });
    } catch (e) { setMsg(errText(e, 'Could not add the signature. The PDF may be damaged.')); } finally { setJob(null); }
  };
  const sigH = sig ? (pos.w * sig.h) / sig.w * (1 / ratio) : 0.1;
  return (
    <div className="tl">
      <DropZone accept={PDF} multiple={false} items={items} onAdd={(f) => { add(f, false); setRes(null); setMsg(''); }} onRemove={(id) => { remove(id); setRes(null); }} label="Drop the PDF to sign here, paste, or browse" hint="One file at a time" />
      {pw.node}
      <div className="tl__field"><span>1. Make your signature</span>
        <div className="seg" role="tablist">{(['draw', 'type', 'upload'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} className={`chip${tab === t ? ' chip--on' : ''}`} onClick={() => setTab(t)}>{t === 'draw' ? 'Draw' : t === 'type' ? 'Type' : 'Upload PNG'}</button>)}</div>
        {tab === 'draw' && <>
          <canvas ref={pad} className="sigpad" width={900} height={260} aria-label="Signature drawing area. Draw with a finger, stylus or mouse."
            onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); const x = pad.current!.getContext('2d')!; const [a, b] = ptr(e); x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#10204a'; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 0.1, b + 0.1); x.stroke(); }}
            onPointerMove={(e) => { if (!drawing.current) return; const x = pad.current!.getContext('2d')!; const [a, b] = ptr(e); x.lineTo(a, b); x.stroke(); }}
            onPointerUp={() => { drawing.current = false; }} />
          <div className="tl__row"><button className="btn btn--ghost" onClick={() => pad.current!.getContext('2d')!.clearRect(0, 0, 900, 260)}>Clear</button><button className="btn" onClick={() => useCanvas(pad.current)}>Use this signature</button></div></>}
        {tab === 'type' && <>
          <input className="input" placeholder="Type your name" aria-label="Your name" value={typed} onChange={(e) => setTyped(e.target.value)} />
          <div className="seg">{SCRIPTS.map((s, i) => <label key={s[1]}><input type="radio" name="sf" checked={font === i} onChange={() => setFont(i)} /> <span style={{ fontFamily: s[0], fontSize: '1.2rem' }}>{typed || 'Your name'}</span> <small>{s[1]}</small></label>)}</div>
          <button className="btn" disabled={!typed.trim()} onClick={fromType}>Use this signature</button></>}
        {tab === 'upload' && <input className="input" type="file" accept="image/png,.png" aria-label="Choose a PNG of your signature" onChange={(e) => fromUpload(e.target.files?.[0])} />}
        {sig && <p className="tl__sub">Signature ready: <img src={sig.url} alt="Your signature" style={{ height: 36, verticalAlign: 'middle', background: '#fff', borderRadius: 6, padding: 2 }} /></p>}
      </div>
      {it && total > 0 && (
        <div className="tl__field"><span>2. Place it on the page (drag it)</span>
          <div className="tl__row"><button className="btn btn--ghost" disabled={pageNo <= 1} onClick={() => setPageNo((p) => p - 1)}>Previous page</button><b style={{ alignSelf: 'center' }}>Page {pageNo} of {total}</b><button className="btn btn--ghost" disabled={pageNo >= total} onClick={() => setPageNo((p) => p + 1)}>Next page</button></div>
          <div className="pv" ref={box} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }}>
            <canvas ref={view} />
            {sig && <img src={sig.url} alt="Signature placement. Drag to move." className="pv__sig" draggable={false} tabIndex={0}
              style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%`, width: `${pos.w * 100}%` }}
              onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top }; e.currentTarget.setPointerCapture(e.pointerId); }}
              onKeyDown={(e) => { const d = 0.01; if (e.key === 'ArrowLeft') setPos((p) => ({ ...p, x: Math.max(0, p.x - d) })); if (e.key === 'ArrowRight') setPos((p) => ({ ...p, x: Math.min(1 - p.w, p.x + d) })); if (e.key === 'ArrowUp') setPos((p) => ({ ...p, y: Math.max(0, p.y - d) })); if (e.key === 'ArrowDown') setPos((p) => ({ ...p, y: Math.min(0.98, p.y + d) })); }} />}
          </div>
          <label className="tl__field"><span>Size</span><input type="range" min={8} max={60} value={Math.round(pos.w * 100)} aria-label="Signature size" onChange={(e) => setPos((p) => ({ ...p, w: Math.min(+e.target.value / 100, 1 - p.x) }))} /></label>
          <div className="seg">
            <label><input type="radio" name="ap" checked={apply === 'this'} onChange={() => setApply('this')} /> This page only</label>
            <label><input type="radio" name="ap" checked={apply === 'all'} onChange={() => setApply('all')} /> Every page</label>
            <label><input type="radio" name="ap" checked={apply === 'list'} onChange={() => setApply('list')} /> Chosen pages</label>
          </div>
          {apply === 'list' && <input className="input" placeholder="e.g. 1,3-4" aria-label="Pages to sign" value={list} onChange={(e) => setList(e.target.value)} />}
        </div>
      )}
      {job ? <JobProgress label={job.label} pct={job.pct} onCancel={cancel} /> : <button className="btn" disabled={!it || !sig} onClick={go}>Sign PDF</button>}
      {res && <ResultCard r={res} onAgain={() => { setItems([]); setRes(null); }} />}{msg && <p className="tl__sub" role="status">{msg}</p>}
      <p className="tl__sub"><b>Simple signature image, not a certified digital signature.</b> {PRIVACY}</p>
      <span hidden>{sigH}</span>
    </div>
  );
}

export default function PdfSuite({ slug }: { slug: string }) {
  const m = slug.match(/^compress-pdf-(?:to|under)-(\d+)(kb|mb)$/);
  if (slug === 'compress-pdf') return <CompressPdf />;
  if (m) return <CompressPdf target={Number(m[1]) * (m[2] === 'mb' ? 1048576 : 1024)} />;
  if (slug === 'merge-pdf') return <MergePdf />;
  if (slug === 'split-pdf') return <SplitPdf />;
  if (slug === 'sign-pdf') return <SignPdf />;
  if (slug === 'pdf-to-jpg') return <PdfToJpg />;
  return null;
}
