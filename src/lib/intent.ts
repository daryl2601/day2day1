// Understands short, everyday sentences ("spent 2500 on lunch", "focus 45 min", "feeling tired").
// Runs fully on the device: free, instant, private. A remote provider (any AI) can be swapped in later
// without touching the UI. See README, "Swapping in a bigger AI".

export type Cat = 'food' | 'move' | 'fun' | 'home';
export type HabitId = 'water' | 'move' | 'read' | 'call';

export type Intent =
  | { kind: 'spend'; amount: number; cat: Cat; currency: string }
  | { kind: 'focus'; minutes: number }
  | { kind: 'mood'; value: 1 | 2 | 3 | 4 | 5 }
  | { kind: 'habit'; id: HabitId }
  | { kind: 'task'; text: string; when?: string };

export interface LocalContext {
  hours: number;
  part: 'morning' | 'afternoon' | 'evening' | 'night';
  greeting: string;
  clock: string;
  timeZone: string;
  suggestions: string[];
}

export interface IntentProvider {
  name: string;
  parse(text: string, ctx: LocalContext): Promise<Intent>;
}

/* ---------- the visitor's own clock ---------- */
export function localContext(d: Date = new Date()): LocalContext {
  const hours = d.getHours() + d.getMinutes() / 60;
  const part = hours < 5 ? 'night' : hours < 12 ? 'morning' : hours < 17 ? 'afternoon' : hours < 22 ? 'evening' : 'night';
  const greeting = hours < 5 ? 'Still up?' : hours < 12 ? 'Good morning' : hours < 17 ? 'Good afternoon' : hours < 22 ? 'Good evening' : 'Good night';
  const clock = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  let timeZone = '';
  try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  const suggestions = {
    morning: ['drank a glass of water', 'focus 25 minutes', 'spent 1500 on breakfast', 'remind me to call mum tonight'],
    afternoon: ['focus for 45 min', 'spent 2500 on lunch', 'read 10 pages', 'pay the data bundle tomorrow'],
    evening: ['spent 3000 on dinner', 'ran for 20 minutes', 'feeling good today', 'call mum tomorrow'],
    night: ['feeling tired', 'read a chapter', 'remind me to pay rent tomorrow', 'drank some water'],
  }[part];
  return { hours, part, greeting, clock, timeZone, suggestions };
}

/* ---------- on-device parser ---------- */
const CAT_WORDS: [Cat, RegExp][] = [
  ['food', /\b(lunch|dinner|breakfast|food|rice|eat|ate|coffee|tea|snack|suya|pizza|meal|restaurant|drink|bread|groceries|market)\b/],
  ['move', /\b(bus|uber|bolt|taxi|fuel|petrol|transport|fare|keke|okada|train|ride|flight|ticket|parking)\b/],
  ['fun', /\b(movie|cinema|game|party|club|fun|netflix|concert|outing|gift|shopping|clothes)\b/],
  ['home', /\b(rent|bill|data|light|electricity|airtime|water bill|internet|wifi|laundry|soap|gas|school|fees)\b/],
];

const MOOD_WORDS: [1 | 2 | 3 | 4 | 5, RegExp][] = [
  [1, /\b(awful|terrible|horrible|miserable|exhausted|burn(?:ed|t) out|depressed|devastated)\b/],
  [2, /\b(bad|sad|tired|stressed|anxious|worried|low|down|rough|upset|angry|overwhelmed|drained)\b/],
  [5, /\b(amazing|fantastic|awesome|excited|brilliant|wonderful|on top of the world|best)\b/],
  [4, /\b(good|great|happy|nice|calm|relaxed|proud|grateful|positive|productive)\b/],
  [3, /\b(ok|okay|fine|alright|meh|normal|so-so|average)\b/],
];

