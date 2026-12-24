export const SITE = 'https://day2day.fun';
export const CONTACT = (import.meta.env.PUBLIC_CONTACT_EMAIL as string) || 'hello@day2day.fun';

export const FAQ: { q: string; a: string }[] = [
  { q: 'What is day2day?', a: 'day2day is a free daily-life web app. It brings habits, focus timer, spending, quick lists and mood into one calm place, and tunes your day to the weather, air quality and sunlight where you are.' },
  { q: 'Is day2day really free?', a: 'Yes. Every tool, the live day simulator and Dayo, the AI companion, are free. There is no paid tier. Calm, clearly labelled ads help pay for it.' },
  { q: 'Who is Dayo?', a: 'Dayo is the friendly genie who drifts across the page. Open Dayo to talk through a goal, get a short analysis and a small first step. Dayo is built on real people’s ideas, innovations and insight into how humans think and feel, so the advice is practical and kind. Full conversations are for signed-in members.' },
  { q: 'Do you need my exact location?', a: 'No. day2day starts with an approximate city. If you choose to share precise location, it is rounded to about 100 metres and stays on your device. The AI only ever sees a rounded summary such as city and weather, never coordinates.' },
  { q: 'Where is my data stored?', a: 'On your device first. When you sign in, your habits, lists, spending and mood sync to your private account so they follow you between devices. Only you can read your row.' },
  { q: 'Does it work on my phone?', a: 'Yes. day2day is built mobile-first and runs in any modern browser. Add it to your home screen for an app-like feel.' },
  { q: 'How do I reset my password?', a: 'Go to Log in, choose Forgot password and enter your email. We send a secure reset link.' },
  { q: 'How do I delete my account?', a: 'Contact us from the Contact page and we will delete your account and synced data. Local data can be cleared by clearing your browser site data.' },
];

export type Cat = 'guides' | 'lifestyle' | 'entertainment' | 'world-news';
export interface Source { title: string; url: string; outlet?: string }
export interface PostImage { src: string; alt: string; credit: string; creditUrl: string; license?: string }
export interface Post { slug: string; title: string; description: string; date: string; read: string; body: string[]; category?: Cat; takeaways?: string[]; sources?: Source[]; image?: PostImage | null; auto?: boolean; }

