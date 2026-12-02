-- Smash Duo · acquisti di gemme con PayPal
-- Ogni ordine PayPal confermato dal server finisce qui una volta sola (order_id è la chiave).
-- Il gioco chiama claim_gems() per ricevere le gemme comprate e non ancora consegnate.
create table if not exists public.purchases (
  order_id   text primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  gems       int  not null check (gems > 0),
  amount     text not null,
  currency   text not null,
  claimed    boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.purchases enable row level security;
drop policy if exists "vedo i miei acquisti" on public.purchases;
create policy "vedo i miei acquisti" on public.purchases for select using (auth.uid() = user_id);
-- niente insert/update dal gioco: scrive solo la funzione del server (service role)

create or replace function public.claim_gems()
returns int
language plpgsql
security definer
set search_path = public
as $$
declare tot int;
begin
  with c as (
    update public.purchases set claimed = true
    where user_id = auth.uid() and not claimed
    returning gems
  ) select coalesce(sum(gems), 0) into tot from c;
  return tot;
end $$;
revoke all on function public.claim_gems() from public;
grant execute on function public.claim_gems() to authenticated;
