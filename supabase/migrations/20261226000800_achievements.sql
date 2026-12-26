-- Achievements the owners of the app give by hand. Members only read their own: no policy or grant lets them write.
create table public.granted_achievements (
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_id text not null
    check (achievement_id in ('top-contributor', 'beta-tester', 'mentor', 'medical-partner', 'app-developer')),
  granted_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);
alter table public.granted_achievements enable row level security;
create policy "owner reads" on public.granted_achievements for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.granted_achievements from anon, authenticated, service_role;
grant select on public.granted_achievements to authenticated;
grant select, insert, delete on public.granted_achievements to service_role;

-- When the user opened the records screen. The user inserts a row, the server sets the time.
create table public.record_views (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  viewed_at timestamptz not null default now()
);
create index on public.record_views (user_id, viewed_at);
alter table public.record_views enable row level security;
create policy "owner reads" on public.record_views for select to authenticated using (user_id = (select auth.uid()));
create policy "owner registers" on public.record_views for insert to authenticated with check (user_id = (select auth.uid()));
revoke all on public.record_views from anon, authenticated;
grant select, insert (user_id) on public.record_views to authenticated;

-- Streaks count created_at. The user picks the date of a dose, so counting that one would allow a month in a minute.
revoke insert on public.user_glucose, public.insulin_records, public.meals from authenticated;
grant insert (id, user_id, value, measured_at) on public.user_glucose to authenticated;
grant insert (id, user_id, units, type, reason, applied_at) on public.insulin_records to authenticated;
grant insert (id, user_id, eaten_at) on public.meals to authenticated;

-- Runs as the caller, under RLS. Nothing here comes from the auth metadata, which the user can write.
create function public.get_achievements(time_zone text)
returns table (achievement_id text, progress integer, goal integer, is_unlocked boolean)
language plpgsql stable security invoker set search_path = '' as $$
declare
  caller uuid := auth.uid();
begin
  -- Without this, an account with no records would accept any time zone and a null one would erase every streak.
  if time_zone is null then
    raise exception 'The time zone is required' using errcode = '22023';
  end if;
  perform now() at time zone time_zone;

  return query
  with readings as (
    select g.value, g.measured_at, (g.created_at at time zone time_zone)::date as day
    from public.user_glucose g where g.user_id = caller
  ),
  user_meals as (
    select (m.created_at at time zone time_zone)::date as day from public.meals m where m.user_id = caller
  ),
  active_days (id, day) as (
    select 'streak-master', r.day from readings r
    union
    select 'meal-master', m.day from user_meals m
    union
    select 'insulin-tracker', (i.created_at at time zone time_zone)::date
    from public.insulin_records i where i.user_id = caller
    union
    -- Same range as the records screen. It is fixed because the user can edit the personal goal.
    select 'time-in-range', r.day from readings r
    group by r.day
    having count(*) >= 4 and 100 * count(*) filter (where r.value between 70 and 180) >= 70 * count(*)
  ),
  -- Consecutive days minus their position give the same date, which identifies the streak.
  numbered_days as (
    select d.id, d.day - (row_number() over (partition by d.id order by d.day))::integer as streak from active_days d
  ),
  streaks as (
    select n.id, n.streak, count(*) as days from numbered_days n group by n.id, n.streak
  ),
  measured (id, value) as (
    select s.id, max(s.days) from streaks s group by s.id
    union all
    select 'glucose-logger', count(*) from readings
    union all
    select 'carb-counter', count(*) from user_meals
    union all
    select 'data-analyst', max(v.days) from (
      select count(distinct (w.viewed_at at time zone time_zone)::date) as days
      from public.record_views w where w.user_id = caller
      group by date_trunc('month', w.viewed_at at time zone time_zone)
    ) v
    union all
    select 'safety-first', count(*) from (
      select 1 from readings low
      join readings recovery on recovery.measured_at > low.measured_at
        and recovery.measured_at <= low.measured_at + interval '1 hour'
        and recovery.value between 70 and 180
      where low.value < 70
      limit 1
    ) r
    union all
    select 'community-helper', count(*)
    from public.comments c
    join public.comment_likes l on l.comment_id = c.id and l.user_id <> c.user_id
    where c.user_id = caller
    union all
    select g.achievement_id, 1 from public.granted_achievements g where g.user_id = caller
  )
  select t.id, least(coalesce(m.value, 0), t.goal)::integer, t.goal, coalesce(m.value, 0) >= t.goal
  from (values
    ('streak-master', 60), ('glucose-logger', 200), ('meal-master', 7), ('carb-counter', 100),
    ('insulin-tracker', 30), ('time-in-range', 14), ('data-analyst', 4), ('safety-first', 1),
    ('community-helper', 500),
    ('top-contributor', 1), ('beta-tester', 1), ('mentor', 1), ('medical-partner', 1), ('app-developer', 1)
  ) as t (id, goal)
  left join measured m on m.id = t.id;
end $$;

revoke execute on function public.get_achievements(text) from public, anon;
grant execute on function public.get_achievements(text) to authenticated;
