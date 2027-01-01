import type { PDFDocumentProxy } from 'pdfjs-dist';
import { fitToTarget } from '../../../lib/fit';
import { canvasBlob, check, renderPage, tick, MAX_PIXELS } from './pdfcore';

type Progress = (label: string, pct?: number) => void;

/** Lossless: copy the pages into a fresh file (drops unused objects), clear metadata, pack objects into streams. Text stays selectable. */
export async function compressLossless(data: ArrayBuffer, loadLib: (d: ArrayBuffer) => Promise<import('pdf-lib').PDFDocument>): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const src = await loadLib(data); const out = await PDFDocument.create();
  (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
  out.setTitle(''); out.setAuthor(''); out.setSubject(''); out.setKeywords([]); out.setProducer(''); out.setCreator('');
  return new Blob([await out.save({ useObjectStreams: true }) as BlobPart], { type: 'application/pdf' });
}

export type Strong = { blob: Blob; reached: boolean; dpi: number; quality: number; pages: number };
const MAX_DPI = 200, MIN_DPI = 72;

/**
 * Strong mode. Pages are drawn to a canvas and re-encoded as JPEG, so text becomes picture.
 * To stay quick on long files the search runs on up to 4 sample pages, extrapolates the total size,
 * then builds the whole file and corrects the estimate until the real size lands just under the target.
 */
export async function compressStrong(pdf: PDFDocumentProxy, target: number, progress: Progress, signal: AbortSignal): Promise<Strong> {
  const { PDFDocument } = await import('pdf-lib');
  const n = pdf.numPages;
  const idx = [...new Set([0, Math.floor(n / 3), Math.floor((2 * n) / 3), n - 1])].filter((i) => i >= 0 && i < n);
  const samplePages = await Promise.all(idx.map((i) => pdf.getPage(i + 1)));
  // Start near the resolution the target can plausibly afford instead of always at 200 dpi: far faster on small targets.
  const first = samplePages[0].getViewport({ scale: 1 }); const areaIn2 = (first.width * first.height) / 5184;
  const affordable = Math.sqrt(Math.max(1, target / n / 0.1) / areaIn2); // about 0.1 byte per pixel for a typical page
  const BASE_DPI = Math.min(MAX_DPI, Math.max(MIN_DPI, Math.round(affordable * 1.6)));
  const dpiOf = (scale: number) => Math.max(MIN_DPI, Math.round(BASE_DPI * scale));
  const pxScale = (page: import('pdfjs-dist').PDFPageProxy, dpi: number) => {
    const v = page.getViewport({ scale: 1 }); let s = dpi / 72;
    const px = v.width * s * v.height * s; if (px > MAX_PIXELS) s *= Math.sqrt(MAX_PIXELS / px); return s;
  };
  let cache: { dpi: number; canvases: HTMLCanvasElement[] } | null = null;
  const canvasesAt = async (dpi: number) => {
    if (cache?.dpi === dpi) return cache.canvases;
    const canvases: HTMLCanvasElement[] = [];
    for (const p of samplePages) { check(signal); canvases.push(await renderPage(p, pxScale(p, dpi))); }
    cache = { dpi, canvases }; return canvases;
  };
  let probes = 0;
  const estimate = async (q: number, scale: number) => {
    check(signal); progress(`Testing quality ${Math.round(q * 100)} at ${dpiOf(scale)} dpi`, 12 + Math.min(20, probes++));
    const cs = await canvasesAt(dpiOf(scale)); let sum = 0;
    for (const c of cs) sum += (await canvasBlob(c, 'image/jpeg', q)).size;
    return { size: Math.round((sum / cs.length) * n + 800 + n * 450) };
  };
  const build = async (q: number, scale: number) => {
    const dpi = dpiOf(scale); const doc = await PDFDocument.create();
    for (let i = 1; i <= n; i++) {
      check(signal); progress(`Rebuilding page ${i} of ${n}`, 35 + (i / n) * 60); await tick();
      const page = await pdf.getPage(i); const base = page.getViewport({ scale: 1 });
      const c = await renderPage(page, pxScale(page, dpi));
      const jpg = await doc.embedJpg(new Uint8Array(await (await canvasBlob(c, 'image/jpeg', q)).arrayBuffer()));
      c.width = c.height = 1; // release the pixels at once
      doc.addPage([base.width, base.height]).drawImage(jpg, { x: 0, y: 0, width: base.width, height: base.height });
      page.cleanup();
    }
    return new Blob([await doc.save({ useObjectStreams: true }) as BlobPart], { type: 'application/pdf' });
  };

  let eff = target * 0.985; let best: { blob: Blob; q: number; scale: number } | null = null; let smallest: { blob: Blob; q: number; scale: number } | null = null;
  for (let round = 0; round < 3; round++) {
    check(signal); progress(round ? 'Fine tuning the size' : 'Finding the best quality', 10 + round * 8);
    const fit = await fitToTarget((q, s) => estimate(q, s).then((r) => ({ ...r, q, s })), eff, { shouldStop: () => signal.aborted, scales: [...new Set([0.85, 0.7, 0.55, 0.4, MIN_DPI / BASE_DPI])].filter((x) => x <= 0.85).sort((a, b) => b - a) });
    check(signal);
    if (!fit.result) break;
    const made = await build(fit.q, fit.scale); const cand = { blob: made, q: fit.q, scale: fit.scale };
    if (!smallest || made.size < smallest.blob.size) smallest = cand;
    if (made.size <= target) {
      if (!best || made.size > best.blob.size) best = cand;
      const near = made.size >= target * 0.95; const maxed = fit.q >= 0.9 && fit.scale === 1;
      if (near || maxed) break;
      eff *= target / made.size * 0.995; // came out too small: aim a little higher
    } else {
      if (!fit.reached) break; // the search itself could not get down: nothing smaller to try
      eff *= (target / made.size) * 0.985; // came out too big: aim lower
    }
  }
  const pick = best ?? smallest!;
  return { blob: pick.blob, reached: !!best, dpi: dpiOf(pick.scale), quality: Math.round(pick.q * 100), pages: n };
}
