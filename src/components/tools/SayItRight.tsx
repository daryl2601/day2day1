import { useMemo, useState } from 'react';
import { SITS, TONES, build, type F, type Tone } from '../../lib/sayit';
import { usePersist } from '../../lib/persist';
import AskDayo from './AskDayo';

export default function SayItRight() {
  const [pref, setPref] = usePersist('d2d-sayit-v1', { sit: 'money', tone: 'polite' as Tone });
  const [f, setF] = useState<F>({ name: '', what: '', extra: '', date: '' });
  const [note, setNote] = useState('');
  const sit = SITS.find((s) => s.id === pref.sit) ?? SITS[0];
  const msgs = useMemo(() => build(sit, f, pref.tone), [sit, f, pref.tone]);
  const say = (m: string) => { setNote(m); setTimeout(() => setNote(''), 2000); };
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); say('Copied. Paste it and send.'); } catch { say('Select the text and copy it.'); } };
  const goal = `${sit.label}. ${sit.fields.map((x) => (f[x.k] ? `${x.label}: ${f[x.k]}` : '')).filter(Boolean).join('. ')}`;
  return (
    <div className="tl">
      <fieldset className="tl__fs"><legend>What do you need to say?</legend>
        <div className="chips" role="radiogroup" aria-label="Situation">
          {SITS.map((s) => <button key={s.id} type="button" role="radio" aria-checked={s.id === sit.id} className="chip" aria-pressed={s.id === sit.id} onClick={() => { setPref({ ...pref, sit: s.id }); setF({ name: '', what: '', extra: '', date: '' }); }}><span aria-hidden="true">{s.emoji} </span>{s.label}</button>)}
        </div>
      </fieldset>
      <div className="tl__grid">
        {sit.fields.map((x) => <label className="tl__field" key={x.k}><span>{x.label}</span><input className="input" value={f[x.k]} maxLength={80} placeholder={x.ph} onChange={(e) => setF({ ...f, [x.k]: e.target.value })} /></label>)}
      </div>
      <div className="seg" role="radiogroup" aria-label="Tone">{TONES.map((t) => <button key={t.id} type="button" role="radio" aria-checked={pref.tone === t.id} aria-pressed={pref.tone === t.id} onClick={() => setPref({ ...pref, tone: t.id })}>{t.label}</button>)}</div>
      <div className="ni-msgs" aria-live="polite">
        {msgs.map((m, i) => (
          <article className={`ni-msg ${i === 0 ? 'is-main' : ''}`} key={m.tone}>
            <span className="tl__lbl">{i === 0 ? 'Best match' : 'Another way'} · {TONES.find((t) => t.id === m.tone)?.label}</span>
            <p>{m.text}</p>
            <div className="tl__actions">
              <button type="button" className="btn btn--ghost" onClick={() => copy(m.text)}>Copy</button>
              <a className="btn btn--ghost" href={`https://wa.me/?text=${encodeURIComponent(m.text)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
            </div>
          </article>
        ))}
      </div>
      <span className="tl__note" role="status" aria-live="polite">{note}</span>
      <AskDayo task="sayit" label="Ask Dayo to word it for me" goal={goal} tone={pref.tone} />
      <p className="hint">Tip: change the words in [brackets] before you send, and read it out loud once. If it sounds like you, send it.</p>
    </div>
  );
}
