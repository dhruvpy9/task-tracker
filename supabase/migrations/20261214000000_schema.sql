-- =============================================================================
-- Task & phase tracker — schema
-- Tables, enums, indexes, triggers, RLS, realtime.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.task_status as enum ('todo', 'in_progress', 'delayed', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_priority as enum ('low', 'medium', 'high');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.phase_status as enum ('active', 'upcoming', 'completed');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  name            text not null,
  avatar_initials text not null,
  color           text not null default '#71717A'
);

create table if not exists public.phases (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(btrim(title)) > 0),
  description text,
  status      public.phase_status not null default 'upcoming',
  sort_order  integer not null default 0,
  target_date date,
  created_at  timestamptz not null default now()
);

create table if not exists public.tasks (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(btrim(title)) > 0),
  notes        text,
  status       public.task_status not null default 'todo',
  priority     public.task_priority not null default 'medium',
  assignee_id  uuid references public.profiles (id) on delete set null,
  phase_id     uuid references public.phases (id) on delete set null,
  due_date     date,
  is_today     boolean not null default false,
  delay_reason text,
  revised_date date,
  completed_at timestamptz,
  completed_by uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  -- A delayed task must always carry a non-blank reason.
  constraint tasks_delayed_requires_reason check (
    status <> 'delayed'
    or (delay_reason is not null and char_length(btrim(delay_reason)) > 0)
  )
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists tasks_status_idx       on public.tasks (status);
create index if not exists tasks_assignee_idx     on public.tasks (assignee_id);
create index if not exists tasks_phase_idx        on public.tasks (phase_id);
create index if not exists tasks_due_date_idx     on public.tasks (due_date);
create index if not exists tasks_completed_at_idx on public.tasks (completed_at desc);
create index if not exists phases_sort_order_idx  on public.phases (sort_order);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- completed_at / completed_by bookkeeping.
--  * entering 'completed': stamp completed_at (unless provided) and, when a
--    real user is acting, completed_by = auth.uid(). With no auth context
--    (seed / SQL editor) an explicit completed_by is kept as-is.
--  * leaving 'completed': clear both.
create or replace function public.set_completion_fields()
returns trigger
language plpgsql
as $$
declare
  was_completed boolean := (tg_op = 'UPDATE' and old.status = 'completed');
begin
  if new.status = 'completed' then
    if not was_completed then
      new.completed_at := coalesce(
        case when tg_op = 'INSERT' then new.completed_at end,
        now()
      );
      if auth.uid() is not null then
        new.completed_by := auth.uid();
      end if;
    end if;
  else
    new.completed_at := null;
    new.completed_by := null;
  end if;
  return new;
end;
$$;

drop trigger if exists tasks_set_completion_fields on public.tasks;
create trigger tasks_set_completion_fields
  before insert or update of status on public.tasks
  for each row execute function public.set_completion_fields();

-- ---------------------------------------------------------------------------
-- Team membership helper
-- SECURITY DEFINER so RLS policies on profiles don't recurse into themselves.
-- ---------------------------------------------------------------------------
create or replace function public.is_team_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid());
$$;

revoke all on function public.is_team_member() from public, anon;
grant execute on function public.is_team_member() to authenticated;

-- ---------------------------------------------------------------------------
-- RPC: move every unfinished task from one phase to another.
-- ---------------------------------------------------------------------------
create or replace function public.move_open_tasks(from_phase uuid, to_phase uuid)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  moved integer;
begin
  if not public.is_team_member() then
    raise exception 'not a team member' using errcode = '42501';
  end if;

  update public.tasks
     set phase_id = to_phase
   where phase_id = from_phase
     and status <> 'completed';

  get diagnostics moved = row_count;
  return moved;
end;
$$;

revoke all on function public.move_open_tasks(uuid, uuid) from public, anon;
grant execute on function public.move_open_tasks(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row-Level Security: only team members (rows in profiles) see anything.
-- Profiles are created by an admin (seed / dashboard) — no self-insert.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.phases   enable row level security;
alter table public.tasks    enable row level security;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated using (public.is_team_member());

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists phases_all on public.phases;
create policy phases_all on public.phases
  for all to authenticated
  using (public.is_team_member()) with check (public.is_team_member());

drop policy if exists tasks_all on public.tasks;
create policy tasks_all on public.tasks
  for all to authenticated
  using (public.is_team_member()) with check (public.is_team_member());

revoke all on public.profiles, public.phases, public.tasks from anon;

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------
alter table public.tasks  replica identity full;
alter table public.phases replica identity full;

do $$ begin
  alter publication supabase_realtime add table public.tasks;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.phases;
exception when duplicate_object then null; end $$;
