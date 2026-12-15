import { useMemo, useState } from 'react';
import ResultActions from './ResultActions';
import AskDayo from './AskDayo';
import { usePersist } from '../../lib/persist';

const CODES: [string, string][] = [['Nigeria', '234'], ['Ghana', '233'], ['Kenya', '254'], ['South Africa', '27'], ['Uganda', '256'], ['Tanzania', '255'], ['Cameroon', '237'], ['Senegal', '221'], ['United Kingdom', '44'], ['United States / Canada', '1'], ['Ireland', '353'], ['Germany', '49'], ['France', '33'], ['UAE', '971'], ['India', '91'], ['Australia', '61']];

export default function WhatsApp() {
  const [f, setF] = usePersist('d2d-wa-v1', { cc: '234', num: '', msg: 'Hi! I saw your post and I’d like to know more.' });
  const [copied, setCopied] = useState(false);
  const digits = useMemo(() => { let d = f.num.replace(/\D/g, ''); if (d.startsWith(f.cc)) d = d.slice(f.cc.length); d = d.replace(/^0+/, ''); return d; }, [f.num, f.cc]);
  const valid = digits.length >= 6 && digits.length <= 12;
  const link = valid ? `https://wa.me/${f.cc}${digits}${f.msg.trim() ? `?text=${encodeURIComponent(f.msg.trim())}` : ''}` : '';
  return (
    <div className="tl">
      <div className="tl__grid">
        <label className="tl__field"><span>Country code</span>
          <select className="input" value={f.cc} onChange={(e) => setF({ ...f, cc: e.target.value })}>{CODES.map(([n, c]) => <option key={n} value={c}>{n} (+{c})</option>)}</select></label>
        <label className="tl__field"><span>Phone number</span>
          <input className="input" inputMode="tel" autoComplete="tel-national" placeholder="e.g. 0803 123 4567" value={f.num} onChange={(e) => setF({ ...f, num: e.target.value })} aria-describedby="wa-help" aria-invalid={f.num !== '' && !valid} />
          <small id="wa-help">Spaces, plus signs and the leading zero are removed for you.</small></label>
      </div>
      <label className="tl__field"><span>Pre-filled message (optional)</span>
        <textarea className="input" rows={3} maxLength={500} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} /></label>
      <AskDayo task="whatsapp" label="Draft a message with Dayo" goal={f.msg} tone="friendly" onPick={(t) => setF({ ...f, msg: t })} />
      <div className="tl__out" aria-live="polite">
        {valid ? (<><span className="tl__lbl">Your link</span><code className="tl__code">{link}</code>
          <div className="tl__actions">
            <button className="btn" onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} }}>{copied ? 'Copied ✓' : 'Copy link'}</button>
            <a className="btn btn--ghost" href={link} target="_blank" rel="noopener noreferrer">Open in WhatsApp</a></div>
          <ResultActions text={`Chat with me on WhatsApp: ${link}`} title="My WhatsApp link" card={false} /></>)
          : <p className="tl__empty">Enter a valid phone number to create your link.</p>}
      </div>
    </div>
  );
}
