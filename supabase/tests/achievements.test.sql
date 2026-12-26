begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select no_plan();

-- Ana is the user under test, Bia is another member.
insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'ana@example.com', '{"name":"Ana"}', now()),
  ('bbbbbbbb-0000-4000-8000-000000000002', 'bia@example.com', '{"name":"Bia"}', now());

create function pg_temp.act_as(member uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', member, 'role', 'authenticated')::text, true),
    set_config('role', 'authenticated', true)
$$;
create function pg_temp.progress_of(id text) returns text language sql as $$
  select progress || '/' || goal || case when is_unlocked then ' unlocked' else ' locked' end
  from public.get_achievements('America/Sao_Paulo') where achievement_id = id
$$;
grant execute on all functions in schema pg_temp to authenticated;

-- A new account
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select is((select count(*)::int from get_achievements('America/Sao_Paulo')), 14, 'lists the 14 achievements');
select is((select count(*)::int from get_achievements('America/Sao_Paulo') where is_unlocked or progress > 0), 0, 'a new account has nothing');
select throws_ok($$select * from get_achievements('Nowhere/City')$$, '22023', null, 'rejects an unknown time zone, even without records');
select throws_ok($$select * from get_achievements(null)$$, '22023', null, 'rejects a missing time zone');

-- CA2: metadata is written by the user, so it unlocks nothing
reset role;
update auth.users set raw_user_meta_data = raw_user_meta_data ||
  '{"unlocked_badges":["medical-partner","app-developer","streak-master"],"equipped_badges":["medical-partner"]}'
where email = 'ana@example.com';
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select is((select count(*)::int from get_achievements('America/Sao_Paulo') where is_unlocked), 0, 'metadata unlocks nothing');

-- CA6a: no path to self-grant
select throws_ok($$insert into granted_achievements (user_id, achievement_id) values (auth.uid(), 'medical-partner')$$, '42501', null, 'a member cannot grant to self');
select throws_ok($$insert into granted_achievements (user_id, achievement_id) values ('bbbbbbbb-0000-4000-8000-000000000002', 'mentor')$$, '42501', null, 'a member cannot grant to others');
select throws_ok($$update granted_achievements set achievement_id = 'mentor'$$, '42501', null, 'a member cannot change a grant');
select throws_ok($$delete from granted_achievements$$, '42501', null, 'a member cannot remove a grant');
select throws_ok($$truncate granted_achievements$$, '42501', null, 'a member cannot empty the table');
select throws_ok($$merge into granted_achievements g using (select auth.uid() as id) s on g.user_id = s.id
  when not matched then insert (user_id, achievement_id) values (s.id, 'mentor')$$, '42501', null, 'a member cannot merge a grant');
select throws_ok($$copy granted_achievements from program 'true'$$, '42501', null, 'a member cannot copy into the table');

-- CA6b: the server sets the dates that streaks count
select throws_ok($$insert into user_glucose (user_id, value, created_at) values (auth.uid(), 100, now() - interval '1 day')$$, '42501', null, 'cannot backdate a glucose record');
select throws_ok($$insert into insulin_records (user_id, units, type, reason, created_at) values (auth.uid(), 1, 'rapid', 'meal', now() - interval '1 day')$$, '42501', null, 'cannot backdate an insulin record');
select throws_ok($$insert into meals (user_id, created_at) values (auth.uid(), now() - interval '1 day')$$, '42501', null, 'cannot backdate a meal');
select throws_ok($$insert into record_views (user_id, viewed_at) values (auth.uid(), now() - interval '1 day')$$, '42501', null, 'cannot backdate a visit');
select throws_ok($$insert into record_views (user_id) values ('bbbbbbbb-0000-4000-8000-000000000002')$$, '42501', null, 'cannot register a visit for someone else');
select throws_ok($$update user_glucose set created_at = now() - interval '1 day'$$, '42501', null, 'cannot change the date later');

-- What the app writes still works
select lives_ok($$insert into user_glucose (user_id, value, measured_at) values (auth.uid(), 100, now() - interval '3 days')$$, 'the app still registers glucose');
select lives_ok($$insert into insulin_records (user_id, units, type, reason, applied_at)
  select auth.uid(), 5, 'rapid', 'meal', now() - make_interval(days => d) from generate_series(0, 39) d$$, 'the app still registers insulin, also with a past date');
select lives_ok($$select register_meal('[{"food_name":"Arroz","portion_label":"50 g","grams":50,"total_calories":64,"total_carbs":14,"total_protein":1,"total_fat":0,"total_fiber":1}]')$$, 'the app still registers meals');
select lives_ok($$insert into record_views (user_id) select auth.uid() from generate_series(1, 5)$$, 'the app registers visits to the records');
select is(pg_temp.progress_of('insulin-tracker'), '1/30 locked', '40 doses with past dates typed today are one day');
select is(pg_temp.progress_of('data-analyst'), '1/4 locked', 'several visits on one day count once');
select is(pg_temp.progress_of('carb-counter'), '1/100 locked', 'counts the meal');

-- History, which only the owner of the database can write
reset role;
delete from user_glucose; delete from insulin_records; delete from meals; delete from record_views;
create function pg_temp.day(n int, clock text default '12:00') returns timestamptz language sql as $$
  select ((date '2026-03-01' + n) + clock::time) at time zone 'America/Sao_Paulo'
$$;
-- CA1, CA3: 7 days, one missed, 2 more
insert into meals (user_id, created_at)
  select 'aaaaaaaa-0000-4000-8000-000000000001', pg_temp.day(d) from generate_series(0, 9) d where d <> 7;
-- CA4: 22:00 and 23:00 in Sao Paulo are the next day in UTC
insert into insulin_records (user_id, units, type, reason, created_at) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 1, 'rapid', 'meal', pg_temp.day(0, '20:00')),
  ('aaaaaaaa-0000-4000-8000-000000000001', 1, 'rapid', 'meal', pg_temp.day(0, '22:00')),
  ('aaaaaaaa-0000-4000-8000-000000000001', 1, 'rapid', 'meal', pg_temp.day(0, '23:00'));
