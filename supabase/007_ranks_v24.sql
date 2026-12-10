-- v2.4: come 004_dashboard.sql ma con i 9 rank nuovi (Sabbia, Bronzo, Argento, Oro, Platino, Smeraldo, Diamante, Campione, Leggenda).
-- Facoltativo: serve solo alla dashboard. SQL Editor di Supabase → incolla → Run.
-- v1.6: numeri per la dashboard (dashboard.html). Solo conteggi e la classifica già pubblica: nessun dato personale.
create or replace function public.dash_stats()
returns json language sql stable security definer set search_path = '' as $$
select json_build_object(
  'now', now(),
  'players_total', (select count(*) from public.profiles),
  'players_named', (select count(*) from public.profiles where nickname is not null),
  'new_today', (select count(*) from public.profiles where created_at >= date_trunc('day', now())),
  'new_7d', (select count(*) from public.profiles where created_at >= now() - interval '7 days'),
  'active_today', (select count(distinct user_id) from public.matches where created_at >= date_trunc('day', now())),
  'active_7d', (select count(distinct user_id) from public.matches where created_at >= now() - interval '7 days'),
  'matches_total', (select count(*) from public.matches),
  'matches_today', (select count(*) from public.matches where created_at >= date_trunc('day', now())),
  'matches_7d', (select count(*) from public.matches where created_at >= now() - interval '7 days'),
  'teams_total', (select count(*) from public.teams),
  'friendships', (select count(*) from public.friendships where status = 'accepted'),
  'searching', (select count(*) from public.mm_queue) + (select coalesce(sum(n), 0) from public.mm2_rooms where open and updated_at > now() - interval '40 seconds'),
  'days', (select json_agg(d order by d.day) from (
     select g.day::date as day,
       (select count(*) from public.matches m where m.created_at >= g.day and m.created_at < g.day + interval '1 day') as matches,
       (select count(distinct m.user_id) from public.matches m where m.created_at >= g.day and m.created_at < g.day + interval '1 day') as active,
       (select count(*) from public.profiles p where p.created_at >= g.day and p.created_at < g.day + interval '1 day') as new_players
     from generate_series(date_trunc('day', now()) - interval '13 days', date_trunc('day', now()), interval '1 day') g(day)) d),
  'hours', (select json_agg(h order by h.hour) from (
     select g.hour, (select count(*) from public.matches m where m.created_at >= now() - interval '7 days' and extract(hour from m.created_at at time zone 'Europe/Rome') = g.hour) as matches
     from generate_series(0, 23) g(hour)) h),
  'modes', (select coalesce(json_object_agg(mode, c), '{}'::json) from (select mode, count(*) c from public.matches where created_at >= now() - interval '7 days' group by mode) x),
  'leagues', (select json_build_object(
     'Sabbia', count(*) filter (where rating < 1000), 'Bronzo', count(*) filter (where rating >= 1000 and rating < 1150),
     'Argento', count(*) filter (where rating >= 1150 and rating < 1300), 'Oro', count(*) filter (where rating >= 1300 and rating < 1450),
     'Platino', count(*) filter (where rating >= 1450 and rating < 1600), 'Smeraldo', count(*) filter (where rating >= 1600 and rating < 1750),
     'Diamante', count(*) filter (where rating >= 1750 and rating < 1900), 'Campione', count(*) filter (where rating >= 1900 and rating < 2100),
     'Leggenda', count(*) filter (where rating >= 2100))
     from public.profiles where matches > 0),
  'top', (select coalesce(json_agg(t), '[]'::json) from (select pos, nickname, tag, rating, wins, matches from public.leaderboard order by pos limit 10) t)
) $$;
revoke execute on function public.dash_stats() from public;
grant execute on function public.dash_stats() to anon, authenticated;
