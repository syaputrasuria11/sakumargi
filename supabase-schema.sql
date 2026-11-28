-- Saku Mahasiswa — Supabase schema + RLS
-- Jalankan di Supabase SQL Editor.

create table if not exists public.users (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text,
  name          text,
  avatar_url    text,
  provider      text,
  is_admin      boolean not null default false,
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);

alter table public.users enable row level security;

-- user lihat & update diri sendiri
drop policy if exists "users_select_own" on public.users;
create policy "users_select_own" on public.users
  for select using (auth.uid() = id);

drop policy if exists "users_update_own" on public.users;
create policy "users_update_own" on public.users
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "users_insert_own" on public.users;
create policy "users_insert_own" on public.users
  for insert with check (auth.uid() = id);

-- ADMIN lihat semua (pakai custom claim `admin`, ATAU email allowlist; sebaiknya claim admin)
drop policy if exists "users_admin_select_all" on public.users;
create policy "users_admin_select_all" on public.users
  for select using (
    (auth.jwt() ->> 'admin')::boolean is true
    or auth.jwt() ->> 'email' in ('you@example.com')   -- ganti email kamu
  );

-- trigger: buat baris public.users saat auth.users baru
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, name, avatar_url, provider, created_at, last_login_at)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'user_name'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    coalesce(new.raw_app_meta_data->>'provider', 'email'),
    coalesce(new.created_at, now()),
    now()
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- set admin (kamu): update public.users set is_admin = true where email = 'you@example.com';
-- + set custom claim admin via Supabase (mis. fungsi admin / dashboard) untuk RLS `users_admin_select_all`.
