import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createSky } from './shader';
import { localContext } from '../lib/intent';
import { createWeatherFx, type Fx } from './wx';
import '../lib/sync';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

/* ---------- sky ---------- */
const canvas = $<HTMLCanvasElement>('#sky');
const sky = canvas ? createSky(canvas, { reducedMotion: reduced }) : null;
const locked = document.body.dataset.sky ? parseFloat(document.body.dataset.sky) : null;
if (locked !== null && sky) sky.setProgress(locked, true);

// The Today page drives the sky and weather from the real forecast through these two events.
window.addEventListener('d2d:sky', (e) => sky?.setProgress((e as CustomEvent<{ p: number }>).detail.p));
const wxCanvas = $<HTMLCanvasElement>('#wx');
const wxVeil = $('#wx-veil');
const wx = wxCanvas && wxVeil ? createWeatherFx(wxCanvas, wxVeil, reduced) : null;
window.addEventListener('d2d:wx', (e) => wx?.set((e as CustomEvent<Fx>).detail));

/* ---------- clock HUD ---------- */
const clockEl = $('#hud-time');
const phaseEl = $('#hud-phase');
const barEl = $('#hud-bar');
let lastClock = '';
function updateClock(hrs: number) {
  (window as unknown as { __d2dHours: number }).__d2dHours = hrs;
  if (!clockEl || !phaseEl) return;
  const p = Math.min(Math.max((hrs - 6) / 18, 0), 1);
  const h = Math.floor(hrs) % 24;
  const m = Math.floor((hrs - Math.floor(hrs)) * 60);
  // In live mode the HUD shows the visitor's real time; only the sky follows the scroll.
  const useLive = locked === null && live;
  const shown = useLive ? localHours() : hrs;
  const sh = Math.floor(shown) % 24, sm = Math.floor((shown - Math.floor(shown)) * 60);
  const text = useLive ? `${String(sh).padStart(2, '0')}:${String(sm).padStart(2, '0')}` : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  const key = text + '|' + hrs.toFixed(1);
  if (key === lastClock) return;
  lastClock = key;
  clockEl.textContent = text;
  const ph = shown;
  const phase = ph < 5 ? 'Night' : ph < 7 ? 'Dawn' : ph < 11 ? 'Morning' : ph < 14 ? 'Midday' : ph < 17 ? 'Afternoon' : ph < 19.5 ? 'Dusk' : ph < 22 ? 'Evening' : 'Night';
  phaseEl.textContent = phase;
  const skyPhase = hrs < 5 ? 'night' : hrs < 7 ? 'dawn' : hrs < 11 ? 'morning' : hrs < 14 ? 'midday' : hrs < 17 ? 'afternoon' : hrs < 19.5 ? 'dusk' : hrs < 22 ? 'evening' : 'night';
  document.documentElement.dataset.phase = skyPhase;
  if (barEl) barEl.style.transform = `scaleY(${p})`;
}
if (locked !== null) updateClock(6 + locked * 18);

/* ---------- smooth scroll + scroll-driven day ---------- */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// Each chapter owns a clock time, so the HUD, the sun and the headline always agree.
const ANCHORS: [string, number][] = [
  ['#hero', 6], ['#rituals', 7.5], ['#focus', 12.5], ['#money', 15.75], ['#notes', 18.33], ['#mood', 21], ['#join', 23.6],
];
// The visitor's own clock: the day starts where they are. "Story" mode starts at dawn instead.
let live = true;
try { live = localStorage.getItem('d2d-live') !== '0'; } catch {}
const localHours = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
const hoursToP = (h: number) => (h < 6 ? 1 : Math.min((h - 6) / 18, 1));
const startHours = () => (live ? localHours() : 6);

let marks: { y: number; h: number }[] = [];
function measure() {
  marks = ANCHORS.map(([sel, h]) => {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) return { y: 0, h };
    const r = el.getBoundingClientRect();
    return { y: sel === '#hero' ? 0 : r.top + window.scrollY + r.height / 2, h: sel === '#hero' ? startHours() : h };
  }).filter((m, i, a) => i === 0 || m.y > a[i - 1].y);
}
function dayHours(): number {
  if (marks.length < 2) return startHours();
  const y = window.scrollY + (marks[0].y === 0 ? window.innerHeight * 0.5 : 0);
  const probe = Math.max(y, 0);
  let hrs = marks[marks.length - 1].h;
  if (probe <= marks[0].y + window.innerHeight * 0.5 && marks[0].y === 0) {
    // inside the hero: ease from 06:00 towards the first chapter
    const a = marks[0], b = marks[1];
    const t = Math.min(Math.max(window.scrollY / Math.max(b.y - window.innerHeight * 0.5, 1), 0), 1);
    hrs = a.h + (b.h - a.h) * t;
  } else {
    for (let i = 0; i < marks.length - 1; i++) {
      const a = marks[i], b = marks[i + 1];
      const centre = window.scrollY + window.innerHeight * 0.5;
      if (centre <= b.y || i === marks.length - 2) {
        const t = Math.min(Math.max((centre - a.y) / Math.max(b.y - a.y, 1), 0), 1);
        hrs = a.h + (b.h - a.h) * t;
        break;
      }
    }
  }
  return hrs;
}

