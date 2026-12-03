import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { supabaseUrl } from './env';

// Bypassa RLS: usarlo solo dove l'input è già validato (modulo pubblico, cron).
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Variabile d'ambiente mancante: SUPABASE_SERVICE_ROLE_KEY");
  return createClient(supabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
