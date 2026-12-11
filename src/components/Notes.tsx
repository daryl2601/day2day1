import { useEffect, useState, type FormEvent } from 'react';
import type { Intent } from '../lib/intent';
import { usePersist } from '../lib/persist';

type Todo = { id: number; text: string; done: boolean };
const SEED: Todo[] = [
  { id: 1, text: 'Reply to mum', done: false },
  { id: 2, text: 'Pay data bundle', done: true },
  { id: 3, text: 'Plan the weekend', done: false },
];

export default function Notes({ demo = false }: { demo?: boolean }) {
  const [todos, setTodos] = usePersist<Todo[]>('d2d-todos-v1', demo ? SEED : [], demo);
  const [text, setText] = useState('');

  // Smart Add and the planner can drop a task here.
  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<Intent>).detail;
      if (i.kind !== 'task') return;
      setTodos((list) => [{ id: Date.now(), text: (i.when ? `${i.text} · ${i.when}` : i.text).slice(0, 80), done: false }, ...list].slice(0, 40));
    };
    window.addEventListener('d2d:intent', on);
    return () => window.removeEventListener('d2d:intent', on);
  }, []);

  const add = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setTodos((l) => [{ id: Date.now(), text: t.slice(0, 80), done: false }, ...l].slice(0, 40));
    setText('');
  };

  const left = todos.filter((t) => !t.done).length;

  return (
    <div className="glass widget spot" data-tilt>
      <div className="widget__head"><b>Quick list</b><span>{left} to go{demo ? ' · demo' : ''}</span></div>
      <div className="notes">
        <form onSubmit={add}>
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add something small…" aria-label="New task" maxLength={80} />
          <button className="btn" type="submit" aria-label="Add task">Add</button>
        </form>
        {todos.length === 0 && <p className="hint" style={{ margin: '14px 4px 0' }}>Nothing here yet. Add one small thing, or tell Smart Add what is on your mind.</p>}
        <ul className="todo">
          {todos.slice(0, 8).map((t) => (
            <li key={t.id} className={t.done ? 'is-done' : ''}>
              <input id={`t${t.id}`} type="checkbox" checked={t.done} onChange={() => setTodos((l) => l.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} />
              <label htmlFor={`t${t.id}`}>{t.text}</label>
              <button aria-label={`Delete ${t.text}`} onClick={() => setTodos((l) => l.filter((x) => x.id !== t.id))}>×</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
