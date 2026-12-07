-- Dati della titolare mostrati nell'informativa privacy (art. 13 GDPR). Sono pubblici per natura,
-- quindi stanno in settings, che è leggibile da anon.

alter table settings
  add column owner_name text,
  add column owner_tax_id text,   -- codice fiscale o partita IVA
  add column owner_city text;
