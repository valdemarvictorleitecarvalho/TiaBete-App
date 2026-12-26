begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(14);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'bia@example.test');

create function pg_temp.sign_in(user_id text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', user_id, 'role', 'authenticated')::text, true),
         set_config('request.jwt.claim.sub', user_id, true);
$$;

set local role authenticated;
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');

select lives_ok(
  $$insert into support_contacts (name, phone) values ('Carla', '(11) 91111-2222')$$,
  'the owner creates a contact');
select lives_ok(
  $$insert into support_contacts (name, phone) values ('Davi', '+351 912 345 678')$$,
  'a number with country code is accepted');
select is((select count(*) from support_contacts), 2::bigint, 'the owner reads the contacts');
select throws_ok(
  $$insert into support_contacts (name, phone) values ('Eva', '123')$$, '23514', null,
  'a short phone is refused');
select throws_ok(
  $$insert into support_contacts (name, phone) values ('Eva', '11911112222 ramal 3')$$, '23514', null,
  'a phone with letters is refused');
select throws_ok(
  $$insert into support_contacts (name, phone) values ('  ', '11911112222')$$, '23514', null,
  'a blank name is refused');

select pg_temp.sign_in('00000000-0000-0000-0000-00000000000b');

select is((select count(*) from support_contacts), 0::bigint, 'another user reads nothing');
select throws_ok(
  $$insert into support_contacts (user_id, name, phone)
    values ('00000000-0000-0000-0000-00000000000a', 'Intruso', '11911112222')$$, '42501', null,
  'another user cannot create a contact for the owner');
select lives_ok($$delete from support_contacts$$, 'a delete by another user runs');
select throws_ok(
  $$update support_contacts set phone = '11900000000'$$, '42501', null,
  'contacts are not editable');

select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');
select is((select count(*) from support_contacts), 2::bigint, 'and removes none of the owner rows');

set local role anon;
select throws_ok($$select * from support_contacts$$, '42501', null, 'anonymous cannot read');
select throws_ok(
  $$insert into support_contacts (name, phone) values ('Eva', '11911112222')$$, '42501', null,
  'anonymous cannot write');

reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select is((select count(*) from support_contacts), 0::bigint, 'deleting the account removes the contacts');

select * from finish();
rollback;
