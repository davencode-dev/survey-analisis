-- ============================================================================
-- Survey comments app — initial schema
-- ============================================================================

-- ── Tables ─────────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.importance_votes (
  comment_id uuid not null references public.comments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  value smallint not null check (value between 1 and 3),
  updated_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create table if not exists public.area_votes (
  comment_id uuid not null references public.comments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  area text not null check (area in ('team', 'section', 'company')),
  updated_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create table if not exists public.proposed_actions (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid not null references public.comments(id) on delete cascade,
  text text not null,
  proposed_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.action_votes (
  action_id uuid not null references public.proposed_actions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (action_id, user_id)
);

create table if not exists public.examples (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid not null references public.comments(id) on delete cascade,
  text text not null,
  added_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ── Indexes ────────────────────────────────────────────────────────────────

create index if not exists comments_created_at_idx on public.comments (created_at desc);
create index if not exists importance_votes_comment_idx on public.importance_votes (comment_id);
create index if not exists area_votes_comment_idx on public.area_votes (comment_id);
create index if not exists proposed_actions_comment_idx on public.proposed_actions (comment_id);
create index if not exists action_votes_action_idx on public.action_votes (action_id);
create index if not exists examples_comment_idx on public.examples (comment_id);

-- ── Row Level Security ─────────────────────────────────────────────────────

alter table public.profiles          enable row level security;
alter table public.comments          enable row level security;
alter table public.importance_votes  enable row level security;
alter table public.area_votes        enable row level security;
alter table public.proposed_actions  enable row level security;
alter table public.action_votes      enable row level security;
alter table public.examples          enable row level security;

-- profiles: cualquier autenticado puede ver; solo el dueño puede insertar/actualizar
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select to authenticated using (true);

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

-- comments: todos ven; insertas como tú; borras solo los tuyos
drop policy if exists "comments_select_authenticated" on public.comments;
create policy "comments_select_authenticated"
  on public.comments for select to authenticated using (true);

drop policy if exists "comments_insert_self" on public.comments;
create policy "comments_insert_self"
  on public.comments for insert to authenticated
  with check (auth.uid() = created_by);

drop policy if exists "comments_delete_self" on public.comments;
create policy "comments_delete_self"
  on public.comments for delete to authenticated
  using (auth.uid() = created_by);

-- importance_votes: cada usuario gestiona su propia fila
drop policy if exists "importance_votes_select" on public.importance_votes;
create policy "importance_votes_select"
  on public.importance_votes for select to authenticated using (true);

drop policy if exists "importance_votes_insert" on public.importance_votes;
create policy "importance_votes_insert"
  on public.importance_votes for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "importance_votes_update" on public.importance_votes;
create policy "importance_votes_update"
  on public.importance_votes for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "importance_votes_delete" on public.importance_votes;
create policy "importance_votes_delete"
  on public.importance_votes for delete to authenticated
  using (auth.uid() = user_id);

-- area_votes: idem
drop policy if exists "area_votes_select" on public.area_votes;
create policy "area_votes_select"
  on public.area_votes for select to authenticated using (true);

drop policy if exists "area_votes_insert" on public.area_votes;
create policy "area_votes_insert"
  on public.area_votes for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "area_votes_update" on public.area_votes;
create policy "area_votes_update"
  on public.area_votes for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "area_votes_delete" on public.area_votes;
create policy "area_votes_delete"
  on public.area_votes for delete to authenticated
  using (auth.uid() = user_id);

-- proposed_actions: todos ven; insertas como tú; borras solo las tuyas
drop policy if exists "proposed_actions_select" on public.proposed_actions;
create policy "proposed_actions_select"
  on public.proposed_actions for select to authenticated using (true);

drop policy if exists "proposed_actions_insert_self" on public.proposed_actions;
create policy "proposed_actions_insert_self"
  on public.proposed_actions for insert to authenticated
  with check (auth.uid() = proposed_by);

drop policy if exists "proposed_actions_delete_self" on public.proposed_actions;
create policy "proposed_actions_delete_self"
  on public.proposed_actions for delete to authenticated
  using (auth.uid() = proposed_by);

-- action_votes: cada usuario gestiona su propia fila
drop policy if exists "action_votes_select" on public.action_votes;
create policy "action_votes_select"
  on public.action_votes for select to authenticated using (true);

drop policy if exists "action_votes_insert" on public.action_votes;
create policy "action_votes_insert"
  on public.action_votes for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "action_votes_delete" on public.action_votes;
create policy "action_votes_delete"
  on public.action_votes for delete to authenticated
  using (auth.uid() = user_id);

-- examples: todos ven; insertas como tú; borras solo los tuyos
drop policy if exists "examples_select" on public.examples;
create policy "examples_select"
  on public.examples for select to authenticated using (true);

drop policy if exists "examples_insert_self" on public.examples;
create policy "examples_insert_self"
  on public.examples for insert to authenticated
  with check (auth.uid() = added_by);

drop policy if exists "examples_delete_self" on public.examples;
create policy "examples_delete_self"
  on public.examples for delete to authenticated
  using (auth.uid() = added_by);

-- ── Realtime ───────────────────────────────────────────────────────────────
-- Publicamos las tablas para suscripción en vivo. Usamos un bloque DO para que
-- la migración sea idempotente: si la tabla ya está en la publicación,
-- ignoramos el error.

do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'profiles',
      'comments',
      'importance_votes',
      'area_votes',
      'proposed_actions',
      'action_votes',
      'examples'
    ])
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then
      null;
    end;
  end loop;
end $$;
