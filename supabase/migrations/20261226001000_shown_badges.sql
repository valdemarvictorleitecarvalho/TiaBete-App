-- The badges a member shows next to their name. Kept here, not in the auth metadata, which the user can
-- write: every member sees them, so only unlocked achievements may get in.
alter table public.profiles add column badges text[] not null default '{}';

-- Owner rights: members cannot write profiles. get_achievements filters by auth.uid(), so it still
-- reads only the rows of the caller.
create function public.set_shown_badges(badge_ids text[], time_zone text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if badge_ids is null or cardinality(badge_ids) > 3 then
    raise exception 'Choose at most three badges' using errcode = '22023';
  end if;
  if exists (
    select 1 from unnest(badge_ids) as chosen (id)
    where not exists (
      select 1 from public.get_achievements(time_zone) a where a.achievement_id = chosen.id and a.is_unlocked
    )
  ) then
    raise exception 'Only unlocked achievements can be shown' using errcode = '42501';
  end if;
  update public.profiles set badges = badge_ids where id = auth.uid();
end $$;

revoke execute on function public.set_shown_badges(text[], text) from public, anon;
grant execute on function public.set_shown_badges(text[], text) to authenticated;

-- A grant the team takes back stops being shown.
create function public.hide_withdrawn_badge() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set badges = array_remove(badges, old.achievement_id) where id = old.user_id;
  return old;
end $$;
revoke execute on function public.hide_withdrawn_badge() from public, anon, authenticated;

create trigger hide_withdrawn_badge after delete on public.granted_achievements
  for each row execute function public.hide_withdrawn_badge();

create or replace view public.posts_feed with (security_invoker = true) as
select p.id, p.user_id, p.content, p.created_at,
  a.first_name as author_name,
  a.avatar_url as author_avatar,
  (select count(*) from public.post_likes l where l.post_id = p.id) as likes_count,
  (select count(*) from public.comments c where c.post_id = p.id) as comments_count,
  exists (select 1 from public.post_likes l where l.post_id = p.id and l.user_id = (select auth.uid())) as is_liked_by_user,
  exists (select 1 from public.comments c where c.post_id = p.id and c.user_id = (select auth.uid())) as has_commented_by_user,
  a.badges as author_badges
from public.posts p
join public.profiles a on a.id = p.user_id;

create or replace view public.comments_feed with (security_invoker = true) as
select c.id, c.post_id, c.user_id, c.content, c.created_at,
  a.first_name as author_name,
  a.avatar_url as author_avatar,
  (select count(*) from public.comment_likes l where l.comment_id = c.id) as likes_count,
  exists (select 1 from public.comment_likes l where l.comment_id = c.id and l.user_id = (select auth.uid())) as is_liked_by_user,
  a.badges as author_badges
from public.comments c
join public.profiles a on a.id = c.user_id;
