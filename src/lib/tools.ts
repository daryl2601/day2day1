export interface ToolDef {
  slug: string; name: string; short: string; icon: string; group: 'Say it right' | 'Food & home' | 'Kindness & joy' | 'Daily habits' | 'Daily fun' | 'Money & everyday' | 'Files & documents' | 'File tools';
  title: string; description: string; /** Another tool page that is the main version of this one; this page points search engines there. */ canonicalSlug?: string; intro: string[]; steps: string[]; tips: string[]; faq: { q: string; a: string }[];
}

import { NEW_TOOLS, NEW_MORE } from './tools2';
import { FILE_TOOLS, FILE_MORE } from './tools3';
import { NEW_FILE_TOOLS, NEW_FILE_MORE } from './tools4';
import { PDF_SUITE_TOOLS, PDF_SUITE_MORE } from './tools5';
export const GROUPS: ToolDef['group'][] = ['Say it right', 'Food & home', 'Kindness & joy', 'Daily habits', 'Daily fun', 'Money & everyday', 'Files & documents', 'File tools'];

const BASE_TOOLS: ToolDef[] = [
  {
    slug: 'habit-tracker', name: 'Daily Habit Tracker', short: 'Tick off daily goals and watch your streak grow.', icon: '✅', group: 'Daily habits',
    title: 'Free Daily Habit Tracker with Streaks (No Login)', description: 'A free online habit tracker that saves in your browser. Check off daily goals, grow your streak and build routines without an account.',
    intro: [
      'A habit tracker turns good intentions into something you can see. Every morning you open the page, tick the things you did, and your streak, the number of days in a row you showed up, grows by one. That small visible reward is the reason habit trackers work so well: you stop relying on motivation and start protecting a chain you do not want to break.',
      'This tracker is built to be friction-free. There is nothing to download and no account to create. Your habits and streaks are saved privately in your own browser, so when you come back tomorrow they are exactly where you left them. If you later create a free day2day account, the same data can sync across your devices.',
    ],
    steps: ['Pick one to three habits only. Starting small is the biggest predictor of success.', 'Make each habit tiny: two minutes of stretching, one glass of water, one page of reading.', 'Tick a habit the moment you finish it. Doing it right away makes the reward feel real.', 'Watch your streak. When it grows, you are building identity, not just output.', 'Review once a week. Keep what is easy, adjust what is hard, and only then add something new.'],
    tips: ['Attach a new habit to something you already do, such as after brushing your teeth or after your first cup of tea.', 'Never miss twice. One missed day is normal, two starts a new pattern.', 'Track the action, not the outcome. “Walked 10 minutes” is better than “lose weight”.', 'Use reminders at a time you will actually see them, like right before you leave home.', 'Celebrate small wins out loud. Your brain learns from the feeling that follows the habit.'],
    faq: [
      { q: 'Do I need an account to use the habit tracker?', a: 'No. Everything saves in your browser. An optional free account lets your streaks follow you to other devices.' },
      { q: 'What happens if I miss a day?', a: 'The streak resets, but your history of what you tried stays. Aim never to miss twice in a row.' },
      { q: 'How many habits should I track?', a: 'Start with one to three. Too many habits at once is the most common reason people quit.' },
      { q: 'Will clearing my browser delete my streak?', a: 'Clearing site data removes local data. Create a free account to keep a safe copy.' },
    ],
  },
  {
    slug: 'pomodoro-timer', name: 'Pomodoro Timer + Ambient Sound', short: '25/5 focus timer with rain, café and lo-fi sound.', icon: '⏱️', group: 'Daily habits',
    title: 'Free Pomodoro Timer with Rain, Café and Lo-fi Sounds', description: 'A clean 25/5 Pomodoro focus timer with optional rain, café and lo-fi ambient sounds. Free, no download, works in your browser.',
    intro: [
      'The Pomodoro technique splits work into short, focused sprints, traditionally 25 minutes of work followed by a 5 minute break. Because the end is always close, starting feels easy, and because breaks are built in, you avoid the exhaustion that comes from grinding for hours. It is one of the simplest and most reliable ways to beat procrastination.',
      'This timer runs entirely in your browser. Choose a focus length, press start, and optionally turn on a soft ambient sound: gentle rain, the murmur of a café, or a calm lo-fi pad. The sounds are generated live on your device, so there is nothing to download and they work even on a slow connection. A counter tracks how many focus sessions you complete today.',
    ],
    steps: ['Write down the one task you will work on. Be specific: “draft the first paragraph”, not “work on essay”.', 'Choose 25 minutes, or switch to 50 if you prefer longer blocks.', 'Pick a sound if it helps you concentrate, or leave it silent.', 'Press start and work on that one task only. Put your phone out of reach.', 'When the timer ends, take the break seriously: stand up, drink water, look outside. After four sessions, take a longer rest.'],
    tips: ['If a distraction pops into your head, write it on paper and return to the task.', 'Pair rain or café sounds with deep thinking, and use silence for writing that needs your inner voice.', 'Keep sessions realistic. Two good Pomodoros beat six distracted ones.', 'Do the hardest task in your first session while your energy is highest.', 'Do not skip breaks. Rest is what keeps the next session sharp.'],
    faq: [
      { q: 'Why 25 minutes?', a: 'It is long enough to make progress and short enough that starting feels easy. You can change it to suit you.' },
      { q: 'Do the sounds use my data?', a: 'No. The sounds are generated in your browser, so they use no data once the page has loaded.' },
      { q: 'Does the timer work if I switch tabs?', a: 'Yes. The countdown keeps running and the tab title shows the time left.' },
      { q: 'Is it free?', a: 'Yes, completely free with no sign-up.' },
    ],
  },
  {
    slug: 'invoice-generator', name: 'Invoice & Receipt Generator', short: 'Make a clean PDF invoice or receipt in a minute.', icon: '🧾', group: 'Money & everyday',
    title: 'Free Invoice and Receipt Generator (PDF, No Sign-up)', description: 'Create a professional invoice or receipt in your browser and save it as a PDF. Free for freelancers, vendors and small businesses. No sign-up.',
    intro: [
      'Freelancers, vendors and small business owners often need a quick, professional invoice or receipt, but full accounting software is slow, costs money and asks for an account. This generator does one job: you type your details, see a clean document update live, and save it as a PDF in seconds.',
      'Everything happens in your browser. Nothing you type is uploaded, and your last details are remembered on your device so repeat invoices take even less time. Choose your currency, add as many line items as you need, include tax or a discount, and add payment details and notes. Use the same tool to produce a receipt when a customer has paid.',
    ],
    steps: ['Choose Invoice or Receipt, and enter your business name and contact details.', 'Add your client’s name and an invoice number. Numbers like INV-001 make records easy to find.', 'List each item with a quantity and price. Totals and tax calculate automatically.', 'Add payment details and a short note, such as your bank account and due date.', 'Press Save as PDF. In the print window choose “Save as PDF” as the destination.'],
    tips: ['Always state the due date and what happens when payment is late.', 'Number invoices in order so you never lose track of one.', 'Add clear payment details so clients can pay you without asking.', 'Send the invoice as soon as the work is done. Faster invoices are paid faster.', 'Keep a copy of every invoice and receipt for your records.'],
    faq: [
      { q: 'Is my information uploaded anywhere?', a: 'No. The document is created in your browser and never sent to a server.' },
      { q: 'How do I get a PDF?', a: 'Press Save as PDF, then pick “Save as PDF” as the printer in the dialog that opens.' },
      { q: 'Can I use naira, dollars or pounds?', a: 'Yes. Pick from NGN, USD, GBP, EUR, CAD, GHS, KES and ZAR.' },
      { q: 'Is this a legal tax invoice?', a: 'It is a clear commercial document. Check your local tax rules for any required fields, such as tax numbers.' },
    ],
  },
  {
    slug: 'whatsapp-link-generator', name: 'WhatsApp Link Generator', short: 'Turn a number and message into a wa.me link.', icon: '💬', group: 'Money & everyday',
    title: 'Free WhatsApp Link Generator (wa.me Link with Message)', description: 'Create a wa.me WhatsApp link with a pre-filled message. Ideal for social media sellers and small businesses. Free, no sign-up.',
    intro: [
      'A WhatsApp link opens a chat with your number in one tap, and it can pre-fill a message so customers do not have to type. Put it in your Instagram bio, on a flyer, in a Facebook ad or in your email signature, and customers can reach you instantly. For social media sellers and small businesses, this removes the friction between interest and a sale.',
      'This generator builds a correct wa.me link from a country code, a phone number and an optional message. It handles formatting for you: it removes spaces, plus signs and leading zeros, and safely encodes your message. You can copy the link, test it, or share it straight away.',
    ],
    steps: ['Choose your country code. For Nigeria use +234.', 'Type your number without the leading zero, or paste it and let the tool clean it.', 'Write a friendly pre-filled message, for example “Hi, I’d like to order the blue dress.”', 'Copy the link or press Open to test it.', 'Paste the link into your bio, ads, stories or business cards.'],
    tips: ['Keep the pre-filled message short and specific to the product or page.', 'Use a different message for each product so you know what the customer wants.', 'Always test the link on your phone before you publish it.', 'Add a line like “Reply to this message to start” so customers know what to do.', 'Use a business WhatsApp number to keep customers separate from personal chats.'],
    faq: [
      { q: 'What is a wa.me link?', a: 'It is an official WhatsApp link format that opens a chat with a number, optionally with text already typed.' },
      { q: 'Do I include the plus sign or zero?', a: 'No. The tool removes them and builds the number in the right format.' },
      { q: 'Does the person need to save my number?', a: 'No. A wa.me link opens a chat without saving contacts.' },
      { q: 'Is it free?', a: 'Yes, free with no sign-up.' },
    ],
  },
  {
    slug: 'daily-word-game', name: 'Daily Word Challenge', short: 'One five-letter word a day. Share your score.', icon: '🔤', group: 'Daily fun',
    title: 'Daily Word Challenge: Guess the 5-Letter Word (Free)', description: 'A free daily five-letter word game. Six tries, a new word every midnight and a score you can share on WhatsApp or X.',
    intro: [
      'The Daily Word Challenge gives everyone the same five-letter word each day and six chances to guess it. After every guess, each letter turns green if it is in the right place, gold if the letter is in the word but in a different place, and dark if it is not in the word at all. Use those clues to narrow it down.',
      'A new word appears at midnight, your local time, and your streak of daily wins is saved in your browser. When you finish, press Share to copy a spoiler-free grid of colours you can paste into WhatsApp or X, so friends can see how you did without seeing the answer. It is quick, friendly and a gentle daily workout for your brain.',
    ],
    steps: ['Type any five-letter word and press Enter to make your first guess.', 'Read the colours: green means right letter, right place. Gold means right letter, wrong place. Dark means the letter is not in the word.', 'Use each clue to choose a better next guess. You have six tries.', 'When you finish, press Share to copy your colour grid.', 'Come back after midnight for the next word and keep your streak alive.'],
    tips: ['Start with a word that has common letters, such as “stare” or “audio”.', 'Use your second guess to test new letters rather than repeat old ones.', 'Watch for repeated letters. A word can use the same letter twice.', 'Think about common endings like -ED, -ER and -LY.', 'Play at the same time each day to build the habit.'],
    faq: [
      { q: 'When does the word change?', a: 'At midnight in your local time.' },
      { q: 'Can I play more than once a day?', a: 'The daily word is one per day, so come back tomorrow for a new one.' },
      { q: 'Is my streak saved?', a: 'Yes, in your browser. Clearing site data will reset it.' },
      { q: 'Does it accept any five letters?', a: 'Yes. The game accepts any five-letter combination, so use real words for the best clues.' },
    ],
  },
  {
    slug: 'daily-trivia', name: 'Daily Trivia Quiz', short: 'Five quick questions, refreshed every day.', icon: '🧠', group: 'Daily fun',
    title: 'Daily Trivia Quiz: 5 Questions, 60 Seconds (Free)', description: 'A free daily trivia quiz with five fresh questions. Beat the clock, get your score and share it with friends on WhatsApp or X.',
    intro: [
      'The Daily Trivia Quiz serves five new questions each day, drawn from general knowledge, science, geography and Africa. You have about a minute for each round of five, so it fits into a tea break, a bus ride or the quiet moment before work.',
      'When you finish, you get a score and a shareable result you can send to friends to see who knows more. Questions rotate daily, and your best score and streak are saved in your browser. It is a small, fun way to keep your mind sharp, and the answers include a short explanation so you learn something each time.',
    ],
    steps: ['Press Start to begin today’s five questions.', 'Read each question and pick one of the four answers before the timer ends.', 'See whether you were right, plus a short explanation.', 'Get your total score out of five at the end.', 'Press Share to challenge a friend, then come back tomorrow for new questions.'],
    tips: ['Read all four options before choosing, even if the first looks right.', 'Use elimination. Removing two clearly wrong answers doubles your odds.', 'Do not rush the explanation. It helps you remember the fact.', 'Try to beat your own score instead of only comparing with others.', 'Play with friends or family and compare scores at the end of the day.'],
    faq: [
      { q: 'How often do the questions change?', a: 'Every day at midnight local time.' },
      { q: 'Is there a time limit?', a: 'Yes, a gentle 60-second timer per round keeps it quick.' },
      { q: 'Are my scores saved?', a: 'Yes, in your browser on your device.' },
      { q: 'Can I share my score?', a: 'Yes. Press Share to copy a message for WhatsApp or X.' },
    ],
  },
  {
    slug: 'spin-the-wheel', name: 'Spin the Wheel & Giveaway Picker', short: 'Decide what to eat or pick a random winner.', icon: '🎡', group: 'Daily fun',
    title: 'Spin the Wheel: Decision Maker and Random Giveaway Winner Picker', description: 'A free spin-the-wheel decision maker and random winner picker. Choose what to eat, who goes first, or pick giveaway winners fairly.',
    intro: [
      'Everyday choices drain energy: what to eat, where to go, who pays, who goes first. A spinning wheel makes the choice fun and removes the argument. Type your options, spin, and let chance decide. It works for meals, chores, games, study topics and anything else where you honestly do not mind which option wins.',
      'The same tool works as a random winner picker for giveaways. Paste a list of names or usernames, choose how many winners you need, and the tool draws them fairly, with no repeats. Screenshot or copy the result to show your followers that the draw was random and transparent.',
    ],
    steps: ['Type your options, one per line, or load a ready-made list like “What should I eat?”.', 'Press Spin and watch the wheel slow to a stop on a winner.', 'For a giveaway, switch to Picker mode and paste all the names.', 'Set the number of winners and press Draw.', 'Copy or share the result so everyone can see the outcome.'],
    tips: ['Remove options you would genuinely hate so you are happy with any result.', 'For giveaways, announce the rules and the time of the draw first.', 'Record your screen while drawing to prove the result is fair.', 'Use the wheel for tie-breakers when friends cannot agree.', 'Keep lists short on the wheel, since too many slices become hard to read.'],
    faq: [
      { q: 'Is the result truly random?', a: 'Yes. It uses your browser’s secure random number generator.' },
      { q: 'Can I draw several winners?', a: 'Yes. Picker mode draws as many unique winners as you choose.' },
      { q: 'Are my lists uploaded?', a: 'No. Everything runs on your device.' },
      { q: 'Can I save my options?', a: 'Yes, your last list is remembered in your browser.' },
    ],
  },
  {
    slug: 'savings-goal-calculator', name: 'Savings & Relocation Goal Calculator', short: 'See what to save weekly to hit your target.', icon: '🎯', group: 'Money & everyday',
    title: 'Savings Goal & Japa Relocation Calculator (NGN, USD, GBP, CAD)', description: 'Plan how much to save weekly or monthly to reach a goal in NGN, USD, GBP or CAD. Great for relocation, school fees, rent or emergencies.',
    intro: [
      'A big goal feels impossible until you break it into weekly and monthly amounts. Whether you are saving for relocation, school fees, rent, a laptop or an emergency fund, the key question is simple: how much do I need to set aside each week to get there by my date?',
      'This calculator answers it instantly. Enter your target amount, what you have already saved and how many months you have, and it shows the weekly and monthly amounts needed. You can add an optional yearly return rate to see the effect of saving in an account that earns interest, and compare your plan against what you can actually afford. Choose NGN, USD, GBP or CAD.',
    ],
    steps: ['Pick your currency and enter the total target amount.', 'Add how much you have already saved.', 'Set the number of months until you need the money.', 'Optionally add an expected yearly return if your savings earn interest.', 'Read the weekly and monthly amounts, then copy or share your plan.'],
    tips: ['Add a buffer of 10 to 15 percent for fees, exchange rates and surprises.', 'Automate your savings on payday so you save before you spend.', 'If the weekly number is too high, lengthen the timeline before lowering the goal.', 'Keep emergency savings separate from your goal savings.', 'Review the plan monthly and adjust to your real income.'],
    faq: [
      { q: 'Are the results financial advice?', a: 'No. It is a planning tool. Interest rates and exchange rates change, so treat results as estimates.' },
      { q: 'Does it convert currencies?', a: 'No. Enter the target in the currency you will save in. Exchange rates change daily.' },
      { q: 'Can I include interest?', a: 'Yes. Enter an expected yearly rate, or leave it at zero for plain saving.' },
      { q: 'Is my data stored?', a: 'Only on your device, in your browser.' },
    ],
  },
  {
    slug: 'split-bill-calculator', name: 'Split-Bill & Group Expense Calculator', short: 'Split dinner, fuel or trips fairly in seconds.', icon: '🍽️', group: 'Money & everyday',
    title: 'Split Bill Calculator: Share Dinner, Fuel and Trip Costs', description: 'A free split-bill and group expense calculator. Divide a bill equally or by person, add tip and tax, and see exactly who owes what.',
    intro: [
      'Splitting a bill sounds easy until someone only had a drink, another ordered the expensive dish and a tip needs adding. This calculator handles both the simple case and the awkward one, so nobody overpays and nobody has to do mental maths at the table.',
      'Enter the number of people and the bill total for an equal split, or switch to the itemised mode, where you add each person and what they had. Add a tip, service charge or tax and it is shared in proportion. At the end you get a clear amount per person that you can copy and send to the group chat. It also works for fuel on a road trip, group gifts, rent and shared groceries.',
    ],
    steps: ['Choose Equal split or By person.', 'Enter the bill total, or add each person’s items.', 'Add a tip or service charge percentage if it applies.', 'Check the amount each person owes.', 'Copy the summary and send it to your group chat.'],
    tips: ['Agree how to split before the food arrives to avoid awkwardness later.', 'For shared dishes, divide them equally and itemise only the personal ones.', 'Round up slightly so the total always covers the bill.', 'Settle the same day, since small debts are easier to forget than to repay.', 'For trips, track everything in one place and settle once at the end.'],
    faq: [
      { q: 'Can I split unevenly?', a: 'Yes. Use By person mode and add each person’s items.' },
      { q: 'How is tip shared?', a: 'In proportion to what each person spent in By person mode, and equally in Equal mode.' },
      { q: 'Does it work with any currency?', a: 'Yes, it just does the maths. Use any currency.' },
      { q: 'Is anything saved?', a: 'No personal data is uploaded. Your last entries stay on your device.' },
    ],
  },
  {
    slug: 'data-usage-estimator', name: 'Mobile Data & File Size Estimator', short: 'How long will your data bundle last?', icon: '📶', group: 'Money & everyday',
    title: 'Mobile Data Bundle Calculator: How Long Will My Data Last?', description: 'Estimate how long your mobile data bundle lasts based on streaming, calls and browsing, and how long a download takes. Free and instant.',
    intro: [
      'Mobile data is expensive, and nothing is worse than a bundle that disappears before the month ends. This estimator shows how long your bundle will last based on how you actually use the internet: hours of video, music, video calls, social media and browsing each day.',
      'Enter the size of your bundle, then add your daily hours for each activity. The tool uses typical data rates, for example standard-definition video, HD video, voice calls and WhatsApp, to estimate your daily use and the number of days your bundle will last. A second calculator estimates how long a file download will take at a given speed. Use the results to choose a bundle size, cut hidden data use or plan a heavy download for Wi-Fi.',
    ],
    steps: ['Enter your bundle size in GB or MB.', 'Set the average daily hours for each activity you do.', 'Read the estimated data use per day and how many days the bundle will last.', 'Try lowering video quality to see how many extra days you gain.', 'Use the download calculator to see how long a large file takes at your speed.'],
    tips: ['Lower video quality to standard definition to cut streaming data by more than half.', 'Turn off auto-play for videos on social media apps.', 'Download music and videos on Wi-Fi to watch later.', 'Disable background data for apps you rarely use.', 'Check your usage weekly so a bundle never surprises you.'],
    faq: [
      { q: 'Are the numbers exact?', a: 'They are estimates based on typical rates. Real use varies by app and quality.' },
      { q: 'Which uses the most data?', a: 'Video streaming, especially HD and 4K, uses far more than music, browsing or messaging.' },
      { q: 'How do I save data?', a: 'Lower video quality, use Wi-Fi for big downloads and turn off auto-play.' },
      { q: 'Is anything uploaded?', a: 'No. Everything is calculated on your device.' },
    ],
  },
];

