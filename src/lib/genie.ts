// Dayo, the little sky-spirit. All of his words live here, so he works with no account and no internet.
// Signed-in people can get Gemini-written replies through /api/wish; everything it returns is validated again here.

export type Part = 'morning' | 'afternoon' | 'evening' | 'night';
export interface Reply { line: string; step: string; care?: boolean }

export const partOfDay = (d = new Date()): Part => { const h = d.getHours(); return h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 22 ? 'evening' : 'night'; };

export const GREETING: Record<Part, string> = {
  morning: 'Good morning! I’m Dayo. What’s one wish for today?',
  afternoon: 'Hello there! I’m Dayo. How can I make the rest of today lighter?',
  evening: 'Good evening. I’m Dayo. What would make tonight feel good?',
  night: 'Still up? I’m Dayo. What’s on your mind?',
};

export const WISHES = [
  { id: 'focus', label: '🎯 Focus', text: 'I wish for focus' },
  { id: 'calm', label: '🌊 Calm', text: 'I wish to feel calm' },
  { id: 'energy', label: '⚡ Energy', text: 'I wish for energy' },
  { id: 'courage', label: '🔥 Courage', text: 'I wish for courage' },
  { id: 'comfort', label: '🫶 Comfort', text: 'I wish for comfort' },
] as const;

type Topic = 'focus' | 'calm' | 'energy' | 'courage' | 'comfort' | 'money' | 'general';

const TOPICS: [Topic, RegExp][] = [
  ['comfort', /\b(sad|lonely|alone|miss|cry|crying|hurt|down|grief|heartbreak|comfort|homesick)\b/i],
  ['calm', /\b(calm|stress|stressed|anxious|anxiety|overwhelm|overwhelmed|worried|worry|panic|peace|relax|tense)\b/i],
  ['energy', /\b(tired|energy|sleepy|exhausted|drained|lazy|motivat|burnt|burned|slow)\b/i],
  ['courage', /\b(courage|brave|scared|afraid|nervous|fear|interview|presentation|exam|speech|risk|confidence|confident)\b/i],
  ['focus', /\b(focus|study|studying|work|working|finish|deadline|project|concentrate|productive|procrastinat)\b/i],
  ['money', /\b(money|broke|rent|bills|debt|salary|savings|budget|income)\b/i],
];

export const classify = (wish: string): Topic => TOPICS.find(([, re]) => re.test(wish))?.[0] ?? 'general';

