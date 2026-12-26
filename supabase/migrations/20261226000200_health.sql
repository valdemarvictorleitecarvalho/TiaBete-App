create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table public.user_goals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  min_glucose smallint not null check (min_glucose > 0),
  max_glucose smallint not null check (max_glucose <= 600),
  updated_at timestamptz not null default now(),
  check (min_glucose < max_glucose)
);

-- Grams of carbohydrate covered by 1 unit of insulin. Null = not informed.
create table public.user_insulin_ratio (
  user_id uuid primary key references auth.users (id) on delete cascade,
  custom_by_time boolean not null default false,
  single_ratio numeric(4,1) check (single_ratio > 0),
  breakfast_ratio numeric(4,1) check (breakfast_ratio > 0),
  lunch_ratio numeric(4,1) check (lunch_ratio > 0),
  dinner_ratio numeric(4,1) check (dinner_ratio > 0),
  supper_ratio numeric(4,1) check (supper_ratio > 0),
  updated_at timestamptz not null default now()
);

-- Limits below catch typing errors. They are not clinical advice.
create table public.user_glucose (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  value smallint not null check (value between 10 and 1000), -- mg/dL
  measured_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index on public.user_glucose (user_id, measured_at desc);

create table public.insulin_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  units numeric(4,1) not null check (units > 0 and units <= 300),
  type text not null check (type in ('basal', 'rapid', 'mixed')),
  reason text not null check (reason in ('meal', 'correction', 'other')),
  applied_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index on public.insulin_records (user_id, applied_at desc);

create trigger set_updated_at before update on public.user_goals
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.user_insulin_ratio
  for each row execute function public.set_updated_at();

alter table public.user_goals enable row level security;
alter table public.user_insulin_ratio enable row level security;
alter table public.user_glucose enable row level security;
alter table public.insulin_records enable row level security;

create policy "owner only" on public.user_goals for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner only" on public.user_insulin_ratio for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner only" on public.user_glucose for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner only" on public.insulin_records for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Policies choose the rows, grants choose the operations. user_sensor had no explicit grant.
revoke all on public.user_goals, public.user_insulin_ratio, public.user_glucose,
  public.insulin_records, public.user_sensor from anon, authenticated;
grant select, insert, update, delete on public.user_goals, public.user_insulin_ratio, public.user_sensor to authenticated;
grant select, insert, delete on public.user_glucose, public.insulin_records to authenticated;