const greetEl = $('[data-greeting]');
function paintGreeting() {
  if (!greetEl) return;
  if (!live) { greetEl.textContent = 'A whole day, scrolled'; return; }
  const c = localContext();
  greetEl.textContent = `${c.greeting} · it’s ${c.clock} where you are`;
}

if (locked === null) {
  const tick = () => {
    const hrs = dayHours();
    sky?.setProgress(hoursToP(hrs));
    updateClock(hrs);
  };

  const liveBtn = $<HTMLButtonElement>('#live-toggle');
  const paintToggle = () => {
    if (!liveBtn) return;
    liveBtn.setAttribute('aria-pressed', String(live));
    const label = liveBtn.querySelector('span');
    if (label) label.textContent = live ? 'Live time' : 'Story time';
    paintGreeting();
  };
  liveBtn?.addEventListener('click', () => {
    live = !live;
    try { localStorage.setItem('d2d-live', live ? '1' : '0'); } catch {}
    measure();
    tick();
    paintToggle();
  });
  paintToggle();
  setInterval(() => { if (live) { measure(); tick(); paintGreeting(); } }, 30_000);
  ScrollTrigger.addEventListener('refresh', measure);
  measure();
  ScrollTrigger.create({ trigger: document.body, start: 'top top', end: 'bottom bottom', onUpdate: tick });
  sky?.setProgress(hoursToP(startHours()), true);
  updateClock(startHours());
  if (reduced) window.addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
  window.addEventListener('load', () => { measure(); tick(); });
}

/* Smart Add asks the page to take the visitor to the tool it just filled in */
window.addEventListener('d2d:goto', (e) => {
  const id = (e as CustomEvent<{ id: string }>).detail?.id;
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { offset: -10, duration: 1.6 });
  else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
});

/* in-page anchors glide */
$$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector<HTMLElement>(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -10, duration: 1.4 });
    else target.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(null, '', id);
  });
});

/* ---------- reveal + split text ---------- */
function splitChars(el: HTMLElement) {
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text);
  // Keep <em> runs: their words get the accent typeface (see .word--accent in global.css).
  const runs: { text: string; accent: boolean }[] = [...el.childNodes].map((n) => ({ text: n.textContent ?? '', accent: n.nodeName === 'EM' }));
  el.textContent = '';
  const chars: HTMLElement[] = [];
  for (const run of runs) {
    for (const word of run.text.split(' ')) {
      if (!word) continue;
      const w = document.createElement('span');
      w.className = run.accent ? 'word word--accent' : 'word';
      w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const c = document.createElement('span');
        c.className = 'char';
        c.textContent = ch;
        w.appendChild(c);
        chars.push(c);
      }
      el.appendChild(w);
      el.appendChild(document.createTextNode(' '));
    }
  }
  // Blend cream > gold > pink > lavender across the letters, so headings are never flat white.
  const stops = [[255, 241, 214], [255, 194, 122], [255, 122, 168], [183, 155, 255]];
  chars.forEach((c, i) => {
    const t = chars.length > 1 ? (i / (chars.length - 1)) * (stops.length - 1) : 0;
    const k = Math.min(Math.floor(t), stops.length - 2), f = t - k;
    c.style.color = `rgb(${stops[k].map((v, j) => Math.round(v + (stops[k + 1][j] - v) * f)).join(',')})`;
  });
  return chars;
}