const HABIT_WORDS: [HabitId, RegExp][] = [
  ['water', /\b(water|hydrat\w*)\b/],
  ['move', /\b(ran|run|running|jog(?:ged|ging)?|walk(?:ed|ing)?|gym|workout|work(?:ed)? out|exercis\w*|stretch\w*|yoga|swam|swim\w*|cycl\w*|push-?ups?|steps)\b/],
  ['read', /\b(read|reading|chapter|pages?|book)\b/],
  ['call', /\b(called|phoned|texted|spoke (?:to|with)|rang)\b/],
];

const WHEN_RE = /\b(tomorrow|tonight|today|later|this (?:morning|afternoon|evening|weekend)|next \w+|(?:at|by)\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)?|on (?:mon|tues|wednes|thurs|fri|satur|sun)\w*)\b/i;

function parseAmount(t: string): { amount: number; currency: string } | null {
  const m = t.match(/(₦|\$|£|€|ngn|usd|naira|dollars?)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|m)?\b\s*(naira|ngn|usd|dollars?)?/i);
  if (!m) return null;
  let n = parseFloat(m[2].replace(/,/g, ''));
  if (!isFinite(n)) return null;
  const mult = (m[3] || '').toLowerCase();
  if (mult === 'k') n *= 1000;
  if (mult === 'm') n *= 1_000_000;
  const raw = (m[1] || m[4] || '').toLowerCase();
  const currency = raw === '₦' || raw === 'ngn' || raw === 'naira' ? '₦' : raw === '$' || raw === 'usd' || raw.startsWith('dollar') ? '$' : raw === '£' ? '£' : raw === '€' ? '€' : '';
  return { amount: Math.round(n * 100) / 100, currency };
}

