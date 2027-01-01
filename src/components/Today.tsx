import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  zonePlace, clockIn, savedPlace, precisePlace, forgetPlace, searchCity, placeLabel, fetchWeather, fetchNearby, describe, aqiLabel, mapLink, skyProgress,
  type Place, type Weather, type Nearby, type PlaceType,
} from '../lib/env';
import { adviceFor, localPlan } from '../lib/advise';
import { authToken } from '../lib/sync';
import { supabase } from '../lib/supabase';
import Icon, { Glyph } from './Icon';

const TYPE_LABEL: Record<PlaceType, string> = { cafe: 'Café', park: 'Park', pharmacy: 'Pharmacy', grocery: 'Groceries', gym: 'Gym', library: 'Library', atm: 'ATM' };
const TYPE_ICON: Record<PlaceType, string> = { cafe: '☕', park: '🌳', pharmacy: '💊', grocery: '🛒', gym: '🏋️', library: '📚', atm: '🏧' };
const KIND_ICON: Record<string, string> = { focus: '🎯', move: '👟', errand: '🧺', rest: '🌙', social: '💬', meal: '🍽️' };

interface Block { time: string; title: string; why: string; kind: string }
interface Plan { headline?: string; blocks: Block[]; tips?: string[]; source: 'ai' | 'local' }

