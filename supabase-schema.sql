-- Saku Mahasiswa — Supabase schema + RLS
-- TANPA EMAIL untuk user app: app pakai nama + sandi; email di Supabase = SINTETIS (nama@sakumahasiswa.local).
-- PENTING Supabase Auth → Providers → Email: AKTIF + **"Confirm email" MATI**. JANGAN pakai Google/Facebook untuk app ini.
-- Jalankan di Supabase SQL Editor.

create table if not exists public.users (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text,                       -- sintetis untuk app; bisa kosong
  username      text,                       -- nama user (tanpa email)
  name          text,
  avatar_url    text,
  provider      text,
  is_admin      boolean not null default false,
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);

alter table public.users add column if not exists username text;
alter table public.users enable row level security;

-- helper admin (security definer, hindari rekursi RLS)
create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select coalesce((select is_admin from public.users where id = auth.uid()), false);
$$;

-- user lihat & update diri sendiri
drop policy if exists "users_select_own" on public.users;
create policy "users_select_own" on public.users for select using (auth.uid() = id);

drop policy if exists "users_update_own" on public.users;
create policy "users_update_own" on public.users for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "users_insert_own" on public.users;
create policy "users_insert_own" on public.users for insert with check (auth.uid() = id);

-- ADMIN PRIVATE lihat semua (hanya is_admin; hanya kamu)
drop policy if exists "users_admin_select_all" on public.users;
create policy "users_admin_select_all" on public.users for select using (public.is_admin());

-- trigger: buat baris public.users saat auth.users baru
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, username, name, avatar_url, provider, created_at, last_login_at)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data->>'username', new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    coalesce(new.raw_app_meta_data->>'provider', 'email'),
    coalesce(new.created_at, now()), now()
  ) on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- jadikan kamu ADMIN PRIVATE (nama tanpa email). Pilih salah satu:
update public.users set is_admin = true where username = 'suria' or name = 'suria';
-- update public.users set is_admin = true where email = 'suria@sakumahasiswa.local';  -- email sintetis
