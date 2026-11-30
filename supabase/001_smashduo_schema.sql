-- Smash Duo · schema online v1
-- Account anonimi (poi collegabili a email/Google), salvataggio cloud,
-- profilo con rating ranked calcolato dal SERVER, storico partite, classifica.

-- 1) PROFILI ---------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nickname    text not null unique check (char_length(nickname) between 3 and 16 and nickname ~ '^[A-Za-z0-9_]+$'),
  rating      int  not null default 1000,
  matches     int  not null default 0,
  wins        int  not null default 0,
  points      int  not null default 0,
  aces        int  not null default 0,
  spikes      int  not null default 0,
  supers      int  not null default 0,
  last_ranked timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- tutti possono leggere (serve alla classifica), nessuno scrive le statistiche dal client
create policy "profili leggibili" on public.profiles for select using (true);
create policy "modifico solo il mio nickname" on public.profiles for update
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
revoke update on public.profiles from anon, authenticated;
grant  update (nickname) on public.profiles to authenticated;

-- profilo creato in automatico alla registrazione (anche anonima)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nickname)
  values (new.id, 'Player' || substr(replace(new.id::text,'-',''),1,6));
  insert into public.saves (user_id) values (new.id);
  return new;
end $$;

-- 2) SALVATAGGIO CLOUD (monete, skin, personaggio custom, pass...) ------------
create table public.saves (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) < 64000),
  version    int   not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
create policy "leggo il mio salvataggio" on public.saves for select using ((select auth.uid()) = user_id);
create policy "scrivo il mio salvataggio" on public.saves for update
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3) PARTITE ---------------------------------------------------------------
create table public.matches (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  mode         text not null check (mode in ('open2','open3','ranked2','ranked3')),
  won          boolean not null,
  score_me     int not null check (score_me between 0 and 40),
  score_opp    int not null check (score_opp between 0 and 40),
  aces         int not null default 0 check (aces between 0 and 40),
  spikes       int not null default 0 check (spikes between 0 and 80),
  supers       int not null default 0 check (supers between 0 and 20),
  seed         bigint,
  rating_delta int not null default 0,
  created_at   timestamptz not null default now()
);
create index matches_user_idx on public.matches(user_id, created_at desc);
alter table public.matches enable row level security;
create policy "leggo le mie partite" on public.matches for select using ((select auth.uid()) = user_id);
-- nessuna insert diretta: si passa dalla funzione submit_match

-- 4) INVIO PARTITA: il rating lo calcola il server --------------------------
create or replace function public.submit_match(
  p_mode text, p_won boolean, p_score_me int, p_score_opp int,
  p_aces int default 0, p_spikes int default 0, p_supers int default 0, p_seed bigint default null)
returns public.profiles
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  pr  public.profiles;
  delta int := 0;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select * into pr from public.profiles where id = uid for update;

  -- controlli anti-trucco base
  if p_won and p_score_me <= p_score_opp then raise exception 'score non valido'; end if;
  if (not p_won) and p_score_me >= p_score_opp then raise exception 'score non valido'; end if;

  if p_mode like 'ranked%' then
    if pr.last_ranked is not null and now() - pr.last_ranked < interval '60 seconds' then
      raise exception 'troppo veloce';
    end if;
    delta := case when p_won then 25 else -18 end;
  end if;

  insert into public.matches(user_id,mode,won,score_me,score_opp,aces,spikes,supers,seed,rating_delta)
  values (uid,p_mode,p_won,p_score_me,p_score_opp,p_aces,p_spikes,p_supers,p_seed,delta);

  update public.profiles set
    rating  = greatest(0, rating + delta),
    matches = matches + 1,
    wins    = wins + case when p_won then 1 else 0 end,
    points  = points + p_score_me,
    aces    = aces + p_aces,
    spikes  = spikes + p_spikes,
    supers  = supers + p_supers,
    last_ranked = case when p_mode like 'ranked%' then now() else last_ranked end,
    updated_at = now()
  where id = uid
  returning * into pr;
  return pr;
end $$;
revoke execute on function public.submit_match from public, anon;
grant  execute on function public.submit_match to authenticated;

-- 5) CLASSIFICA ------------------------------------------------------------
create or replace view public.leaderboard with (security_invoker = true) as
  select nickname, rating, wins, matches,
         rank() over (order by rating desc, wins desc) as pos
  from public.profiles
  where matches >= 3
  order by rating desc, wins desc
  limit 100;
grant select on public.leaderboard to anon, authenticated;

-- 6) pulizia permessi + profili per utenti già esistenti -------------------
revoke execute on function public.handle_new_user() from public, anon, authenticated;
insert into public.profiles (id, nickname)
  select id, 'Player' || substr(replace(id::text,'-',''),1,6) from auth.users
  on conflict do nothing;
insert into public.saves (user_id) select id from auth.users on conflict do nothing;
