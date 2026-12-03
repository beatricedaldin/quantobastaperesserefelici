import {
  CONTACT_LABEL,
  SOURCE_LABEL,
  type ContactPref,
  type PaymentStatus,
  type RequestSource,
  type RequestStatus,
} from '../types';

export type StatsRow = {
  id: string;
  code: string;
  created_at: string;
  status: RequestStatus;
  source: RequestSource;
  contact_pref: ContactPref;
  product_name: string;
  customer_name: string;
  occasion: string | null;
  city: string | null;
  due_date: string | null;
  price: number | null;
  deposit: number;
  payment_status: PaymentStatus;
  accepted_at: string | null;
  delivered_at: string | null;
};

export const STATS_COLUMNS =
  'id, code, created_at, status, source, contact_pref, product_name, customer_name, occasion, city, due_date, price, deposit, payment_status, accepted_at, delivered_at';

export type Bucket = { label: string; value: number };

const ACTIVE: RequestStatus[] = ['accettata', 'in_lavorazione', 'pronta'];
const TO_HANDLE: RequestStatus[] = ['nuova', 'in_attesa_info'];
const DAY = 86_400_000;

function paidAmount(r: StatsRow) {
  if (r.payment_status === 'pagato') return r.price ?? 0;
  if (r.payment_status === 'acconto') return r.deposit;
  return 0;
}

function countBy(rows: StatsRow[], key: (r: StatsRow) => string | null, limit = 8): Bucket[] {
  const map = new Map<string, number>();
  for (const r of rows) {
    const k = key(r)?.trim();
    if (!k) continue;
    // Le città scritte a mano dai clienti variano in maiuscole/minuscole.
    const norm = k.charAt(0).toUpperCase() + k.slice(1).toLowerCase();
    map.set(norm, (map.get(norm) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function computeStats(rows: StatsRow[], now = new Date()) {
  const thisMonth = now.toISOString().slice(0, 7);
  const thisYear = now.getFullYear();
  const valid = rows.filter((r) => r.status !== 'annullata');

  const months: Bucket[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    months.push({
      label: new Intl.DateTimeFormat('it-IT', { month: 'short' }).format(d),
      value: rows.filter((r) => r.created_at.startsWith(key)).length,
    });
  }

  const decided = rows.filter((r) => !TO_HANDLE.includes(r.status));
  const converted = decided.filter((r) => r.accepted_at || ACTIVE.includes(r.status) || r.status === 'consegnata');

  const delivered = rows.filter((r) => r.delivered_at);
  const avgDays = delivered.length
    ? Math.round(
        delivered.reduce((s, r) => s + (Date.parse(r.delivered_at!) - Date.parse(r.created_at)), 0) /
          delivered.length /
          DAY,
      )
    : null;

  const in14 = new Date(now.getTime() + 14 * DAY).toISOString().slice(0, 10);
  const deadlines = rows
    .filter((r) => r.due_date && r.due_date <= in14 && [...ACTIVE, ...TO_HANDLE].includes(r.status))
    .sort((a, b) => a.due_date!.localeCompare(b.due_date!));

  return {
    kpi: {
      thisMonth: rows.filter((r) => r.created_at.startsWith(thisMonth)).length,
      toHandle: rows.filter((r) => TO_HANDLE.includes(r.status)).length,
      active: rows.filter((r) => ACTIVE.includes(r.status)).length,
      earnedYear: valid
        .filter((r) => new Date(r.created_at).getFullYear() === thisYear)
        .reduce((s, r) => s + paidAmount(r), 0),
      outstanding: valid
        .filter((r) => r.price != null && r.payment_status !== 'pagato' && r.status !== 'nuova')
        .reduce((s, r) => s + Math.max(0, (r.price ?? 0) - paidAmount(r)), 0),
      conversion: decided.length ? Math.round((converted.length / decided.length) * 100) : null,
      avgDays,
    },
    deadlines,
    months,
    byProduct: countBy(rows, (r) => r.product_name),
    bySource: countBy(rows, (r) => SOURCE_LABEL[r.source]),
    byOccasion: countBy(rows, (r) => r.occasion),
    byCity: countBy(rows, (r) => r.city),
    byContact: countBy(rows, (r) => CONTACT_LABEL[r.contact_pref]),
  };
}
