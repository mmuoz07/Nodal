-- Pega esto en Supabase > SQL Editor > Run

create table if not exists public.chats (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  role       text not null check (role in ('user','assistant')),
  content    text not null check (char_length(content) <= 8000),
  created_at timestamptz not null default now()
);
alter table public.chats enable row level security;
create policy "ver mis chats"    on public.chats for select to authenticated using (user_id = auth.uid());
create policy "crear mis chats"  on public.chats for insert to authenticated with check (user_id = auth.uid());
create policy "borrar mis chats" on public.chats for delete to authenticated using (user_id = auth.uid());

create table if not exists public.contacto (
  id         bigint generated always as identity primary key,
  email      text not null check (char_length(email) between 5 and 200),
  mensaje    text not null check (char_length(mensaje) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.contacto enable row level security;
-- Cualquiera puede enviar, pero nadie puede leer desde la web (tú los ves en el panel de Supabase).
create policy "enviar contacto" on public.contacto for insert to anon, authenticated with check (true);
