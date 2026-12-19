import { useMemo, useState } from 'react';
import AskDayo from './AskDayo';

const VERBS = ['Led', 'Built', 'Managed', 'Launched', 'Increased', 'Reduced', 'Created', 'Organised', 'Improved', 'Delivered', 'Trained', 'Designed', 'Sold', 'Saved', 'Grew', 'Negotiated', 'Coordinated', 'Developed', 'Resolved', 'Taught', 'Handled', 'Raised', 'Cut', 'Started', 'Supported'];
const WEAK: [RegExp, string][] = [[/^responsible for\b/i, 'Managed'], [/^duties (included|were)\b/i, 'Handled'], [/^worked on\b/i, 'Delivered'], [/^helped (with|to)\b/i, 'Supported'], [/^was in charge of\b/i, 'Led'], [/^tasked with\b/i, 'Completed'], [/^involved in\b/i, 'Contributed to']];

function review(b: string) {
  const t = b.trim(); const words = t.split(/\s+/).filter(Boolean).length; const issues: string[] = []; let score = 0;
  if (!t) return { score: 0, issues: [] as string[], fix: '' };
  const first = t.split(/\s+/)[0].replace(/[^A-Za-z]/g, '');
  const weak = WEAK.find(([r]) => r.test(t));
  const strong = VERBS.some((v) => v.toLowerCase() === first.toLowerCase()) || /^[A-Z][a-z]+ed$/.test(first);
  if (weak) issues.push(`“${t.split(' ').slice(0, 2).join(' ')}” is weak. Start with a strong action word like “${weak[1]}”.`); else if (!strong) issues.push('Start with an action word in the past tense, like Led, Built or Increased.'); else score += 30;
  if (/\d|%|₦|\$|£/.test(t)) score += 35; else issues.push('Add a number: how many, how much, how often or how fast.');
  if (words >= 8 && words <= 26) score += 20; else issues.push(words < 8 ? 'Add detail: who for, how, or what changed.' : 'Shorten it to one line, under about 25 words.');
  if (!/[,;]| by | to | from | resulting | which /i.test(t)) issues.push('Show the result: what got better because of you?'); else score += 15;
  const fix = weak ? t.replace(weak[0], weak[1]) : '';
  return { score: Math.min(100, score), issues, fix };
}

export default function CvBooster() {
  const [b, setB] = useState('Responsible for handling customer complaints at the shop');
  const [v, setV] = useState({ verb: 'Resolved', what: '', who: '', result: '' });
  const r = useMemo(() => review(b), [b]);
  const built = v.what.trim() ? `${v.verb} ${v.what.trim()}${v.who.trim() ? ` for ${v.who.trim()}` : ''}${v.result.trim() ? `, ${v.result.trim()}` : ''}.` : '';
  const [note, setNote] = useState('');
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); setNote('Copied'); setTimeout(() => setNote(''), 1800); } catch { setNote('Select and copy'); } };
  return (
    <div className="tl">
      <label className="tl__field"><span>Paste one CV line (a bullet point)</span><textarea className="input" rows={3} maxLength={300} value={b} onChange={(e) => setB(e.target.value)} /></label>
      <div className="tl__out" aria-live="polite">
        <span className="tl__lbl">Strength of this line</span>
        <p className="tl__big">{b.trim() ? `${r.score}/100` : '—'}</p>
        <div className="meter" data-s={r.score >= 85 ? 4 : r.score >= 60 ? 3 : r.score >= 35 ? 2 : 1} aria-hidden="true"><i /><i /><i /><i /></div>
        {r.issues.length > 0 ? <ul className="ni-list">{r.issues.map((x) => <li key={x}>{x}</li>)}</ul> : b.trim() && <p className="tl__sub">This line is strong. Read it aloud once and keep it.</p>}
        {r.fix && <div className="tl__actions"><button type="button" className="btn btn--ghost" onClick={() => setB(r.fix)}>Use “{r.fix.split(' ')[0]}” opener</button></div>}
      </div>
      <fieldset className="tl__fs"><legend>Or build a strong line</legend>
        <div className="tl__grid">
          <label className="tl__field"><span>Start with</span><select className="input" value={v.verb} onChange={(e) => setV({ ...v, verb: e.target.value })}>{VERBS.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="tl__field"><span>What you did</span><input className="input" maxLength={90} placeholder="customer complaints in a busy shop" value={v.what} onChange={(e) => setV({ ...v, what: e.target.value })} /></label>
          <label className="tl__field"><span>For whom (optional)</span><input className="input" maxLength={60} placeholder="about 40 customers a day" value={v.who} onChange={(e) => setV({ ...v, who: e.target.value })} /></label>
          <label className="tl__field"><span>The result, with a number</span><input className="input" maxLength={90} placeholder="cutting repeat complaints by 30%" value={v.result} onChange={(e) => setV({ ...v, result: e.target.value })} /></label>
        </div>
        {built && <div className="ni-msg is-main"><p>{built}</p><div className="tl__actions"><button type="button" className="btn btn--ghost" onClick={() => copy(built)}>Copy</button><button type="button" className="btn btn--ghost" onClick={() => setB(built)}>Check this line</button><span className="tl__note" role="status">{note}</span></div></div>}
      </fieldset>
      <AskDayo task="cv" label="Ask Dayo to rewrite it" goal={b} />
      <p className="hint">Never invent numbers. Use honest estimates (“about 40”) if you do not know the exact figure.</p>
    </div>
  );
}
