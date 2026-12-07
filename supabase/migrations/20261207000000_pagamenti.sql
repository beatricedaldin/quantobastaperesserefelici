-- Metodi di pagamento offerti nel riepilogo e scelta del cliente.
-- Tabella separata da settings: settings è leggibile da anon, l'IBAN no. Il riepilogo la legge con la service role.

create table payment_settings (
  id boolean primary key default true check (id),
  cash_enabled boolean not null default true,      -- contanti, solo con consegna a mano
  bank_enabled boolean not null default false,
  iban text,
  iban_holder text,
  paypal_enabled boolean not null default false,
  paypal_me text,                                  -- nome utente di paypal.me, senza URL
  updated_at timestamptz not null default now()
);

insert into payment_settings (id) values (true);

alter table payment_settings enable row level security;
create policy "admin legge pagamenti" on payment_settings for select using (is_admin());
create policy "admin modifica pagamenti" on payment_settings for update using (is_admin()) with check (is_admin());

grant select, update on payment_settings to authenticated;
grant all on payment_settings to service_role;

create type payment_method as enum ('contanti', 'bonifico', 'paypal');

alter table requests add column payment_method payment_method;
