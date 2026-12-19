// Ready-made wording for awkward messages. Works offline, no account needed.
export type Tone = 'polite' | 'warm' | 'firm' | 'pidgin';
export interface F { name: string; what: string; extra: string; date: string }
export interface Situation { id: string; label: string; emoji: string; fields: { k: keyof F; label: string; ph: string }[]; tpl: Record<Tone, (f: F) => string> }

const hi = (f: F, d = 'Hello') => (f.name.trim() ? `${d} ${f.name.trim()}` : d);
const w = (v: string, d: string) => (v.trim() ? v.trim() : d);

export const TONES: { id: Tone; label: string }[] = [
  { id: 'polite', label: 'Polite' }, { id: 'warm', label: 'Warm & friendly' }, { id: 'firm', label: 'Firm' }, { id: 'pidgin', label: 'Pidgin (friendly)' },
];

export const SITS: Situation[] = [
  {
    id: 'money', label: 'Ask for my money back', emoji: '💸',
    fields: [{ k: 'name', label: 'Who owes you', ph: 'Tunde' }, { k: 'extra', label: 'Amount', ph: '₦15,000' }, { k: 'what', label: 'What it was for (optional)', ph: 'last month’s contribution' }, { k: 'date', label: 'Date you need it by (optional)', ph: 'Friday' }],
    tpl: {
      polite: (f) => `${hi(f)}, I hope you are well. This is a gentle reminder about the ${w(f.extra, 'money')}${f.what ? ` for ${f.what}` : ''}. ${f.date ? `Please could you send it by ${f.date}? ` : 'Please could you let me know when you can send it? '}If something has changed, we can agree on a plan. Thank you.`,
      warm: (f) => `${hi(f, 'Hey')}! Hope your week is going great 😊 Quick one: the ${w(f.extra, 'money')}${f.what ? ` for ${f.what}` : ''}. No wahala, but it would really help me if you could send it${f.date ? ` by ${f.date}` : ' soon'}. Thanks a lot!`,
      firm: (f) => `${hi(f)}. I am following up on the ${w(f.extra, 'money')}${f.what ? ` for ${f.what}` : ''}. I need it ${f.date ? `by ${f.date}` : 'this week'}. Please confirm today when I should expect it.`,
      pidgin: (f) => `${hi(f, 'Hi')}, how you dey? I wan remind you small about the ${w(f.extra, 'money')}${f.what ? ` for ${f.what}` : ''}. E go really help me if you fit send am${f.date ? ` by ${f.date}` : ' soon'}. Abeg tell me wetin dey happen. Thank you!`,
    },
  },
  {
    id: 'no', label: 'Say no politely', emoji: '🙅',
    fields: [{ k: 'name', label: 'Who is asking', ph: 'Ada' }, { k: 'what', label: 'What they asked', ph: 'to chair the committee' }],
    tpl: {
      polite: (f) => `${hi(f, 'Hi')}, thank you so much for thinking of me${f.what ? ` ${f.what.startsWith('to ') ? 'for this, ' : 'for '}${f.what}` : ''}. I am not able to take it on right now, but I really appreciate being asked.`,
      warm: (f) => `${hi(f, 'Hey')}! Thanks for asking${f.what ? ` about ${f.what}` : ''}, it means a lot 💛 I have to say no this time, but please keep me in mind for next time.`,
      firm: (f) => `${hi(f)}. Thank you for asking, but I will not be able to do ${w(f.what, 'this')}. My decision is final, so please do not count on me for it.`,
      pidgin: (f) => `${hi(f, 'Hi')}, thank you for asking me${f.what ? ` about ${f.what}` : ''}. E no go work for me this time o, but I appreciate you well well. Next time, God willing.`,
    },
  },
  {
    id: 'sorry', label: 'Apologise properly', emoji: '🙏',
    fields: [{ k: 'name', label: 'Who you are apologising to', ph: 'Mum' }, { k: 'what', label: 'What happened', ph: 'forgetting your birthday call' }],
    tpl: {
      polite: (f) => `${hi(f)}, I am sorry about ${w(f.what, 'what happened')}. You deserved better from me. I will make sure it does not happen again, and I would like to make it right if you will let me.`,
      warm: (f) => `${hi(f, 'Hey')}, I have been thinking about ${w(f.what, 'what happened')} and I am really sorry. I value you a lot and I hate that I let you down. Can we talk when you are free?`,
      firm: (f) => `${hi(f)}, I was wrong about ${w(f.what, 'this')}. No excuses. I am sorry, and this is what I will do differently: [one clear action].`,
      pidgin: (f) => `${hi(f, 'Hi')}, abeg forgive me for ${w(f.what, 'wetin happen')}. I no mean am, and I am really sorry. I go do better. Make we settle am, abeg.`,
    },
  },
  {
    id: 'job', label: 'Follow up on a job or interview', emoji: '💼',
    fields: [{ k: 'name', label: 'Recruiter or manager', ph: 'Mrs Bello' }, { k: 'what', label: 'Role', ph: 'Sales Associate' }, { k: 'extra', label: 'Company', ph: 'Kuda' }, { k: 'date', label: 'When you applied or interviewed', ph: 'last Tuesday' }],
    tpl: {
      polite: (f) => `${hi(f)}, I hope you are well. I am following up on my ${f.date ? `application/interview on ${f.date}` : 'application'} for the ${w(f.what, 'open')} role${f.extra ? ` at ${f.extra}` : ''}. I remain very interested and would be glad to share anything else you need. Thank you for your time.`,
      warm: (f) => `${hi(f, 'Hello')}! Thank you again for the opportunity${f.date ? ` on ${f.date}` : ''}. I enjoyed learning about the ${w(f.what, 'role')}${f.extra ? ` at ${f.extra}` : ''} and I am still very excited about it. Is there any update on next steps?`,
      firm: (f) => `${hi(f)}. I applied for the ${w(f.what, 'role')}${f.extra ? ` at ${f.extra}` : ''}${f.date ? ` (${f.date})` : ''} and have not had an update. Could you please confirm the status of my application by the end of this week?`,
      pidgin: (f) => `${hi(f, 'Good day')}, I wan follow up on my ${w(f.what, 'application')}${f.extra ? ` for ${f.extra}` : ''}${f.date ? ` from ${f.date}` : ''}. I still dey very interested o. Abeg, any update? Thank you.`,
    },
  },
  {
    id: 'pay', label: 'Remind a client to pay', emoji: '🧾',
    fields: [{ k: 'name', label: 'Client', ph: 'Mr Okafor' }, { k: 'what', label: 'Service or item', ph: 'logo design' }, { k: 'extra', label: 'Amount', ph: '₦50,000' }, { k: 'date', label: 'Due date', ph: '10 December' }],
    tpl: {
      polite: (f) => `${hi(f)}, I hope you are well. This is a friendly reminder that the invoice for ${w(f.what, 'my service')} (${w(f.extra, 'amount due')}) ${f.date ? `was due on ${f.date}` : 'is now due'}. Kindly confirm the payment status. Thank you for your business!`,
      warm: (f) => `${hi(f, 'Hi')}! Thank you again for choosing me for ${w(f.what, 'the job')} 🙏 Just a quick nudge on the ${w(f.extra, 'payment')}${f.date ? ` (due ${f.date})` : ''}. Please let me know once it is sent.`,
      firm: (f) => `${hi(f)}. Payment of ${w(f.extra, 'the balance')} for ${w(f.what, 'the work')} is overdue${f.date ? ` (due ${f.date})` : ''}. Please pay today or tell me the exact date you will pay.`,
      pidgin: (f) => `${hi(f, 'Good day')}, I wan remind you about the ${w(f.extra, 'payment')} for ${w(f.what, 'the work')}${f.date ? ` wey suppose enter on ${f.date}` : ''}. Abeg help me settle am small small. Thank you for your support!`,
    },
  },
  {
    id: 'invite', label: 'Decline an invite', emoji: '🎉',
    fields: [{ k: 'name', label: 'Who invited you', ph: 'Chioma' }, { k: 'what', label: 'The event', ph: 'the naming ceremony' }],
    tpl: {
      polite: (f) => `${hi(f)}, thank you for inviting me to ${w(f.what, 'the event')}. Sadly I will not be able to attend, but I am thinking of you and wish you a lovely day.`,
      warm: (f) => `${hi(f, 'Hey')}! Thank you for the invite to ${w(f.what, 'the event')} 🥹 I really wish I could be there but I cannot make it. Please send me pictures and I will celebrate with you from afar.`,
      firm: (f) => `${hi(f)}. Thanks for the invitation to ${w(f.what, 'the event')}. I will not be attending. Please do not keep a seat for me.`,
      pidgin: (f) => `${hi(f, 'Hi')}, thank you for the invite to ${w(f.what, 'the event')}. I no go fit make am o, but I dey with you in spirit. Send me small rice and pictures abeg 😄`,
    },
  },
  {
    id: 'time', label: 'Ask for more time or a favour', emoji: '⏳',
    fields: [{ k: 'name', label: 'Who you are asking', ph: 'Dr Musa' }, { k: 'what', label: 'What you need more time for', ph: 'the project report' }, { k: 'date', label: 'New date you can deliver', ph: 'Monday' }],
    tpl: {
      polite: (f) => `${hi(f)}, I hope you are well. May I please have a little more time for ${w(f.what, 'this')}? I can deliver it by ${w(f.date, 'a date we agree')}. I am sorry for the inconvenience and thank you for understanding.`,
      warm: (f) => `${hi(f, 'Hi')}! I need to ask a small favour 🙏 Could I get a bit more time on ${w(f.what, 'this')}? I promise to have it to you by ${w(f.date, 'the new date')}. Thank you so much for being understanding.`,
      firm: (f) => `${hi(f)}. I need an extension on ${w(f.what, 'this')}. I will deliver by ${w(f.date, 'the new date')}. Please confirm that works.`,
      pidgin: (f) => `${hi(f, 'Good day')}, abeg I need small extra time for ${w(f.what, 'this one')}. I go finish am by ${w(f.date, 'the new date')}. Thank you for understanding, God bless you.`,
    },
  },
  {
    id: 'thanks', label: 'Say thank you', emoji: '💛',
    fields: [{ k: 'name', label: 'Who to thank', ph: 'Aunty Ngozi' }, { k: 'what', label: 'What they did', ph: 'helping me with my rent' }],
    tpl: {
      polite: (f) => `${hi(f)}, thank you so much for ${w(f.what, 'your help')}. I truly appreciate your kindness and I will not forget it.`,
      warm: (f) => `${hi(f, 'Hey')}! I just want you to know how grateful I am for ${w(f.what, 'everything')} 💛 You made a real difference. Thank you from the bottom of my heart.`,
      firm: (f) => `${hi(f)}. I want to say it plainly: thank you for ${w(f.what, 'your help')}. It mattered, and I will pay it forward.`,
      pidgin: (f) => `${hi(f, 'Hi')}, thank you o for ${w(f.what, 'your help')}. God go bless you well well. I really appreciate you!`,
    },
  },
];

/** Returns the chosen tone first, then the others, so people always see three or four ways to say it. */
export function build(sit: Situation, f: F, tone: Tone) {
  const order: Tone[] = [tone, ...(['polite', 'warm', 'firm', 'pidgin'] as Tone[]).filter((t) => t !== tone)];
  return order.map((t) => ({ tone: t, text: sit.tpl[t](f).replace(/\s+/g, ' ').trim() }));
}
