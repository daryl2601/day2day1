// The "environment layer": where you are, what the sky is doing there, and what is close by.
// Every source is free and key-less: Cloudflare (approximate place), Open-Meteo (weather, air),
// OpenStreetMap (names of places). Nothing here is sent to our servers except the AI planner's trimmed summary.

export interface Place { city?: string; region?: string; country?: string; timezone?: string; lat: number; lon: number; precise: boolean }
export interface HourSlot { label: string; h: number; temp: number; code: number; rain: number; uv: number; isDay: boolean; wind: number }
export interface Weather {
  now: { temp: number; feels: number; code: number; humidity: number; wind: number; isDay: boolean; h: number };
  hours: HourSlot[]; // from the current hour onward
  sunrise: number; sunset: number; // local decimal hours
  uvMax: number;
  aqi: number | null;
}
export type PlaceType = 'cafe' | 'park' | 'pharmacy' | 'grocery' | 'gym' | 'library' | 'atm';
export interface Nearby { type: PlaceType; name: string; meters: number; lat: number; lon: number }

const LOC_KEY = 'd2dloc-place'; // not synced to the cloud on purpose

const get = <T>(k: string): T | null => { try { const r = sessionStorage.getItem(k); if (!r) return null; const v = JSON.parse(r); return Date.now() < v.exp ? v.data : null; } catch { return null; } };
const put = (k: string, data: unknown, mins: number) => { try { sessionStorage.setItem(k, JSON.stringify({ exp: Date.now() + mins * 60000, data })); } catch {} };

/* ---------- where ---------- */
/** "Africa/Lagos" -> "Lagos". Returns null for zones that name no city (UTC, Etc/GMT+1...). */
export function cityFromZone(tz: string | undefined | null): string | null {
  if (!tz || !tz.includes('/') || /^(Etc|SystemV)\//.test(tz)) return null;
  const c = tz.split('/').pop()!.replace(/_/g, ' ');
  return c.length > 1 ? c : null;
}
/** The person's own device time zone, e.g. "Africa/Lagos". */
export const deviceZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch { return null; } };
/** A first guess from the device time zone alone: no IP lookup, no permission prompt. Only trusted when the geocoder agrees on the zone. */
export async function zonePlace(tz = deviceZone()): Promise<Place | null> {
  const name = cityFromZone(tz);
  if (!name) return null;
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&name=${encodeURIComponent(name)}`);
    const hit = ((await r.json()).results ?? []).find((x: { timezone?: string }) => x.timezone === tz);
    if (!hit) return null;
    return { city: hit.name, region: hit.admin1, country: hit.country, timezone: hit.timezone, lat: Math.round(hit.latitude * 100) / 100, lon: Math.round(hit.longitude * 100) / 100, precise: false };
  } catch { return null; }
}
/** The clock for a place: date parts in that place's own time zone, falling back to the device. */
export function clockIn(tz: string | undefined, now = new Date()) {
  const zone = tz || deviceZone() || 'UTC';
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'long', day: 'numeric', month: 'long' }).formatToParts(now);
  const g = (t: string) => f.find((x) => x.type === t)?.value ?? '';
  const hour = Number(g('hour'));
  return { hour, minute: Number(g('minute')), time: `${g('hour')}:${g('minute')}`, date: `${g('weekday')} ${g('day')} ${g('month')}`, part: hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night' as 'morning' | 'afternoon' | 'evening' | 'night' };
}

export async function approxPlace(): Promise<Place | null> {
  try {
    const r = await fetch('/api/context', { cache: 'no-store' });
    if (!r.ok) return null;
    const d = await r.json();
    if (typeof d.lat !== 'number' || typeof d.lon !== 'number') return null;
    return { city: d.city ?? undefined, region: d.region ?? undefined, country: d.country ?? undefined, timezone: d.timezone ?? undefined, lat: d.lat, lon: d.lon, precise: false };
  } catch { return null; }
}

export function savedPlace(): Place | null {
  try { const r = localStorage.getItem(LOC_KEY); return r ? (JSON.parse(r) as Place) : null; } catch { return null; }
}
export function forgetPlace() { try { localStorage.removeItem(LOC_KEY); } catch {} }

/** Asks the browser for an exact fix. Only runs after the person taps a button. Rounded to ~100 m. */
export function precisePlace(): Promise<Place> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('unsupported'));
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Math.round(pos.coords.latitude * 1000) / 1000;
        const lon = Math.round(pos.coords.longitude * 1000) / 1000;
        const place: Place = { lat, lon, precise: true };
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=13&lat=${lat}&lon=${lon}`, { headers: { accept: 'application/json' } });
          if (r.ok) {
            const a = (await r.json()).address ?? {};
            place.city = a.suburb || a.city_district || a.city || a.town || a.village || a.county;
            place.region = a.state;
            place.country = a.country;
          }
        } catch { /* the name is a nicety, the coordinates are what matter */ }
        try { localStorage.setItem(LOC_KEY, JSON.stringify(place)); } catch {}
        resolve(place);
      },
      (err) => reject(new Error(err.code === 1 ? 'denied' : 'unavailable')),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 5 * 60000 },
    );
  });
}

