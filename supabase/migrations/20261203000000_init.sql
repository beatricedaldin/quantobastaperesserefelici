-- Schema iniziale. Da eseguire una volta nel SQL editor di Supabase (o con `supabase db push`).

create extension if not exists pgcrypto;

-- Tipi --------------------------------------------------------------------

create type request_status as enum (
  'nuova', 'in_attesa_info', 'accettata', 'in_lavorazione', 'pronta', 'consegnata', 'annullata'
);
create type payment_status as enum ('da_pagare', 'acconto', 'pagato');
create type request_source as enum ('sito', 'instagram', 'whatsapp', 'mercatino', 'passaparola', 'altro');
create type contact_pref as enum ('whatsapp', 'email', 'instagram', 'telefono');
create type delivery_method as enum ('ritiro', 'spedizione', 'mercatino', 'da_definire');
create type question_kind as enum ('text', 'textarea', 'number', 'select', 'multiselect', 'date', 'boolean');

-- Amministratori ------------------------------------------------------------
-- Chi è in questa tabella vede e modifica tutto. Le registrazioni libere vanno disattivate
-- in Supabase (Authentication > Sign In / Providers > "Allow new users to sign up" = off).

create table admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- Impostazioni (una riga sola) ------------------------------------------------

create table settings (
  id boolean primary key default true check (id),
  accepting_requests boolean not null default true,
  closed_message text not null default 'In questo periodo sono piena di lavori! Riapro le richieste a breve 💛',
  whatsapp_number text,           -- formato internazionale senza + né spazi, es. 393331234567
  instagram_handle text,          -- senza @
  contact_email text,
  about_title text not null default 'Ciao! 👋',
  about_text text not null default '',
  photo_retention_days int not null default 30 check (photo_retention_days between 1 and 365),
  updated_at timestamptz not null default now()
);
insert into settings (id) values (true);

-- Creazioni e domande del modulo ---------------------------------------------

