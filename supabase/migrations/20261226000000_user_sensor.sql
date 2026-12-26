-- LibreLinkUp account of each user. The password is encrypted by the libre-reader function.
create table if not exists public.user_sensor (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  password_encrypted text not null
);

alter table public.user_sensor enable row level security;

create policy "owner reads the sensor" on public.user_sensor for select using (auth.uid() = user_id);
create policy "owner creates the sensor" on public.user_sensor for insert with check (auth.uid() = user_id);
create policy "owner updates the sensor" on public.user_sensor for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner removes the sensor" on public.user_sensor for delete using (auth.uid() = user_id);
