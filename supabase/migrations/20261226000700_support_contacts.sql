-- People the user may ask for help. Personal data of third parties: only the owner reads or writes it.
create table public.support_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  -- Brazil with area code has 10 or 11 digits; with the country code E.164 allows up to 15.
  phone text not null check (
    phone ~ '^\+?[0-9() .-]+$' and length(regexp_replace(phone, '[^0-9]', '', 'g')) between 10 and 15
  ),
  address text not null default '',
  created_at timestamptz not null default now()
);
create index support_contacts_user_id_idx on public.support_contacts (user_id);

alter table public.support_contacts enable row level security;
create policy "owner reads contacts" on public.support_contacts
  for select to authenticated using (user_id = (select auth.uid()));
create policy "owner creates contacts" on public.support_contacts
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "owner removes contacts" on public.support_contacts
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.support_contacts from anon, authenticated;
grant select, insert, delete on public.support_contacts to authenticated;
