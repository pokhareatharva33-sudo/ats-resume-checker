-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
create table if not exists public.resumes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name       text not null default 'Untitled resume',
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint resumes_data_size check (octet_length(data::text) < 200000)
);
create index if not exists resumes_user_idx on public.resumes (user_id, updated_at desc);

alter table public.resumes enable row level security;
revoke all on public.resumes from anon;
grant select, insert, update, delete on public.resumes to authenticated;

drop policy if exists "own resumes: select" on public.resumes;
drop policy if exists "own resumes: insert" on public.resumes;
drop policy if exists "own resumes: update" on public.resumes;
drop policy if exists "own resumes: delete" on public.resumes;
create policy "own resumes: select" on public.resumes for select using (auth.uid() = user_id);
create policy "own resumes: insert" on public.resumes for insert with check (auth.uid() = user_id);
create policy "own resumes: update" on public.resumes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own resumes: delete" on public.resumes for delete using (auth.uid() = user_id);
