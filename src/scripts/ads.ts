import { getConsent } from '../lib/consent';
import { track } from '../lib/track';

// Loads ads late and only near the screen. Space is reserved by CSS so nothing jumps.
// No refresh, no overlays, no nudges to click.
declare global { interface Window { adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number } } }
let loaded: Promise<void> | null = null;
function loadSdk(client: string, personalised: boolean) {
  if (!loaded) loaded = new Promise((res) => {
    window.adsbygoogle = window.adsbygoogle || [];
    if (!personalised) window.adsbygoogle.requestNonPersonalizedAds = 1;
    const s = document.createElement('script');
    s.async = true; s.crossOrigin = 'anonymous';
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    s.onload = () => res(); s.onerror = () => res();
    document.head.appendChild(s);
  });
  return loaded;
}

function fill(el: HTMLElement) {
  if (el.dataset.done) return; el.dataset.done = '1';
  const ins = el.querySelector<HTMLElement>('ins.adsbygoogle');
  const house = el.querySelector<HTMLElement>('.ad__house');
  const showHouse = () => { if (house) { ins?.setAttribute('hidden', ''); house.hidden = false; } else el.classList.add('ad--empty'); };
  const c = getConsent();
  loadSdk(el.dataset.client!, !!c?.ads).then(() => {
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { showHouse(); return; }
    setTimeout(() => { if (ins?.getAttribute('data-ad-status') !== 'filled') showHouse(); }, 3500);
  });
  // viewable: half visible for one second. click: the page loses focus while the pointer is over the ad.
  let t: number | undefined;
  const vis = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !el.dataset.seen) t = window.setTimeout(() => { el.dataset.seen = '1'; track('ad_viewable', { slot: el.dataset.ad }); }, 1000);
    else clearTimeout(t);
  }, { threshold: 0.5 });
  vis.observe(el);
  let over = false;
  el.addEventListener('mouseenter', () => (over = true)); el.addEventListener('mouseleave', () => (over = false));
  window.addEventListener('blur', () => { if (over) track('ad_click', { slot: el.dataset.ad }); });
}

const slots = [...document.querySelectorAll<HTMLElement>('.ad[data-ad]')];
if (slots.length) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); fill(e.target as HTMLElement); } }), { rootMargin: '300px 0px' });
  slots.forEach((s) => {
    if (s.classList.contains('ad--sticky')) { try { if (sessionStorage.getItem('d2d-sticky-ad-closed')) { s.remove(); return; } } catch {} s.querySelector('[data-ad-close]')?.addEventListener('click', () => { s.remove(); try { sessionStorage.setItem('d2d-sticky-ad-closed', '1'); } catch {} }); }
    io.observe(s);
  });
  window.addEventListener('d2d:consent', () => { /* a changed choice applies to ads loaded after this page view */ });
}
