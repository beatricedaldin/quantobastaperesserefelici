-- Registro errori del sito, visibile solo agli admin.

create table error_logs (
  id uuid primary key default gen_random_uuid(),
  fingerprint text not null,
  source text not null check (source in ('render', 'route', 'action', 'proxy', 'client', 'form', 'cron', 'email')),
  message text not null,
  stack text,
  path text,
  digest text,
  context jsonb not null default '{}',
  occurrences int not null default 1,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  resolved_at timestamptz
);
-- Un errore uguale (stessa origine, messaggio e pagina) ancora aperto viene raggruppato invece di duplicato.
create unique index error_logs_open_fingerprint on error_logs (fingerprint) where resolved_at is null;
create index on error_logs (last_seen_at desc);

alter table error_logs enable row level security;
create policy "admin legge log" on error_logs for select using (is_admin());
create policy "admin aggiorna log" on error_logs for update using (is_admin()) with check (is_admin());
create policy "admin cancella log" on error_logs for delete using (is_admin());

create or replace function log_error(
  p_source text, p_message text, p_stack text default null, p_path text default null,
  p_digest text default null, p_context jsonb default '{}'
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_path text := nullif(regexp_replace(coalesce(p_path, ''), '\?.*$', ''), '');
  v_fp text := md5(p_source || '|' || left(p_message, 300) || '|' || coalesce(v_path, ''));
begin
  -- Freno contro raffiche (bot o loop nel browser): oltre 60 errori al minuto si scartano.
  if (select count(*) from error_logs where last_seen_at > now() - interval '1 minute') > 60 then
    return;
  end if;

  insert into error_logs (fingerprint, source, message, stack, path, digest, context)
  values (v_fp, p_source, left(p_message, 2000), left(p_stack, 8000), left(p_path, 500), p_digest, coalesce(p_context, '{}'))
  on conflict (fingerprint) where resolved_at is null do update
    set occurrences = error_logs.occurrences + 1,
        last_seen_at = now(),
        stack = coalesce(excluded.stack, error_logs.stack),
        path = excluded.path,
        digest = coalesce(excluded.digest, error_logs.digest),
        context = excluded.context;
end $$;

revoke execute on function log_error(text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function log_error(text, text, text, text, text, jsonb) to service_role;
