-- One transaction, so a failed save keeps the previous pantry. Runs as the caller, under RLS.
create function public.save_pantry(items text[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  -- A missing list is a bug in the caller, not a request to empty the pantry.
  if items is null then
    raise exception 'The pantry list is required';
  end if;

  delete from public.user_pantry where user_id = auth.uid();

  insert into public.user_pantry (user_id, item)
  select distinct auth.uid(), i.item from unnest(items) as i (item);
end $$;

revoke execute on function public.save_pantry(text[]) from public, anon;
grant execute on function public.save_pantry(text[]) to authenticated;
