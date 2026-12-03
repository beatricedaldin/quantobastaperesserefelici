-- Privilegi dei ruoli dell'API. Nei progetti Supabase recenti le tabelle create via SQL non sono
-- concesse in automatico ad anon/authenticated: senza questi grant ogni query fallisce con 42501
-- prima ancora di arrivare alle policy RLS, che restano il vero filtro sulle righe.

grant usage on schema public to anon, authenticated, service_role;

grant select on settings, product_types, product_questions, events to anon;

grant select, insert, update, delete
  on admins, settings, product_types, product_questions, requests, request_photos, events, error_logs
  to authenticated;

grant all on all tables in schema public to service_role;

grant execute on function is_admin() to anon, authenticated;
