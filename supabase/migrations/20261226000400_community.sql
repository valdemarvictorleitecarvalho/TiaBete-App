create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (btrim(content) <> '' and char_length(content) <= 1000),
  created_at timestamptz not null default now()
);
create index on public.posts (created_at desc);
create index on public.posts (user_id);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (btrim(content) <> '' and char_length(content) <= 1000),
  created_at timestamptz not null default now()
);
create index on public.comments (post_id, created_at);
create index on public.comments (user_id);

create table public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (post_id, user_id)
);
create index on public.post_likes (user_id);

create table public.comment_likes (
  comment_id uuid not null references public.comments (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (comment_id, user_id)
);
create index on public.comment_likes (user_id);

alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_likes enable row level security;
alter table public.comment_likes enable row level security;

create policy "members read" on public.posts for select to authenticated using (true);
create policy "author creates" on public.posts for insert to authenticated with check (user_id = (select auth.uid()));
create policy "author removes" on public.posts for delete to authenticated using (user_id = (select auth.uid()));
create policy "members read" on public.comments for select to authenticated using (true);
create policy "author creates" on public.comments for insert to authenticated with check (user_id = (select auth.uid()));
create policy "author removes" on public.comments for delete to authenticated using (user_id = (select auth.uid()));
create policy "members read" on public.post_likes for select to authenticated using (true);
create policy "owner likes" on public.post_likes for insert to authenticated with check (user_id = (select auth.uid()));
create policy "owner unlikes" on public.post_likes for delete to authenticated using (user_id = (select auth.uid()));
create policy "members read" on public.comment_likes for select to authenticated using (true);
create policy "owner likes" on public.comment_likes for insert to authenticated with check (user_id = (select auth.uid()));
create policy "owner unlikes" on public.comment_likes for delete to authenticated using (user_id = (select auth.uid()));

-- security_invoker: without it a view ignores the RLS of its tables.
create view public.posts_feed with (security_invoker = true) as
select p.id, p.user_id, p.content, p.created_at,
  a.first_name as author_name,
  a.avatar_url as author_avatar,
  (select count(*) from public.post_likes l where l.post_id = p.id) as likes_count,
  (select count(*) from public.comments c where c.post_id = p.id) as comments_count,
  exists (select 1 from public.post_likes l where l.post_id = p.id and l.user_id = (select auth.uid())) as is_liked_by_user,
  exists (select 1 from public.comments c where c.post_id = p.id and c.user_id = (select auth.uid())) as has_commented_by_user,
  null::text[] as author_badges -- filled when achievements get their tables
from public.posts p
join public.profiles a on a.id = p.user_id;

create view public.comments_feed with (security_invoker = true) as
select c.id, c.post_id, c.user_id, c.content, c.created_at,
  a.first_name as author_name,
  a.avatar_url as author_avatar,
  (select count(*) from public.comment_likes l where l.comment_id = c.id) as likes_count,
  exists (select 1 from public.comment_likes l where l.comment_id = c.id and l.user_id = (select auth.uid())) as is_liked_by_user,
  null::text[] as author_badges
from public.comments c
join public.profiles a on a.id = c.user_id;

revoke all on public.posts, public.comments, public.post_likes, public.comment_likes,
  public.posts_feed, public.comments_feed from anon, authenticated;
grant select, insert, delete on public.posts, public.comments, public.post_likes, public.comment_likes to authenticated;
grant select on public.posts_feed, public.comments_feed to authenticated;
