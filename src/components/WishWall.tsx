import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type Wish = { id: number; text: string; created_at: string };
const SEED = ['May today be gentle with everyone reading this.', 'I wish for one small win before sunset.', 'Wishing my family good health this season.'];
const BAD = /(https?:\/\/|www\.|\.com\b|fuck|shit|bitch|nigg|rape|kill yourself)/i;

/** A small wall of kind daily wishes. Posts appear only after approval. */
export default function WishWall() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const [signedIn, setSignedIn] = useState(false);

  const load = async () => {
    if (!supabase) return;
    const { data } = await supabase.from('wishes').select('id,text,created_at').eq('approved', true).order('created_at', { ascending: false }).limit(12);
    if (data) setWishes(data as Wish[]);
  };
  useEffect(() => {
    load();
    supabase?.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const sub = supabase?.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => sub?.data.subscription.unsubscribe();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (t.length < 6) return setMsg('Write a little more, at least a few words.');
    if (BAD.test(t)) return setMsg('Please keep it kind, and without links or harsh words.');
    const { data: s } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
    if (!s.session) return setMsg('Sign in to post a wish. It will show up once approved.');
    const { error } = await supabase!.from('wishes').insert({ text: t.slice(0, 140), user_id: s.session.user.id });
    if (error) return setMsg('Could not post right now. Try again soon.');
    setText(''); setMsg('Thank you! Your wish will appear after a quick review. ✨');
  };
  const shown = wishes.length ? wishes.map((w) => w.text) : SEED;

  return (
    <section className="wall glass" aria-labelledby="wall-h">
      <h2 id="wall-h" className="display">Wish <em>wall</em></h2>
      <p className="lead">Kind wishes from people using day2day. Leave one for someone else’s day.</p>
      <ul className="wall__list">{shown.map((t, i) => <li key={i}>“{t}”</li>)}</ul>
      <form className="remform" onSubmit={submit}>
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={140} placeholder={signedIn ? 'Leave a kind wish (anonymous)' : 'Sign in to leave a wish'} aria-label="Your wish" />
        <button className="btn">Post</button>
      </form>
      {msg && <p className="hint" role="status">{msg}</p>}
    </section>
  );
}