-- 14 days with 4 readings, 3 of them in range; the last day has only 3 readings
insert into user_glucose (user_id, value, measured_at, created_at)
  select 'aaaaaaaa-0000-4000-8000-000000000001', v.value, pg_temp.day(d, v.clock), pg_temp.day(d, v.clock)
  from generate_series(0, 14) d, (values (70, '08:00'), (180, '12:00'), (100, '16:00'), (250, '20:00')) v (value, clock)
  where d < 14 or v.value <> 250;
insert into record_views (user_id, viewed_at)
  select 'aaaaaaaa-0000-4000-8000-000000000001', at from unnest(array[
    pg_temp.day(28), pg_temp.day(29), pg_temp.day(30), pg_temp.day(31), pg_temp.day(32)]) at;

select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select is(pg_temp.progress_of('meal-master'), '7/7 unlocked', 'a missed day does not take the longest streak away');
select is(pg_temp.progress_of('insulin-tracker'), '1/30 locked', 'days follow the time zone of the user');
select is((select progress from get_achievements('UTC') where achievement_id = 'insulin-tracker'), 2, 'the same doses are two days in UTC');
select is(pg_temp.progress_of('streak-master'), '15/60 locked', 'several readings on one day count one day');
select is(pg_temp.progress_of('glucose-logger'), '59/200 locked', 'counts every reading');
select is(pg_temp.progress_of('time-in-range'), '14/14 unlocked', 'days with fewer than 4 readings do not count');
select is(pg_temp.progress_of('data-analyst'), '3/4 locked', 'visits are not added across months');
select is(pg_temp.progress_of('safety-first'), '0/1 locked', 'no low reading, no recovery');

