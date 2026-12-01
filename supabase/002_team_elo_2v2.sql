-- Smash Duo · v1.3: team con stemma (max 10), ELO vero per l'online, partita rapida 2v2, classifica team

-- 1) TEAM --------------------------------------------------------------------
create table public.teams (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(name) between 3 and 20 and name ~ '^[A-Za-z0-9 _]+$'),
  tag        text not null unique check (tag ~ '^[A-Z0-9]{2,4}$'),
  crest      jsonb not null default '{}'::jsonb check (pg_column_size(crest) < 600),
  owner      uuid references auth.users(id) on delete set null,
  rating     int not null default 1000,
  matches    int not null default 0,
  wins       int not null default 0,
  members    int not null default 1 check (members between 0 and 10),
  created_at timestamptz not null default now()
);
create unique index teams_name_ci on public.teams (lower(name));
alter table public.teams enable row level security;
create policy "team leggibili" on public.teams for select using (true);
revoke insert, update, delete on public.teams from anon, authenticated;

-- il team di un giocatore si cambia solo con le funzioni qui sotto (il client può scrivere solo il nickname)
alter table public.profiles add column team_id bigint references public.teams(id) on delete set null;
create index profiles_team_idx on public.profiles(team_id);

create or replace function public.team_create(p_name text, p_tag text, p_crest jsonb)
returns public.teams language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t public.teams;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if (select team_id from public.profiles where id = uid) is not null then raise exception 'sei già in un team'; end if;
  insert into public.teams(name, tag, crest, owner) values (trim(p_name), upper(p_tag), coalesce(p_crest, '{}'::jsonb), uid) returning * into t;
  update public.profiles set team_id = t.id where id = uid;
  return t;
end $$;

create or replace function public.team_join(p_team bigint)
returns public.teams language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t public.teams;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if (select team_id from public.profiles where id = uid) is not null then raise exception 'sei già in un team'; end if;
  select * into t from public.teams where id = p_team for update;
  if not found then raise exception 'team non trovato'; end if;
  if t.members >= 10 then raise exception 'team pieno'; end if;
  update public.profiles set team_id = t.id where id = uid;
  update public.teams set members = members + 1 where id = t.id returning * into t;
  return t;
end $$;

create or replace function public.team_leave()
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); tid bigint; t public.teams; heir uuid;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select team_id into tid from public.profiles where id = uid;
  if tid is null then return; end if;
  select * into t from public.teams where id = tid for update;
  update public.profiles set team_id = null where id = uid;
  if t.members <= 1 then delete from public.teams where id = tid; return; end if;
  update public.teams set members = members - 1 where id = tid;
  if t.owner = uid then
    select id into heir from public.profiles where team_id = tid order by rating desc, created_at limit 1;
    update public.teams set owner = heir where id = tid;
  end if;
end $$;

create or replace function public.team_kick(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t public.teams;
begin
  select * into t from public.teams where owner = uid for update;
  if not found then raise exception 'solo il capitano'; end if;
  if p_user = uid then raise exception 'non puoi cacciare te stesso'; end if;
  update public.profiles set team_id = null where id = p_user and team_id = t.id;
  if found then update public.teams set members = members - 1 where id = t.id; end if;
end $$;

create or replace function public.team_crest(p_crest jsonb)
returns public.teams language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t public.teams;
begin
  update public.teams set crest = p_crest where owner = uid returning * into t;
  if not found then raise exception 'solo il capitano'; end if;
  return t;
end $$;

revoke execute on function public.team_create(text,text,jsonb), public.team_join(bigint), public.team_leave(), public.team_kick(uuid), public.team_crest(jsonb) from public, anon;
grant  execute on function public.team_create(text,text,jsonb), public.team_join(bigint), public.team_leave(), public.team_kick(uuid), public.team_crest(jsonb) to authenticated;

-- 2) CLASSIFICHE --------------------------------------------------------------
create or replace view public.team_leaderboard with (security_invoker = true) as
  select id, name, tag, crest, rating, wins, matches, members,
         rank() over (order by rating desc, wins desc) as pos
  from public.teams
  order by rating desc, wins desc
  limit 100;
grant select on public.team_leaderboard to anon, authenticated;

create or replace view public.leaderboard with (security_invoker = true) as
  select p.nickname, p.rating, p.wins, p.matches,
         rank() over (order by p.rating desc, p.wins desc) as pos,
         t.tag
  from public.profiles p left join public.teams t on t.id = p.team_id
  where p.matches >= 3
  order by p.rating desc, p.wins desc
  limit 100;
grant select on public.leaderboard to anon, authenticated;

-- 3) PARTITE: modalità 2v2 tra giocatori veri ("duo2") e ELO ----------------------
alter table public.matches drop constraint matches_mode_check;
alter table public.matches add constraint matches_mode_check check (mode in ('open2','open3','ranked2','ranked3','online2','online3','duo2'));
alter table public.matches add column opp_rating int, add column team_delta int not null default 0;

drop function public.submit_match(text, boolean, int, int, int, int, int, bigint);
create or replace function public.submit_match(
  p_mode text, p_won boolean, p_score_me int, p_score_opp int,
  p_aces int default 0, p_spikes int default 0, p_supers int default 0, p_seed bigint default null,
  p_opp_rating int default null, p_mate uuid default null)