create table product_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  emoji text not null default '🎨',
  description text not null default '',
  price_from numeric(10, 2),
  lead_time_days int,             -- tempo medio di realizzazione, mostrato al cliente
  max_photos int not null default 5 check (max_photos between 0 and 10),
  photo_hint text not null default '',
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table product_questions (
  id uuid primary key default gen_random_uuid(),
  product_type_id uuid not null references product_types (id) on delete cascade,
  label text not null,
  help text not null default '',
  kind question_kind not null default 'text',
  options text[] not null default '{}',   -- solo per select / multiselect
  required boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create index on product_questions (product_type_id, sort);

-- Richieste / ordini ------------------------------------------------------

create table requests (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  product_type_id uuid references product_types (id) on delete set null,
  product_name text not null,       -- copia del nome al momento della richiesta
  quantity int not null default 1 check (quantity > 0),
  status request_status not null default 'nuova',
  source request_source not null default 'sito',

  customer_name text not null,
  customer_email text,
  customer_phone text,
  customer_instagram text,
  contact_pref contact_pref not null default 'whatsapp',
  city text,

  occasion text,
  due_date date,
  -- risposte alle domande, copiate con l'etichetta: [{ "label": "...", "value": "..." }]
  answers jsonb not null default '[]',
  customer_notes text,

  admin_notes text,
  price numeric(10, 2),
  deposit numeric(10, 2) not null default 0,
  payment_status payment_status not null default 'da_pagare',
  delivery delivery_method not null default 'da_definire',
  shipping_address text,

  privacy_consent boolean not null default false,
  publish_consent boolean not null default false,

  accepted_at timestamptz,
  delivered_at timestamptz,
  photos_deleted_at timestamptz
);
create index on requests (status);
create index on requests (created_at desc);

create table request_photos (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests (id) on delete cascade,
  path text not null,              -- percorso nel bucket "request-photos"
  created_at timestamptz not null default now()
);
create index on request_photos (request_id);

create or replace function touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    if new.status = 'accettata' and new.accepted_at is null then new.accepted_at := now(); end if;
    if new.status = 'consegnata' and new.delivered_at is null then new.delivered_at := now(); end if;
  end if;
  return new;
end $$;
create trigger requests_touch before update on requests
  for each row execute function touch_updated_at();

-- Eventi e mercatini ---------------------------------------------------------

create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  location_name text not null default '',
  address text not null default '',
  city text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  link text,
  live_portraits boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index on events (starts_at);

-- Accesso (RLS) ------------------------------------------------------------
-- Il pubblico legge solo ciò che serve al sito. Le richieste dal sito vengono scritte dal
-- server con la service role key, quindi anon non ha alcun permesso su requests.

alter table admins enable row level security;
alter table settings enable row level security;
alter table product_types enable row level security;
alter table product_questions enable row level security;
alter table requests enable row level security;
alter table request_photos enable row level security;
alter table events enable row level security;

create policy "admin legge admins" on admins for select using (is_admin());

create policy "pubblico legge impostazioni" on settings for select using (true);
create policy "admin modifica impostazioni" on settings for update using (is_admin()) with check (is_admin());

create policy "pubblico legge creazioni attive" on product_types for select using (active or is_admin());
create policy "admin gestisce creazioni" on product_types for all using (is_admin()) with check (is_admin());

create policy "pubblico legge domande" on product_questions for select using (
  is_admin() or exists (select 1 from product_types p where p.id = product_type_id and p.active)
);
create policy "admin gestisce domande" on product_questions for all using (is_admin()) with check (is_admin());

create policy "admin gestisce richieste" on requests for all using (is_admin()) with check (is_admin());
create policy "admin gestisce foto" on request_photos for all using (is_admin()) with check (is_admin());

create policy "pubblico legge eventi pubblicati" on events for select using (published or is_admin());
create policy "admin gestisce eventi" on events for all using (is_admin()) with check (is_admin());

-- Storage: bucket privato per le foto dei clienti ---------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('request-photos', 'request-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "admin legge foto clienti" on storage.objects for select
  using (bucket_id = 'request-photos' and is_admin());
create policy "admin cancella foto clienti" on storage.objects for delete
  using (bucket_id = 'request-photos' and is_admin());

-- Dati di partenza: si modificano poi dal pannello ------------------------------

with p as (
  insert into product_types (slug, name, emoji, description, price_from, lead_time_days, max_photos, photo_hint, sort)
  values
    ('tazza', 'Tazza personalizzata', '☕', 'Tazza dipinta a mano con ritratto e/o scritta.', null, 14, 5,
      'Foto con il viso ben illuminato, di fronte, senza filtri. Una foto per ogni persona va benissimo.', 1),
    ('tazzina', 'Tazzina da caffè', '🫖', 'Tazzina dipinta a mano, perfetta come pensiero.', null, 10, 3,
      'Foto nitide e luminose dei soggetti.', 2),
    ('ritrattino', 'Ritrattino', '🖼️', 'Ritratto dipinto a mano di persone o animali.', null, 14, 5,
      'Foto con il viso ben illuminato, di fronte, senza filtri.', 3),
    ('fuoriporta', 'Fuoriporta', '🚪', 'Fuoriporta dipinto con nomi, ritratti o scritte.', null, 21, 5,
      'Foto delle persone (o animali!) da ritrarre e, se vuoi, della porta.', 4),
    ('pallina-natale', 'Pallina di Natale', '🎄', 'Pallina dipinta a mano con nome o ritratto.', null, 10, 3,
      'Foto con il viso ben illuminato, di fronte.', 5),
    ('piatto', 'Piatto', '🍽️', 'Piatto decorativo dipinto a mano.', null, 21, 5,
      'Foto dei soggetti ed eventuali riferimenti di stile.', 6)
  returning id, slug
)
insert into product_questions (product_type_id, label, help, kind, options, required, sort)
select p.id, q.label, q.help, q.kind::question_kind, q.options, q.required, q.sort
from p
join (values
  ('*', 'Chi devo ritrarre?', 'Quante persone o animali, e chi sono (es. "mamma, papà e il cane Otto").', 'textarea', '{}'::text[], false, 1),
  ('*', 'Scritta', 'La frase o i nomi da scrivere, esattamente come li vuoi.', 'text', '{}'::text[], false, 2),
  ('*', 'Colori preferiti', 'Se hai preferenze di colori o stile.', 'text', '{}'::text[], false, 3),
  ('tazza', 'Dove va il disegno?', '', 'select', array['Un lato', 'Due lati', 'Tutto intorno'], true, 4),
  ('pallina-natale', 'Che pallina preferisci?', '', 'select', array['Trasparente', 'Bianca', 'Colorata', 'Decidi tu'], false, 4),
  ('fuoriporta', 'Forma', '', 'select', array['Tonda', 'Rettangolare', 'Decidi tu'], false, 4)
) as q(slug, label, help, kind, options, required, sort)
  on q.slug = '*' or q.slug = p.slug;
