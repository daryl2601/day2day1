// Weather you can see: rain, snow, fog and storms painted over the sky, driven by the real forecast at the person's place.
export type FxKind = 'clear' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm';
export interface Fx { kind: FxKind; intensity: number; wind: number }

const VEIL: Record<FxKind, string> = {
  clear: 'rgba(0,0,0,0)',
  cloud: 'rgba(58,66,88,.34)',
  fog: 'rgba(176,184,202,.34)',
  rain: 'rgba(40,48,72,.46)',
  snow: 'rgba(190,204,226,.22)',
  storm: 'rgba(22,26,44,.6)',
};

export function createWeatherFx(canvas: HTMLCanvasElement, veil: HTMLElement, reduced: boolean) {
  const ctx = canvas.getContext('2d');
  let fx: Fx = { kind: 'clear', intensity: 0, wind: 0 };
  let w = 0, h = 0, raf = 0, last = 0, flash = 0, nextBolt = 0;
  type P = { x: number; y: number; v: number; l: number; r: number };
  let ps: P[] = [];

  const resize = () => {
    const s = 0.75; // paint at 75% size, it is atmosphere not detail
    w = canvas.width = Math.round(window.innerWidth * s);
    h = canvas.height = Math.round(window.innerHeight * s);
  };
  const seed = () => {
    const n = fx.kind === 'rain' || fx.kind === 'storm' ? Math.round(60 + fx.intensity * 260) : fx.kind === 'snow' ? Math.round(40 + fx.intensity * 130) : 0;
    ps = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, v: 0.7 + Math.random() * 0.6, l: 0.6 + Math.random() * 0.8, r: 0.8 + Math.random() * 1.8 }));
  };

  const frame = (t: number) => {
    const dt = Math.min((t - last) / 1000, 0.05); last = t;
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const drift = Math.max(Math.min(fx.wind, 60), 0) / 60;
    if (fx.kind === 'rain' || fx.kind === 'storm') {
      ctx.strokeStyle = 'rgba(190,215,255,.5)'; ctx.lineWidth = 1; ctx.beginPath();
      for (const p of ps) {
        const sp = 900 * p.v * (fx.kind === 'storm' ? 1.3 : 1), dx = (80 + drift * 320) * p.v * 0.0014;
        ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - dx * 14 * p.l, p.y - 18 * p.l);
        p.y += sp * dt; p.x -= dx * sp * dt * 0.1 * -1;
        if (p.y > h) { p.y = -20; p.x = Math.random() * (w + 100); }
        if (p.x > w + 60) p.x = -40;
      }
      ctx.stroke();
      if (fx.kind === 'storm') {
        nextBolt -= dt;
        if (nextBolt <= 0) { flash = 1; nextBolt = 3 + Math.random() * 6; }
      }
    } else if (fx.kind === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      for (const p of ps) {
        p.y += 55 * p.v * dt; p.x += Math.sin((p.y + p.r * 40) / 40) * 18 * dt + drift * 30 * dt;
        if (p.y > h) { p.y = -6; p.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    }
    if (flash > 0) { veil.style.boxShadow = `inset 0 0 0 100vmax rgba(220,230,255,${(flash * 0.22).toFixed(3)})`; flash -= dt * 3.2; if (flash <= 0) veil.style.boxShadow = 'none'; }
    raf = requestAnimationFrame(frame);
  };

  const run = () => {
    cancelAnimationFrame(raf);
    ctx?.clearRect(0, 0, w, h);
    if (!reduced && ps.length && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };

  resize();
  window.addEventListener('resize', () => { resize(); seed(); run(); });
  document.addEventListener('visibilitychange', run);

  return {
    set(next: Fx) {
      fx = next;
      const a = fx.kind === 'clear' ? 0 : Math.min(0.55 + fx.intensity * 0.45, 1);
      veil.style.background = VEIL[fx.kind];
      veil.style.opacity = String(a);
      seed(); run();
    },
  };
}