if (!reduced) {
  $$('[data-split]').forEach((el) => {
    const chars = splitChars(el);
    const inHero = !!el.closest('.hero');
    gsap.set(chars, { yPercent: 115, rotate: 6, opacity: 0 });
    const run = () =>
      gsap.to(chars, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.028 });
    if (inHero) gsap.delayedCall(0.15, run);
    else ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: run });
  });

  $$('[data-reveal]').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 44, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }
    );
  });

  $$('[data-stagger]').forEach((group) => {
    gsap.fromTo(
      Array.from(group.children),
      { y: 50, autoAlpha: 0, scale: 0.97 },
      { y: 0, autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: group, start: 'top 85%', once: true } }
    );
  });

  $$('[data-parallax]').forEach((el) => {
    const speed = parseFloat(el.dataset.parallax || '0.15');
    gsap.to(el, { yPercent: -speed * 100, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // chapter stages tilt up out of the page as they arrive
  $$('.chapter__stage').forEach((stage) => {
    gsap.fromTo(
      stage,
      { rotateX: 14, scale: 0.9, y: 60, transformPerspective: 1100 },
      { rotateX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: stage, start: 'top 105%', end: 'top 45%', scrub: 0.6 } }
    );
  });

  // hero wordmark drifts and fades while you leave it
  const heroInner = $('.hero__inner');
  if (heroInner) {
    gsap.to(heroInner, { yPercent: -12, opacity: 0.0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true } });
  }

  // hide the live clock while the footer is in view
  const foot = $('.foot');
  if (foot) ScrollTrigger.create({ trigger: foot, start: 'top 85%', end: 'max', onUpdate: (self) => document.documentElement.classList.toggle('at-foot', self.progress > 0) });

  // footer wordmark letters rise
  const wm = $('.wordmark');
  if (wm) {
    gsap.set(wm, { yPercent: 28, opacity: 0 });
    ScrollTrigger.create({
      trigger: wm,
      start: 'top 98%',
      once: true,
      onEnter: () => gsap.to(wm, { yPercent: 0, opacity: 1, duration: 1.4, ease: 'expo.out' }),
    });
  }
} else {
  document.documentElement.classList.add('reduced');
}

/* ---------- active section dots ---------- */
const dots = $$<HTMLAnchorElement>('.dots a');
$$('[data-nav]').forEach((sec) => {
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 55%',
    end: 'bottom 55%',
    onToggle: (self) => {
      if (!self.isActive) return;
      dots.forEach((d) => d.classList.toggle('is-on', d.getAttribute('href') === `#${sec.id}`));
    },
  });
});

/* ---------- pointer delight ---------- */
if (finePointer && !reduced) {
  // magnetic buttons
  $$('[data-magnetic]').forEach((el) => {
    const qx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.6)' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.6)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      qx((e.clientX - (r.left + r.width / 2)) * 0.28);
      qy((e.clientY - (r.top + r.height / 2)) * 0.34);
    });
    el.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });

  // spotlight that follows the pointer inside cards
  $$('.spot').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // tilt
  $$('[data-tilt]').forEach((el) => {
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
    gsap.set(el, { transformPerspective: 900 });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * 7);
      rx(-py * 7);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

/* ---------- keep scroll maths honest while islands hydrate ---------- */
let refreshT: number | undefined;
const softRefresh = () => {
  window.clearTimeout(refreshT);
  refreshT = window.setTimeout(() => ScrollTrigger.refresh(), 150);
};
document.fonts?.ready.then(softRefresh);
window.addEventListener('load', () => { softRefresh(); window.setTimeout(softRefresh, 1200); window.setTimeout(softRefresh, 3500); });
window.addEventListener('d2d:synced', softRefresh);
document.addEventListener('astro:hydrate', softRefresh as EventListener);
if ('ResizeObserver' in window) {
  let lastH = document.documentElement.scrollHeight;
  new ResizeObserver(() => {
    const h = document.documentElement.scrollHeight;
    if (Math.abs(h - lastH) > 24) { lastH = h; softRefresh(); }
  }).observe(document.body);
}

/* fail-safe: nothing the visitor has already scrolled past may stay hidden */
const rescue = () => {
  const vh = window.innerHeight;
  $$<HTMLElement>('[data-reveal], [data-stagger] > *').forEach((el) => {
    if (el.dataset.rescued) return;
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.95 && parseFloat(getComputedStyle(el).opacity) < 0.05) {
      el.dataset.rescued = '1';
      gsap.to(el, { y: 0, autoAlpha: 1, scale: 1, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
    }
  });
};
window.setTimeout(rescue, 2500);
window.addEventListener('scroll', () => { window.clearTimeout((rescue as any)._t); (rescue as any)._t = window.setTimeout(rescue, 900); }, { passive: true });

/* remember who invited this visitor (a code only, no tracking) */
try {
  const r = new URLSearchParams(location.search).get('ref');
  if (r && /^[a-z0-9]{4,12}$/i.test(r)) localStorage.setItem('d2d-ref', r);
} catch {}

/* 3D scene (landing page only, loaded lazily so it never blocks first paint) */
const c3 = document.getElementById('scene3d') as HTMLCanvasElement | null;
if (c3 && document.body.dataset.scene === '3d' && !document.documentElement.classList.contains('no-webgl')) {
  const go = () => import('./scene3d').then((m) => m.createScene(c3, { reduced })).catch(() => {});
  ('requestIdleCallback' in window ? (window as any).requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 600));
}

/* tactile 3D tilt on cards (fine pointers only) */
if (matchMedia('(pointer: fine)').matches && !reduced) {
  $$<HTMLElement>('.tile, .glass.wall, .recap').forEach((el) => {
    el.style.transformStyle = 'preserve-3d';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateZ(6px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}
