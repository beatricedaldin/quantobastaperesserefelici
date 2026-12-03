'use server';

import { refresh } from 'next/cache';
import { logError } from '@/lib/log';
import { notifyOwner } from '@/lib/notify';
import { historyEntry, RECAP_TOKEN_RE, recapState } from '@/lib/recap';
import { createServiceClient } from '@/lib/supabase/service';
import type { RequestRow } from '@/lib/types';

export type ConfirmState = { status: 'idle' | 'ok' | 'error'; message?: string };

export async function confirmRecap(token: string): Promise<ConfirmState> {
  if (!RECAP_TOKEN_RE.test(token)) return { status: 'error', message: 'Link non valido.' };
  const db = createServiceClient();
  const { data } = await db
    .from('requests')
    .select('id, code, product_name, customer_name, status, recap_token, recap_expires_at, customer_confirmed_at, anonymized_at, history')
    .eq('recap_token', token)
    .maybeSingle<RequestRow>();
  if (!data || recapState(data) !== 'attivo') {
    return { status: 'error', message: 'Questo link non è più valido. Scrivimi pure in chat.' };
  }

  const now = new Date().toISOString();
  // La conferma chiude il link: si guarda il riepilogo una volta confermato, non lo si riapre.
  const { error } = await db
    .from('requests')
    .update({
      customer_confirmed_at: now,
      recap_expires_at: now,
      history: [...(data.history ?? []), historyEntry('cliente', 'Il cliente ha confermato il riepilogo')],
    })
    .eq('id', data.id)
    .eq('recap_token', token);
  if (error) {
    await logError({ source: 'action', error, context: { step: 'conferma riepilogo', requestId: data.id } });
    return { status: 'error', message: 'Non sono riuscita a salvare la conferma, riprova tra poco.' };
  }

  await notifyOwner({
    subject: `Riepilogo confermato: ${data.code} (${data.customer_name})`,
    text: `${data.customer_name} ha confermato il riepilogo di ${data.product_name}.\n\nApri la richiesta: ${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/admin/richieste/${data.id}`,
  });
  refresh();
  return { status: 'ok' };
}
