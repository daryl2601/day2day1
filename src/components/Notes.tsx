import { useEffect, useState, type FormEvent } from 'react';
import type { Intent } from '../lib/intent';

type Todo = { id: number; text: string; done: boolean };
const KEY = 'd2d-todos-v1';
const SEED: Todo[] = [
  { id: 1, text: 'Reply to mum', done: false },
  { id: 2, text: 'Pay data bundle', done: true },
  { id: 3, text: 'Plan the weekend', done: false },
];

export default function Notes() {
  const [todos, setTodos] = useState<Todo[]>(SEED);
  const [text, setText] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setTodos(JSON.parse(raw));
    } catch {}
  }, []);

  // Smart Add in the hero can drop a task here.
  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<Intent>).detail;
      if (i.kind !== 'task') return;
      setTodos((list) => {
        const next = [{ id: Date.now(), text: (i.when ? `${i.text} · ${i.when}` : i.text).slice(0, 80), done: false }, ...list].slice(0, 30);
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
        return next;
      });
    };
    window.addEventListener('d2d:intent', on);
    return () => window.removeEventListener('d2d:intent', on);
  }, []);

  const save = (next: Todo[]) => {
    setTodos(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    save([{ id: Date.now(), text: t.slice(0, 80), done: false }, ...todos].slice(0, 30));
    setText('');
  };

  const left = todos.filter((t) => !t.done).length;

  return (
    <div className="glass widget spot" data-tilt>
      <div className="widget__head"><b>Quick list</b><span>{left} to go · saved on this device</span></div>
      <div className="notes">
        <form onSubmit={add}>
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add something small…" aria-label="New task" maxLength={80} />
          <button className="btn" type="submit" aria-label="Add task">Add</button>
        </form>
        <ul className="todo">
          {todos.slice(0, 6).map((t) => (
            <li key={t.id} className={t.done ? 'is-done' : ''}>
              <input id={`t${t.id}`} type="checkbox" checked={t.done} onChange={() => save(todos.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} />
              <label htmlFor={`t${t.id}`}>{t.text}</label>
              <button aria-label={`Delete ${t.text}`} onClick={() => save(todos.filter((x) => x.id !== t.id))}>×</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