const read = <T,>(k: string, d: T): T => { try { const r = localStorage.getItem(k); return r ? (JSON.parse(r) as T) : d; } catch { return d; } };
const fmtH = (h: number) => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.round((h % 1) * 60) % 60).padStart(2, '0')}`;

export default function Today() {
  const [place, setPlace] = useState<Place | null>(null);
  const [wx, setWx] = useState<Weather | null>(null);
  const [near, setNear] = useState<Nearby[]>([]);
  const [status, setStatus] = useState<'locating' | 'ready' | 'noplace' | 'noweather'>('locating');
  const [wxTry, setWxTry] = useState(0);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [locMsg, setLocMsg] = useState('');
  const [city, setCity] = useState('');
  const [filter, setFilter] = useState<PlaceType | 'all'>('all');
  const [signedIn, setSignedIn] = useState(false);
  const [sync, setSync] = useState<string>('off');
  const [want, setWant] = useState('');
  const [plan, setPlan] = useState<Plan | null>(null);
  const [planBusy, setPlanBusy] = useState(false);
  const [planMsg, setPlanMsg] = useState('');
  const [tasks, setTasks] = useState<string[]>([]);
  const timer = useRef<number | undefined>(undefined);

  /* ---- who and where ---- */
  useEffect(() => {
    supabase?.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const sub = supabase?.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    const onSync = (e: Event) => setSync((e as CustomEvent<{ state: string }>).detail.state);
    window.addEventListener('d2d:sync-status', onSync);
    setSync((window as unknown as { __d2dSync?: string }).__d2dSync ?? 'off');
    return () => { sub?.data.subscription.unsubscribe(); window.removeEventListener('d2d:sync-status', onSync); };
  }, []);

  useEffect(() => {
    (async () => {
      const p = savedPlace() ?? (await zonePlace());
      if (p) setPlace(p); else setStatus('noplace');
    })();
  }, []);

  useEffect(() => {
    if (!place) return;
    let live = true;
    setStatus('locating');
    fetchWeather(place).then((w) => { if (!live) return; if (w) { setWx(w); setIdx(0); setStatus('ready'); } else setStatus('noweather'); });
    fetchNearby(place).then((n) => live && setNear(n));
    return () => { live = false; };
  }, [place, wxTry]);

  // the person's open tasks feed the advice and the planner
  useEffect(() => {
    const load = () => setTasks(read<{ text: string; done: boolean }[]>('d2d-todos-v1', []).filter((t) => !t.done).map((t) => t.text));
    load();
    window.addEventListener('d2d:synced', load);
    window.addEventListener('storage', load);
    const id = window.setInterval(load, 4000);
    return () => { window.removeEventListener('d2d:synced', load); window.removeEventListener('storage', load); clearInterval(id); };
  }, []);

  /* ---- the simulator drives the real sky ---- */
  const slots = useMemo(() => (wx ? wx.hours.slice(0, 25) : []), [wx]);
  const slot = slots[Math.min(idx, slots.length - 1)];
  useEffect(() => {
    if (!wx || !slot) return;
    window.dispatchEvent(new CustomEvent('d2d:sky', { detail: { p: skyProgress(slot.h, wx.sunrise, wx.sunset) } }));
    const d = describe(slot.code);
    const intensity = d.kind === 'storm' ? 1 : d.kind === 'rain' ? Math.max(0.35, slot.rain / 100) : d.kind === 'snow' ? 0.6 : d.kind === 'fog' ? 0.6 : d.kind === 'cloud' ? 0.4 : 0;
    window.dispatchEvent(new CustomEvent('d2d:wx', { detail: { kind: d.kind, intensity, wind: slot.wind } }));
  }, [wx, slot?.h, slot?.code, slot?.rain]);

  useEffect(() => {
    clearInterval(timer.current);
    if (!playing) return;
    timer.current = window.setInterval(() => setIdx((i) => { if (i >= 24) { setPlaying(false); return 24; } return i + 1; }), 650);
    return () => clearInterval(timer.current);
  }, [playing]);

  // Dayo reads this so his advice can mention the weather.
  useEffect(() => {
    (window as unknown as { __d2dPlace?: string }).__d2dPlace = place ? placeLabel(place) : undefined;
    if (wx) (window as unknown as { __d2dWx?: unknown }).__d2dWx = { label: describe(wx.now.code).label, temp: wx.now.temp, rain: Math.max(...wx.hours.slice(0, 4).map((h) => h.rain)) };
  }, [wx, place]);

  const advice = useMemo(() => (wx && slot ? adviceFor(slot, wx, near, tasks) : []), [wx, slot, near, tasks]);

  /* ---- actions ---- */
  const goExact = useCallback(async () => {
    setLocMsg('Asking your device…');
    try { const p = await precisePlace(); setPlace(p); setLocMsg(''); }
    catch (e) { setLocMsg((e as Error).message === 'denied' ? 'Location was blocked. You can allow it in your browser, or type a city below.' : 'Could not get a fix. Try again, or type a city.'); }
  }, []);
  const pickCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) return;
    setLocMsg('Searching…');
    const p = await searchCity(city.trim());
    if (p) { setPlace(p); setLocMsg(''); setCity(''); } else setLocMsg('No place found with that name.');
  };
  const forget = () => { forgetPlace(); setNear([]); zonePlace().then((p) => { if (p) setPlace(p); else { setPlace(null); setWx(null); setStatus('noplace'); } }); };

  const makePlan = async () => {
    if (!wx || !place) return;
    setPlanBusy(true); setPlanMsg('');
    const habits = read<{ done: Record<string, boolean> }>('d2d-habits-v2', { done: {} });
    const habitsLeft = ['water', 'move', 'read', 'call'].filter((h) => !habits.done?.[h]);
    const token = await authToken();
    const fallback = (why: string) => { setPlan({ blocks: localPlan(wx, near, tasks), source: 'local', headline: 'A plan built from your local conditions.' }); setPlanMsg(why); };
    if (!token) { fallback('Sign in to let the AI planner personalise this.'); setPlanBusy(false); return; }
    try {
      const nowSlot = wx.hours[0];
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({
          localTime: fmtH(wx.now.h),
          place: placeLabel(place),
          weather: { now: `${describe(wx.now.code).label}, feels ${wx.now.feels}C`, tempC: wx.now.temp, rainNext6hPct: Math.max(...wx.hours.slice(0, 6).map((h) => h.rain)), uvMax: wx.uvMax, aqi: wx.aqi ?? 0, sunrise: fmtH(wx.sunrise), sunset: fmtH(wx.sunset) },
          nearby: place.precise ? near.slice(0, 8).map((n) => ({ type: n.type, name: n.name, meters: n.meters })) : [],
          openTasks: tasks.slice(0, 8), habitsLeft, wantsToday: want.trim().slice(0, 160), _slot: nowSlot?.label,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const j = await res.json();
      setPlan({ ...j, source: 'ai' });
    } catch {
      fallback('The AI planner is not reachable right now, so here is the on-device plan.');
    }
    setPlanBusy(false);
  };
  const addTask = (b: Block) => window.dispatchEvent(new CustomEvent('d2d:intent', { detail: { kind: 'task', text: b.title, when: b.time } }));

  /* ---- render ---- */
  const d = wx ? describe(wx.now.code) : null;
  const sd = slot ? describe(slot.code) : null;
  const shown = filter === 'all' ? near : near.filter((n) => n.type === filter);
  const types = Array.from(new Set(near.map((n) => n.type)));
  const name = placeLabel(place);

  return (
    <div className="today">
      <header className="today__head">
        <span className="eyebrow">{wx ? `${fmtH(wx.now.h)} where you are` : 'finding your corner of the world'}</span>
        <h1 className="display">{place ? <>{place.city ?? 'Your area'}, <em>right now.</em></> : <>Where are <em>you?</em></>}</h1>
        {wx && d && (
          <p className="lead">
            <Glyph e={d.icon} /> {d.label}, {wx.now.temp}°C (feels {wx.now.feels}°). Sunrise {fmtH(wx.sunrise)}, sunset {fmtH(wx.sunset)}.
            {wx.aqi !== null && <> Air: {aqiLabel(wx.aqi).toLowerCase()}.</>}
          </p>
        )}
        {status === 'locating' && <p className="lead">Reading the sky over your head…</p>}
        {status === 'noweather' && <p className="lead">The forecast is taking too long. <button className="btn btn--ghost" onClick={() => setWxTry((n) => n + 1)}>Try again</button> or pick a city below.</p>}
        {place && (() => { const c = clockIn(place.timezone); return <p className="tl__sub" aria-live="polite">Good {c.part}. {c.date}, {c.time} in {place.city ?? 'your area'}.</p>; })()}
        {status === 'noplace' && <p className="lead">We do not know where you are yet, and that is fine. Type a city or share your location and the whole page tunes to it.</p>}

        <div className="locbar">
          <span className="tag">{place?.precise ? <><Icon name="pin" size={14} /> exact location</> : place ? `≈ from your time zone · ${name}` : 'no location yet'}</span>
          {!place?.precise && <button className="btn" onClick={goExact}>Use my exact location</button>}
          {place?.precise && <button className="btn btn--ghost" onClick={forget}>Forget my location</button>}
          <form onSubmit={pickCity} className="cityform">
            <input className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="or type a city" aria-label="City" maxLength={60} />
            <button className="btn btn--ghost" type="submit">Go</button>
          </form>
        </div>
        {locMsg && <p className="hint" role="status">{locMsg}</p>}
        <p className="hint">Your exact position stays on this device. Only weather and place-name lookups use it, and the AI planner sees a rounded summary, never coordinates.</p>
        <p className="hint synced">
          {signedIn ? (sync === 'synced' ? <><Icon name="cloud" size={14} /> Synced to your account</> : sync === 'syncing' ? <><Icon name="cloud" size={14} /> Syncing…</> : sync === 'error' ? <><Icon name="cloud" size={14} /> We could not sync just now. Your changes are safe on this device. <button className="btn btn--ghost" onClick={() => window.dispatchEvent(new Event('d2d:sync-retry'))}>Try again</button></> : '☁️ Signed in') : <><a href="/login/">Sign in</a> to sync across devices and unlock the AI planner.</>}
        </p>
      </header>

      {wx && slot && sd && (
        <section className="glass sim" aria-labelledby="sim-h">
          <div className="widget__head"><b id="sim-h">Live day simulator</b><span>drag through your next 24 hours</span></div>
          <div className="sim__read">
            <div className="sim__time">{slot.label}<small>{idx === 0 ? 'now' : `+${idx}h`}</small></div>
            <div className="sim__now"><span aria-hidden="true"><Glyph e={sd.icon} /></span><b>{sd.label}</b><span>{slot.temp}°C · {slot.rain}% rain · UV {slot.uv} · wind {slot.wind} km/h</span></div>
            <button className="btn btn--ghost" onClick={() => { if (idx >= 24) setIdx(0); setPlaying((p) => !p); }} aria-pressed={playing}>{playing ? 'Pause' : '▶ Play the day'}</button>
          </div>
          <input className="scrub" type="range" min={0} max={Math.min(24, slots.length - 1)} step={1} value={idx} onChange={(e) => { setPlaying(false); setIdx(Number(e.target.value)); }} aria-label="Hours from now" aria-valuetext={`${slot.label}, ${sd.label}, ${slot.temp} degrees`} />
          <div className="ribbon" role="list">
            {slots.map((s, i) => (
              <button key={i} role="listitem" className={`ribbon__h${i === idx ? ' is-on' : ''}`} onClick={() => { setPlaying(false); setIdx(i); }} aria-label={`${s.label}, ${describe(s.code).label}, ${s.temp} degrees`}>
                <i style={{ height: `${Math.max(s.rain, 4)}%` }} aria-hidden="true" />
                <span aria-hidden="true"><Glyph e={describe(s.code).icon} /></span>
                <b>{s.temp}°</b>
                <small>{s.label.slice(0, 2)}</small>
              </button>
            ))}
          </div>
          <ul className="advice">
            {advice.map((a, i) => (
              <li key={i}><span aria-hidden="true"><Glyph e={a.icon} /></span><div><b>{a.title}</b><p>{a.why}</p></div></li>
            ))}
          </ul>
        </section>
      )}

      {wx && (
        <section className="glass sim" aria-labelledby="near-h">
          <div className="widget__head"><b id="near-h">Close to you</b><span>{place?.precise ? 'from OpenStreetMap' : 'needs your exact location'}</span></div>
          {!place?.precise && <p className="lead" style={{ fontSize: '1rem' }}>Share your exact location and day2day finds cafés, parks, pharmacies and shops within a short walk, then matches them to the hour you are planning.</p>}
          {place?.precise && near.length === 0 && <p className="hint">Nothing named nearby in the map data. Many areas are lightly mapped, so this is a gap in the map, not in your neighbourhood.</p>}
          {types.length > 1 && (
            <div className="chips" role="group" aria-label="Filter places">
              <button className="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
              {types.map((t) => <button key={t} className="chip" aria-pressed={filter === t} onClick={() => setFilter(t)}><Glyph e={TYPE_ICON[t]} /> {TYPE_LABEL[t]}</button>)}
            </div>
          )}
          <ul className="near">
            {shown.slice(0, 8).map((n, i) => (
              <li key={i}>
                <span aria-hidden="true"><Glyph e={TYPE_ICON[n.type]} /></span>
                <div><b>{n.name}</b><small>{TYPE_LABEL[n.type]} · {n.meters < 1000 ? `${n.meters} m` : `${(n.meters / 1000).toFixed(1)} km`}</small></div>
                <a href={mapLink(n)} target="_blank" rel="noopener noreferrer">Map ↗</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {wx && (
        <section className="glass sim" aria-labelledby="plan-h">
          <div className="widget__head"><b id="plan-h">Plan my day</b><span>{signedIn ? 'AI planner on' : 'on-device plan'}</span></div>
          <form className="planform" onSubmit={(e) => { e.preventDefault(); makePlan(); }}>
            <input className="input" value={want} onChange={(e) => setWant(e.target.value)} placeholder="Anything I should fit in? e.g. gym, call the bank, rest" maxLength={160} aria-label="What do you want from today" />
            <button className="btn" type="submit" disabled={planBusy}>{planBusy ? 'Thinking…' : 'Plan the next hours'}</button>
          </form>
          {planMsg && <p className="hint" role="status">{planMsg}</p>}
          {plan && (
            <div className="plan">
              {plan.headline && <p className="plan__head">{plan.headline}</p>}
              <ol>
                {plan.blocks.map((b, i) => (
                  <li key={i}>
                    <time>{b.time}</time>
                    <div><b><span aria-hidden="true"><Glyph e={KIND_ICON[b.kind] ?? '•'} /></span> {b.title}</b><p>{b.why}</p></div>
                    <button className="chip" onClick={() => addTask(b)} aria-label={`Add ${b.title} to my list`}>+ list</button>
                  </li>
                ))}
              </ol>
              {plan.tips && plan.tips.length > 0 && <ul className="tips">{plan.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>}
              <p className="hint">{plan.source === 'ai' ? 'Planned by Dayo from your conditions and list. Use your judgement.' : 'Rule-based, runs on your device.'}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
