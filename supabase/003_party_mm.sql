-- v1.5: ricerca partita 2v2 per un gruppo di amici (party).
-- Un gruppo di 2 entra solo in stanze dove c'è ancora 1 giocatore (l'host), così i due amici finiscono nella stessa squadra.
-- Se non c'è, il capogruppo crea la stanza e gli altri posti li riempiono altri giocatori o la CPU.
create or replace function public.mm2_find_party(p_rating int default 1000, p_size int default 2)
returns json language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); r public.mm2_rooms; new_room text; sz int := greatest(1, least(2, p_size));
begin
  if uid is null then raise exception 'not authenticated'; end if;
  delete from public.mm2_rooms where updated_at < now() - interval '40 seconds' or host = uid;
  select * into r from public.mm2_rooms where open and n + sz <= 4 and (sz = 1 or n = 1) and host <> uid
    order by abs(rating - p_rating), updated_at limit 1 for update skip locked;
  if found then
    update public.mm2_rooms set n = n + sz, open = (n + sz < 4) where room = r.room;
    return json_build_object('room', r.room, 'host', false, 'n', r.n);
  end if;
  new_room := 'q' || substr(md5(random()::text || uid::text || clock_timestamp()::text), 1, 12);
  insert into public.mm2_rooms(room, host, rating, n) values (new_room, uid, greatest(0, least(5000, p_rating)), sz);
  return json_build_object('room', new_room, 'host', true, 'n', sz);
end $$;
revoke execute on function public.mm2_find_party(int, int) from public, anon;
grant  execute on function public.mm2_find_party(int, int) to authenticated;
