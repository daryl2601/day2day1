-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- One private row per person holds their synced day2day data (habits, to-dos, spending, moods).
create table if not exists public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

drop policy if exists "own row read"   on public.user_state;
drop policy if exists "own row insert" on public.user_state;
drop policy if exists "own row update" on public.user_state;
drop policy if exists "own row delete" on public.user_state;

create policy "own row read"   on public.user_state for select using (auth.uid() = user_id);
create policy "own row insert" on public.user_state for insert with check (auth.uid() = user_id);
create policy "own row update" on public.user_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own row delete" on public.user_state for delete using (auth.uid() = user_id);

-- ============ Wish wall (run this block too; safe to re-run) ============
create table if not exists public.wishes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null check (char_length(text) between 6 and 140),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.wishes enable row level security;
drop policy if exists "wishes public read approved" on public.wishes;
drop policy if exists "wishes own insert" on public.wishes;
drop policy if exists "wishes own read" on public.wishes;
create policy "wishes public read approved" on public.wishes for select using (approved = true);
create policy "wishes own read" on public.wishes for select using (auth.uid() = user_id);
create policy "wishes own insert" on public.wishes for insert with check (auth.uid() = user_id and approved = false);
-- To approve a wish: Table Editor > wishes > set approved to true.

-- ============ Leads from the welcome popup (run this block too; safe to re-run) ============
create table if not exists public.leads (
  id bigint generated always as identity primary key,
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' and char_length(email) <= 160),
  source text default 'welcome-popup',
  ref text,
  created_at timestamptz not null default now()
);
alter table public.leads enable row level security;
drop policy if exists "leads anyone can add" on public.leads;
create policy "leads anyone can add" on public.leads for insert to anon, authenticated with check (true);
-- No select policy on purpose: visitors can add an email but nobody can read the list from the site.
-- View and export leads in Supabase: Table Editor > leads > Export to CSV.

-- ============ Leads: marketing consent columns (run this too; safe to re-run) ============
alter table public.leads add column if not exists consent boolean not null default false;
alter table public.leads add column if not exists consent_at timestamptz;
drop policy if exists "leads anyone can add" on public.leads;
create policy "leads anyone can add" on public.leads for insert to anon, authenticated with check (consent = true);
-- Export for marketing: Table Editor > leads > Export to CSV. Only email people where consent = true.
