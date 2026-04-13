-- Silhouette — схема Supabase (Auth уже включён в проекте)

-- Профили пользователей (расширение auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'premium')),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- История анализов стиля
create table if not exists public.style_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  result jsonb not null,
  quiz_snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists style_analyses_user_id_created_at_idx
  on public.style_analyses (user_id, created_at desc);

alter table public.style_analyses enable row level security;

create policy "style_analyses_select_own"
  on public.style_analyses for select
  using (auth.uid() = user_id);

create policy "style_analyses_insert_own"
  on public.style_analyses for insert
  with check (auth.uid() = user_id);

-- Автосоздание профиля при регистрации (надёжнее, чем только клиентский upsert)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
-- PostgreSQL 14+: EXECUTE FUNCTION; на старых кластерах замените на EXECUTE PROCEDURE
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Опционально: Storage для фото пользователя (создайте bucket "avatars" в UI Supabase)
-- и политики storage.objects по аналогии с документацией Supabase Storage.
