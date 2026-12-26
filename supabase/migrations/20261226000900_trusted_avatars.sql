-- The feed loads the avatar of every author, so an URL picked by the author could log the IP of the readers.
-- Keeps a Google picture as it is and a file of the user in the avatars bucket as a path. Anything else is null.
create function public.trusted_avatar(owner_id uuid, url text) returns text
language sql immutable set search_path = '' as $$
  select case
    when url ~ '^https://lh[0-9]+\.googleusercontent\.com/[^[:space:]]+$' then url
    -- The host is dropped, not checked: the app builds the URL with its own. "?t=" shows a replaced file.
    else substring(url from
      '/storage/v1/object/public/avatars/(' || owner_id::text || '[A-Za-z0-9._-]*(?:\?t=[0-9]+)?)$')
  end
$$;
revoke execute on function public.trusted_avatar(uuid, text) from public, anon, authenticated;

create or replace function public.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, first_name, avatar_url)
  values (
    new.id,
    coalesce(nullif(left(split_part(btrim(coalesce(
      new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name')), ' ', 1), 40), ''), 'Usuário'),
    public.trusted_avatar(new.id, new.raw_user_meta_data ->> 'avatar_url')
  )
  on conflict (id) do update set first_name = excluded.first_name, avatar_url = excluded.avatar_url;
  return new;
end $$;

update public.profiles set avatar_url = public.trusted_avatar(id, avatar_url) where avatar_url is not null;