/** Type a city instead of sharing a location. Free geocoder, no key. */
export async function searchCity(q: string): Promise<Place | null> {
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=${encodeURIComponent(q.slice(0, 80))}`);
    const x = (await r.json()).results?.[0];
    if (!x) return null;
    const place: Place = { city: x.name, region: x.admin1, country: x.country, timezone: x.timezone, lat: Math.round(x.latitude * 100) / 100, lon: Math.round(x.longitude * 100) / 100, precise: false };
    try { localStorage.setItem(LOC_KEY, JSON.stringify(place)); } catch {}
    return place;
  } catch { return null; }
}

export const placeLabel = (p: Place | null) => (p ? [p.city, p.country].filter(Boolean).join(', ') || `${p.lat.toFixed(2)}, ${p.lon.toFixed(2)}` : 'your area');

/* ---------- weather ---------- */
const hrs = (iso: string) => { const [, t] = iso.split('T'); const [h, m] = t.split(':').map(Number); return h + m / 60; };

export async function fetchWeather(p: Place): Promise<Weather | null> {
  const key = `wx:${p.lat.toFixed(2)},${p.lon.toFixed(2)}`;
  const hit = get<Weather>(key);
  if (hit) return hit;
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day`
      + `&hourly=temperature_2m,precipitation_probability,weather_code,uv_index,is_day,wind_speed_10m&daily=sunrise,sunset,uv_index_max&timezone=auto&forecast_days=3&wind_speed_unit=kmh`;
    const r = await fetch(u, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const j = await r.json();
    const curTime: string = j.current.time; // local to the place
    const start = Math.max(0, j.hourly.time.findIndex((t: string) => t >= curTime.slice(0, 13) + ':00'));
    const hours: HourSlot[] = [];
    for (let i = start; i < Math.min(start + 36, j.hourly.time.length); i++) {
      const iso: string = j.hourly.time[i];
      hours.push({
        label: iso.slice(11, 16), h: hrs(iso), temp: Math.round(j.hourly.temperature_2m[i]), code: j.hourly.weather_code[i],
        rain: j.hourly.precipitation_probability[i] ?? 0, uv: Math.round((j.hourly.uv_index[i] ?? 0) * 10) / 10, isDay: !!j.hourly.is_day[i], wind: Math.round(j.hourly.wind_speed_10m[i] ?? 0),
      });
    }
    const w: Weather = {
      now: { temp: Math.round(j.current.temperature_2m), feels: Math.round(j.current.apparent_temperature), code: j.current.weather_code, humidity: j.current.relative_humidity_2m, wind: Math.round(j.current.wind_speed_10m), isDay: !!j.current.is_day, h: hrs(curTime) },
      hours,
      sunrise: hrs(j.daily.sunrise[0]),
      sunset: hrs(j.daily.sunset[0]),
      uvMax: Math.round((j.daily.uv_index_max[0] ?? 0) * 10) / 10,
      aqi: null,
    };
    try {
      const a = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${p.lat}&longitude=${p.lon}&current=us_aqi&timezone=auto`);
      if (a.ok) { const v = (await a.json()).current?.us_aqi; if (typeof v === 'number') w.aqi = Math.round(v); }
    } catch {}
    put(key, w, 15);
    return w;
  } catch { return null; }
}

/** WMO weather code -> words and a simple family used by the sky overlay and the advice rules. */
export function describe(code: number): { label: string; kind: 'clear' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm'; icon: string } {
  if (code === 0) return { label: 'Clear', kind: 'clear', icon: '☀️' };
  if (code <= 2) return { label: 'Mostly clear', kind: 'clear', icon: '🌤️' };
  if (code === 3) return { label: 'Overcast', kind: 'cloud', icon: '☁️' };
  if (code === 45 || code === 48) return { label: 'Foggy', kind: 'fog', icon: '🌫️' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', kind: 'rain', icon: '🌦️' };
  if (code >= 61 && code <= 67) return { label: 'Rain', kind: 'rain', icon: '🌧️' };
  if (code >= 71 && code <= 77) return { label: 'Snow', kind: 'snow', icon: '🌨️' };
  if (code >= 80 && code <= 82) return { label: 'Showers', kind: 'rain', icon: '🌧️' };
  if (code === 85 || code === 86) return { label: 'Snow showers', kind: 'snow', icon: '🌨️' };
  if (code >= 95) return { label: 'Thunderstorm', kind: 'storm', icon: '⛈️' };
  return { label: 'Cloudy', kind: 'cloud', icon: '☁️' };
}

export const aqiLabel = (v: number | null) => (v === null ? '' : v <= 50 ? 'Good' : v <= 100 ? 'Fair' : v <= 150 ? 'Poor for sensitive people' : v <= 200 ? 'Poor' : 'Very poor');

/* ---------- what is close by ---------- */
const HAV = (a: number, b: number, c: number, d: number) => {
  const r = Math.PI / 180, dLat = (c - a) * r, dLon = (d - b) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLon / 2) ** 2;
  return Math.round(6371000 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
};

export async function fetchNearby(p: Place): Promise<Nearby[]> {
  if (!p.precise) return [];
  const key = `near:${p.lat.toFixed(3)},${p.lon.toFixed(3)}`;
  const hit = get<Nearby[]>(key);
  if (hit) return hit;
  const q = `[out:json][timeout:12];(
    node(around:1800,${p.lat},${p.lon})[amenity~"^(cafe|pharmacy|library|atm)$"];
    node(around:1800,${p.lat},${p.lon})[shop~"^(supermarket|convenience)$"];
    node(around:2200,${p.lat},${p.lon})[leisure~"^(fitness_centre|park)$"];
    way(around:2200,${p.lat},${p.lon})[leisure=park];
  );out center 80;`;
  for (const host of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
    try {
      const r = await fetch(host, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'content-type': 'application/x-www-form-urlencoded' } });
      if (!r.ok) continue;
      const els: any[] = (await r.json()).elements ?? [];
      const list: Nearby[] = [];
      for (const e of els) {
        const t = e.tags ?? {};
        const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
        if (typeof lat !== 'number' || !t.name) continue;
        const type: PlaceType | null = t.amenity === 'cafe' ? 'cafe' : t.amenity === 'pharmacy' ? 'pharmacy' : t.amenity === 'library' ? 'library' : t.amenity === 'atm' ? 'atm'
          : t.shop ? 'grocery' : t.leisure === 'park' ? 'park' : t.leisure === 'fitness_centre' ? 'gym' : null;
        if (type) list.push({ type, name: String(t.name).slice(0, 48), meters: HAV(p.lat, p.lon, lat, lon), lat, lon });
      }
      list.sort((a, b) => a.meters - b.meters);
      const per: Record<string, number> = {};
      const out = list.filter((n) => (per[n.type] = (per[n.type] ?? 0) + 1) <= 3);
      put(key, out, 30);
      return out;
    } catch { /* try the next mirror */ }
  }
  return [];
}

export const mapLink = (n: { lat: number; lon: number; name: string }) => `https://www.openstreetmap.org/?mlat=${n.lat}&mlon=${n.lon}#map=18/${n.lat}/${n.lon}`;

/* ---------- the sun, mapped onto the sky shader ---------- */
/** Turns a local hour at THIS place into the 0-1 point of the shader's day, so dawn and dusk happen when the sun really rises and sets. */
export function skyProgress(h: number, sunrise: number, sunset: number): number {
  const day = Math.max(sunset - sunrise, 6);
  let eff: number;
  if (h >= sunrise && h <= sunset) eff = 6 + ((h - sunrise) / day) * 13; // 06:00 dawn ... 19:00 dusk
  else if (h > sunset) eff = 19 + Math.min((h - sunset) / Math.max(24 - sunset, 1), 1) * 5; // dusk -> deep night
  else eff = h > sunrise - 0.75 ? 6 : 24; // pre-dawn night, then the first glow
  return Math.min(Math.max((eff - 6) / 18, 0), 1);
}
