'use server';

import { refresh } from 'next/cache';
import { logError } from '@/lib/log';
import { notifyOwner } from '@/lib/notify';
import { availableMethods, loadPaymentSettings } from '@/lib/payments';
import { historyEntry, RECAP_TOKEN_RE, recapState } from '@/lib/recap';
import { createServiceClient } from '@/lib/supabase/service';
import { PAYMENT_METHOD_LABEL, type PaymentMethod, type RequestRow } from '@/lib/types';

export type ConfirmState = { status: 'idle' | 'ok' | 'error'; message?: string };

export async function confirmRecap(token: string, formData: FormData): Promise<ConfirmState> {
  if (!RECAP_TOKEN_RE.test(token)) return { status: 'error', message: 'Link non valido.' };
  const db = createServiceClient();
  const { data } = await db
    .from('requests')
    .select('id, code, product_name, customer_name, status, delivery, recap_token, recap_expires_at, customer_confirmed_at, anonymized_at, history')
    .eq('recap_token', token)
    .maybeSingle<RequestRow>();
  if (!data || recapState(data) !== 'attivo') {
    return { status: 'error', message: 'Questo link non è più valido. Scrivimi pure in chat.' };
  }

  // La scelta si ricontrolla qui: i metodi attivi possono essere cambiati dopo l'apertura della pagina.
  const methods = availableMethods(await loadPaymentSettings(db), data.delivery);
  const chosen = formData.get('payment_method');
  const method = methods.find((m) => m === chosen) ?? null;
  if (methods.length > 0 && !method) return { status: 'error', message: 'Scegli come pagherai.' };

  const now = new Date().toISOString();
  // La conferma chiude il link: si guarda il riepilogo una volta confermato, non lo si riapre.
  const { error } = await db
    .from('requests')
    .update({
      customer_confirmed_at: now,
      recap_expires_at: now,
      // Senza metodi attivi (o senza la migrazione dei pagamenti) la colonna non va toccata.
      ...(method ? { payment_method: method } : {}),
      history: [
        ...(data.history ?? []),
        historyEntry('cliente', method ? `Il cliente ha confermato il riepilogo. Pagherà: ${paymentText(method)}` : 'Il cliente ha confermato il riepilogo'),
      ],
    })
    .eq('id', data.id)
    .eq('recap_token', token);
  if (error) {
    await logError({ source: 'action', error, context: { step: 'conferma riepilogo', requestId: data.id } });
    return { status: 'error', message: 'Non sono riuscita a salvare la conferma, riprova tra poco.' };
  }

  await notifyOwner({
    subject: `Riepilogo confermato: ${data.code} (${data.customer_name})`,
    text: `${data.customer_name} ha confermato il riepilogo di ${data.product_name}.${method ? ` Pagherà: ${paymentText(method)}.` : ''}\n\nApri la richiesta: ${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/admin/richieste/${data.id}`,
  });
  refresh();
  return { status: 'ok' };
}

const paymentText = (m: PaymentMethod) => PAYMENT_METHOD_LABEL[m].toLowerCase();
