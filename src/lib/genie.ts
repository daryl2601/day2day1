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


/* ================= conversation ================= */
export interface Msg { role: 'user' | 'dayo'; text: string; quick?: string[]; task?: string; sources?: { title: string; url: string }[]; care?: boolean; searched?: boolean }
export interface ChatCtx { localTime?: string; part: string; place?: string; weather?: string; openTasks: string[]; habitsLeft: string[] }

export const STARTERS = ['I want to be successful', 'Help me focus today', 'I feel stuck', 'I want to earn more'];

const festiveOn = () => typeof document !== 'undefined' && document.documentElement.classList.contains('festive');
export const openingMessage = (part: Part): Msg => ({
  role: 'dayo',
  text: `${festiveOn() ? 'Happy holidays! 🎄 ' : ''}${GREETING[part].split('.')[0].split('?')[0]}! I’m Dayo. Tell me what’s on your mind: a goal, a worry, or how today is going. I’ll listen first.`,
  quick: STARTERS.slice(0, 3),
});

type Goal = 'success' | 'money' | 'career' | 'study' | 'health' | 'mind' | 'general';
const GOALS: [Goal, RegExp][] = [
  ['money', /\b(money|earn|income|rich|wealth|salary|savings?|broke|business|profit|side hustle)\b/i],
  ['career', /\b(career|job|promotion|interview|boss|work|skills?|freelanc|startup)\b/i],
  ['study', /\b(study|exam|school|university|degree|learn|course|grades?)\b/i],
  ['health', /\b(health|fit|fitness|weight|gym|sleep|diet|exercise)\b/i],
  ['mind', /\b(stuck|lost|anxious|sad|motivat|confidence|discipline|procrastinat|overwhelm|depress)\b/i],
  ['success', /\b(success|successful|achieve|great|greatness|best version|purpose|goals?|dream)\b/i],
];
const goalOf = (t: string): Goal => GOALS.find(([, re]) => re.test(t))?.[0] ?? 'general';

const STEP_BANK: Record<Goal, string[]> = {
  success: ['Write one sentence defining what “success” means to you this year.', 'Pick the ONE habit that would move it most, and do it daily for 7 days.', 'Find one person ahead of you and ask them one specific question.'],
  money: ['Write down what comes in and goes out this month, just the numbers.', 'Pick one skill people already pay for and spend 30 minutes a day on it.', 'Offer that skill to one real person this week, even for a small fee.'],
  career: ['List the three skills your target role asks for most, then rate yourself 1 to 5.', 'Build or finish one small piece of proof (a project, a case, a portfolio page).', 'Message two people in that field and ask for 15 minutes.'],
  study: ['Choose the single topic that costs you most marks, and start there.', 'Study in 25-minute blocks with the phone in another room.', 'Test yourself with past questions before re-reading notes.'],
  health: ['Pick one tiny daily action (a 10-minute walk) and attach it to a fixed time.', 'Fix your sleep time first; everything else gets easier.', 'Track it in the rituals box for 7 days before changing anything else.'],
  mind: ['Write the one thing that feels heaviest, in a single sentence.', 'Do the smallest possible version of it for five minutes.', 'Tell one person you trust how you are really doing.'],
  general: ['Name the one outcome that would make this month a win.', 'Break it into the next action you can do in 15 minutes.', 'Put that action in your list with a time on it.'],
};

const clipS = (t: string, n = 80) => { const x = t.replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n - 1).trimEnd() + '…' : x; };

/**
 * The on-device Dayo. Not an AI, but a real little coach: it asks about your goal, what you are doing and what blocks you,
 * then reflects your own answers back with steps. Signed-in people get the Gemini version instead.
 */
export function coachReply(history: Msg[], ctx?: Pick<ChatCtx, 'weather'>): { text: string; quick: string[]; task?: string } {
  const users = history.filter((m) => m.role === 'user').map((m) => m.text);
  const n = users.length;
  const first = users[0] ?? '';
  const last = users[n - 1] ?? '';
  const g = goalOf(users.join(' '));

  // one-tap wishes from before: answer, then open the conversation
  if (n === 1 && /^i wish (for|to)/i.test(first)) {
    const r = localReply(first, null);
    return { text: `${r.line}\n\nTiny step: ${r.step}\n\nWhat’s making this hard today?`, quick: ['Too many tasks', 'I keep getting distracted', 'I’m just tired'], task: r.step };
  }
  if (n === 1) return {
    text: `Okay, let’s make that real. “${clipS(first, 60)}” can mean very different things to different people.\n\nWhat would it actually look like for you a year from now?`,
    quick: ['Money and freedom', 'Respect and impact', 'Not sure yet'],
  };
  if (n === 2) return {
    text: `That’s a clear picture. “${clipS(last, 70)}” is worth aiming at.\n\nWhat have you been doing toward it so far, even the small things?`,
    quick: ['Just getting started', 'A few things, not consistent', 'Honestly, not much'],
  };
  if (n === 3) return {
    text: `Thanks for being honest. That gives me something to work with.\n\nWhat gets in your way the most?`,
    quick: ['Time', 'Money', 'Focus and discipline'],
  };
  if (n === 4) {
    const steps = STEP_BANK[g === 'general' ? goalOf(first) : g];
    return {
      text: `Here’s what I’m hearing. You want: ${clipS(users[1], 70)}. You’ve been: ${clipS(users[2], 70)}. What blocks you: ${clipS(users[3], 70)}.\n\nMy honest take: you don’t need more motivation, you need one repeatable move. Try this:\n• ${steps[0]}\n• ${steps[1]}\n• ${steps[2]}\n\nStart with the first one today.`,
      quick: ['Add step 1 to my list', 'What’s trending now?', 'Talk about another goal'],
      task: steps[0].slice(0, 70),
    };
  }
  if (/trend|latest|news|in demand|right now/i.test(last)) return {
    text: 'To look up what’s trending and in demand in your field right now, I need my full thinking mode, which works when you’re signed in. Tell me your field and I’ll still help you plan around it.',
    quick: ['Sign me in', 'My field is tech', 'My field is business'],
  };
  if (/add step|to my list|make it a task/i.test(last)) return { text: 'Done. It’s on your list. One small step beats a perfect plan. Come tell me how it went.', quick: ['It went well', 'I got stuck', 'Another goal'] };
  const weather = ctx?.weather ? ` (${ctx.weather} out there today)` : '';
  return {
    text: `I’m with you. Based on what you’ve shared, keep the next 24 hours simple${weather}: one step, one time, one place. What’s the very first thing you’ll do, and when?`,
    quick: ['Right after this chat', 'Tonight', 'Tomorrow morning'],
  };
}
