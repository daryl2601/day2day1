import type { ToolDef } from './tools';

export const NEW_TOOLS: ToolDef[] = [
  {
    slug: 'say-it-right', name: 'Say It Right: Message Helper', short: 'Ready words for awkward messages, even Pidgin.', icon: '✍️', group: 'Say it right',
    title: 'Free Message Helper: Ask for Money Back, Say No, Apologise (Pidgin Too)', description: 'Find the right words for awkward messages: asking for your money back, saying no politely, apologising, following up on a job. Free, with a Pidgin option and one-tap WhatsApp.',
    intro: [
      'Some messages are hard to write, not because we do not know what we want to say, but because we are afraid of how it will land. Asking a friend for money you lent, turning down a request from an elder, chasing a client who has gone quiet, or saying sorry without making excuses: these moments cost people sleep. This tool gives you the words so you can say the thing and keep the relationship.',
      'Pick what you need to say, fill in two or three details, and choose a tone: polite, warm, firm, or friendly Pidgin. You instantly get a main message plus three other ways to say it, ready to copy or send on WhatsApp. Everything is built into the page, so it works without an account and even on a weak connection. If you are signed in, Dayo can also write a fresh version in your own situation.',
    ],
    steps: ['Choose the situation that matches what you need to say.', 'Fill in the name, amount, date or reason. Leave out what you do not want to include.', 'Pick the tone that fits your relationship with the person.', 'Read the main message, then the other versions, and choose the one that sounds like you.', 'Copy it or tap Send on WhatsApp. Change any word that does not feel natural.'],
    tips: ['Be clear about the ask. A kind message with a vague request still gets ignored.', 'Give a date. “By Friday” gets answered far more often than “soon”.', 'Use the warm tone for friends and family, firm for repeat delays, and polite for anyone you do not know well.', 'Send money reminders in writing and keep the screenshot. It protects both of you.'],
    faq: [
      { q: 'Is it free?', a: 'Yes. The templates are free for everyone, with no sign-up. Dayo’s custom wording needs a free account.' },
      { q: 'Is my message stored anywhere?', a: 'No. Templates are built in your browser. If you ask Dayo, only the short details you typed are used to write the reply.' },
      { q: 'Will the Pidgin version sound natural?', a: 'It is friendly, light Pidgin that most Nigerians understand. Adjust any word to match how you speak.' },
      { q: 'Can I use it for work messages?', a: 'Yes. The job follow-up, client payment reminder and extension request are designed for work.' },
    ],
  },
  {
    slug: 'cv-line-booster', name: 'CV Line Booster', short: 'Turn a weak CV bullet into a strong one.', icon: '📄', group: 'Say it right',
    title: 'Free CV Bullet Point Checker and Booster', description: 'Check any CV line for strength and rebuild it with a strong action word and a real result. Free, private, with optional AI rewrites.',
    intro: [
      'Recruiters spend only seconds on each CV, so every line has to earn its place. The most common mistake is describing duties instead of results. “Responsible for customer complaints” tells them what your job title already says. “Resolved 40 customer complaints a day and cut repeat complaints by 30%” tells them what you can do for them.',
      'Paste one line from your CV and this tool scores it for the things hiring managers look for: a strong opening verb, a number, a sensible length and a visible result. It tells you exactly what to fix. If you are stuck, use the builder to assemble a new line from four small pieces. Your text stays in your browser, and signed-in users can also ask Dayo for rewrites.',
    ],
    steps: ['Paste one bullet point from your CV into the box.', 'Read the score and the notes under it.', 'Apply the suggested fix, or use the builder to rebuild the line.', 'Add a real number: how many, how much, how often, or how fast.', 'Copy the finished line back into your CV and repeat for the next bullet.'],
    tips: ['Start every line with a different past-tense action verb.', 'Use honest estimates, such as “about 40”, if you do not know exact figures.', 'Keep each line to one idea and one result.', 'Put your strongest lines first on the page, because the top third gets read the most.'],
    faq: [
      { q: 'Does a high score guarantee an interview?', a: 'No. It means the line follows what recruiters usually want. The job match and your experience matter most.' },
      { q: 'What if I have no numbers?', a: 'Use an honest estimate, or describe scale instead: a team size, a weekly frequency, or the number of customers.' },
      { q: 'Is my CV uploaded?', a: 'No. The scoring runs in your browser. Only if you press the Dayo button is the single line you typed sent to write a rewrite.' },
      { q: 'Should I write in first person?', a: 'No. CV lines skip “I” and begin straight with the action, such as “Led” or “Built”.' },
    ],
  },
  {
    slug: 'whats-for-dinner', name: 'What’s for Dinner?', short: 'Tap what you have. Get dishes you can cook now.', icon: '🍲', group: 'Food & home',
    title: 'What’s for Dinner? Find Nigerian Meals from What You Have', description: 'Tap the ingredients at home and get dishes you can cook now, with the missing items and simple steps. Jollof, egusi, moi moi, beans and more. Free.',
    intro: [
      'The hardest question at 5pm is “what are we eating?”. You open the cupboard, see a bit of rice, some tomatoes and two eggs, and nothing comes to mind. This tool answers that question in seconds by working backwards from what you already have, so you waste less food and spend less money.',
      'Tap the ingredients you have, pick a rough budget level, and see dishes ranked by how much of the recipe you can already make. For each one you see what is missing and short, clear steps, from classic jollof and egusi to quick meals like Indomie and eggs or dodo and egg. Every dish is built into the page, so it is fast, free and works on a weak connection.',
    ],
    steps: ['Tap every ingredient you have at home.', 'Choose a budget level: light, normal or special.', 'Browse the suggestions. The top ones need the fewest extra items.', 'Open a dish to see the steps and what you are missing.', 'Press Surprise me if you cannot decide, and cook what comes up.'],
    tips: ['Cook once and eat twice: stews and beans keep well in a flask or fridge.', 'Buy the one missing item instead of a new meal worth of ingredients.', 'Keep a small pantry of oil, onion, pepper and seasoning so most dishes are possible.', 'Cook in batches on a power day if light is unreliable.'],
    faq: [
      { q: 'Are the costs exact?', a: 'No. They are rough guides because prices change by market and season. Use them to compare dishes, not to budget to the naira.' },
      { q: 'Can I add my own ingredient?', a: 'Not yet. If something is missing, ask Dayo for an idea, and tell us on the contact page.' },
      { q: 'Is it only for Nigerian food?', a: 'The built-in dishes lean Nigerian, plus easy meals like pancakes and egg sandwiches that work anywhere.' },
      { q: 'Does it work offline?', a: 'Once the page has loaded, the dish matching works without data.' },
    ],
  },
  {
    slug: 'market-list-budget', name: 'Market List & Budget', short: 'Plan the market run and stay inside your budget.', icon: '🧺', group: 'Food & home',
    title: 'Free Market List and Grocery Budget Planner (Naira)', description: 'Build your market list, enter prices, and watch your budget in real time. See the cost per person per day. Saved on your device. Free.',
    intro: [
      'Most overspending at the market happens because the total is invisible until you pay. This planner makes it visible. You set a budget, add the things you need with quantities and the prices you expect, and the page shows how much is left as you go, so you can swap or skip things before you leave home.',
      'It also shows the cost per person per day, which is the number that tells you whether your food budget is realistic for your household. Tick items off while you shop, clear what you have bought, and share the list on WhatsApp with whoever is going to the market for you. The list is saved on your phone, so it is there when you come back.',
    ],
    steps: ['Enter your budget, the number of people and how many days it must last.', 'Add items with the quick buttons or type your own.', 'Set the quantity and the price of each item. Use the last price you paid if you are unsure.', 'Watch the “left to spend” total and adjust before you go.', 'At the market, tick each item as you buy it, then clear the bought items.'],
    tips: ['Add a little extra for the price changes you cannot predict, about 10%.', 'List staples first: rice, beans, oil and garri, then fresh items.', 'Share the list with the person who will buy so nothing is forgotten.', 'Compare cost per person per day week to week to catch rising prices early.'],
    faq: [
      { q: 'Does it know market prices?', a: 'No. You enter prices, so the numbers are always accurate for your market.' },
      { q: 'Where is my list saved?', a: 'On your device. Sign in for a free account if you want it on other devices too.' },
      { q: 'Can I use other currencies?', a: 'Yes. The symbol is saved with your list, so you can change it if you need to.' },
      { q: 'Can several people use one list?', a: 'Use the share button to send it by WhatsApp. Everyone sees the same list in the message.' },
    ],
  },
  {
    slug: 'house-chore-rota', name: 'House Chore Rota', short: 'A fair weekly rota for a shared house or family.', icon: '🧹', group: 'Food & home',
    title: 'Free House Chore Rota Generator for Roommates and Families', description: 'Make a fair weekly chore rota for housemates, siblings or a family. Chores rotate so no one is stuck. Free, shareable as text.',
    intro: [
      'Shared homes run on small jobs that nobody wants to do: dishes, bins, bathrooms, sweeping. When they are not shared fairly, resentment grows faster than dust. A visible rota removes the argument because the schedule decides, not the loudest person in the house.',
      'Enter who lives in the house and the chores that need doing. The tool builds a rotating timetable so that every person takes every chore in turn, and tells you how many jobs each person ends up with over the weeks you choose. Shuffle who starts to keep it fair, then share the rota in your house group chat so everyone sees it.',
    ],
    steps: ['Type the names of everyone who shares the house, separated by commas.', 'List the chores, one per line.', 'Choose how many weeks to plan.', 'Press Shuffle if you want a different starting order.', 'Copy or share the rota into your house chat and agree on swap rules.'],
    tips: ['Agree on what “done” means for each chore, such as a clean sink, not just washed plates.', 'Allow swaps, but write them down in the chat.', 'Give younger members lighter chores and rotate the heavier ones among adults.', 'Review the rota after a month and change what is not working.'],
    faq: [
      { q: 'What if there are more chores than people?', a: 'Some people will take two chores in a week. The rota still rotates, so it evens out over time.' },
      { q: 'Can I use it for a family with children?', a: 'Yes. Add the children’s names and age-appropriate chores like setting the table or watering plants.' },
      { q: 'Is the rota saved?', a: 'It is saved on your device so it is there when you return.' },
      { q: 'How do I send it?', a: 'Use Share to send it by WhatsApp, or Image card to post a picture of it.' },
    ],
  },
  {
    slug: 'kind-act-of-the-day', name: 'Kind Act of the Day', short: 'One small kind thing a day. Grow a streak.', icon: '💛', group: 'Kindness & joy',
    title: 'Daily Random Act of Kindness Ideas with a Streak Tracker', description: 'Get one simple act of kindness to do today, mark it done and grow a kindness streak. Free, no sign-up, saved on your device.',
    intro: [
      'Kindness is a habit, and like any habit it grows when it is small and regular. Research on well-being keeps finding the same thing: people who do small kind things for others report feeling happier themselves. The hard part is not caring, it is remembering to act and knowing what to do.',
      'Each day this page offers one simple act of kindness, such as texting someone you have not spoken to in a while, thanking a person who serves you, or sharing a job lead. Do it, tap “I did it”, and your kindness streak grows. If today’s idea does not fit your day, ask for another. Your streak and log stay on your device, and you can share the day’s act to encourage a friend to try it too.',
    ],
    steps: ['Open the page and read today’s act.', 'Do it at any point during your day. It usually takes a few minutes.', 'Tap “I did it” to record it and grow your streak.', 'Ask for another idea if the first does not suit you today.', 'Share it with a friend and do it together.'],
    tips: ['Do the act early, before the day gets busy.', 'Keep it genuine and small. A sincere message beats a big gesture you resent.', 'Do not post about it for praise. Quiet kindness counts as much.', 'Tie it to a routine, such as doing it with your morning tea.'],
    faq: [
      { q: 'Is a new idea shown every day?', a: 'Yes. The idea changes daily, and you can ask for up to three alternatives for the same day.' },
      { q: 'What if I miss a day?', a: 'Your streak restarts, but your total count and kindness log stay. Just begin again.' },
      { q: 'Do I need an account?', a: 'No. Everything saves in your browser.' },
      { q: 'Can I suggest an act?', a: 'Yes, send ideas on the contact page and we may add them.' },
    ],
  },
  {
    slug: 'kind-note-card', name: 'Kind Note Card', short: 'Make a lovely shareable card for someone you care about.', icon: '💌', group: 'Kindness & joy',
    title: 'Free Kind Note Card Maker for WhatsApp and Instagram Stories', description: 'Write a heartfelt note for thank-you, encouragement, birthday or apology and turn it into a beautiful picture card. Free, no sign-up.',
    intro: [
      'A short, sincere message can change someone’s week. Most of us mean to send one and then do not, because we are not sure what to say or it feels awkward. This tool takes away that friction. Choose the occasion, add a name, pick a message you like, and the page turns it into a beautiful card you can send on WhatsApp or post to your story.',
      'Every occasion has several ready-to-edit messages, for thank you, encouragement, birthday, I miss you, congratulations, sorry, and just because. Change any words so it sounds like you. Pick a colour style, preview the card live, and save or share the picture. If you are signed in, Dayo can suggest fresh wording. Nothing is uploaded, because the card is drawn in your browser.',
    ],
    steps: ['Choose the occasion for your note.', 'Type who it is for and, if you like, your own name.', 'Edit the message until it sounds like you.', 'Pick a card style and check the live preview.', 'Save the image or share it straight to WhatsApp or your story.'],
    tips: ['Mention one specific thing. “Thank you for staying up with me on exam night” lands better than a general thank you.', 'Keep it short. Three or four sentences is plenty.', 'Send it at the start of the day, so it lifts their whole day.', 'Send one to someone who rarely gets thanked: a teacher, a driver, a neighbour.'],
    faq: [
      { q: 'Is the card uploaded anywhere?', a: 'No. It is drawn in your browser and goes only where you send it.' },
      { q: 'Can I use it for a business?', a: 'Yes, for thank-you notes to customers. The small day2day line at the bottom stays on the card.' },
      { q: 'What size is the picture?', a: 'A tall 4:5 picture that fits WhatsApp status and Instagram stories.' },
      { q: 'Can I write my own message?', a: 'Yes. Type or edit anything in the message box.' },
    ],
  },
  {
    slug: 'gratitude-jar', name: 'Gratitude Jar', short: 'Drop in good things. Shake it on a hard day.', icon: '🫙', group: 'Kindness & joy',
    title: 'Free Online Gratitude Jar: Save Good Moments and Revisit Them', description: 'Write down one good thing a day and drop it in your jar. On a hard day, shake the jar and read a memory from before. Free, private, no sign-up.',
    intro: [
      'On hard days our minds are very good at remembering what went wrong and very bad at remembering what went right. A gratitude jar fixes that by storing the good moments while you still remember them, so you can read them when you cannot. It is one of the simplest and best-supported well-being habits, and it takes less than a minute a day.',
      'Type one thing you are grateful for, from a small joy like hot water to a big win, and it drops into your jar as a coloured note. When you are low, press the button to shake the jar and pull out a note from an earlier day. You will often be surprised by what past you was grateful for. Your notes are private and saved on your device, and they sync to your account if you sign in.',
    ],
    steps: ['Think of one good thing from today, big or small.', 'Type it in the box and drop it in the jar.', 'Do this daily, ideally at the same time, such as before bed.', 'On a hard day, press Shake and pull one out.', 'Read it slowly, and add a new one for today.'],
    tips: ['Be specific. “My sister called to check on me” beats “family”.', 'Add why it mattered to you in a few words.', 'Include small things. They add up.', 'Read a few notes together with someone you love on special days, like New Year.'],
    faq: [
      { q: 'Who can see my notes?', a: 'Only you. They are saved on your device, and in your private account if you sign in.' },
      { q: 'How many notes can I add?', a: 'As many as you like. The jar picture shows the most recent ones.' },
      { q: 'What if I forget a day?', a: 'Nothing is lost. Add a note whenever you remember.' },
      { q: 'Can I delete a note?', a: 'Yes. Open the list of all notes and remove any you like.' },
    ],
  },
];

