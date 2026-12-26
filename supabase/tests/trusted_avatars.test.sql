begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select no_plan();

insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'ana@example.com', '{"name":"Ana Souza"}');

-- What profiles keeps when the user writes this URL in the metadata
create function pg_temp.stored(url text) returns text language plpgsql as $$
begin
  update auth.users set raw_user_meta_data = jsonb_build_object('name', 'Ana Souza', 'avatar_url', url)
  where email = 'ana@example.com';
  return (select avatar_url from public.profiles where id = 'aaaaaaaa-0000-4000-8000-000000000001');
end $$;

select is(pg_temp.stored(url), kept, coalesce(replace(url, E'\n', ' '), 'no avatar')) from (values
  (null, null),
  ('', null),
  -- Google
  ('https://lh3.googleusercontent.com/a/ACg8oc=s96-c', 'https://lh3.googleusercontent.com/a/ACg8oc=s96-c'),
  ('http://lh3.googleusercontent.com/a', null),
  ('https://lh3.googleusercontent.com.evil.example/a', null),
  ('https://lh3.googleusercontent.com@evil.example/a', null),
  ('https://evil.example/https://lh3.googleusercontent.com/a', null),
  (E'https://evil.example/\nhttps://lh3.googleusercontent.com/a', null),
  ('https://lh3xgoogleusercontent.com/a', null),
  -- Bucket: the path is kept and the host is not
  ('https://p.supabase.co/storage/v1/object/public/avatars/aaaaaaaa-0000-4000-8000-000000000001-17.png',
    'aaaaaaaa-0000-4000-8000-000000000001-17.png'),
  ('https://p.supabase.co/storage/v1/object/public/avatars/aaaaaaaa-0000-4000-8000-000000000001.JPG?t=17',
    'aaaaaaaa-0000-4000-8000-000000000001.JPG?t=17'),
  ('https://evil.example/storage/v1/object/public/avatars/aaaaaaaa-0000-4000-8000-000000000001.png',
    'aaaaaaaa-0000-4000-8000-000000000001.png'),
  ('https://p.supabase.co/storage/v1/object/public/avatars/bbbbbbbb-0000-4000-8000-000000000002.png', null),
  ('https://p.supabase.co/storage/v1/object/public/avatars/aaaaaaaa-0000-4000-8000-000000000001/../../x.png', null),
  ('https://p.supabase.co/storage/v1/object/public/other/aaaaaaaa-0000-4000-8000-000000000001.png', null),
  -- Anything else
  ('https://evil.example/a.png', null),
  ('//evil.example/a.png', null),
  ('data:image/png;base64,AAAA', null),
  ('javascript:alert(1)', null)
) as v (url, kept);

select is((select first_name from public.profiles where id = 'aaaaaaaa-0000-4000-8000-000000000001'), 'Ana', 'still keeps the first name');

select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000001","role":"authenticated"}', true);
set local role authenticated;
select throws_ok($$update public.profiles set avatar_url = 'https://evil.example/a.png'$$, '42501', null, 'a member cannot write the profile directly');
reset role;

select * from finish();
rollback;
