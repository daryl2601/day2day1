import { POSTS, type Cat, type Post } from './site';

const mods = import.meta.glob('../data/auto/*.json', { eager: true, import: 'default' }) as Record<string, Post>;
const AUTO: Post[] = Object.values(mods).filter((p) => p && p.slug && p.title && Array.isArray(p.body));

export const ALL: Post[] = [...POSTS.map((p) => ({ ...p, category: 'guides' as Cat })), ...AUTO]
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

export const CATS: { id: Cat; label: string; blurb: string }[] = [
  { id: 'lifestyle', label: 'Lifestyle', blurb: 'Habits, money, food, wellbeing and everyday life, with sources.' },
  { id: 'entertainment', label: 'Entertainment', blurb: 'Music, film, Nollywood, streaming and culture, reported with sources.' },
  { id: 'world-news', label: 'World news', blurb: 'Calm explainers on the biggest stories of the day, with every source credited.' },
  { id: 'guides', label: 'day2day guides', blurb: 'How to get more out of your day, and out of day2day.' },
];
export const catLabel = (c?: Cat) => CATS.find((x) => x.id === c)?.label ?? 'Guides';
export const postCover = (p: Post) => p.image?.src ?? (p.auto ? `/blog/auto/${p.slug}.svg` : `/blog/${p.slug}.svg`);
export const countByCat = (c: Cat) => ALL.filter((p) => p.category === c).length;
