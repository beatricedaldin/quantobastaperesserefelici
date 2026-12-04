import type { AgendaEvent } from '@/components/admin/agenda-view';
import type { StatsRow } from '@/lib/data/stats';
import { addDays, romeToday } from '@/lib/format';

export const BASE = '/anteprima-admin';

type Seed = [string, string, StatsRow['status'], StatsRow['payment_status'], number | null, number | null, number, string, string, StatsRow['source']];

// [cliente, creazione, stato, pagamento, prezzo, scadenza (giorni da oggi), arrivata (giorni fa), città, occasione, provenienza]
const SEEDS: Seed[] = [
  ['Giulia Ferri', 'Tazza con ritratto', 'in_lavorazione', 'acconto', 28, 0, 12, 'Treviso', 'Compleanno', 'instagram'],
  ['Marco Bellin', 'Piatto di nozze', 'accettata', 'da_pagare', 65, -1, 20, 'Padova', 'Matrimonio', 'sito'],
  ['Sara Conte', 'Pallina di Natale', 'nuova', 'da_pagare', null, 9, 1, 'Venezia', 'Natale', 'sito'],
  ['Paolo Rizzi', 'Ritrattino di famiglia', 'nuova', 'da_pagare', null, null, 2, 'Mestre', 'Anniversario', 'whatsapp'],
  ['Elena Zanatta', 'Fuoriporta', 'pronta', 'acconto', 35, 3, 18, 'Treviso', 'Nascita / battesimo', 'mercatino'],
  ['Luca De Marchi', 'Tazza con scritta', 'in_attesa_info', 'da_pagare', 18, 12, 6, 'Vicenza', 'Laurea', 'instagram'],
  ['Anna Moro', 'Pallina di Natale', 'accettata', 'pagato', 14, 6, 8, 'Padova', 'Natale', 'passaparola'],
  ['Chiara Pavan', 'Tazza con ritratto', 'consegnata', 'pagato', 28, -30, 55, 'Venezia', 'Compleanno', 'instagram'],
  ['Davide Sartor', 'Piatto di nozze', 'consegnata', 'da_pagare', 60, -50, 90, 'Treviso', 'Matrimonio', 'sito'],
  ['Marta Basso', 'Fuoriporta', 'annullata', 'da_pagare', null, null, 120, 'Belluno', 'Pensione', 'sito'],
  ['Irene Furlan', 'Ritrattino di famiglia', 'consegnata', 'pagato', 45, -80, 150, 'Treviso', 'Natale', 'mercatino'],
  ['Nicola Vian', 'Pallina di Natale', 'consegnata', 'pagato', 14, -320, 350, 'Mestre', 'Natale', 'instagram'],
];

export function fakeRows(now = new Date()): StatsRow[] {
  const today = romeToday(now);
  return SEEDS.map(([customer, product, status, payment, price, due, ago, city, occasion, source], i) => {
    const created = `${addDays(today, -ago)}T10:00:00.000Z`;
    return {
      id: String(i + 1),
      code: `QB-${String(2041 - i)}`,
      created_at: created,
      status,
      source,
      contact_pref: i % 3 === 0 ? 'instagram' : 'whatsapp',
      product_name: product,
      customer_name: customer,
      occasion,
      city,
      due_date: due == null ? null : addDays(today, due),
      price,
      deposit: payment === 'acconto' ? 10 : 0,
      payment_status: payment,
      accepted_at: status === 'nuova' || status === 'annullata' ? null : created,
      delivered_at: status === 'consegnata' ? `${addDays(today, Math.min(0, -ago + 15))}T10:00:00.000Z` : null,
    };
  }).sort((a, b) => b.created_at.localeCompare(a.created_at)) as StatsRow[];
}

export function fakeEvents(now = new Date()): AgendaEvent[] {
  const today = romeToday(now);
  return [
    { id: '1', title: 'Mercatino di Natale', city: 'Treviso', starts_at: `${addDays(today, 4)}T09:00:00.000Z`, published: true, live_portraits: true },
    { id: '2', title: 'Fiera dell’artigianato', city: 'Padova', starts_at: `${addDays(today, 16)}T14:00:00.000Z`, published: false, live_portraits: false },
  ];
}
