-- Limite di frequenza per le azioni pubbliche (modulo richieste, segnalazione errori dal browser).
-- La chiave contiene solo un hash dell'IP, mai l'IP in chiaro.

create table rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits int not null default 0
);
alter table rate_limits enable row level security;

-- true se l'azione è consentita. Finestra fissa: allo scadere di p_window_seconds il conteggio riparte.
create or replace function consume_rate_limit(p_key text, p_max int, p_window_seconds int) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_hits int;
begin
  insert into rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
        window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into v_hits;
  return v_hits <= p_max;
end $$;

revoke execute on function consume_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function consume_rate_limit(text, int, int) to service_role;
grant all on rate_limits to service_role;
