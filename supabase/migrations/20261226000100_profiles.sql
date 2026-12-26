-- What the community shows about an author. Nothing else leaves auth.users.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null,
  avatar_url text
);
alter table public.profiles enable row level security;
create policy "members read profiles" on public.profiles for select to authenticated using (true);
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

-- The app keeps name and avatar in the auth metadata; this trigger is the only writer of profiles.
create function public.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, first_name, avatar_url)
  values (
    new.id,
    coalesce(nullif(left(split_part(btrim(coalesce(
      new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name')), ' ', 1), 40), ''), 'Usuário'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update set first_name = excluded.first_name, avatar_url = excluded.avatar_url;
  return new;
end $$;
revoke execute on function public.sync_profile() from public, anon, authenticated;

create trigger sync_profile after insert or update of raw_user_meta_data on auth.users
  for each row execute function public.sync_profile();
