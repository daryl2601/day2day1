import { useEffect, useMemo, useRef, useState } from 'react';
import { usePersist } from '../../lib/persist';

interface Q { q: string; a: string[]; c: number; e: string }
const BANK: Q[] = [
  { q: 'Which is the largest country in Africa by area?', a: ['Nigeria', 'Algeria', 'Egypt', 'Sudan'], c: 1, e: 'Algeria has been the largest African country by area since South Sudan split from Sudan in 2011.' },
  { q: 'What is the longest river in Africa?', a: ['Congo', 'Niger', 'Nile', 'Zambezi'], c: 2, e: 'The Nile runs about 6,650 km through eleven countries to the Mediterranean.' },
  { q: 'Which planet is known as the Red Planet?', a: ['Venus', 'Mars', 'Jupiter', 'Mercury'], c: 1, e: 'Iron oxide on its surface gives Mars its red colour.' },
  { q: 'How many continents are there?', a: ['Five', 'Six', 'Seven', 'Eight'], c: 2, e: 'Africa, Antarctica, Asia, Australia/Oceania, Europe, North America and South America.' },
  { q: 'What is the capital of Ghana?', a: ['Kumasi', 'Accra', 'Tamale', 'Takoradi'], c: 1, e: 'Accra is Ghana’s capital and largest city.' },
  { q: 'Which gas do plants absorb from the air?', a: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Helium'], c: 2, e: 'Plants use carbon dioxide in photosynthesis and release oxygen.' },
  { q: 'In what year did Nigeria gain independence?', a: ['1957', '1960', '1963', '1970'], c: 1, e: 'Nigeria became independent from Britain on 1 October 1960.' },
  { q: 'How many bones are in the adult human body?', a: ['186', '206', '226', '256'], c: 1, e: 'Adults have 206 bones, while babies are born with around 300.' },
  { q: 'Which ocean is the largest?', a: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], c: 3, e: 'The Pacific covers about a third of the Earth’s surface.' },
  { q: 'What is the chemical symbol for gold?', a: ['Ag', 'Au', 'Gd', 'Go'], c: 1, e: 'Au comes from the Latin word “aurum”.' },
  { q: 'Which country has the most people in Africa?', a: ['Ethiopia', 'Egypt', 'Nigeria', 'South Africa'], c: 2, e: 'Nigeria is Africa’s most populous country.' },
  { q: 'How many minutes are in a day?', a: ['1,240', '1,340', '1,440', '1,540'], c: 2, e: '24 hours times 60 minutes gives 1,440.' },
  { q: 'Which animal is the tallest in the world?', a: ['Elephant', 'Giraffe', 'Ostrich', 'Camel'], c: 1, e: 'Giraffes can reach about 5.5 metres tall.' },
  { q: 'What is the hardest natural substance?', a: ['Iron', 'Quartz', 'Diamond', 'Granite'], c: 2, e: 'Diamond is the hardest known natural material.' },
  { q: 'What is the capital of Kenya?', a: ['Mombasa', 'Nairobi', 'Kisumu', 'Nakuru'], c: 1, e: 'Nairobi is Kenya’s capital and largest city.' },
  { q: 'Which language has the most native speakers worldwide?', a: ['English', 'Spanish', 'Mandarin Chinese', 'Hindi'], c: 2, e: 'Mandarin Chinese has the largest number of native speakers.' },
  { q: 'How many days are in a leap year?', a: ['364', '365', '366', '367'], c: 2, e: 'A leap year adds 29 February, making 366 days.' },
  { q: 'What do bees make?', a: ['Silk', 'Honey', 'Wax only', 'Nectar'], c: 1, e: 'Bees turn nectar into honey and store it in the hive.' },
  { q: 'Which mountain is the highest in Africa?', a: ['Mount Kenya', 'Kilimanjaro', 'Mount Cameroon', 'Atlas'], c: 1, e: 'Kilimanjaro in Tanzania rises about 5,895 metres.' },
  { q: 'What is H2O more commonly called?', a: ['Salt', 'Water', 'Hydrogen', 'Air'], c: 1, e: 'Two hydrogen atoms and one oxygen atom make a water molecule.' },
  { q: 'Which is the smallest prime number?', a: ['0', '1', '2', '3'], c: 2, e: '2 is the smallest prime and the only even one.' },
  { q: 'Which continent is the Sahara Desert in?', a: ['Asia', 'Australia', 'Africa', 'South America'], c: 2, e: 'The Sahara spans much of North Africa.' },
  { q: 'What is the currency of South Africa?', a: ['Rand', 'Naira', 'Shilling', 'Cedi'], c: 0, e: 'The South African rand is divided into 100 cents.' },
  { q: 'Who wrote “Things Fall Apart”?', a: ['Wole Soyinka', 'Chinua Achebe', 'Ngũgĩ wa Thiong’o', 'Chimamanda Adichie'], c: 1, e: 'Chinua Achebe published it in 1958.' },
  { q: 'How many players are on a football team on the pitch?', a: ['9', '10', '11', '12'], c: 2, e: 'Each side fields eleven players, including the goalkeeper.' },
  { q: 'Which planet is closest to the Sun?', a: ['Venus', 'Earth', 'Mercury', 'Mars'], c: 2, e: 'Mercury orbits the Sun in just 88 days.' },
  { q: 'What is the largest mammal?', a: ['African elephant', 'Blue whale', 'Hippopotamus', 'Great white shark'], c: 1, e: 'The blue whale is the largest animal known to have lived.' },
  { q: 'What is the capital of Senegal?', a: ['Dakar', 'Banjul', 'Bamako', 'Conakry'], c: 0, e: 'Dakar sits on the westernmost point of mainland Africa.' },
  { q: 'What do we call a baby kangaroo?', a: ['Cub', 'Pup', 'Joey', 'Kit'], c: 2, e: 'A baby kangaroo is called a joey.' },
  { q: 'Which vitamin do we get from sunlight?', a: ['A', 'B12', 'C', 'D'], c: 3, e: 'Our skin makes vitamin D when exposed to sunlight.' },
  { q: 'How many sides does a hexagon have?', a: ['5', '6', '7', '8'], c: 1, e: 'Hex means six in Greek.' },
  { q: 'Which is the largest lake in Africa?', a: ['Lake Chad', 'Lake Tanganyika', 'Lake Victoria', 'Lake Malawi'], c: 2, e: 'Lake Victoria is Africa’s largest lake by area.' },
  { q: 'What is the freezing point of water in Celsius?', a: ['−10', '0', '10', '32'], c: 1, e: 'Water freezes at 0 °C (32 °F).' },
  { q: 'Which instrument has black and white keys?', a: ['Guitar', 'Drum', 'Piano', 'Flute'], c: 2, e: 'The piano has 88 keys.' },
  { q: 'What is the main language spoken in Brazil?', a: ['Spanish', 'Portuguese', 'English', 'French'], c: 1, e: 'Brazil was colonised by Portugal.' },
  { q: 'How many seconds are in an hour?', a: ['360', '3,600', '6,000', '36,000'], c: 1, e: '60 minutes times 60 seconds gives 3,600.' },
  { q: 'Which organ pumps blood around the body?', a: ['Liver', 'Lungs', 'Heart', 'Kidney'], c: 2, e: 'The heart beats around 100,000 times a day.' },
  { q: 'What is the capital of Egypt?', a: ['Alexandria', 'Cairo', 'Giza', 'Luxor'], c: 1, e: 'Cairo is the largest city in the Arab world.' },
  { q: 'Which metal is liquid at room temperature?', a: ['Lead', 'Mercury', 'Tin', 'Zinc'], c: 1, e: 'Mercury melts at about −39 °C.' },
];
const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const daily = () => { const d = new Date(); const r = seeded(d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()); const a = BANK.map((q, i) => ({ q, i })); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 5).map((x) => x.q); };

