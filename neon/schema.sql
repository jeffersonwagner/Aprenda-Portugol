-- Aprenda Portugol — schema de progresso na nuvem
--
-- Como usar: em um projeto Neon com a Data API e o Better Auth ativados, abra o
-- "SQL Editor" e rode este arquivo inteiro uma vez. Ele cria as tabelas de
-- progresso e as políticas de RLS (Row Level Security) que garantem que cada
-- usuário só enxerga e altera os próprios dados, nunca os de outra pessoa.
-- Depois, na página "Data API", clique em "Refresh schema cache".
--
-- Pode rodar de novo com segurança: os "if not exists" e "drop policy if
-- exists" evitam erro em uma segunda execução.

-- ───────────────────────── Progresso da trilha ─────────────────────────
create table if not exists public.lesson_progress (
  user_id uuid primary key references neon_auth."user" (id) on delete cascade,
  xp integer not null default 0,
  streak integer not null default 0,
  best_streak integer not null default 0,
  last_active_date date,
  lesson_progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Para bancos criados antes desta coluna
alter table public.lesson_progress add column if not exists best_streak integer not null default 0;

alter table public.lesson_progress enable row level security;

drop policy if exists "select own lesson progress" on public.lesson_progress;
create policy "select own lesson progress" on public.lesson_progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "insert own lesson progress" on public.lesson_progress;
create policy "insert own lesson progress" on public.lesson_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "update own lesson progress" on public.lesson_progress;
create policy "update own lesson progress" on public.lesson_progress
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ───────────────────────── Progresso dos flashcards ─────────────────────────
create table if not exists public.flashcards_progress (
  user_id uuid primary key references neon_auth."user" (id) on delete cascade,
  results jsonb not null default '{}'::jsonb,
  total_score integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.flashcards_progress enable row level security;

drop policy if exists "select own flashcards progress" on public.flashcards_progress;
create policy "select own flashcards progress" on public.flashcards_progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "insert own flashcards progress" on public.flashcards_progress;
create policy "insert own flashcards progress" on public.flashcards_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "update own flashcards progress" on public.flashcards_progress;
create policy "update own flashcards progress" on public.flashcards_progress
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ───────────────────────── Permissões da Data API ─────────────────────────
-- Só o que o app usa: ninguém apaga linhas pela API, e visitantes não têm acesso.
grant usage on schema public to authenticated;
revoke all on public.lesson_progress, public.flashcards_progress from authenticated, anonymous;
grant select, insert, update on public.lesson_progress, public.flashcards_progress to authenticated;

-- ───────────────────────── updated_at automático ─────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on public.lesson_progress;
create trigger set_updated_at
  before update on public.lesson_progress
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.flashcards_progress;
create trigger set_updated_at
  before update on public.flashcards_progress
  for each row execute function public.set_updated_at();
