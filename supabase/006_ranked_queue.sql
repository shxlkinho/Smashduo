-- v1.8: coda Ranked 2v2 solo con giocatori veri.
-- Le stanze Ranked hanno ranked = true e non si mescolano con la partita rapida 2v2 (che dopo 45 s mette la CPU):
-- chi cerca una Ranked entra solo in stanze Ranked, chi cerca una rapida solo in stanze normali.
alter table public.mm2_rooms add column if not exists ranked boolean not null default false;

create or replace function public.mm2_find_ranked(p_rating int default 1000)
returns json language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); r public.mm2_rooms; new_room text;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  delete from public.mm2_rooms where updated_at < now() - interval '40 seconds' or host = uid;
  select * into r from public.mm2_rooms where ranked and open and n < 4 and host <> uid
    order by abs(rating - p_rating), updated_at limit 1 for update skip locked;
  if found then
    update public.mm2_rooms set n = n + 1, open = (n + 1 < 4) where room = r.room;
    return json_build_object('room', r.room, 'host', false);
  end if;
  new_room := 'r' || substr(md5(random()::text || uid::text || clock_timestamp()::text), 1, 12);
  insert into public.mm2_rooms(room, host, rating, ranked) values (new_room, uid, greatest(0, least(5000, p_rating)), true);
  return json_build_object('room', new_room, 'host', true);
end $$;
revoke execute on function public.mm2_find_ranked(int) from public, anon;
grant  execute on function public.mm2_find_ranked(int) to authenticated;

-- la partita rapida 2v2 non entra più nelle stanze Ranked
create or replace function public.mm2_find(p_rating int default 1000)
returns json language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); r public.mm2_rooms; new_room text;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  delete from public.mm2_rooms where updated_at < now() - interval '40 seconds' or host = uid;
  select * into r from public.mm2_rooms where not ranked and open and n < 4 and host <> uid
    order by abs(rating - p_rating), updated_at limit 1 for update skip locked;
  if found then
    update public.mm2_rooms set n = n + 1, open = (n + 1 < 4) where room = r.room;
    return json_build_object('room', r.room, 'host', false);
  end if;
  new_room := 'q' || substr(md5(random()::text || uid::text || clock_timestamp()::text), 1, 12);
  insert into public.mm2_rooms(room, host, rating) values (new_room, uid, greatest(0, least(5000, p_rating)));
  return json_build_object('room', new_room, 'host', true);
end $$;

create or replace function public.mm2_find_party(p_rating int default 1000, p_size int default 2)
returns json language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); r public.mm2_rooms; new_room text; sz int := greatest(1, least(2, p_size));
begin
  if uid is null then raise exception 'not authenticated'; end if;
  delete from public.mm2_rooms where updated_at < now() - interval '40 seconds' or host = uid;
  select * into r from public.mm2_rooms where not ranked and open and n + sz <= 4 and (sz = 1 or n = 1) and host <> uid
    order by abs(rating - p_rating), updated_at limit 1 for update skip locked;
  if found then
    update public.mm2_rooms set n = n + sz, open = (n + sz < 4) where room = r.room;
    return json_build_object('room', r.room, 'host', false, 'n', r.n);
  end if;
  new_room := 'q' || substr(md5(random()::text || uid::text || clock_timestamp()::text), 1, 12);
  insert into public.mm2_rooms(room, host, rating, n) values (new_room, uid, greatest(0, least(5000, p_rating)), sz);
  return json_build_object('room', new_room, 'host', true, 'n', sz);
end $$;
