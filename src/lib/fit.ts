/**
 * Exact-size search used by PDF strong mode.
 * `render(q, scale)` returns something with a byte `size` (a Blob, or an estimate).
 * 1) binary search the quality at full scale; 2) if even the lowest quality is too big, step the scale down.
 * If the target is bigger than the best quality can produce, return that best-quality result (never degrade for nothing).
 */
export interface Sized { size: number }
export interface FitOpts { lo?: number; hi?: number; steps?: number; scales?: number[]; tolerance?: number; fallbackQ?: number; shouldStop?: () => boolean }
export interface FitResult<T extends Sized> { result: T | null; reached: boolean; q: number; scale: number }

export async function fitToTarget<T extends Sized>(
  render: (q: number, scale: number) => Promise<T>, target: number, o: FitOpts = {},
): Promise<FitResult<T>> {
  const { steps = 8, scales = [0.85, 0.7, 0.55, 0.4], tolerance = 0.05, fallbackQ = 0.6, shouldStop } = o;
  let lo = o.lo ?? 0.35, hi = o.hi ?? 0.92;
  let best: T | null = null, bestQ = lo, smallest: T | null = null;
  // if even the lowest quality is too big at full scale, skip the quality search: it cannot succeed
  const floor = await render(lo, 1); smallest = floor;
  const searchable = floor.size <= target;
  if (searchable) { best = floor; bestQ = lo; }
  for (let i = 0; searchable && i < steps; i++) {
    if (shouldStop?.()) break;
    const q = (lo + hi) / 2; const b = await render(q, 1);
    if (!smallest || b.size < smallest.size) smallest = b;
    if (b.size <= target) { best = b; bestQ = q; lo = q; } else hi = q;
  }
  if (best) {
    const saturated = hi - lo < (o.hi ?? 0.92) * 0.01 + 0.005 && lo > (o.hi ?? 0.92) - 0.02; // even the top quality fits
    if (best.size >= target * (1 - tolerance) || saturated) return { result: best, reached: true, q: bestQ, scale: 1 };
  }
  // quality alone could not get close enough from above: step the scale down
  let last: T | null = best ?? smallest; let lastScale = 1, lastQ = best ? bestQ : (o.lo ?? 0.35);
  for (const s of scales) {
    if (shouldStop?.()) break;
    const b = await render(fallbackQ, s);
    if (!last || b.size < last.size || b.size <= target) { last = b; lastScale = s; lastQ = fallbackQ; }
    if (b.size <= target) {
      // a coarse scale ladder can overshoot: win the quality back at this scale
      let rlo = fallbackQ, rhi = o.hi ?? 0.92, got: T = b, gotQ = fallbackQ;
      for (let i = 0; i < steps; i++) {
        if (shouldStop?.()) break;
        const q = (rlo + rhi) / 2; const r = await render(q, s);
        if (r.size <= target) { got = r; gotQ = q; rlo = q; } else rhi = q;
      }
      return { result: got, reached: true, q: gotQ, scale: s };
    }
  }
  if (!shouldStop?.() && scales.length) { // last resort: lowest quality at the smallest scale
    const ls = scales[scales.length - 1]; const b = await render(o.lo ?? 0.35, ls);
    if (!last || b.size < last.size) { last = b; lastScale = ls; lastQ = o.lo ?? 0.35; }
  }
  return { result: last, reached: !!last && last.size <= target, q: lastQ, scale: lastScale };
}

/** "1-3,5,8-10" -> sorted unique 1-based page numbers within 1..max. Returns null if the text is not understood. */
export function parseRanges(text: string, max: number): number[] | null {
  const out = new Set<number>();
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (!parts.length) return null;
  for (const p of parts) {
    const m = p.match(/^(\d+)(?:-(\d+))?$/); if (!m) return null;
    let a = +m[1], b = m[2] ? +m[2] : a; if (a > b) [a, b] = [b, a];
    if (a < 1 || b > max) return null;
    for (let i = a; i <= b; i++) out.add(i);
  }
  return [...out].sort((x, y) => x - y);
}
/** Keep the order and grouping the person typed: "1-3,5" -> [[1,2,3],[5]] */
export function parseGroups(text: string, max: number): number[][] | null {
  const parts = text.split(/[,\s]+/).filter(Boolean); const groups: number[][] = [];
  for (const p of parts) { const g = parseRanges(p, max); if (!g) return null; groups.push(g); }
  return groups.length ? groups : null;
}
