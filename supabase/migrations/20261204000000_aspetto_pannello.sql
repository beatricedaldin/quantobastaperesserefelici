-- Aspetto del pannello (tema, colore, caratteri, forma, dimensione del testo).
alter table settings add column admin_theme jsonb not null default '{}'::jsonb;
