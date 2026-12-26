begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select no_plan();

-- Ana chooses badges, Bia reads the feed.
insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'ana@example.com', '{"name":"Ana"}', now()),
  ('bbbbbbbb-0000-4000-8000-000000000002', 'bia@example.com', '{"name":"Bia"}', now());
insert into granted_achievements (user_id, achievement_id) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'mentor'),
  ('aaaaaaaa-0000-4000-8000-000000000001', 'beta-tester');
insert into posts (id, user_id, content) values
  ('cccccccc-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'hello');
insert into comments (post_id, user_id, content) values
  ('cccccccc-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'again');

create function pg_temp.act_as(member uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', member, 'role', 'authenticated')::text, true),
    set_config('role', 'authenticated', true)
$$;
grant execute on all functions in schema pg_temp to authenticated;

select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select lives_ok($$select set_shown_badges(array['mentor','beta-tester'], 'UTC')$$, 'shows unlocked badges');
select throws_ok($$select set_shown_badges(array['medical-partner'], 'UTC')$$, '42501', null, 'refuses a locked badge');
select throws_ok($$select set_shown_badges(array['mentor','beta-tester','mentor','x'], 'UTC')$$, '22023', null, 'refuses more than three');
select throws_ok($$select set_shown_badges(null, 'UTC')$$, '22023', null, 'refuses a missing list');
select throws_ok($$update profiles set badges = array['medical-partner']$$, '42501', null, 'the column cannot be written directly');

select pg_temp.act_as('bbbbbbbb-0000-4000-8000-000000000002');
select is((select author_badges from posts_feed), array['mentor','beta-tester'], 'others see them on posts');
select is((select author_badges from comments_feed), array['mentor','beta-tester'], 'and on comments');

-- A later change of name must keep the choice, and a withdrawn grant must leave the feed.
reset role;
update auth.users set raw_user_meta_data = '{"name":"Ana Maria","equipped_badges":["medical-partner"]}'
where email = 'ana@example.com';
select is((select badges from profiles where id = 'aaaaaaaa-0000-4000-8000-000000000001'),
  array['mentor','beta-tester'], 'the metadata neither adds nor removes badges');
delete from granted_achievements where achievement_id = 'mentor';
select is((select badges from profiles where id = 'aaaaaaaa-0000-4000-8000-000000000001'),
  array['beta-tester'], 'a withdrawn grant is no longer shown');

select set_config('request.jwt.claims', '', true);
set local role anon;
select throws_ok($$select set_shown_badges(array[]::text[], 'UTC')$$, '42501', null, 'a visitor cannot call it');

select * from finish();
rollback;