/** Words that mean this is not a motivation moment. Dayo steps back and points to real people. */
export const isDistress = (t: string) =>
  /(kill myself|suicid|end (it all|my life)|want to die|wanna die|don'?t want to (live|be here|exist)|hurt myself|self[- ]?harm|no reason to live|better off dead)/i.test(t);

export const CARE: Reply = {
  care: true,
  line: 'I’m really glad you told me. I’m only a little spark, and this deserves a real person who can be with you.',
  step: 'Please reach out to someone you trust right now, or contact your local emergency number or a crisis line where you are. If you can, don’t be alone tonight.',
};

const LINES: Record<Topic, string[]> = {
  focus: [
    'Big things get done in small, quiet blocks. Give me twenty-five minutes and one thing.',
    'You don’t need to feel ready. You only need to begin, and focus follows the start.',
    'One tab, one task, one timer. The rest of the world can wait its turn.',
    'Perfect is a distraction wearing a nice coat. Aim for finished-enough.',
  ],
  calm: [
    'Whatever is loud in your head right now is not the whole day. Breathe out slowly, longer than you breathe in.',
    'You can only carry one thing at a time. Put the rest down for ten minutes.',
    'Anxious thoughts are guesses, not facts. Come back to what is true right now.',
    'Slow is allowed. Even the sun takes the whole day to cross the sky.',
  ],
  energy: [
    'Low battery isn’t failure. Water, light, and a short walk are the cheapest chargers.',
    'You don’t need a huge push. A tiny movement wakes up the rest of you.',
    'Rest is part of the work, not the opposite of it. Take it without guilt, then rise.',
    'Energy often arrives after you start, not before. Take the first small step.',
  ],
  courage: [
    'Brave people are scared too. They just carry the fear along and keep walking.',
    'You’ve survived every hard day so far. That record is perfect.',
    'Say it badly, do it messily, but do it. Courage is just doing it afraid.',
    'The version of you who tries is already ahead of the one who waits.',
  ],
  comfort: [
    'It’s okay to feel this. Feelings pass through like weather, and you are the sky, not the storm.',
    'You don’t have to be fine today. Be kind to yourself like you would be to a friend.',
    'Missing someone is love with nowhere to go. Send a message if you can.',
    'You’re not behind and you’re not alone. Some days just ask us to be gentle.',
  ],
  money: [
    'Money stress is heavy, and you are not failing. One clear number beats a hundred worries.',
    'Small, steady choices beat big, rare ones. Today’s one wise choice counts.',
    'Know the number, make a tiny plan, and the fog starts to lift.',
  ],
  general: [
    'Today doesn’t have to be perfect to be good. One honest step is enough.',
    'Your day is a blank page with a lot of ink left. Write something kind.',
    'You’re allowed to start again at any hour. The sun does it every morning.',
    'Small things done with care become a good life. Start with one.',
  ],
};

const STEPS: Record<Topic, string[]> = {
  focus: ['Set a 25-minute timer and open only the one thing.', 'Write the very first action on a sticky note, then do just that.', 'Silence your phone for one block.'],
  calm: ['Breathe in for 4, out for 6, five times.', 'Drink a glass of water and look out the window for a minute.', 'Write the three loudest worries, then pick one tiny action.'],
  energy: ['Walk for five minutes, preferably outside.', 'Drink water and stretch your shoulders.', 'Do your easiest task first for a quick win.'],
  courage: ['Say the first sentence out loud once, alone.', 'Do the scary thing for just two minutes.', 'Text one person you trust: “I’m about to try this.”'],
  comfort: ['Message someone you miss, even just “thinking of you”.', 'Make something warm to drink and sit with it.', 'Write down one thing that was okay today.'],
  money: ['Write today’s spending in the Spending box. Just the number.', 'List this week’s three fixed costs.', 'Skip one non-essential purchase today and note it.'],
  general: ['Pick the one thing that would make today a win and write it down.', 'Drink a glass of water, then begin.', 'Tick off one small ritual right now.'],
};

const WHISPERS = [
  'Begin where you are. Use what you have. Do what you can.',
  'You are allowed to take up space in your own life.',
  'Little by little, a little becomes a lot.',
  'A good day is built, not found. Lay one brick.',
  'Be proud of showing up, not only of finishing.',
  'Rest is not quitting. It’s refuelling.',
  'You don’t have to see the whole road, just the next step.',
  'Kindness to yourself is also productivity.',
  'Some days you move mountains. Some days you move one pebble. Both count.',
  'Your pace is the right pace.',
  'Today’s effort is tomorrow’s ease.',
  'Notice one good thing before noon.',
  'You are more than your to-do list.',
  'Do it tired, do it scared, just do it kindly.',
  'The sun doesn’t hurry, and it still lights the whole world.',
  'Drink water. Stretch. Try again.',
  'Progress is quiet. Trust it.',
  'You’ve got more in you than this morning suggests.',
  'Start small enough that you can’t say no.',
  'Be the person who keeps small promises to themselves.',
];

const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
const pick = <T,>(arr: T[], seed: number) => arr[seed % arr.length];

export const dailyWhisper = (day: string) => pick(WHISPERS, hash(day));

export interface WeatherHint { label: string; temp: number; rain: number }

/** A wish in, a warm line and one tiny step out. Weather, when known, gently shapes the step. */
export function localReply(wish: string, wx?: WeatherHint | null, seed = Date.now()): Reply {
  if (isDistress(wish)) return CARE;
  const topic = classify(wish);
  const line = pick(LINES[topic], seed);
  let step = pick(STEPS[topic], seed >> 3);
  if (wx) {
    if (wx.rain >= 60 && (topic === 'focus' || topic === 'general')) step = 'Rain outside makes this a perfect indoor focus window. ' + step;
    else if (wx.rain < 30 && wx.temp < 33 && (topic === 'energy' || topic === 'calm')) step = 'It’s gentle outside, so take it for a walk: ' + step.charAt(0).toLowerCase() + step.slice(1);
  }
  return { line, step };
}

/** Never trust text from an AI. Keep it short, plain and non-empty. */
export function cleanReply(x: unknown): Reply | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const f = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n) : '');
  const line = f(o.line, 260), step = f(o.step, 160);
  return line && step ? { line, step } : null;
}
