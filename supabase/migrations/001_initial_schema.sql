create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.watchlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  movie_id text not null,
  status text not null check (status in ('want', 'watched')),
  movie_json jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, movie_id)
);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  messages_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_watchlist_user_updated
  on public.watchlist (user_id, updated_at desc);
create index if not exists idx_chats_user_updated
  on public.chats (user_id, updated_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_watchlist_updated_at on public.watchlist;
create trigger set_watchlist_updated_at
before update on public.watchlist
for each row execute function public.set_updated_at();

drop trigger if exists set_chats_updated_at on public.chats;
create trigger set_chats_updated_at
before update on public.chats
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do update
  set name = excluded.name,
      email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.watchlist enable row level security;
alter table public.chats enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
for select using (auth.uid() = id);

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles
for insert with check (auth.uid() = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users read own watchlist" on public.watchlist;
create policy "Users read own watchlist" on public.watchlist
for select using (auth.uid() = user_id);

drop policy if exists "Users insert own watchlist" on public.watchlist;
create policy "Users insert own watchlist" on public.watchlist
for insert with check (auth.uid() = user_id);

drop policy if exists "Users update own watchlist" on public.watchlist;
create policy "Users update own watchlist" on public.watchlist
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users delete own watchlist" on public.watchlist;
create policy "Users delete own watchlist" on public.watchlist
for delete using (auth.uid() = user_id);

drop policy if exists "Users read own chats" on public.chats;
create policy "Users read own chats" on public.chats
for select using (auth.uid() = user_id);

drop policy if exists "Users insert own chats" on public.chats;
create policy "Users insert own chats" on public.chats
for insert with check (auth.uid() = user_id);

drop policy if exists "Users update own chats" on public.chats;
create policy "Users update own chats" on public.chats
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users delete own chats" on public.chats;
create policy "Users delete own chats" on public.chats
for delete using (auth.uid() = user_id);
