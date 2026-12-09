-- Garde-manger : base partagée du foyer.
-- À coller dans Supabase → SQL Editor → New query → Run.
-- Pré-requis : Authentication → Sign In / Providers → activer « Allow anonymous sign-ins ».

create table if not exists households (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Foyer',
  join_code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists members (
  household uuid not null references households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (household, user_id)
);

-- Toutes les données de l'app : une ligne par objet (produit, avis, article de liste…)
create table if not exists entries (
  household uuid not null references households(id) on delete cascade,
  kind text not null,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (household, kind, id)
);

create or replace function touch_entry() returns trigger language plpgsql as $$
begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
drop trigger if exists entries_touch on entries;
create trigger entries_touch before insert or update on entries for each row execute function touch_entry();

-- Sécurité : on ne voit et ne modifie que les données de son foyer.
alter table households enable row level security;
alter table members enable row level security;
alter table entries enable row level security;

create or replace function is_member(h uuid) returns boolean language sql security definer stable set search_path = public as $$
  select exists(select 1 from members where household = h and user_id = auth.uid());
$$;

drop policy if exists hh_read on households;
create policy hh_read on households for select using (is_member(id));
drop policy if exists mem_read on members;
create policy mem_read on members for select using (is_member(household));
drop policy if exists ent_all on entries;
create policy ent_all on entries for all using (is_member(household)) with check (is_member(household));

-- Créer un foyer (renvoie le code à donner à l'autre personne)
create or replace function create_household(p_name text) returns households
language plpgsql security definer set search_path = public as $$
declare h households; code text; alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  loop
    code := '';
    for i in 1..6 loop code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
    exit when not exists(select 1 from households where join_code = code);
  end loop;
  insert into households(name, join_code) values (coalesce(p_name,'Foyer'), code) returning * into h;
  insert into members(household, user_id) values (h.id, auth.uid());
  return h;
end $$;

-- Rejoindre un foyer avec son code
create or replace function join_household(p_code text) returns households
language plpgsql security definer set search_path = public as $$
declare h households;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into h from households where join_code = upper(trim(p_code));
  if not found then raise exception 'code introuvable'; end if;
  insert into members(household, user_id) values (h.id, auth.uid()) on conflict do nothing;
  return h;
end $$;

grant execute on function create_household(text), join_household(text) to authenticated;

-- Droits d'accès aux tables (les nouveaux projets Supabase ne les donnent plus automatiquement).
-- Les règles de sécurité ci-dessus limitent toujours chaque personne à son foyer.
grant usage on schema public to authenticated;
grant select on households, members to authenticated;
grant select, insert, update, delete on entries to authenticated;

-- Temps réel : les changements d'un téléphone apparaissent sur l'autre.
do $$ begin
  alter publication supabase_realtime add table entries;
exception when duplicate_object then null; end $$;
