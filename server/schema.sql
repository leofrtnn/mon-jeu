-- =========================================================
-- SLIPLAND — backend en ligne (Supabase : Postgres + Auth)
-- Comptes : gérés par Supabase Auth (mots de passe hachés côté serveur, jamais stockés en clair).
-- Données : sauvegarde par joueur, profil public (pseudo + étage max) pour le classement.
-- Sécurité : RLS activée ; AUCUNE écriture directe autorisée depuis le navigateur.
--            Toutes les écritures passent par des fonctions serveur qui vérifient l'utilisateur
--            et la plausibilité de la progression (anti-scores inventés).
-- =========================================================

create table if not exists public.profiles (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  pseudo      text not null unique check (char_length(pseudo) between 3 and 16 and pseudo ~ '^[A-Za-z0-9_-]+$'),
  best_floor  integer not null default 0 check (best_floor between 0 and 10000),
  floor_at    timestamptz not null default now(),   -- moment où l'étage max a augmenté pour la dernière fois
  imported    boolean not null default false,       -- première importation d'une partie locale déjà faite
  created_at  timestamptz not null default now()
);

create table if not exists public.saves (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  data        jsonb not null,
  version     integer not null default 1,
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.saves enable row level security;

-- lecture : chaque joueur ne voit que sa propre sauvegarde ; les profils ne sont lus qu'à travers les fonctions ci-dessous
drop policy if exists "own save read" on public.saves;
create policy "own save read" on public.saves for select to authenticated using (auth.uid() = user_id);
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select to authenticated using (auth.uid() = user_id);
-- aucune politique insert/update/delete : impossible d'écrire directement depuis le client
revoke insert, update, delete on public.profiles, public.saves from anon, authenticated;

-- création du profil à l'inscription (pseudo choisi à l'inscription, unique)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare p text := coalesce(new.raw_user_meta_data->>'pseudo', '');
begin
  if p !~ '^[A-Za-z0-9_-]{3,16}$' then raise exception 'PSEUDO_INVALIDE'; end if;
  if exists (select 1 from public.profiles where lower(pseudo) = lower(p)) then raise exception 'PSEUDO_PRIS'; end if;
  insert into public.profiles(user_id, pseudo) values (new.id, p);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- pseudo libre ? (appelé avant l'inscription)
create or replace function public.pseudo_free(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select p ~ '^[A-Za-z0-9_-]{3,16}$' and not exists (select 1 from public.profiles where lower(pseudo) = lower(p));
$$;

-- récupérer sa sauvegarde
create or replace function public.get_save() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('data', s.data, 'version', s.version, 'updated_at', s.updated_at, 'pseudo', p.pseudo, 'best_floor', p.best_floor)
  from public.profiles p left join public.saves s on s.user_id = p.user_id where p.user_id = auth.uid();
$$;

-- enregistrer sa progression : la sauvegarde + l'étage max, avec contrôles côté serveur
create or replace function public.save_progress(p_data jsonb, p_version integer) returns json
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  prof public.profiles%rowtype;
  cur_version integer;
  claimed integer;
  allowed integer;
  accepted integer;
begin
  if uid is null then raise exception 'NON_CONNECTE'; end if;
  if pg_column_size(p_data) > 600000 then raise exception 'SAUVEGARDE_TROP_GROSSE'; end if;
  select * into prof from public.profiles where user_id = uid for update;
  if not found then raise exception 'PROFIL_INCONNU'; end if;

  -- conflit : une version plus récente existe déjà (autre appareil)
  select version into cur_version from public.saves where user_id = uid;
  if cur_version is not null and p_version < cur_version then
    return json_build_object('ok', false, 'conflict', true, 'version', cur_version);
  end if;

  -- étage annoncé par la partie, borné à 10 000
  claimed := least(10000, greatest(0, coalesce((p_data->'gouffre'->>'best')::integer, 0)));
  -- plausibilité : au plus 1 étage toutes les 8 secondes depuis la dernière hausse (+ marge de 10)
  allowed := prof.best_floor + 10 + floor(extract(epoch from (now() - prof.floor_at)) / 8)::integer;
  -- première importation d'une partie jouée avant les comptes : plafonnée à 300 étages
  if not prof.imported and prof.best_floor = 0 then allowed := greatest(allowed, 300); end if;
  accepted := greatest(prof.best_floor, least(claimed, allowed));

  insert into public.saves(user_id, data, version, updated_at) values (uid, p_data, coalesce(cur_version, 0) + 1, now())
    on conflict (user_id) do update set data = excluded.data, version = public.saves.version + 1, updated_at = now();
  update public.profiles set best_floor = accepted, floor_at = case when accepted > prof.best_floor then now() else prof.floor_at end, imported = true where user_id = uid;

  return json_build_object('ok', true, 'best_floor', accepted, 'claimed', claimed, 'capped', claimed > accepted, 'version', coalesce(cur_version, 0) + 1);
end $$;

-- classement : vrais joueurs uniquement (étage > 0), rang dense par étage puis ancienneté de l'exploit
create or replace function public.get_leaderboard(p_limit integer default 100) returns table(rank bigint, pseudo text, best_floor integer, me boolean)
language sql stable security definer set search_path = public as $$
  select rank() over (order by p.best_floor desc, p.floor_at asc) as rank, p.pseudo, p.best_floor, p.user_id = auth.uid() as me
  from public.profiles p where p.best_floor > 0
  order by p.best_floor desc, p.floor_at asc limit least(greatest(p_limit, 1), 200);
$$;

create or replace function public.my_rank() returns json
language sql stable security definer set search_path = public as $$
  with r as (select user_id, rank() over (order by best_floor desc, floor_at asc) as rank from public.profiles where best_floor > 0)
  select json_build_object('rank', (select rank from r where user_id = auth.uid()), 'total', (select count(*) from r),
    'best_floor', (select best_floor from public.profiles where user_id = auth.uid()), 'pseudo', (select pseudo from public.profiles where user_id = auth.uid()));
$$;

revoke all on function public.save_progress(jsonb, integer), public.get_save(), public.get_leaderboard(integer), public.my_rank() from public, anon;
grant execute on function public.save_progress(jsonb, integer), public.get_save(), public.get_leaderboard(integer), public.my_rank() to authenticated;
grant execute on function public.pseudo_free(text) to anon, authenticated;
