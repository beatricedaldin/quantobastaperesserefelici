import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { io } from 'next/cache';
import { cookies } from 'next/headers';
import { supabaseAnonKey, supabaseUrl } from './env';

export async function createSessionClient() {
  const cookieStore = await cookies();
  // Il client legge Date.now() per la scadenza della sessione. Con partialPrefetching i cookie sono
  // disponibili anche nel prefetch, quindi senza io() quella lettura blocca il prerender.
  await io();
  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          for (const { name, value, options } of toSet) cookieStore.set(name, value, options);
        } catch {
          // Nei Server Component i cookie sono in sola lettura: il refresh della sessione lo fa proxy.ts.
        }
      },
    },
  });
}