export const TOOLS: ToolDef[] = [...NEW_TOOLS, ...FILE_TOOLS, ...PDF_SUITE_TOOLS, ...NEW_FILE_TOOLS, ...BASE_TOOLS];

export const bySlug = (s: string) => TOOLS.find((t) => t.slug === s);
export const wordCount = (t: ToolDef) => [...t.intro, ...t.steps, ...t.tips, ...t.faq.flatMap((f) => [f.q, f.a]), ...(MORE[t.slug]?.p ?? [])].join(' ').split(/\s+/).length;

/** Extra guide copy so every tool page carries a full, useful explanation (400+ words in total). */
export const MORE: Record<string, { h: string; p: string[] }> = {
  ...NEW_MORE,
  ...FILE_MORE,
  ...NEW_FILE_MORE,
  ...PDF_SUITE_MORE,
  'habit-tracker': { h: 'Why streaks work', p: ['Psychologists call it the goal-gradient effect: the closer we feel to a goal, the harder we try. A streak counter makes progress visible every single day, which keeps motivation alive long after the first week of enthusiasm has faded.', 'A tracker also gives you honest data. After a month you can see which habits you actually keep, at which time of day, and on which days you tend to slip. That is far more useful than guessing, and it lets you design a routine around your real life instead of an ideal one.'] },
  'pomodoro-timer': { h: 'Who the Pomodoro method suits', p: ['Students use it to revise without burning out. Developers and designers use it to protect deep work from messages and meetings. Writers use it to get words on the page. Anyone who finds big tasks intimidating can use it to start, because committing to only 25 minutes feels almost too easy to refuse.', 'The method also trains attention. Each session is a small rehearsal in doing one thing at a time, and over weeks that rehearsal makes it easier to focus even outside the timer.'] },
  'invoice-generator': { h: 'Invoice or receipt: which one do you need?', p: ['An invoice asks for payment. It lists what you delivered, the amount due and when you expect to be paid. A receipt confirms payment. It shows what was paid, when and how, and gives your customer proof of purchase. Many small businesses need both, and getting them right builds trust and helps with record keeping and tax time.', 'Clear documents also help you get paid faster. Clients are more likely to pay promptly when the amount, due date and payment method are obvious, and when the invoice looks professional and arrives straight after the work is done.'] },
  'whatsapp-link-generator': { h: 'Where to use your WhatsApp link', p: ['Put it in your Instagram and TikTok bio, in the link area of your Facebook page, on printed flyers and business cards as a short link, in your email signature and in the description of every product post. Anywhere a customer might think “I would like to ask something” is a good place for a one-tap link.', 'Because the message is pre-filled, you also learn where each customer came from. Use a different opening line for each channel, such as “Hi, I saw your Instagram post”, and your first reply can be more personal.'] },
  'daily-word-game': { h: 'Why a daily puzzle is good for you', p: ['Short word puzzles exercise vocabulary, pattern recognition and working memory in just a few minutes. Because everyone plays the same word, they are also social: comparing grids with friends turns a solo puzzle into a shared daily ritual.', 'The one-a-day format is a feature, not a limit. It gives you something to look forward to, ends before it becomes a time sink, and leaves you wanting to return tomorrow.', 'If you get stuck, think about letter patterns instead of whole words. Common pairs like TH, CH, SH, ST and ER appear constantly, and vowels are usually spread out. Elimination is your best friend: every dark letter removes dozens of possible answers.'] },
  'daily-trivia': { h: 'Learning in small daily doses', p: ['Research on spaced learning shows that short, regular exposure beats long cramming sessions. Five questions a day add up to more than 1,800 facts in a year, and the explanations help each one stick.', 'Trivia is also a great conversation starter. A surprising fact from today’s quiz can be shared at lunch, in a group chat or with the family, which makes learning social and memorable.', 'Questions are written to be fair for a worldwide audience, with a healthy mix of Africa and the wider world, science and nature, history, language and everyday life. If a question surprises you, treat it as a free lesson rather than a failure, and try again tomorrow.'] },
  'spin-the-wheel': { h: 'Fair draws and fewer arguments', p: ['Decision fatigue is real: the more small choices you make, the worse your later decisions become. Handing low-stakes choices to a wheel saves your attention for the choices that matter.', 'For giveaways, trust matters more than anything. A visible, random draw that you can record or screenshot shows entrants that the process was fair, which protects your reputation and keeps your community happy.', 'Popular uses include choosing a restaurant, picking who presents first in class, assigning chores, selecting a movie for family night, choosing a workout, drawing raffle tickets and deciding which task to tackle first. Anything that is a fair toss-up is a good job for the wheel.'] },
  'savings-goal-calculator': { h: 'Turning a big number into a small habit', p: ['A target like “relocation fund” is just a large number until it is divided by time. Once you see that the goal needs a figure you can afford each week, it becomes a habit rather than a dream. Automating that amount on payday makes it nearly effortless.', 'Remember that costs beyond the headline price, such as application fees, flights, deposits, insurance and the first month of living expenses, can add up. Build them into your target so that you are never caught short.', 'If your result looks too big, do not give up. Extend the deadline, raise your income with a side project, cut one recurring cost, or split the goal into stages. A smaller plan you actually follow beats a perfect plan that you abandon after two weeks.'] },
  'split-bill-calculator': { h: 'Keeping the peace with money', p: ['Money awkwardness damages friendships far more than the amounts involved. Agreeing a clear method, equal or itemised, before the bill arrives removes the tension, and sending a precise breakdown afterwards avoids the long chat thread of “who owes what”.', 'The same approach works for shared households, group gifts, road trips and events. A single clear summary that everyone can see keeps things transparent and fair.', 'Tip customs differ around the world. In some places service is included, in others ten to fifteen percent is normal. Leave the tip at zero if it is already on the bill, and remember that rounding up kindly is always appreciated by the people who served you.'] },
  'data-usage-estimator': { h: 'Spending less on data', p: ['Most people do not know where their data goes. Video is almost always the biggest consumer, followed by video calls, then social media with auto-playing clips. Knowing the numbers lets you make small changes with big effects, such as streaming in standard quality or downloading on Wi-Fi.', 'It also helps you choose the right bundle. If your real daily use is 400 MB, a 3 GB weekly bundle may be more than enough, while a heavy streamer may be better off with a larger monthly plan.', 'As a rough guide, standard-definition video uses about 0.7 GB per hour, HD about 1.5 to 3 GB, a video call 0.5 to 1 GB, music streaming 0.1 GB, and browsing or social media 0.1 to 0.3 GB per hour, though real numbers depend on the app and network.'] },
};

