-- The records screen queries without a user filter: row level security is what keeps accounts apart.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'records-a@example.com'),
  ('00000000-0000-0000-0000-0000000000b2', 'records-b@example.com');

insert into public.user_glucose (user_id, value) values
  ('00000000-0000-0000-0000-0000000000a1', 101),
  ('00000000-0000-0000-0000-0000000000b2', 202);
insert into public.insulin_records (user_id, units, type, reason) values
  ('00000000-0000-0000-0000-0000000000a1', 1, 'rapid', 'meal'),
  ('00000000-0000-0000-0000-0000000000b2', 2, 'rapid', 'meal');
insert into public.meals (id, user_id) values
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000000a1'),
  ('00000000-0000-0000-0000-00000000bbbb', '00000000-0000-0000-0000-0000000000b2');
insert into public.meal_items (meal_id, food_name, portion_label, grams,
  total_calories, total_carbs, total_protein, total_fat, total_fiber) values
  ('00000000-0000-0000-0000-00000000aaaa', 'Food A', '1', 1, 0, 0, 0, 0, 0),
  ('00000000-0000-0000-0000-00000000bbbb', 'Food B', '1', 1, 0, 0, 0, 0, 0);

set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';

select results_eq('select value::int from public.user_glucose', array[101], 'A reads only their glucose');
select results_eq('select units::int from public.insulin_records', array[1], 'A reads only their insulin');
select results_eq('select id::text from public.meals', array['00000000-0000-0000-0000-00000000aaaa'], 'A reads only their meals');
select results_eq('select food_name from public.meal_items', array['Food A'], 'A reads only their meal items');

set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-0000000000b2", "role": "authenticated"}';

select results_eq('select value::int from public.user_glucose', array[202], 'B reads only their glucose');
select results_eq('select units::int from public.insulin_records', array[2], 'B reads only their insulin');
select results_eq('select id::text from public.meals', array['00000000-0000-0000-0000-00000000bbbb'], 'B reads only their meals');
select results_eq('select food_name from public.meal_items', array['Food B'], 'B reads only their meal items');

select * from finish();
rollback;
