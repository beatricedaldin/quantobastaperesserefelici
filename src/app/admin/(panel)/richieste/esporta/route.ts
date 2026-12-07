import { requireAdmin } from '@/lib/auth';
import { fetchAll } from '@/lib/backup';
import { romeToday } from '@/lib/format';
import {
  CONTACT_LABEL,
  DELIVERY_LABEL,
  PAYMENT_LABEL,
  PAYMENT_METHOD_LABEL,
  SOURCE_LABEL,
  STATUS_LABEL,
  type RequestRow,
} from '@/lib/types';

const COLUMNS: [string, (r: RequestRow) => unknown][] = [
  ['Codice', (r) => r.code],
  ['Arrivata il', (r) => romeDateTime(r.created_at)],
  ['Stato', (r) => STATUS_LABEL[r.status]],
  ['Creazione', (r) => r.product_name],
  ['Pezzi', (r) => r.quantity],
  ['Occasione', (r) => r.occasion],
  ['Serve entro', (r) => r.due_date],
  ['Prezzo', (r) => money(r.price)],
  ['Acconto', (r) => money(r.deposit)],
  ['Pagamento', (r) => PAYMENT_LABEL[r.payment_status]],
  ['Pagherà con', (r) => (r.payment_method ? PAYMENT_METHOD_LABEL[r.payment_method] : '')],
  ['Consegna', (r) => DELIVERY_LABEL[r.delivery]],
  ['Indirizzo di spedizione', (r) => r.shipping_address],
  ['Provenienza', (r) => SOURCE_LABEL[r.source]],
  ['Cliente', (r) => r.customer_name],
  ['Contatto preferito', (r) => CONTACT_LABEL[r.contact_pref]],
  ['Telefono', (r) => r.customer_phone],
  ['Email', (r) => r.customer_email],
  ['Instagram', (r) => r.customer_instagram],
  ['Città', (r) => r.city],
  ['Risposte', (r) => (Array.isArray(r.answers) ? r.answers.map((a) => `${a.label}: ${a.value}`).join(' | ') : '')],
  ['Note del cliente', (r) => r.customer_notes],
  ['Note interne', (r) => r.admin_notes],
  ['Può pubblicare', (r) => (r.publish_consent ? 'sì' : 'no')],
  ['Riepilogo confermato il', (r) => romeDateTime(r.customer_confirmed_at)],
  ['Accettata il', (r) => romeDateTime(r.accepted_at)],
  ['Consegnata il', (r) => romeDateTime(r.delivered_at)],
  ['Anonimizzata', (r) => (r.anonymized_at ? 'sì' : '')],
];

export async function GET() {
  const { supabase } = await requireAdmin();
  // fetchAll legge a pagine: una select singola si fermerebbe alle prime 1000 righe.
  const data = ((await fetchAll(supabase, 'requests')) as RequestRow[]).sort((a, b) => b.created_at.localeCompare(a.created_at));

  const lines = [
    COLUMNS.map(([h]) => cell(h)).join(';'),
    ...data.map((r) => COLUMNS.map(([, get]) => cell(get(r))).join(';')),
  ];
  // BOM + ';' + CRLF: è il formato che Excel in italiano apre correttamente con un doppio clic.
  const body = '﻿' + lines.join('\r\n') + '\r\n';

  return new Response(body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="richieste-${romeToday()}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}

function cell(v: unknown) {
  let s = v == null ? '' : String(v);
  // Un testo del cliente che inizia con = + - @ verrebbe eseguito da Excel come formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function money(n: number | null) {
  return n == null ? '' : n.toFixed(2).replace('.', ',');
}

function romeDateTime(iso: string | null) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}
