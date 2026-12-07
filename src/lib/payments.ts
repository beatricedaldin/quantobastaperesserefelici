import type { SupabaseClient } from '@supabase/supabase-js';
import type { DeliveryMethod, PaymentMethod, RequestRow } from './types';

export type PaymentSettings = {
  cash_enabled: boolean;
  bank_enabled: boolean;
  iban: string | null;
  iban_holder: string | null;
  paypal_enabled: boolean;
  paypal_me: string | null;
};

export const NO_PAYMENTS: PaymentSettings = {
  cash_enabled: false,
  bank_enabled: false,
  iban: null,
  iban_holder: null,
  paypal_enabled: false,
  paypal_me: null,
};

/** Senza la migrazione dei pagamenti la tabella non esiste: il riepilogo funziona lo stesso, senza metodi. */
export async function loadPaymentSettings(db: SupabaseClient): Promise<PaymentSettings> {
  const { data, error } = await db.from('payment_settings').select('*').maybeSingle();
  if (error || !data) return NO_PAYMENTS;
  return data as PaymentSettings;
}

/** Metodi che il cliente può scegliere: i contanti solo se la creazione non viene spedita. */
export function availableMethods(ps: PaymentSettings, delivery: DeliveryMethod): PaymentMethod[] {
  const methods: PaymentMethod[] = [];
  if (ps.cash_enabled && delivery !== 'spedizione') methods.push('contanti');
  if (ps.bank_enabled && ps.iban) methods.push('bonifico');
  if (ps.paypal_enabled && ps.paypal_me) methods.push('paypal');
  return methods;
}

/** Quanto resta da pagare; null se il prezzo non è ancora deciso. */
export function amountDue(r: Pick<RequestRow, 'price' | 'deposit' | 'payment_status'>) {
  if (r.price == null) return null;
  if (r.payment_status === 'pagato') return 0;
  if (r.payment_status === 'acconto') return Math.max(0, r.price - r.deposit);
  return r.price;
}

export function paypalLink(user: string, amount: number | null) {
  const base = `https://paypal.me/${encodeURIComponent(user)}`;
  return amount && amount > 0 ? `${base}/${amount.toFixed(2)}EUR` : base;
}

export const normalizeIban = (raw: string) => raw.replace(/\s+/g, '').toUpperCase();

export function formatIban(iban: string) {
  return normalizeIban(iban).replace(/(.{4})/g, '$1 ').trim();
}

/** Controllo ISO 13616 (mod 97): intercetta quasi tutti gli errori di battitura. */
export function isValidIban(raw: string) {
  const iban = normalizeIban(raw);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const d of digits) rest = (rest * 10 + Number(d)) % 97;
  return rest === 1;
}