-- time-in-range and safety-first edges
reset role;
delete from user_glucose;
insert into user_glucose (user_id, value, measured_at, created_at)
  select 'aaaaaaaa-0000-4000-8000-000000000001', v.value, pg_temp.day(0, v.clock), pg_temp.day(0, v.clock)
  from (values (69, '08:00'), (75, '09:01'), (60, '12:00'), (190, '12:20')) v (value, clock);
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select is(pg_temp.progress_of('safety-first'), '0/1 locked', 'too late or above the range is not a recovery');
select is(pg_temp.progress_of('time-in-range'), '0/14 locked', 'a day below 70% in range does not count');
reset role;
insert into user_glucose (user_id, value, measured_at) values ('aaaaaaaa-0000-4000-8000-000000000001', 70, pg_temp.day(0, '13:00'));
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select is(pg_temp.progress_of('safety-first'), '1/1 unlocked', 'back in range within an hour');

-- CA5: only likes from other people
insert into posts (id, user_id, content) values ('10000000-0000-4000-8000-000000000000', auth.uid(), 'post');
insert into comments (id, post_id, user_id, content) values
  ('20000000-0000-4000-8000-000000000000', '10000000-0000-4000-8000-000000000000', auth.uid(), 'help');
insert into comment_likes (comment_id, user_id) values ('20000000-0000-4000-8000-000000000000', auth.uid());
select is(pg_temp.progress_of('community-helper'), '0/500 locked', 'own likes do not count');
select pg_temp.act_as('bbbbbbbb-0000-4000-8000-000000000002');
insert into comment_likes (comment_id, user_id) values ('20000000-0000-4000-8000-000000000000', auth.uid());
select is((select count(*)::int from get_achievements('America/Sao_Paulo') where progress > 0), 0, 'records of others do not count for Bia');
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select is(pg_temp.progress_of('community-helper'), '1/500 locked', 'likes from others count');

-- CA6: the owners grant, with the SQL documented in the spec
reset role;
insert into public.granted_achievements (user_id, achievement_id)
select id, 'medical-partner' from auth.users
where email = lower('Ana@example.com') and email_confirmed_at is not null
on conflict do nothing;
select throws_ok($$insert into granted_achievements (user_id, achievement_id) values ('aaaaaaaa-0000-4000-8000-000000000001', 'streak-master')$$, '23514', null, 'a computed achievement cannot be granted');
set local role service_role;
select lives_ok($$insert into granted_achievements (user_id, achievement_id) values ('bbbbbbbb-0000-4000-8000-000000000002', 'mentor')$$, 'service_role grants');
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select is(pg_temp.progress_of('medical-partner'), '1/1 unlocked', 'Ana has the granted achievement');
select is(pg_temp.progress_of('mentor'), '0/1 locked', 'Ana does not get the one of Bia');
select is((select count(*)::int from granted_achievements), 1, 'a member reads only the own grants');
select throws_ok($$delete from granted_achievements$$, '42501', null, 'a member cannot remove an existing grant');
select throws_ok($$update granted_achievements set achievement_id = 'app-developer'$$, '42501', null, 'a member cannot change an existing grant');

-- Visitors
reset role;
select set_config('request.jwt.claims', '', true);
set local role anon;
select throws_ok($$select * from get_achievements('UTC')$$, '42501', null, 'a visitor cannot call the function');
select throws_ok($$select * from granted_achievements$$, '42501', null, 'a visitor cannot read grants');
select throws_ok($$insert into granted_achievements (user_id, achievement_id) values ('aaaaaaaa-0000-4000-8000-000000000001', 'mentor')$$, '42501', null, 'a visitor cannot grant');
reset role;

-- Nothing the API exposes can write for the members on their behalf
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef and has_function_privilege('authenticated', p.oid, 'execute')
    and p.prosrc ilike '%granted_achievements%'), 0, 'no function open to members writes grants with owner rights');

select * from finish();
rollback;
