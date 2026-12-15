import { usePins } from '../lib/pins';
export default function PinButton({ slug, name }: { slug: string; name: string }) {
  const { pins, toggle } = usePins(); const on = pins.includes(slug);
  return <button className={`pinbtn ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => toggle(slug)}><span aria-hidden="true">{on ? '★' : '☆'}</span> {on ? 'Pinned' : 'Pin'}<span className="sr"> {name} to your home page</span></button>;
}