export default function Trivia() {
  const qs = useMemo(daily, []); const day = todayKey();
  const [rec, setRec] = usePersist('d2d-trivia-v1', { day: '', score: 0, best: 0, streak: 0, last: '', answers: [] as number[] });
  const [i, setI] = useState(0); const [pick, setPick] = useState<number | null>(null); const [sc, setSc] = useState(0); const [t, setT] = useState(60); const [run, setRun] = useState(false); const [ans, setAns] = useState<number[]>([]);
  const finished = rec.day === day; const timer = useRef<number | undefined>(undefined);
  useEffect(() => { if (!run) return; timer.current = window.setInterval(() => setT((x) => x - 1), 1000); return () => clearInterval(timer.current); }, [run]);
  useEffect(() => { if (run && t <= 0) finish(sc, ans); }, [t]); // eslint-disable-line
  const finish = (score: number, a: number[]) => { setRun(false); clearInterval(timer.current); const y = new Date(); y.setDate(y.getDate() - 1); const yk = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`; setRec({ day, score, best: Math.max(rec.best, score), streak: rec.last === yk ? rec.streak + 1 : 1, last: day, answers: a }); };
  const choose = (n: number) => { if (pick !== null) return; setPick(n); const ok = n === qs[i].c; const s2 = sc + (ok ? 1 : 0); setSc(s2); setAns((a) => [...a, ok ? 1 : 0]); };
  const next = () => { if (i === qs.length - 1) { finish(sc, [...ans]); } else { setI(i + 1); setPick(null); } };
  const grid = (finished ? rec.answers : ans).map((x) => (x ? '🟩' : '🟥')).join('');
  const share = `Daily Trivia ${finished ? rec.score : sc}/5 ${grid}\nCan you beat me? day2day.fun/tools/daily-trivia`;
  const doShare = async () => { try { if (navigator.share) { await navigator.share({ text: share }); return; } await navigator.clipboard.writeText(share); } catch {} };
  if (finished) return (
    <div className="tl"><div className="tl__out"><p className="tl__big">You scored {rec.score}/5 {grid}</p><p className="tl__sub">Streak: {rec.streak} day{rec.streak === 1 ? '' : 's'} · Best: {rec.best}/5. New questions arrive at midnight.</p>
      <div className="tl__actions"><button className="btn" onClick={doShare}>Share score</button><a className="btn btn--ghost" href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a><a className="btn btn--ghost" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer">X</a></div></div></div>);
  if (!run) return (<div className="tl tl--center"><p className="tl__big">5 questions. 60 seconds.</p><p className="tl__sub">A fresh set every day. Ready?</p><button className="btn" onClick={() => { setRun(true); setT(60); }}>Start today’s quiz</button></div>);
  const q = qs[i];
  return (
    <div className="tl" aria-live="polite">
      <div className="tl__head"><span>Question {i + 1} of 5</span><b className={t <= 10 ? 'is-low' : ''} role="timer" aria-label={`${t} seconds left`}>{t}s</b></div>
      <div className="meter" aria-hidden="true"><i style={{ width: `${(t / 60) * 100}%` }} /></div>
      <h3 className="tl__q">{q.q}</h3>
      <div className="opts" role="group" aria-label="Answers">{q.a.map((o, k) => <button key={k} className={`opt ${pick !== null ? (k === q.c ? 'is-ok' : k === pick ? 'is-bad' : '') : ''}`} disabled={pick !== null} onClick={() => choose(k)}><span aria-hidden="true">{'ABCD'[k]}</span>{o}</button>)}</div>
      {pick !== null && <div className="tl__out"><p><b>{pick === q.c ? 'Correct! ' : 'Not quite. '}</b>{q.e}</p><button className="btn" onClick={next}>{i === 4 ? 'See my score' : 'Next question'}</button></div>}
    </div>
  );
}