returns public.profiles
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  pr  public.profiles;
  delta int := 0;
  tdelta int := 0;
  opp int;
  ex numeric;
  online boolean := p_mode like 'online%' or p_mode like 'duo%';
  rated boolean := p_mode like 'ranked%' or p_mode like 'online%' or p_mode like 'duo%';
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select * into pr from public.profiles where id = uid for update;
  if p_won and p_score_me <= p_score_opp then raise exception 'score non valido'; end if;
  if (not p_won) and p_score_me >= p_score_opp then raise exception 'score non valido'; end if;
  if p_aces + p_spikes > p_score_me then raise exception 'statistiche non valide'; end if;
  if rated then
    if pr.last_ranked is not null and now() - pr.last_ranked < interval '60 seconds' then
      raise exception 'troppo veloce';
    end if;
    if online and p_opp_rating is not null then
      -- ELO: K 32 contro il rating medio degli avversari veri, più un piccolo bonus per lo scarto
      opp := greatest(pr.rating - 600, least(pr.rating + 600, p_opp_rating));
      ex := 1.0 / (1 + power(10, (opp - pr.rating) / 400.0));
      delta := round(32 * ((case when p_won then 1 else 0 end) - ex))
               + case when p_won then least(6, greatest(0, p_score_me - p_score_opp - 2)) else 0 end;
    else
      delta := case when p_won then 25 + greatest(0, p_score_me - p_score_opp - 2) * 2 else -18 end;
    end if;
    -- il team guadagna o perde un terzo dei punti del giocatore, il doppio se il compagno era dello stesso team
    if pr.team_id is not null then
      tdelta := round(delta / 3.0);
      if p_mate is not null and p_mate <> uid and exists (select 1 from public.profiles where id = p_mate and team_id = pr.team_id) then
        tdelta := tdelta * 2;
      end if;
      update public.teams set rating = greatest(0, rating + tdelta), matches = matches + 1,
        wins = wins + case when p_won then 1 else 0 end where id = pr.team_id;
    end if;
  end if;
  insert into public.matches(user_id,mode,won,score_me,score_opp,aces,spikes,supers,seed,rating_delta,opp_rating,team_delta)
  values (uid,p_mode,p_won,p_score_me,p_score_opp,p_aces,p_spikes,p_supers,p_seed,delta,opp,tdelta);
  update public.profiles set
    rating  = greatest(0, rating + delta),
    matches = matches + 1,
    wins    = wins + case when p_won then 1 else 0 end,
    points  = points + p_score_me,
    aces    = aces + p_aces,
    spikes  = spikes + p_spikes,
    supers  = supers + p_supers,
    last_ranked = case when rated then now() else last_ranked end,
    updated_at = now()
  where id = uid
  returning * into pr;
  return pr;
end $$;
revoke execute on function public.submit_match(text, boolean, int, int, int, int, int, bigint, int, uuid) from public, anon;
grant  execute on function public.submit_match(text, boolean, int, int, int, int, int, bigint, int, uuid) to authenticated;

-- 4) PARTITA RAPIDA 2v2: stanze aperte che il server riempie fino a 4 ---------------
create table public.mm2_rooms (
  room       text primary key,
  host       uuid not null references auth.users(id) on delete cascade,
  n          int not null default 1,
  open       boolean not null default true,
  rating     int not null default 1000,
  updated_at timestamptz not null default now()
);
alter table public.mm2_rooms enable row level security;
-- nessuna policy: si usa solo dalle funzioni

create or replace function public.mm2_find(p_rating int default 1000)
returns json language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); r public.mm2_rooms; new_room text;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  delete from public.mm2_rooms where updated_at < now() - interval '40 seconds' or host = uid;
  select * into r from public.mm2_rooms where open and n < 4 and host <> uid
    order by abs(rating - p_rating), updated_at limit 1 for update skip locked;
  if found then
    update public.mm2_rooms set n = n + 1, open = (n + 1 < 4) where room = r.room;
    return json_build_object('room', r.room, 'host', false);
  end if;
  new_room := 'q' || substr(md5(random()::text || uid::text || clock_timestamp()::text), 1, 12);
  insert into public.mm2_rooms(room, host, rating) values (new_room, uid, greatest(0, least(5000, p_rating)));
  return json_build_object('room', new_room, 'host', true);
end $$;
create or replace function public.mm2_ping(p_room text)
returns void language sql security definer set search_path = '' as $$
  update public.mm2_rooms set updated_at = now() where room = p_room and host = auth.uid();
$$;
create or replace function public.mm2_close(p_room text)
returns void language sql security definer set search_path = '' as $$
  delete from public.mm2_rooms where room = p_room and host = auth.uid();
$$;
create or replace function public.mm2_leave(p_room text)
returns void language sql security definer set search_path = '' as $$
  update public.mm2_rooms set n = greatest(1, n - 1), open = true where room = p_room and auth.uid() is not null;
$$;
revoke execute on function public.mm2_find(int), public.mm2_ping(text), public.mm2_close(text), public.mm2_leave(text) from public, anon;
grant  execute on function public.mm2_find(int), public.mm2_ping(text), public.mm2_close(text), public.mm2_leave(text) to authenticated;
