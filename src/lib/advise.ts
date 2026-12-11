// Turns "what is it like out there, and when" into plain, useful nudges. Rules only: instant, free, offline-safe.
// The AI planner (Gemini) builds on the same facts when someone is signed in.
import { describe, aqiLabel, type HourSlot, type Weather, type Nearby, type PlaceType } from './env';

export interface Advice { icon: string; title: string; why: string; kind: 'focus' | 'move' | 'errand' | 'rest' | 'social' | 'meal'; place?: PlaceType }

const fmtH = (h: number) => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.round((h % 1) * 60) % 60).padStart(2, '0')}`;

export function adviceFor(slot: HourSlot, w: Weather, nearby: Nearby[], openTasks: string[]): Advice[] {
  const d = describe(slot.code);
  const out: Advice[] = [];
  const wet = d.kind === 'rain' || d.kind === 'storm' || slot.rain >= 55;
  const hot = slot.temp >= 31;
  const cold = slot.temp <= 12;
  const smoky = (w.aqi ?? 0) > 100;
  const h = slot.h % 24;
  const golden = slot.isDay && h >= w.sunset - 1.25 && h <= w.sunset;
  const firstLight = slot.isDay && h >= w.sunrise && h <= w.sunrise + 1.75;
  const near = (t: PlaceType) => nearby.find((n) => n.type === t);

  if (d.kind === 'storm') out.push({ icon: '⚡', title: 'Stay in until it passes', why: 'Thunderstorm expected. Good time for focused work or a long call.', kind: 'rest' });
  else if (wet) out.push({ icon: '☔', title: 'Plan indoors, carry an umbrella', why: `${slot.rain}% chance of rain. Batch your errands or settle into deep work.`, kind: 'focus' });

  if (slot.isDay && slot.uv >= 6) out.push({ icon: '🧴', title: 'Strong sun: shade and sunscreen', why: `UV ${slot.uv}. Do outdoor errands before 10:00 or after 16:00.`, kind: 'errand' });
  if (smoky) out.push({ icon: '😮‍💨', title: 'Keep exercise indoors', why: `Air quality is ${aqiLabel(w.aqi).toLowerCase()} (AQI ${w.aqi}). Stretching beats a run today.`, kind: 'move' });
  if (hot) out.push({ icon: '💧', title: 'Hydrate and slow down', why: `It reaches ${slot.temp}°C. Keep water close and avoid hard effort outside.`, kind: 'rest' });
  if (cold) out.push({ icon: '🧣', title: 'Layer up before you step out', why: `Only ${slot.temp}°C. A warm drink is a fair reward.`, kind: 'rest' });

  if (firstLight && !wet && !smoky) out.push({ icon: '🌅', title: 'Best air and light for a walk', why: 'Cool, quiet first light is the easiest time to move.', kind: 'move', place: 'park' });
  if (golden && !wet) out.push({ icon: '🌇', title: 'Golden hour: take the long way', why: `Sunset is at ${fmtH(w.sunset)}. Soft light, lower heat.`, kind: 'move', place: 'park' });
  if (h >= 12 && h < 14.5) out.push({ icon: '🍽️', title: 'Lunch window', why: 'Eat something real before the afternoon dip.', kind: 'meal', place: 'cafe' });
  if (h >= 18 && h < 20.5) out.push({ icon: '🛒', title: 'Dinner and groceries', why: wet ? 'Order in or keep it close to home.' : 'Stock up on the way home while shops are open.', kind: 'meal', place: 'grocery' });
  if (!slot.isDay && h >= 21) out.push({ icon: '🌙', title: 'Wind down, log your day', why: 'Check in on your mood, then get a clean early night.', kind: 'rest' });
  if (h >= 7 && h < 12 && openTasks[0] && !wet) out.push({ icon: '🎯', title: `Start with: ${openTasks[0]}`, why: 'Your best focus is usually before noon.', kind: 'focus' });
  if (wet && openTasks[0]) out.push({ icon: '🎯', title: `Good time for: ${openTasks[0]}`, why: 'Rain makes this a low-distraction window.', kind: 'focus' });
  if (!out.length) out.push({ icon: d.icon, title: 'An easy window', why: `${d.label}, ${slot.temp}°C. Nothing is in the way, so do your most important thing.`, kind: 'focus' });

  // attach a real place when we know one nearby
  return out.slice(0, 4).map((a) => {
    const n = a.place ? near(a.place) : undefined;
    return n ? { ...a, why: `${a.why} ${n.name} is ${n.meters < 1000 ? `${n.meters} m` : `${(n.meters / 1000).toFixed(1)} km`} away.` } : a;
  });
}

/** A plan the page can show with no AI at all. Picks varied nudges across the next hours, never the same one twice. */
export function localPlan(w: Weather, nearby: Nearby[], openTasks: string[]) {
  const used = new Set<string>();
  const out: { time: string; title: string; why: string; kind: Advice['kind'] }[] = [];
  for (const i of [0, 2, 4, 6, 8, 10, 13, 16]) {
    const slot = w.hours[i];
    if (!slot || out.length >= 6) continue;
    const a = adviceFor(slot, w, nearby, openTasks).find((x) => !used.has(x.title));
    if (!a) continue;
    used.add(a.title);
    out.push({ time: slot.label, title: a.title, why: a.why, kind: a.kind });
  }
  return out;
}
