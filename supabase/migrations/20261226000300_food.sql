-- Same ids as pantryItems in the app. Lives in a migration because foreign keys depend on it.
create table public.pantry_items (
  id text primary key,
  label text not null unique
);
insert into public.pantry_items (id, label) values
  ('arroz', 'Arroz'), ('feijao', 'Feijão'), ('ovos', 'Ovos'), ('frango', 'Frango'), ('carne', 'Carne'),
  ('peixe', 'Peixe'), ('macarrao', 'Macarrão'), ('batata', 'Batata'), ('legumes', 'Legumes'),
  ('leite', 'Leite/Derivados'), ('pao', 'Pão'), ('azeite', 'Azeite/Óleo'), ('queijo', 'Queijo'), ('doces', 'Doces');

create table public.user_pantry (
  user_id uuid not null references auth.users (id) on delete cascade,
  item text not null references public.pantry_items (id),
  primary key (user_id, item)
);

-- Nutrients per 100 g.
create table public.foods (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  image_url text,
  calories numeric(5,1) not null check (calories between 0 and 900),
  carbs numeric(5,1) not null check (carbs between 0 and 100),
  protein numeric(5,1) not null check (protein between 0 and 100),
  fat numeric(5,1) not null check (fat between 0 and 100),
  fiber numeric(5,1) not null check (fiber between 0 and 100)
);

create table public.food_portions (
  id uuid primary key default gen_random_uuid(),
  food_id uuid not null references public.foods (id) on delete cascade,
  position smallint not null, -- the first one is the default in the app
  label text not null,
  grams numeric(6,1) not null check (grams > 0),
  unique (food_id, position),
  unique (food_id, label)
);

create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  eaten_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index on public.meals (user_id, eaten_at desc);

-- Name and totals are copied on purpose: fixing a food must not rewrite the history.
create table public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals (id) on delete cascade,
  food_id uuid references public.foods (id) on delete set null,
  food_name text not null,
  portion_label text not null,
  grams numeric(6,1) not null check (grams > 0),
  total_calories numeric(7,1) not null check (total_calories >= 0),
  total_carbs numeric(6,1) not null check (total_carbs >= 0),
  total_protein numeric(6,1) not null check (total_protein >= 0),
  total_fat numeric(6,1) not null check (total_fat >= 0),
  total_fiber numeric(6,1) not null check (total_fiber >= 0)
);
create index on public.meal_items (meal_id);
create index on public.meal_items (food_id);

-- Nutrients per serving. Null fat or fiber = the source does not inform it.
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  description text,
  image_url text,
  calories numeric(6,1) not null check (calories >= 0),
  carbs numeric(5,1) not null check (carbs >= 0),
  protein numeric(5,1) not null check (protein >= 0),
  fat numeric(5,1) check (fat >= 0),
  fiber numeric(5,1) check (fiber >= 0),
  preparation text not null
);

create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  position smallint not null,
  section text not null default 'main' check (section in ('main', 'pasta', 'filling', 'sauce')),
  quantity text not null default '',
  name text not null,
  pantry_item_id text references public.pantry_items (id), -- null = does not count for the match
  unique (recipe_id, position)
);
create index on public.recipe_ingredients (pantry_item_id);

alter table public.pantry_items enable row level security;
alter table public.foods enable row level security;
alter table public.food_portions enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.user_pantry enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;

create policy "members read" on public.pantry_items for select to authenticated using (true);
create policy "members read" on public.foods for select to authenticated using (true);
create policy "members read" on public.food_portions for select to authenticated using (true);
create policy "members read" on public.recipes for select to authenticated using (true);
create policy "members read" on public.recipe_ingredients for select to authenticated using (true);
create policy "owner only" on public.user_pantry for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner only" on public.meals for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner of the meal" on public.meal_items for all to authenticated
  using (exists (select 1 from public.meals m where m.id = meal_id and m.user_id = (select auth.uid())))
  with check (exists (select 1 from public.meals m where m.id = meal_id and m.user_id = (select auth.uid())));

revoke all on public.pantry_items, public.foods, public.food_portions, public.recipes, public.recipe_ingredients,
  public.user_pantry, public.meals, public.meal_items from anon, authenticated;
grant select on public.pantry_items, public.foods, public.food_portions, public.recipes, public.recipe_ingredients to authenticated;
grant select, insert, delete on public.user_pantry, public.meals to authenticated;
grant select, insert on public.meal_items to authenticated;

-- One transaction, so a meal never exists without its items. Runs as the caller, under RLS.
create function public.register_meal(items jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  new_meal_id uuid;
begin
  if jsonb_array_length(items) = 0 then
    raise exception 'A meal needs at least one item';
  end if;

  insert into public.meals (user_id) values (auth.uid()) returning id into new_meal_id;

  insert into public.meal_items (meal_id, food_id, food_name, portion_label, grams,
    total_calories, total_carbs, total_protein, total_fat, total_fiber)
  select new_meal_id, i.food_id, i.food_name, i.portion_label, i.grams,
    i.total_calories, i.total_carbs, i.total_protein, i.total_fat, i.total_fiber
  from jsonb_to_recordset(items) as i (food_id uuid, food_name text, portion_label text, grams numeric,
    total_calories numeric, total_carbs numeric, total_protein numeric, total_fat numeric, total_fiber numeric);

  return new_meal_id;
end $$;

-- Match = share of the recipe's pantry items that the caller has.
create function public.get_smart_recipes()
returns table (id uuid, title text, image_url text, calories numeric, carbs numeric, protein numeric,
  fat numeric, fiber numeric, match_percentage numeric)
language sql stable security invoker set search_path = '' as $$
  select r.id, r.title, r.image_url, r.calories, r.carbs, r.protein, r.fat, r.fiber, m.match_percentage
  from public.recipes r
  join (
    select i.recipe_id, 100.0 * count(distinct p.item) / count(distinct i.pantry_item_id) as match_percentage
    from public.recipe_ingredients i
    left join public.user_pantry p on p.item = i.pantry_item_id and p.user_id = (select auth.uid())
    where i.pantry_item_id is not null
    group by i.recipe_id
  ) m on m.recipe_id = r.id
  where m.match_percentage > 0
  order by m.match_percentage desc, r.title
$$;

revoke execute on function public.register_meal(jsonb), public.get_smart_recipes() from public, anon;
grant execute on function public.register_meal(jsonb), public.get_smart_recipes() to authenticated;