export const POSTS: Post[] = [
  {
    slug: 'what-is-day2day',
    title: 'What is day2day? A free app for the whole day',
    description: 'day2day brings habits, focus, spending, lists, mood and a weather-aware daily plan together. Here is what it does and why we built it.',
    date: '2026-12-02', read: '3 min',
    body: [
      'day2day is a free web app for the small things a normal day is made of. Instead of five apps, you get one calm place.',
      '## The tools',
      'Habits with streaks that forgive a miss. A focus timer for honest work blocks. A spending diary. Quick lists. A mood check-in. Everything works on your phone browser and saves on your device first.',
      '## My day',
      'My day reads the weather, air quality and sunrise and sunset where you are, then suggests a plan that fits the conditions. Rain? Move errands. Great air? Go for the walk.',
      '## Dayo',
      'Dayo is the friendly genie who floats around the page. Tell Dayo a goal and you get a real conversation: a few questions, a short analysis and a small first step.',
      '## Why free',
      'Good daily habits should not sit behind a paywall. day2day is free, without ads, and your exact location stays on your device.',
    ],
  },
  {
    slug: 'meet-dayo-your-daily-genie',
    title: 'Meet Dayo, the genie who helps you through the day',
    description: 'Dayo is day2day’s friendly AI genie. Learn what to ask, how it thinks through your goals, and how your privacy is protected.',
    date: '2026-12-03', read: '3 min',
    body: [
      'Dayo drifts across the page once a day, asks what you wish for and keeps you company.',
      '## What Dayo is good at',
      'Turning a vague wish into a plan. Say “I want to be successful” and Dayo will ask what that means to you, what you have already tried and what blocks you. Then comes a short analysis and three steps, starting with a 15-minute one.',
      '## What Dayo can check',
      'When you allow it, Dayo can look up what is current online so advice is not stale. You decide per chat.',
      '## Privacy',
      'Dayo only talks with signed-in members, and only receives a rounded summary like your city and the weather, never coordinates. If you ever share something heavy, Dayo points you to real people and support instead of pretending to be a therapist.',
    ],
  },
  {
    slug: 'beat-procrastination-with-a-focus-timer',
    title: 'Beat procrastination with a 25-minute focus timer',
    description: 'A simple timer method to start tasks you are avoiding: pick one task, set 25 minutes, then take a real break.',
    date: '2026-12-04', read: '4 min',
    body: [
      'Procrastination is rarely laziness. It is usually a task that feels too big or too vague.',
      '## Shrink the start',
      'Tell yourself you will work for 25 minutes only. Starting is the hard part, and a deadline of 25 minutes makes it easy to begin.',
      '## One task, one timer',
      'Write the single task before you start: “draft the first paragraph”, not “work on essay”. Put the phone out of reach.',
      '## Take the break seriously',
      'After each block, stand up, drink water and look outside for five minutes. After four blocks, rest for 20 minutes. Use the Focus tool in day2day to run the timer and keep going.',
    ],
  },
  {
    slug: 'budget-on-a-student-budget',
    title: 'How to budget on a student budget (without apps you pay for)',
    description: 'A simple weekly spending method for students: track small spends, set a weekly cap and review on Sunday.',
    date: '2026-12-06', read: '4 min',
    body: [
      'Student money disappears in small amounts: transport, snacks, data, printing. The fix is to see it.',
      '## Track every small spend for a week',
      'Log each spend the moment it happens. In day2day you can type “spent 1500 on lunch” into Smart Add and it files it under food.',
      '## Set a weekly cap, not a monthly one',
      'Divide your allowance by weeks and subtract fixed costs like data and transport. What remains is your weekly cap. A short window is easier to manage than a month.',
      '## Review on Sunday',
      'Look at the week total. Which category surprised you? Cut one thing, not everything. Small changes last longer than strict rules.',
      '## Protect a small saving',
      'Even a tiny fixed amount set aside first builds the habit, and the habit matters more than the amount.',
    ],
  },
  {
    slug: 'low-data-productivity-tips',
    title: 'Low-data productivity: stay organised with patchy internet',
    description: 'How to keep habits, lists and plans working when data is expensive or the network is unreliable.',
    date: '2026-12-07', read: '3 min',
    body: [
      'Expensive data and unstable networks are daily life for many people. Your tools should cope.',
      '## Choose local-first tools',
      'day2day saves your habits, lists, spending and mood on your device first, then syncs when you are online. Nothing is lost if the network drops.',
      '## Plan while connected, work while offline',
      'Check your plan in the morning when you have signal, then follow it through the day. Lists and habits keep working without a connection.',
      '## Keep pages light',
      'Prefer simple pages without heavy video. day2day is lightweight, and the heavy visual effects calm down on slower devices and when you prefer reduced motion.',
    ],
  },
  {
    slug: 'a-simple-evening-reset',
    title: 'A 10-minute evening reset for a calmer tomorrow',
    description: 'Three small steps to close your day: check in with your mood, review what went well and pick tomorrow’s one thing.',
    date: '2026-12-08', read: '3 min',
    body: [
      'How you end the day shapes how you start the next one.',
      '## 1. Check in',
      'Rate your mood honestly, one to five. Notice what moved it up or down. Over a week, patterns appear.',
      '## 2. Name one win',
      'Write down one thing that went right, however small. This trains your attention toward what is working.',
      '## 3. Choose tomorrow’s one thing',
      'Pick the single task that would make tomorrow feel good. Write it down so your morning self does not have to decide.',
      'If your days feel heavy for a long time, talk to someone you trust or a professional. Tools help, but people matter most.',
    ],
  },
  {
    slug: 'gratitude-and-positivity-habits',
    title: 'Five small habits for a more positive mind',
    description: 'Simple daily habits to stay positive: gratitude, movement, connection, sleep and kindness.',
    date: '2026-12-09', read: '4 min',
    body: [
      'Positivity is not pretending everything is fine. It is practising where you look.',
      '## Gratitude',
      'Name three small good things each evening. Specific beats general: “the bus came on time”, not “life is good”.',
      '## Movement',
      'Twenty minutes of walking changes mood more than most people expect. Any kind of movement counts.',
      '## Connection',
      'Call someone you miss. Short, real contact beats scrolling.',
      '## Sleep',
      'A steady bedtime protects everything else. Dim screens for the last half hour.',
      '## Kindness',
      'Do one small kind thing a day. Leave a wish on the day2day wish wall for someone else’s day.',
    ],
  },

  {
    slug: 'build-a-daily-routine-that-sticks',
    title: 'How to build a daily routine that actually sticks',
    description: 'A practical, low-pressure way to build daily habits: start tiny, anchor to something you already do, and track streaks gently.',
    date: '2026-12-01', read: '4 min',
    body: [
      'Most routines fail because they are too big on day one. A routine that sticks is one you can do on your worst day.',
      '## Start absurdly small',
      'Pick one habit and shrink it until it feels almost silly: one glass of water, two minutes of stretching, one line in a notebook. Consistency beats intensity, because the goal at the start is identity, not output.',
      '## Anchor it to something you already do',
      'Attach the new habit to an existing one: after I brew coffee, I write my top three tasks. Anchors remove the need for willpower, since the old habit becomes the reminder.',
      '## Track the streak, forgive the miss',
      'Streaks motivate, but a single miss should never reset your confidence. Aim for never missing twice. A habit tracker such as the one in day2day shows your streak and quietly rolls over each morning so you can start fresh.',
      '## Review weekly',
      'Once a week, look at what worked. Keep what is easy, adjust what is hard, and only then add something new.',
    ],
  },
  {
    slug: 'plan-your-day-around-the-weather',
    title: 'Plan your day around the weather and daylight',
    description: 'Why matching your tasks to weather, air quality and daylight makes days feel easier, and how to do it in minutes.',
    date: '2026-12-05', read: '3 min',
    body: [
      'Your energy follows the sun more than the clock. Planning around daylight and weather turns a fixed to-do list into a day that fits.',
      '## Use the bright hours for the hard thing',
      'Schedule demanding or outdoor tasks while it is light and the air is good. Save admin, tidying and reading for gloomy or rainy windows.',
      '## Check air quality before you run',
      'On days with poor air quality, move exercise indoors. A quick look at the air index takes ten seconds and protects your lungs.',
      '## Let a planner do the juggling',
      'The My day page in day2day reads the weather, air and sunrise and sunset for your area, then suggests a plan that fits the conditions.',
    ],
  },
  {
    slug: 'talk-through-your-goals-with-ai',
    title: 'How to use an AI companion to think through your goals',
    description: 'Turn a vague wish like “I want to be successful” into a concrete plan by answering a few honest questions.',
    date: '2026-12-10', read: '4 min',
    body: [
      'Big wishes are hard to act on. A good conversation turns them into a small next step.',
      '## Define the word',
      'What does success look like for you in six months? Be specific: a number, a skill, a feeling. Vague goals produce vague days.',
      '## Name what you have already done',
      'List the actions you have taken so far, even small ones. This shows you the real starting line and what is already working.',
      '## Find the one blocker',
      'Most goals have one bottleneck: time, money, confidence or clarity. Name it and shrink the next step until it takes fifteen minutes.',
      '## Try it with Dayo',
      'Open Dayo, the genie in day2day, and say what you want. Dayo asks a few questions, then gives a short analysis and three steps. AI is a thinking partner, not a replacement for your own judgement.',
    ],
  },
];

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const cover = (slug: string) => `/blog/${slug}.svg`;

