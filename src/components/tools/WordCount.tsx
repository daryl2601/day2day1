import { useMemo } from 'react';
import { usePersist } from '../../lib/persist';

export default function WordCount() {
  const [s, setS] = usePersist('d2d-words-v1', { text: '', limit: 0 });
  const r = useMemo(() => {
    const t = s.text, words = (t.trim().match(/\S+/g) || []).length;
    return { words, chars: t.length, nospace: t.replace(/\s/g, '').length, sent: (t.match(/[^.!?]+[.!?]+/g) || (t.trim() ? [t] : [])).length, paras: t.split(/\n\s*\n/).filter((p) => p.trim()).length, read: Math.max(0, Math.ceil(words / 200)), speak: Math.max(0, Math.ceil(words / 130)) };
  }, [s.text]);
  const over = s.limit > 0 && r.words > s.limit;
  return (
    <div className="tl">
      <label className="tl__field"><span>Paste or type your text</span><textarea className="input" rows={9} value={s.text} onChange={(e) => setS({ ...s, text: e.target.value })} placeholder="Essay, cover letter, caption, speech…" /></label>
      <div className="stats" aria-live="polite">
        <div><span>Words</span><b>{r.words}</b></div><div><span>Characters</span><b>{r.chars}</b></div><div><span>No spaces</span><b>{r.nospace}</b></div>
        <div><span>Sentences</span><b>{r.sent}</b></div><div><span>Paragraphs</span><b>{r.paras}</b></div><div><span>Read / speak</span><b>{r.read} / {r.speak} min</b></div>
      </div>
      <label className="tl__field"><span>Word limit (optional)</span><input className="input" type="number" min={0} inputMode="numeric" value={s.limit || ''} placeholder="e.g. 250" onChange={(e) => setS({ ...s, limit: Math.max(0, Number(e.target.value) || 0) })} /></label>
      {s.limit > 0 && <p className="tl__sub" role="status">{over ? `${r.words - s.limit} words over the limit.` : `${s.limit - r.words} words left.`}</p>}
      <button type="button" className="btn btn--ghost" onClick={() => setS({ ...s, text: '' })} disabled={!s.text}>Clear</button>
    </div>
  );
}
