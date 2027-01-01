import { useEffect, useState } from 'react';
import Icon from './Icon';
import { usePersist, today } from '../lib/persist';

type Hab = { day: string; done: Record<string, boolean> };
const part = (h: number) => (h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night');
/** The front door to My day: your own date and time, today's progress, and one tap to begin. */
export default function MyDayPeek() {
  const [now, setNow] = useState<Date | null>(null);
  const [hab] = usePersist<Hab>('d2d-habits-v2', { day: today(), done: {} });
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  const done = hab.day === today() ? Object.values(hab.done ?? {}).filter(Boolean).length : 0;
  return (
    <section className="peek glass" aria-labelledby="peek-h">
      <div className="peek__l">
        <span className="eyebrow">My day</span>
        <h2 id="peek-h" className="display">{now ? `Good ${part(now.getHours())}.` : 'Hello.'} <em>Here’s today.</em></h2>
        <p className="peek__time" aria-live="off">{now ? `${now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })} · ${now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}` : <span className="skel skel--line" />}</p>
        <p className="peek__note">{done ? `${done} habit${done > 1 ? 's' : ''} done so far.` : 'Nothing ticked yet. One small win is a good start.'} Weather, habits, focus, money and notes, in one calm page.</p>
      </div>
      <div className="peek__r">
        <a className="btn" href="/today/">Open My day <span className="arrow" aria-hidden="true">→</span></a>
        <a className="btn btn--ghost" href="/tools/pomodoro-timer/"><Icon name="timer" size={16} /> Focus 25 min</a>
        <a className="btn btn--ghost" href="#money"><Icon name="receipt" size={16} /> Log spending</a>
      </div>
    </section>
  );
}
