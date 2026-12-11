-- Sedi della titolare, mostrate nel footer e nelle condizioni di vendita.
-- owner_operating_address null = coincide con la sede legale.

alter table settings
  add column owner_legal_address text,
  add column owner_operating_address text;
