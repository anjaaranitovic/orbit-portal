-- Orbit — client portal schema
-- Run once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run in the same project as the other apps (adds three new tables).

create table if not exists public.clients (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 1 and 80),
  company      text check (char_length(company) <= 80),
  email        text check (char_length(email) <= 120),
  hourly_rate  numeric(10, 2) not null default 0 check (hourly_rate >= 0 and hourly_rate <= 10000),
  status       text not null default 'active' check (status in ('active', 'paused'))
);

create table if not exists public.tasks (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  client_id     uuid not null references public.clients (id) on delete cascade,
  created_at    timestamptz not null default now(),
  title         text not null check (char_length(title) between 1 and 200),
  status        text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  due_date      date,
  completed_at  timestamptz
);

create table if not exists public.time_entries (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  client_id   uuid not null references public.clients (id) on delete cascade,
  task_id     uuid references public.tasks (id) on delete set null,
  created_at  timestamptz not null default now(),
  worked_on   date not null default current_date,
  minutes     integer not null check (minutes between 1 and 1440),
  note        text check (char_length(note) <= 200)
);

create index if not exists clients_owner_idx on public.clients (owner_id);
create index if not exists tasks_client_idx on public.tasks (client_id);
create index if not exists tasks_owner_status_idx on public.tasks (owner_id, status);
create index if not exists time_client_idx on public.time_entries (client_id);
create index if not exists time_owner_date_idx on public.time_entries (owner_id, worked_on);

-- Row Level Security: every signed-in user can only see and change their own rows.
alter table public.clients enable row level security;
alter table public.tasks enable row level security;
alter table public.time_entries enable row level security;

drop policy if exists "Own clients" on public.clients;
create policy "Own clients" on public.clients
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- Tasks and time entries must also point at a client the user owns.
drop policy if exists "Own tasks" on public.tasks;
create policy "Own tasks" on public.tasks
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and exists (select 1 from public.clients c where c.id = client_id and c.owner_id = (select auth.uid()))
  );

drop policy if exists "Own time entries" on public.time_entries;
create policy "Own time entries" on public.time_entries
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and exists (select 1 from public.clients c where c.id = client_id and c.owner_id = (select auth.uid()))
  );
