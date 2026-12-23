import { useEffect, useRef, useState } from 'react';
import qrcode from 'qrcode-generator';
import { usePersist } from '../../lib/persist';
import { useGate } from '../../lib/gate';
import GateNote from './GateNote';

export default function QrCode() {
  const [s, setS] = usePersist('d2d-qr-v1', { text: 'https://day2day.fun', fg: '#000000', size: 512 });
  const ref = useRef<HTMLCanvasElement>(null);
  const [err, setErr] = useState('');
  const gate = useGate();
  useEffect(() => {
    const c = ref.current; if (!c) return;
    try {
      const qr = qrcode(0, 'M'); qr.addData(s.text || ' '); qr.make(); setErr('');
      const n = qr.getModuleCount(), quiet = 4, cell = Math.max(2, Math.floor(s.size / (n + quiet * 2))), px = cell * (n + quiet * 2);
      c.width = px; c.height = px; const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, px, px); x.fillStyle = s.fg;
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr.isDark(r, k)) x.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
    } catch { setErr('That is too long for one QR code. Shorten it.'); }
  }, [s]);
  const save = () => { if (!gate.canUse) return; gate.consume(); const a = document.createElement('a'); a.download = 'day2day-qr.png'; a.href = ref.current!.toDataURL('image/png'); a.click(); };
  return (
    <div className="tl">
      <label className="tl__field"><span>Link or text</span><textarea className="input" rows={3} value={s.text} maxLength={800} onChange={(e) => setS({ ...s, text: e.target.value })} /></label>
      <div className="tl__grid">
        <label className="tl__field"><span>Colour (keep it dark so phones can scan it)</span><input type="color" value={s.fg} onChange={(e) => setS({ ...s, fg: e.target.value })} aria-label="QR colour" /></label>
        <label className="tl__field"><span>Download size</span><select className="input" value={s.size} onChange={(e) => setS({ ...s, size: Number(e.target.value) })}><option value={256}>Small (256 px)</option><option value={512}>Medium (512 px)</option><option value={1024}>Large (1024 px, for print)</option></select></label>
      </div>
      <div className="qr"><canvas ref={ref} role="img" aria-label="QR code preview" /></div>
      {err && <p className="tl__sub" role="alert">{err}</p>}
      <GateNote gate={gate} />
      <button type="button" className="btn" onClick={save} disabled={!!err || !gate.canUse}>Download PNG</button>
      <p className="tl__sub">Made on your device. Nothing you type is sent anywhere, and the code never expires.</p>
    </div>
  );
}