function parseDuration(t: string): number | null {
  if (/\bhalf an? hour\b/.test(t)) return 30;
  if (/\ban? hour\b/.test(t)) return 60;
  const m = t.match(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m)\b/);
  if (!m) return null;
  const v = parseFloat(m[1]);
  return Math.round(/^h/.test(m[2]) ? v * 60 : v);
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const sentence = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function parseLocal(input: string): Intent {
  const text = clean(input).slice(0, 200);
  const t = text.toLowerCase();

  // 1. money
  const amt = parseAmount(t);
  const spendVerb = /\b(spent|spend|paid|pay|bought|buy|cost|costs|sent|gave|purchase[d]?)\b/.test(t);
  const hasSymbol = /[₦$£€]/.test(t) || /\b(ngn|naira|usd|dollars?)\b/.test(t);
  // "bought 2 shirts" is a note, not ₦2: a bare small number only counts as money after a clear money word.
  const clearMoney = hasSymbol || /\b(spent|spend|paid|pay|cost|costs|sent|gave)\b/.test(t) || /\b(for|at|worth)\s*\d/.test(t) || (amt?.amount ?? 0) >= 100;
  if (amt && amt.amount > 0 && clearMoney && ((spendVerb && !/\b(tomorrow|later|remind|don['’]?t forget)\b/.test(t)) || hasSymbol)) {
    const cat = (CAT_WORDS.find(([, re]) => re.test(t))?.[0]) ?? 'home';
    return { kind: 'spend', amount: Math.min(amt.amount, 1e9), cat, currency: amt.currency };
  }

  // 2. focus timer
  if (/\b(focus|study|studying|deep work|pomodoro|timer)\b/.test(t) || /\bwork(?:ing)?\b(?!\s*out)/.test(t)) {
    if (!/\bwork(?:ed)?\s*out\b/.test(t)) {
      const mins = parseDuration(t) ?? 25;
      return { kind: 'focus', minutes: Math.min(Math.max(mins, 1), 180) };
    }
  }

  // 3. mood
  if (/\b(feel(?:ing)?|felt|i['’]?m|i am|im|today (?:was|is)|mood|day was)\b/.test(t)) {
    for (const [value, re] of MOOD_WORDS) if (re.test(t)) return { kind: 'mood', value };
  }

  // 4. explicit task
  const futureMarker = /\b(remind|remember|don['’]?t forget|need to|have to|must|should|todo|to-do|add task|later|tomorrow|tonight|next \w+)\b/.test(t);
  if (futureMarker) return toTask(text);

  // 5. habit done
  for (const [id, re] of HABIT_WORDS) if (re.test(t)) return { kind: 'habit', id };

  // 6. anything else becomes a note on the list
  return toTask(text);
}

function toTask(text: string): Intent {
  const when = text.match(WHEN_RE)?.[0];
  const stripped = clean(
    text
      .replace(/^(please\s+)?(remind me to|remind me|remember to|don['’]?t forget to|i need to|i have to|i must|i should|todo:?|to-do:?|add task:?|add)\s+/i, '')
      .replace(WHEN_RE, '')
      .replace(/[,.\s]+$/g, '')
  );
  return { kind: 'task', text: sentence(stripped || text).slice(0, 70), when: when?.toLowerCase() };
}

export const localProvider: IntentProvider = {
  name: 'on-device',
  async parse(text) {
    return parseLocal(text);
  },
};

/* ---------- optional remote AI (any provider behind your own endpoint) ---------- */
const CATS: Cat[] = ['food', 'move', 'fun', 'home'];
const HABITS: HabitId[] = ['water', 'move', 'read', 'call'];

/** AI output is untrusted input: validate and clamp before the UI touches it. */
export function sanitizeIntent(x: any): Intent | null {
  if (!x || typeof x !== 'object') return null;
  const num = (v: any, lo: number, hi: number) => (typeof v === 'number' && isFinite(v) ? Math.min(Math.max(v, lo), hi) : null);
  switch (x.kind) {
    case 'spend': {
      const amount = num(x.amount, 0.01, 1e9);
      return amount && CATS.includes(x.cat) ? { kind: 'spend', amount, cat: x.cat, currency: typeof x.currency === 'string' ? x.currency.slice(0, 3) : '' } : null;
    }
    case 'focus': {
      const minutes = num(x.minutes, 1, 180);
      return minutes ? { kind: 'focus', minutes: Math.round(minutes) } : null;
    }
    case 'mood': {
      const v = num(x.value, 1, 5);
      return v ? { kind: 'mood', value: Math.round(v) as 1 | 2 | 3 | 4 | 5 } : null;
    }
    case 'habit':
      return HABITS.includes(x.id) ? { kind: 'habit', id: x.id } : null;
    case 'task':
      return typeof x.text === 'string' && x.text.trim()
        ? { kind: 'task', text: x.text.trim().slice(0, 70), when: typeof x.when === 'string' ? x.when.slice(0, 30) : undefined }
        : null;
    default:
      return null;
  }
}

export function remoteProvider(endpoint: string): IntentProvider {
  return {
    name: 'remote',
    async parse(text, ctx) {
      try {
        // The AI endpoint is for signed-in people only (it spends a shared quota). Guests stay on-device.
        const { authToken } = await import('./sync');
        const token = await authToken();
        if (!token) return parseLocal(text);
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 4500);
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
          body: JSON.stringify({ text: text.slice(0, 200), part: ctx.part, timeZone: ctx.timeZone }),
          signal: ctl.signal,
        });
        clearTimeout(timer);
        if (!res.ok) throw new Error(String(res.status));
        const clean = sanitizeIntent(await res.json());
        if (clean) return clean;
      } catch { /* fall through to the on-device parser */ }
      return parseLocal(text);
    },
  };
}

// Default to the built-in Gemini function. If it is not deployed or has no key, the on-device parser answers instead.
const endpoint = import.meta.env.PUBLIC_INTENT_ENDPOINT ?? '/api/intent';
export const provider: IntentProvider = endpoint ? remoteProvider(endpoint) : localProvider;

/** Tell the page's widgets what happened. They listen in their own islands. */
export function broadcast(intent: Intent) {
  window.dispatchEvent(new CustomEvent('d2d:intent', { detail: intent }));
}
export const SECTION_FOR: Record<Intent['kind'], string> = {
  spend: 'money', focus: 'focus', mood: 'mood', habit: 'rituals', task: 'notes',
};