export const NEW_MORE: Record<string, { h: string; p: string[] }> = {
  'say-it-right': { h: 'How to keep a relationship while asking for what you need', p: ['People rarely mind a clear, kind request. What hurts is silence, hints and resentment that builds up. A good message is specific, short and respectful: it says what you need, by when, and why it matters, without attacking the person. When you write with that structure, even a firm message feels fair.', 'Tone is a choice. With a close friend, warm wording protects the friendship. With a client who keeps delaying, firm wording protects your income. And when you have made a mistake, a straight apology with no excuses is the fastest way to rebuild trust. This helper shows all four tones side by side so you can compare how each one sounds before you decide.'] },
  'cv-line-booster': { h: 'What a strong CV line looks like', p: ['Strong lines follow a simple formula: action verb, what you did, and the result. “Organised weekly stock counts for a 3-person team, reducing missing items by 25%” has all three. Notice that it is short, specific and shows impact. Weak lines usually miss the result or hide behind phrases like “responsible for” and “worked on”.', 'If you are early in your career, you still have results: marks you earned, events you organised, followers you grew, money you saved or raised, or people you helped. Volunteering, side businesses and class projects all count. The goal is to show that you make things better wherever you are, which is exactly what employers are hiring for.'] },
  'whats-for-dinner': { h: 'Waste less, eat better, spend less', p: ['Households that plan meals around what they already have throw away less food and make fewer extra trips to the market. Start by using the things that spoil first, such as vegetables and plantain, and keep long-lasting staples like rice and beans for later in the week.', 'Variety does not have to cost more. The same rice can be jollof one day, fried rice the next and plain rice with stew after that. A small change in sauce or side makes it feel like a new meal, and keeps everyone at the table happy without extra spending.'] },
  'market-list-budget': { h: 'Making a food budget that really works', p: ['A good food budget starts with knowing your real cost per person per day. Track it for a few weeks, and you will find your true average, which is usually higher than people guess. Once you know it, you can decide where to trim, such as snacks and drinks, and where to protect, such as protein and fresh vegetables.', 'Shopping with a list and a total in front of you also reduces impulse buying. If you notice you are over budget before you leave home, you have time to choose: swap an expensive item for a cheaper one, reduce quantities, or buy it next week. It is much easier than deciding at the stall.'] },
  'house-chore-rota': { h: 'Why shared chores cause so many arguments', p: ['Chores trigger conflict because people feel unseen. Someone does a lot and nobody notices, so they feel taken for granted. A written rota fixes this, because it makes the work visible and the sharing explicit. It also removes the awkwardness of having to ask.', 'Rotation matters as much as fairness. If one person always does the worst job, even a fair-looking split feels unfair. Rotating means everyone understands every chore, and that makes people kinder about each other’s effort. Check in once a month, and adjust the list when someone’s schedule changes.'] },
  'kind-act-of-the-day': { h: 'Why small kind acts change how you feel', p: ['Studies on prosocial behaviour consistently show that doing something kind for another person lifts the giver’s mood as well as the receiver’s. You do not need money or time. A message, a compliment, a moment of attention are enough. The effect is stronger when the act is varied and when it is a choice, not an obligation.', 'A streak helps because it turns good intentions into a rhythm. After a few weeks, you start noticing opportunities without a reminder: a colleague who looks tired, a friend you have not heard from, a person who needs directions. That awareness is the real prize, and it spreads to the people around you.'] },
  'kind-note-card': { h: 'What makes a note feel real', p: ['People remember specific details. “You always know when I need a laugh” is more touching than “you are a great friend”, because it shows you noticed. Add one detail that only you would know and the message will feel personal, even if you started from a template.', 'Timing matters too. Birthdays are expected. A note on an ordinary Tuesday, or after someone has had a hard week, tends to mean much more. If you want to make someone’s week, send them a card for no reason at all and tell them what they mean to you.'] },
  'gratitude-jar': { h: 'The science behind keeping a gratitude jar', p: ['Writing down what you are grateful for trains your attention to notice good things as they happen, instead of only afterwards. Over weeks, many people report better sleep, less stress and a more hopeful outlook. The effect is small each day, but it adds up like savings.', 'The jar adds something a list cannot: surprise. When you pull out a random note from months ago, you meet a memory you had forgotten, and that gives a warm lift when you most need it. Treat the jar as a letter from your past self to your future self, and be kind in what you write.'] },
};
