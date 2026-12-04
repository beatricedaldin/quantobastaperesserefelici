import { romeToday } from '../format';
import type { RequestStatus } from '../types';
import type { StatsRow } from './stats';

const ORDER_STATUSES: RequestStatus[] = ['accettata', 'in_lavorazione', 'pronta', 'consegnata'];

export function isOrder(r: StatsRow) {
  return r.status !== 'annullata' && (r.accepted_at != null || ORDER_STATUSES.includes(r.status));
}

export function paidAmount(r: StatsRow) {
  if (r.payment_status === 'pagato') return r.price ?? 0;
  if (r.payment_status === 'acconto') return r.deposit;
  return 0;
}

export function dueAmount(r: StatsRow) {
  return r.price == null ? 0 : Math.max(0, r.price - paidAmount(r));
}

/** Data dell'ordine "YYYY-MM-DD" in ora italiana: non c'è una data di pagamento, gli importi contano qui. */
export function orderDate(r: StatsRow) {
  return romeToday(new Date(r.accepted_at ?? r.created_at));
}

export type MonthTotals = { month: string; orders: number; value: number; paid: number; due: number };

export function computeAccounts(rows: StatsRow[], year: number) {
  const orders = rows.filter(isOrder);
  const inYear = orders.filter((r) => orderDate(r).startsWith(`${year}-`));

  const months: MonthTotals[] = Array.from({ length: 12 }, (_, i) => ({
    month: `${year}-${String(i + 1).padStart(2, '0')}`,
    orders: 0,
    value: 0,
    paid: 0,
    due: 0,
  }));
  for (const r of inYear) {
    const m = months[Number(orderDate(r).slice(5, 7)) - 1];
    m.orders += 1;
    m.value += r.price ?? 0;
    m.paid += paidAmount(r);
    m.due += dueAmount(r);
  }

  const byProduct = new Map<string, number>();
  for (const r of inYear) byProduct.set(r.product_name, (byProduct.get(r.product_name) ?? 0) + paidAmount(r));

  const priced = inYear.filter((r) => r.price != null);
  const sum = (key: 'value' | 'paid' | 'due') => months.reduce((s, m) => s + m[key], 0);

  // Prima le consegnate (lavoro finito, manca solo il saldo), poi per data di consegna.
  const rank = (r: StatsRow) => (r.status === 'consegnata' ? 0 : 1);
  const toCollect = orders
    .filter((r) => dueAmount(r) > 0)
    .sort((a, b) => rank(a) - rank(b) || (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'));

  return {
    years: [...new Set([year, ...orders.map((r) => Number(orderDate(r).slice(0, 4)))])].sort((a, b) => b - a),
    totals: {
      orders: inYear.length,
      value: sum('value'),
      paid: sum('paid'),
      due: sum('due'),
      average: priced.length ? priced.reduce((s, r) => s + (r.price ?? 0), 0) / priced.length : null,
    },
    months: months.filter((m) => m.orders > 0),
    byProduct: [...byProduct.entries()]
      .filter(([, v]) => v > 0)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value),
    toCollect,
    toCollectTotal: toCollect.reduce((s, r) => s + dueAmount(r), 0),
  };
}
