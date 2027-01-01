/** Browser-only PDF helpers. pdf.js and pdf-lib load on demand, never on first paint. */
export type Pdfjs = typeof import('pdfjs-dist');
let lib: Promise<Pdfjs> | null = null;
export const loadPdfjs = () => (lib ??= (async () => {
  const m = await import('pdfjs-dist');
  m.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  return m;
})());

export class Cancelled extends Error { constructor() { super('cancelled'); } }
export const check = (s?: AbortSignal) => { if (s?.aborted) throw new Cancelled(); };
export const tick = () => new Promise<void>((r) => setTimeout(r, 0)); // let the page repaint between heavy steps

export const MAX_TOTAL = 200 * 1048576;
export const TOTAL_WARN = 'These files add up to more than 200 MB, which is more than most phones can handle in a browser. Remove some files, or do them in smaller groups.';

/** Open with pdf.js; asks for a password locally when needed. Returns null if the person cancels. */
export async function openPdf(data: ArrayBuffer, askPassword: (wrong: boolean) => Promise<string | null>) {
  const pdfjs = await loadPdfjs();
  const task = pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) });
  task.onPassword = async (update: (p: string) => void, reason: number) => {
    const p = await askPassword(reason === pdfjs.PasswordResponses.INCORRECT_PASSWORD);
    if (p === null) { task.destroy(); return; }
    update(p);
  };
  try { return await task.promise; } catch (e) { if ((e as { name?: string }).name === 'PasswordException' || /destroyed|cancel/i.test(String(e))) return null; throw e; }
}

export async function pageCount(f: File): Promise<number | undefined> {
  try { const { PDFDocument } = await import('pdf-lib'); return (await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false })).getPageCount(); } catch { return undefined; }
}
/** pdf-lib cannot read encrypted files; say so plainly instead of producing garbage. */
export async function loadLib(data: ArrayBuffer) {
  const { PDFDocument, EncryptedPDFError } = await import('pdf-lib');
  try { return await PDFDocument.load(data, { updateMetadata: false }); }
  catch (e) { if (e instanceof EncryptedPDFError) throw new Error('locked'); throw e; }
}
export const LOCKED = 'This PDF is password protected. This tool cannot edit locked files, so remove the password first (open it, then print or save as a new PDF) and try again.';

export const canvasBlob = (c: HTMLCanvasElement, type = 'image/jpeg', q = 0.8) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), type, q));
export async function renderPage(page: import('pdfjs-dist').PDFPageProxy, scale: number) {
  const vp = page.getViewport({ scale }); const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(vp.width)); c.height = Math.max(1, Math.round(vp.height));
  const ctx = c.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); // JPEG has no transparency
  await page.render({ canvasContext: ctx, viewport: vp, canvas: c } as never).promise;
  return c;
}
export const MAX_PIXELS = 36_000_000; // above this a phone browser may refuse the canvas
export const stem = (n: string) => n.replace(/\.[^.]+$/, '') || 'file';