/** Per-post summary points and the day2day tool the post leads into. */
export const EXTRA: Record<string, { takeaways: string[]; tool: { label: string; href: string; text: string } }> = {
  'build-a-daily-routine-that-sticks': { takeaways: ['Start with one habit shrunk to two minutes', 'Anchor it to something you already do', 'Never miss twice, and review weekly'], tool: { label: 'Open Habits', href: '/today/', text: 'Track streaks that forgive a missed day.' } },
  'plan-your-day-around-the-weather': { takeaways: ['Hard or outdoor tasks belong in bright, clear hours', 'Check air quality before you exercise', 'Let a planner match the day to the conditions'], tool: { label: 'Open My day', href: '/today/', text: 'Live weather, air and sunlight for where you are.' } },
  'talk-through-your-goals-with-ai': { takeaways: ['Define success in a number, skill or feeling', 'List what you have already done', 'Name the one blocker and shrink the next step to 15 minutes'], tool: { label: 'Talk to Dayo', href: '/#join', text: 'A real conversation that ends with three clear steps.' } },
  'what-is-day2day': { takeaways: ['One free place for habits, focus, money, lists and mood', 'My day adapts to your weather, air and daylight', 'Dayo, the AI genie, helps you think things through'], tool: { label: 'Create a free account', href: '/#join', text: 'No card, calm, labelled ads. Takes under a minute.' } },
  'meet-dayo-your-daily-genie': { takeaways: ['Dayo turns vague wishes into small plans', 'It can check what is current online when you allow it', 'Only signed-in members chat, and Dayo never sees your coordinates'], tool: { label: 'Meet Dayo', href: '/#join', text: 'Sign in and say what you wish for.' } },
  'beat-procrastination-with-a-focus-timer': { takeaways: ['Promise yourself just 25 minutes', 'Write one specific task before you begin', 'Take the break seriously'], tool: { label: 'Start a focus block', href: '/today/', text: 'A simple timer with real breaks.' } },
  'budget-on-a-student-budget': { takeaways: ['Log every small spend for one week', 'Use a weekly cap, not a monthly one', 'Review on Sunday and change just one thing'], tool: { label: 'Open the money diary', href: '/today/', text: 'Type “spent 1500 on lunch” and it files itself.' } },
  'low-data-productivity-tips': { takeaways: ['Pick tools that save on your device first', 'Plan online, work offline', 'Prefer light pages over heavy ones'], tool: { label: 'Try day2day', href: '/today/', text: 'Works on patchy networks and low-end phones.' } },
  'a-simple-evening-reset': { takeaways: ['Check in with your mood honestly', 'Name one win', 'Choose tomorrow’s one thing'], tool: { label: 'Do tonight’s check-in', href: '/today/', text: 'Tap an orb and watch your week take shape.' } },
  'gratitude-and-positivity-habits': { takeaways: ['Gratitude works best when specific', 'Move, connect, sleep, be kind', 'Leave a wish for someone else today'], tool: { label: 'Visit the wish wall', href: '/#join', text: 'Leave a kind wish for another person’s day.' } },
};