/** Tools grouped by the need in someone's life. Order inside a group is best first (search demand, then completion). */
export const LIFE = ['Plan my day', 'Money', 'Work', 'File tools', 'Home', 'Fun', 'Learn'] as const;
export type Life = (typeof LIFE)[number];
const LIFE_MAP: Record<string, [Life, number]> = {
  'habit-tracker': ['Plan my day', 1], 'pomodoro-timer': ['Plan my day', 2], 'gratitude-jar': ['Plan my day', 3], 'kind-act-of-the-day': ['Plan my day', 4],
  'savings-goal-calculator': ['Money', 1], 'split-bill-calculator': ['Money', 2], 'market-list-budget': ['Money', 3],
  'qr-code-generator': ['Work', 1], 'word-counter': ['Work', 2], 'invoice-generator': ['Work', 3], 'cv-line-booster': ['Work', 4], 'whatsapp-link-generator': ['Work', 5],
  'compress-pdf': ['File tools', 0.1], 'compress-pdf-to-200kb': ['File tools', 0.2], 'compress-pdf-to-100kb': ['File tools', 0.3], 'compress-pdf-to-1mb': ['File tools', 0.4], 'split-pdf': ['File tools', 0.6], 'sign-pdf': ['File tools', 0.7], 'pdf-to-jpg': ['File tools', 0.8],
  'image-to-pdf': ['File tools', 1], 'image-compressor': ['File tools', 2], 'compress-image-to-100kb': ['File tools', 3], 'compress-image-to-200kb': ['File tools', 4], 'compress-image-to-50kb': ['File tools', 5], 'compress-image-to-20kb': ['File tools', 6], 'heic-to-jpg': ['File tools', 7], 'webp-to-jpg': ['File tools', 8], 'webp-to-png': ['File tools', 9], 'merge-pdf': ['File tools', 10], 'compress-pdf-under-1mb': ['File tools', 11], 'compress-pdf-under-2mb': ['File tools', 12], 'passport-photo-resizer': ['File tools', 13],
  'whats-for-dinner': ['Home', 1], 'house-chore-rota': ['Home', 2], 'data-usage-estimator': ['Home', 3],
  'daily-word-game': ['Fun', 1], 'spin-the-wheel': ['Fun', 2], 'kind-note-card': ['Fun', 3],
  'daily-trivia': ['Learn', 1], 'say-it-right': ['Learn', 2],
};
export const lifeNeed = (slug: string): Life => LIFE_MAP[slug]?.[0] ?? 'Fun';
export const toolsFor = (g: Life) => TOOLS.filter((t) => lifeNeed(t.slug) === g).sort((a, b) => (LIFE_MAP[a.slug]?.[1] ?? 99) - (LIFE_MAP[b.slug]?.[1] ?? 99));
