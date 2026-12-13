import { useEffect, useRef, useState, type FormEvent } from 'react';
import SantaArt from './SantaArt';
import { authToken } from '../lib/sync';
import { isDistress, CARE } from '../lib/genie';
import { localSanta } from '../lib/santa';

/** Father Christmas takes a name and a wish and writes a personal message, plus a shareable card. */
export default function SantaChat() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [wish, setWish] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [care, setCare] = useState(false);
  const [aiUsed, setAiUsed] = useState(false);
  const [wave, setWave] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null);
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => { const t = setTimeout(() => setWave(true), 2500); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const w = wish.trim(); if (w.length < 3) return;
    if (isDistress(w) || isDistress(name)) { setCare(true); setMsg((CARE.line + ' ' + CARE.step)); return; }
    setCare(false); setBusy(true); setMsg(''); setAiUsed(false);
    let out = '';
    try {
      const token = await authToken();
      if (token) {
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
        const r = await fetch('/api/santa', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ name, wish: w }) });
        clearTimeout(t);
        if (r.status === 422) { setCare(true); setMsg((CARE.line + ' ' + CARE.step)); setBusy(false); return; }
        if (r.ok) { const j = await r.json(); if (j.message) { out = j.message; setAiUsed(true); } }
      }
    } catch {}
    setMsg(out || localSanta(name, w)); setBusy(false);
  };

  const makeCard = async (share: boolean) => {
    const c = cv.current!; const x = c.getContext('2d')!;
    c.width = 1080; c.height = 1350;
    const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#0e0a26'); g.addColorStop(.55, '#6b1030'); g.addColorStop(1, '#d4182c');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * .6})`; x.beginPath(); x.arc(Math.random() * 1080, Math.random() * 1350, 1 + Math.random() * 3, 0, 7); x.fill(); }
    x.fillStyle = '#ffe7b0'; x.font = '600 40px system-ui'; x.fillText('A WISH FOR ' + (name.trim() || 'YOU').toUpperCase().slice(0, 24), 80, 130);
    x.fillStyle = '#fff'; x.font = '500 50px Georgia, serif';
    const words = msg.replace(/🎅|🎄|✨|❄️/g, '').split(' '); let line = '', y = 260;
    for (const w of words) { const t = line + w + ' '; if (x.measureText(t).width > 920) { x.fillText(line, 80, y); line = w + ' '; y += 72; } else line = t; }
    x.fillText(line, 80, y);
    x.fillStyle = '#ffe7b0'; x.font = '600 36px system-ui'; x.fillText('Made at day2day.fun · Merry Christmas', 80, 1260);
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/png'));
    const file = new File([blob], 'wish-from-santa.png', { type: 'image/png' });
    if (share && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: 'A Christmas wish from Father Christmas at day2day.fun' }); return; } catch {} }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  };

  return (
    <>
      <button className={`santa-fab ${wave ? 'is-wave' : ''}`} onClick={() => setOpen(true)} aria-label="Tell Father Christmas your wish">
        <SantaArt className="santa--fab" />
        <span>Tell Santa your wish</span>
      </button>
      {open && (
        <div className="santa-modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="santa-modal__box" role="dialog" aria-modal="true" aria-labelledby="santa-h">
            <button className="lead__x" onClick={() => setOpen(false)} aria-label="Close">✕</button>
            <div className="santa-modal__art"><SantaArt talking={busy} /></div>
            <div className="santa-modal__body">
              <span className="eyebrow">From the North Pole</span>
              <h2 id="santa-h" className="display">Ho ho ho! <em>What’s your wish?</em></h2>
              {!msg ? (
                <form onSubmit={submit}>
                  <label className="sr" htmlFor="sn">Your first name</label>
                  <input id="sn" ref={first} className="input" placeholder="Your first name" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
                  <label className="sr" htmlFor="sw">Your wish</label>
                  <textarea id="sw" className="input" rows={3} placeholder="I wish for…" value={wish} maxLength={160} onChange={(e) => setWish(e.target.value)} required />
                  <button className="btn" disabled={busy}>{busy ? 'Santa is writing…' : 'Send my wish'} <span className="arrow" aria-hidden="true">→</span></button>
                  <p className="hint">Sign in for a message written fresh by AI. Without an account, Santa uses his handwritten notes.</p>
                </form>
              ) : (
                <>
                  <blockquote className={`santa-msg ${care ? 'is-care' : ''}`}>{msg}</blockquote>
                  {!care && <div className="santa-actions">
                    <button className="btn" onClick={() => makeCard(true)}>Share my card</button>
                    <button className="btn btn--ghost" onClick={() => makeCard(false)}>Download</button>
                  </div>}
                  <button className="lead__no" onClick={() => { setMsg(''); setWish(''); setCare(false); }}>Make another wish</button>
                  {aiUsed && <p className="hint">Written for you with AI.</p>}
                </>
              )}
            </div>
            <canvas ref={cv} hidden />
          </div>
        </div>
      )}
    </>
  );
}
