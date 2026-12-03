import 'server-only';
import { redirect } from 'next/navigation';
import { createSessionClient } from './supabase/server';

// Da chiamare in ogni pagina e Server Action dell'area admin: il proxy da solo non basta.
export async function requireAdmin() {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect('/admin/login');

  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) redirect('/admin/login?errore=non-autorizzato');

  return { supabase, userId, email: (data.claims.email as string | undefined) ?? '' };
}
