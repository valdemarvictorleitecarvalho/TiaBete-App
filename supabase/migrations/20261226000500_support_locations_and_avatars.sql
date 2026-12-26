create table public.support_locations (
  id bigint generated always as identity primary key,
  name text not null,
  address text not null,
  phone text,
  category text not null check (category in ('Farmácia', 'Hospital', 'Clínica Especializada', 'Nutricionista', 'Outro')),
  is_partner boolean not null default false,
  coupon_code text,
  unique (name, address)
);
alter table public.support_locations enable row level security;
create policy "members read" on public.support_locations for select to authenticated using (true);

-- The app does not know where the user is, so there is no distance yet and it shows "--".
create view public.support_locations_ranked with (security_invoker = true) as
select l.*, null::numeric as distance_km, null::text as display_distance
from public.support_locations l;

revoke all on public.support_locations, public.support_locations_ranked from anon, authenticated;
grant select on public.support_locations, public.support_locations_ranked to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 10485760, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- File names start with the user id (36 characters). Upsert needs select, insert and update.
create policy "owner manages the avatar" on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and left(name, 36) = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and left(name, 36) = (select auth.uid())::text);
