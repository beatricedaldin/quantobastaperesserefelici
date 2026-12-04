import { ListRow } from '@/admin-kit';
import { formatDate, formatEuro } from '@/lib/format';
import { SOURCE_LABEL, type RequestRow } from '@/lib/types';
import { PaymentChip, StatusChip } from './chips';
import { DayBlock, dueTone } from './due-date';

export type RequestListItem = Pick<
  RequestRow,
  'id' | 'code' | 'created_at' | 'product_name' | 'quantity' | 'customer_name' | 'status' | 'payment_status' | 'price' | 'due_date' | 'source'
>;

export function RequestListRow({ r, today, base = '/admin' }: { r: RequestListItem; today: string; base?: string }) {
  const tone = dueTone(r.due_date, r.status, today);
  return (
    <ListRow
      href={`${base}/richieste/${r.id}`}
      leading={<DayBlock date={r.due_date} tone={tone} />}
      title={r.customer_name}
      subtitle={
        <>
          {r.product_name}
          {r.quantity > 1 && ` ×${r.quantity}`}
          {r.price != null && <strong> · {formatEuro(r.price)}</strong>}
        </>
      }
      meta={
        <>
          {r.due_date && (
            <>
              <span className={tone === 'neutral' ? undefined : 'ak-urgent'}>serve entro il {formatDate(r.due_date)}</span>
              {' · '}
            </>
          )}
          {r.code} · arrivata il {formatDate(r.created_at)} da {SOURCE_LABEL[r.source]}
        </>
      }
      badges={
        <>
          <StatusChip status={r.status} />
          <PaymentChip status={r.payment_status} />
        </>
      }
    />
  );
}
