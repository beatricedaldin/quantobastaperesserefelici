-- Link di riepilogo per il cliente e storico delle modifiche.
-- Il token viene letto solo dal server con la service role (anon non ha permessi su requests).

alter table requests
  add column recap_token text unique,
  add column recap_expires_at timestamptz,
  add column customer_confirmed_at timestamptz,
  -- [{ "at": "...", "by": "admin" | "cliente", "text": "..." }], dal più vecchio al più recente
  add column history jsonb not null default '[]';
