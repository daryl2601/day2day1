import { useEffect, useRef, useState } from 'react';
import { NOTES, OCCASIONS } from '../../lib/kind';
import AskDayo from './AskDayo';

const THEMES: [string, string, string, string][] = [['Sunset', '#ff9a62', '#c2417b', '#ffe3c2'], ['Night sky', '#1a1245', '#6a3fb0', '#ffd9a0'], ['Garden', '#1f7a5a', '#8bd3a8', '#fff6d6'], ['Ocean', '#144a8a', '#4cc9f0', '#eafaff']];
function wrap(x: CanvasRenderingContext2D, text: string, w: number) { const out: string[] = []; for (const para of text.split('\n')) { let line = ''; for (const word of para.split(' ')) { const t = line + word + ' '; if (x.measureText(t).width > w && line) { out.push(line.trim()); line = word + ' '; } else line = t; } out.push(line.trim()); } return out; }

export default function KindNote() {
  const [occ, setOcc] = useState('thanks');
  const [to, setTo] = useState('');
  const [from, setFrom] = useState('');
  const [theme, setTheme] = useState(0);
  const [i, setI] = useState(0);
  const [msg, setMsg] = useState(NOTES.thanks[0]);
  const [note, setNote] = useState('');
  const cv = useRef<HTMLCanvasElement>(null);
  const pickOcc = (o: string) => { setOcc(o); setI(0); setMsg(NOTES[o][0]); };
  const shuffle = () => { const n = (i + 1) % NOTES[occ].length; setI(n); setMsg(NOTES[occ][n]); };
  const draw = (c: HTMLCanvasElement) => {
    const x = c.getContext('2d')!; const [, a, b, ink] = THEMES[theme]; const W = c.width, H = c.height;
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(255,255,255,${0.1 + ((k * 37) % 40) / 100})`; x.beginPath(); x.arc((k * 197) % W, (k * 331) % H, 1 + (k % 4), 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.arc(W - 120, 160, 150, 0, 7); x.fill();
    x.fillStyle = ink; x.font = `600 ${W / 27}px system-ui, sans-serif`; x.fillText((to ? `For ${to}` : 'For you').slice(0, 30), W * 0.08, H * 0.12);
    x.font = `500 ${W / 17}px Georgia, serif`; x.fillStyle = '#fff'; const lines = wrap(x, msg || '…', W * 0.84); let y = H * 0.27; const lh = W / 12;
    for (const l of lines) { if (y > H * 0.8) break; x.fillText(l, W * 0.08, y); y += lh; }
    x.fillStyle = ink; x.font = `600 ${W / 24}px system-ui, sans-serif`; if (from) x.fillText(`With love, ${from}`.slice(0, 36), W * 0.08, H * 0.89);
    x.globalAlpha = 0.75; x.font = `600 ${W / 34}px system-ui, sans-serif`; x.fillText('made on day2day.fun', W * 0.08, H * 0.95); x.globalAlpha = 1;
  };
  useEffect(() => { if (cv.current) draw(cv.current); });
  const save = async () => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; draw(c);
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/png')); const file = new File([blob], 'kind-note.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'A kind note' }); return; } catch { return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setNote('Image saved. Send it on WhatsApp or post it to your story.'); setTimeout(() => setNote(''), 3000);
  };
  return (
    <div className="tl">
      <div className="ni-note">
        <div className="tl">
          <fieldset className="tl__fs"><legend>What is it for?</legend><div className="chips">{OCCASIONS.map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={occ === k} onClick={() => pickOcc(k)}>{l}</button>)}</div></fieldset>
          <div className="tl__grid">
            <label className="tl__field"><span>To</span><input className="input" maxLength={30} value={to} placeholder="Mama Tobi" onChange={(e) => setTo(e.target.value)} /></label>
            <label className="tl__field"><span>From (optional)</span><input className="input" maxLength={30} value={from} placeholder="Your name" onChange={(e) => setFrom(e.target.value)} /></label>
          </div>
          <label className="tl__field"><span>Your message (edit freely)</span><textarea className="input" rows={4} maxLength={260} value={msg} onChange={(e) => setMsg(e.target.value)} /></label>
          <div className="tl__actions"><button type="button" className="btn btn--ghost" onClick={shuffle}>Another version</button>
            <div className="chips" role="radiogroup" aria-label="Card style" style={{ margin: 0 }}>{THEMES.map((t, k) => <button key={t[0]} type="button" role="radio" aria-checked={theme === k} className="chip" aria-pressed={theme === k} onClick={() => setTheme(k)}><i style={{ ['--c' as string]: t[1] }} /> {t[0]}</button>)}</div></div>
          <AskDayo task="kindnote" label="Ask Dayo to help me say it" goal={`Occasion: ${OCCASIONS.find((o) => o[0] === occ)?.[1]}. To: ${to || 'someone I care about'}.`} onPick={setMsg} pickLabel="Use this" />
        </div>
        <div className="ni-card"><canvas ref={cv} width={540} height={675} role="img" aria-label={`Preview of your card: ${msg}`} /></div>
      </div>
      <div className="tl__actions"><button type="button" className="btn" onClick={save}>Save or share the card</button><span className="tl__note" role="status" aria-live="polite">{note}</span></div>
    </div>
  );
}
