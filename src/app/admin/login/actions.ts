'use server';

import { redirect } from 'next/navigation';
import { createSessionClient } from '@/lib/supabase/server';

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) return 'Inserisci email e password';

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return 'Email o password non corretti';

  redirect('/admin');
}

export async function logout() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}
