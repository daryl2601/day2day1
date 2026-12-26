/** Shared browser-only helpers for the file tools. Nothing here uploads anything. */
export const kb = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export const loadImage = (src: Blob | string) => new Promise<HTMLImageElement>((res, rej) => {
  const url = typeof src === 'string' ? src : URL.createObjectURL(src);
  const i = new Image();
  i.onload = () => { if (typeof src !== 'string') URL.revokeObjectURL(url); res(i); };
  i.onerror = () => { if (typeof src !== 'string') URL.revokeObjectURL(url); rej(new Error('unreadable image')); };
  i.src = url;
});

export const draw = (img: CanvasImageSource, w: number, h: number, flatten: boolean) => {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const x = c.getContext('2d')!;
  if (flatten) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
  x.drawImage(img, 0, 0, c.width, c.height);
  return c;
};

export const toBlob = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), type, q));

/**
 * Shrink a canvas-drawable to at most `target` bytes as JPEG. Tries the full size first and
 * steps the pixel size down only when quality alone cannot get there. Returns the best result and whether it met the target.
 */
export async function jpegUnder(img: CanvasImageSource & { width?: number; height?: number }, w0: number, h0: number, target: number) {
  const cap = Math.min(1, 4000 / Math.max(w0, h0));
  let best: { blob: Blob; w: number; h: number; q: number } | null = null;
  for (const s of [1, 0.85, 0.7, 0.55, 0.42, 0.3, 0.2, 0.12]) {
    const w = w0 * cap * s, h = h0 * cap * s;
    const c = draw(img, w, h, true);
    const lowest = await toBlob(c, 'image/jpeg', 0.3);
    if (!best || lowest.size < best.blob.size) best = { blob: lowest, w: c.width, h: c.height, q: 0.3 };
    if (lowest.size > target) continue;
    let lo = 0.3, hi = 0.95, ok = lowest, okq = 0.3;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2; const b = await toBlob(c, 'image/jpeg', mid);
      if (b.size <= target) { ok = b; okq = mid; lo = mid; } else hi = mid;
    }
    return { blob: ok, w: c.width, h: c.height, q: okq, met: true };
  }
  return { ...best!, met: false };
}

export const baseName = (n: string) => n.replace(/\.[^.]+$/, '') || 'file';
