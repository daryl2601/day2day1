import { useState } from 'react';

/** Copy, share and (optionally) turn a result into a picture card for WhatsApp or Instagram stories. */
export default function ResultActions({ text, title = 'My day2day result', card = true }: { text: string; title?: string; card?: boolean }) {
  const [note, setNote] = useState('');
  const say = (m: string) => { setNote(m); setTimeout(() => setNote(''), 2200); };
  const copy = async () => { try { await navigator.clipboard.writeText(text); say('Copied to clipboard'); } catch { say('Copy failed. Select the text and copy it.'); } };
  const share = async () => {
    try { if (navigator.share) { await navigator.share({ title, text }); return; } } catch { return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  const image = async () => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d')!;
    const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#0e0a26'); g.addColorStop(.6, '#3a1a6e'); g.addColorStop(1, '#ff7a5c'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * .5})`; x.beginPath(); x.arc(Math.random() * 1080, Math.random() * 1350, 1 + Math.random() * 2.6, 0, 7); x.fill(); }
    x.fillStyle = '#ffd9a0'; x.font = '600 40px system-ui'; x.fillText(title.toUpperCase().slice(0, 34), 80, 130);
    x.fillStyle = '#fff'; x.font = '500 54px system-ui'; let y = 260;
    for (const raw of text.split('\n')) {
      let line = '';
      for (const w of raw.split(' ')) { const t = line + w + ' '; if (x.measureText(t).width > 920) { x.fillText(line, 80, y); y += 76; line = w + ' '; } else line = t; }
      x.fillText(line, 80, y); y += 76; if (y > 1160) break;
    }
    x.fillStyle = '#ffd9a0'; x.font = '600 36px system-ui'; x.fillText('day2day.fun · free daily tools', 80, 1260);
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/png'));
    const file = new File([blob], 'day2day-result.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title }); return; } catch { return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); say('Image saved');
  };
  return (
    <div className="tl__actions" role="group" aria-label="Copy or share this result">
      <button type="button" className="btn btn--ghost" onClick={copy}>Copy</button>
      <button type="button" className="btn btn--ghost" onClick={share}>Share</button>
      {card && <button type="button" className="btn btn--ghost" onClick={image}>Image card</button>}
      <span className="tl__note" role="status" aria-live="polite">{note}</span>
    </div>
  );
}
