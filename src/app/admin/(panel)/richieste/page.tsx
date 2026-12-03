import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Loading, PageTitle, PaymentChip, StatusChip } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { formatDate, formatEuro } from '@/lib/format';
import { SOURCE_LABEL, type RequestRow, type RequestStatus } from '@/lib/types';

export const metadata: Metadata = { title: 'Richieste' };
export const instant = false;

const TABS: { key: string; label: string; statuses: RequestStatus[] | null }[] = [
  { key: 'da-gestire', label: 'Da gestire', statuses: ['nuova', 'in_attesa_info'] },
  { key: 'in-corso', label: 'In corso', statuses: ['accettata', 'in_lavorazione', 'pronta'] },
  { key: 'consegnate', label: 'Consegnate', statuses: ['consegnata'] },
  { key: 'annullate', label: 'Annullate', statuses: ['annullata'] },
  { key: 'tutte', label: 'Tutte', statuses: null },
];

export default function RichiestePage({ searchParams }: PageProps<'/admin/richieste'>) {
  return (
    <>
      <PageTitle
        action={
          <Link href="/admin/richieste/nuova" className="btn-giallo btn-piccolo">
            + Aggiungi a mano
          </Link>
        }
      >
        Richieste
      </PageTitle>
      <Suspense fallback={<Loading />}>
        <RequestList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function RequestList({ searchParams }: Pick<PageProps<'/admin/richieste'>, 'searchParams'>) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const tabKey = one(sp.stato) ?? 'da-gestire';
  const tab = TABS.find((t) => t.key === tabKey) ?? TABS[0];
  const unpaidOnly = one(sp.pagamento) === 'da-incassare';
  const q = one(sp.q)?.trim() ?? '';

  const { supabase } = await requireAdmin();

  let query = supabase
    .from('requests')
    .select('id, code, created_at, product_name, quantity, customer_name, status, payment_status, price, due_date, source')
    .order('created_at', { ascending: false })
    .limit(200);
  if (!unpaidOnly && tab.statuses) query = query.in('status', tab.statuses);
  if (unpaidOnly) query = query.neq('payment_status', 'pagato').not('status', 'in', '(nuova,annullata)');
  if (q) {
    // Toglie i caratteri che hanno significato nella sintassi dei filtri PostgREST.
    const safe = q.replace(/[%,()*]/g, ' ');
    query = query.or(`customer_name.ilike.%${safe}%,code.ilike.%${safe}%,product_name.ilike.%${safe}%`);
  }

  const [{ data, error }, { data: counts }] = await Promise.all([query, supabase.from('requests').select('status')]);
  if (error) throw error;
  const rows = (data ?? []) as Pick<
    RequestRow,
    'id' | 'code' | 'created_at' | 'product_name' | 'quantity' | 'customer_name' | 'status' | 'payment_status' | 'price' | 'due_date' | 'source'
  >[];
  const countFor = (statuses: RequestStatus[] | null) =>
    (counts ?? []).filter((c) => !statuses || statuses.includes(c.status as RequestStatus)).length;

  return (
    <div className="grid gap-4">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/richieste?stato=${t.key}`}
            aria-current={t.key === tab.key && !unpaidOnly ? 'page' : undefined}
            className={t.key === tab.key && !unpaidOnly ? 'tab-attiva' : 'tab-spenta'}
          >
            {t.label} <span className="font-normal tabular-nums">{countFor(t.statuses)}</span>
          </Link>
        ))}
        <Link
          href="/admin/richieste?pagamento=da-incassare"
          aria-current={unpaidOnly ? 'page' : undefined}
          className={unpaidOnly ? 'tab-attiva' : 'tab-spenta'}
        >
          Da incassare
        </Link>
      </div>

      <form className="flex gap-2">
        {!unpaidOnly && <input type="hidden" name="stato" value={tab.key} />}
        {unpaidOnly && <input type="hidden" name="pagamento" value="da-incassare" />}
        <input name="q" type="search" aria-label="Cerca tra le richieste" defaultValue={q} placeholder="Cerca per nome, codice o creazione" className="input min-w-0" />
        <button className="btn-bianco">Cerca</button>
      </form>

      {rows.length === 0 ? (
        <p className="card text-center text-inchiostro/70">Nessuna richiesta in questa vista.</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/richieste/${r.id}`} className="card card-link block p-4!">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-medium">{r.customer_name}</span>
                  <span className="text-sm text-inchiostro/70">{r.code}</span>
                  <span className="ml-auto flex gap-1.5">
                    <StatusChip status={r.status} />
                    <PaymentChip status={r.payment_status} />
                  </span>
                </div>
                <p className="mt-1">
                  {r.product_name}
                  {r.quantity > 1 && ` ×${r.quantity}`}
                  {r.price != null && <span className="font-semibold"> · {formatEuro(r.price)}</span>}
                </p>
                <p className="mt-1 text-sm text-inchiostro/70">
                  Arrivata il {formatDate(r.created_at)} da {SOURCE_LABEL[r.source]}
                  {r.due_date && <strong className="text-arancio"> · serve entro il {formatDate(r.due_date)}</strong>}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
