export type ToolRow = { s: string; n: string; d: string; g: string };
let cache: Promise<ToolRow[]> | null = null;
/** A small JSON list of every tool (built with the site), so the search bar never loads the long tool copy. */
export const loadIndex = () => (cache ??= fetch('/tool-index.json').then((r) => r.json()).catch(() => { cache = null; return [] as ToolRow[]; }));
