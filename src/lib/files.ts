/** A tiny on-device library (IndexedDB) so a PDF you made is still there tomorrow. */
export type SavedFile = { id: string; name: string; created: number; size: number; blob: Blob };
const open = () => new Promise<IDBDatabase>((res, rej) => {
  const r = indexedDB.open('d2d-files', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'id' });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const run = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => {
  const db = await open();
  return new Promise<T>((res, rej) => { const q = f(db.transaction('files', mode).objectStore('files')); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
};
export const saveFile = (f: SavedFile) => run('readwrite', (s) => s.put(f));
export const deleteFile = (id: string) => run('readwrite', (s) => s.delete(id));
export const listFiles = async () => ((await run('readonly', (s) => s.getAll())) as SavedFile[]).sort((a, b) => b.created - a.created);
