import { useEffect, useRef, useState, type FormEvent } from 'react';
import Icon, { Glyph } from './Icon';
import { provider, broadcast, localContext, SECTION_FOR, type Intent, type LocalContext } from '../lib/intent';

const CAT_LABEL = { food: 'Food', move: 'Transport', fun: 'Fun', home: 'Home' } as const;
const HABIT_LABEL = { water: 'Drink water', move: 'Move 20 minutes', read: 'Read a few pages', call: 'Call someone you miss' } as const;

function describe(i: Intent): { icon: string; text: string } {
  switch (i.kind) {
    case 'spend': return { icon: '🧾', text: `Logged ${i.currency}${i.amount.toLocaleString()} under ${CAT_LABEL[i.cat]}.` };
    case 'focus': return { icon: '⏱️', text: `Starting a ${i.minutes}-minute focus block.` };
    case 'mood': return { icon: ['😣', '😕', '😐', '🙂', '🤩'][i.value - 1], text: `Noted: today feels like ${i.value} out of 5.` };
    case 'habit': return { icon: '🌱', text: `Ticked off “${HABIT_LABEL[i.id]}”.` };
    case 'task': return { icon: '🗒️', text: `Added “${i.text}” to your list${i.when ? ` · ${i.when}` : ''}.` };
  }
}

export default function SmartAdd() {
  const [ctx, setCtx] = useState<LocalContext | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ icon: string; text: string; via: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  // Read the visitor's own clock after mount so the server HTML stays neutral.
  useEffect(() => {
    setCtx(localContext());
    const id = setInterval(() => setCtx(localContext()), 60_000);
    return () => clearInterval(id);
  }, []);

  async function run(raw: string) {
    const value = raw.trim();
    if (!value || busy) return;
    setBusy(true);
    const c = ctx ?? localContext();
    const intent = await provider.parse(value, c);
    broadcast(intent);
    setResult({ ...describe(intent), via: provider.name });
    setText('');
    setBusy(false);
    // Let the widget update, then take the visitor to it.
    setTimeout(() => window.dispatchEvent(new CustomEvent('d2d:goto', { detail: { id: SECTION_FOR[intent.kind] } })), 700);
  }

  const submit = (e: FormEvent) => { e.preventDefault(); run(text); };

  return (
    <div className="ask glass spot" data-reveal>
      <form onSubmit={submit} role="search" aria-label="Tell day2day what you did">
        <label className="ask__label" htmlFor="ask-input">
          <span className="ask__spark" aria-hidden="true"><Icon name="spark" size={18} /></span>
          {ctx ? `${ctx.greeting}${/[?!.]$/.test(ctx.greeting) ? '' : '.'} What’s happening?` : 'What’s happening?'}
        </label>
        <div className="ask__row">
          <input
            id="ask-input"
            ref={input}
            className="input ask__input"
            value={text}
            maxLength={200}
            autoComplete="off"
            enterKeyHint="go"
            placeholder={ctx ? `Try “${ctx.suggestions[0]}”` : 'Type it the way you’d say it'}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="btn" type="submit" disabled={busy || !text.trim()}>
            Do it <span className="arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </form>

      <div className="ask__chips" aria-label="Suggestions for right now">
        {(ctx?.suggestions ?? []).map((s) => (
          <button key={s} type="button" className="chip" onClick={() => run(s)}>{s}</button>
        ))}
      </div>

      <p className="ask__result" role="status" aria-live="polite">
        {result ? (<><span aria-hidden="true"><Glyph e={result.icon} /></span> {result.text} <small>Understood {result.via === 'on-device' ? 'on your device, nothing was sent anywhere' : 'with AI'}.</small></>) : (
          <small>{ctx ? `Suggestions follow your clock (${ctx.clock}${ctx.timeZone ? ', ' + ctx.timeZone.replace('_', ' ') : ''}). ` : ''}Type it, and the right tool below fills itself in.</small>
        )}
      </p>
    </div>
  );
}
