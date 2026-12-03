-- Dopo 12 mesi il cron cancella i dati personali delle richieste chiuse e tiene solo ciò che serve alle statistiche.
alter table requests add column anonymized_at timestamptz;
create index on requests (created_at) where anonymized_at is null;
