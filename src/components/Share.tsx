import { useEffect, useState } from 'react';

/** Share a page: native share sheet on phones, WhatsApp / X / copy everywhere. */
export default function Share({ url, title, text }: { url: string; title: string; text?: string }) {
  const [copied, setCopied] = useState(false);
  const msg = text ?? title;
  const enc = encodeURIComponent;
  const [origin, setOrigin] = useState('https://day2day.fun');
  const [canShare, setCanShare] = useState(false);
  useEffect(() => { setOrigin(location.origin); setCanShare('share' in navigator); }, []);
  const full = url.startsWith('/') ? origin + url : url;
  const native = async () => { try { await navigator.share({ title, text: msg, url: full }); } catch {} };
  const copy = async () => { try { await navigator.clipboard.writeText(full); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} };
  return (
    <div className="share" role="group" aria-label="Share">
      {canShare && <button type="button" onClick={native}>Share…</button>}
      <a href={`https://wa.me/?text=${enc(msg + ' ' + full)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href={`https://twitter.com/intent/tweet?text=${enc(msg + ' via @day2dayfun')}&url=${enc(full)}`} target="_blank" rel="noopener noreferrer">X</a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${enc(full)}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <button type="button" onClick={copy}>{copied ? 'Copied ✓' : 'Copy link'}</button>
    </div>
  );
}
