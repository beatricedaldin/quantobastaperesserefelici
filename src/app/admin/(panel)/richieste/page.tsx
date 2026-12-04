import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AnchorButton, EmptyState, List, LoadingState, PageHeader, SearchBar, Stack, Tabs } from '@/admin-kit';
import { RequestListRow, type RequestListItem } from '@/components/admin/request-row';
import { requireAdmin } from '@/lib/auth';
import { romeToday } from '@/lib/format';
import type { RequestStatus } from '@/lib/types';

export const metadata: Metadata = { title: 'Richieste' };
export const instant = false;

const TABS: { key: string; label: string; statuses: RequestStatus[] | null }[] = [
  { key: 'da-gestire', label: 'Da gestire', statuses: ['nuova', 'in_attesa_info'] },
  { key: 'in-corso', label: 'In corso', statuses: ['accettata', 'in_lavorazione', 'pronta'] },
  { key: 'consegnate', label: 'Consegnate', statuses: ['consegnata'] },
  { key: 'annullate', label: 'Annullate', statuses: ['annullata'] },
  { key: 'tutte', label: 'Tutte', statuses: null },
];

const SORTS = [
  { key: 'recenti', label: 'Più recenti', column: 'created_at', ascending: false },
  { key: 'meno-recenti', label: 'Meno recenti', column: 'created_at', ascending: true },
  { key: 'scadenza', label: 'Per scadenza', column: 'due_date', ascending: true },
] as const;

export default function RichiestePage({ searchParams }: PageProps<'/admin/richieste'>) {
  return (
    <>
      <PageHeader
        title="Richieste"
        actions={
          // <a> e non <Link>: è un download, non una pagina da prefetchare.
          <AnchorButton href="/admin/richieste/esporta" download size="sm" icon="download">
            Scarica tutte (Excel)
          </AnchorButton>
        }
      />
      <Suspense fallback={<LoadingState rows={5} />}>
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
  const sort = SORTS.find((o) => o.key === one(sp.ordina)) ?? SORTS[0];

  const href = (params: { stato?: string; pagamento?: string; ordina?: string }) => {
    const u = new URLSearchParams();
    if (params.pagamento) u.set('pagamento', params.pagamento);
    else u.set('stato', params.stato ?? tab.key);
    if (q) u.set('q', q);
    const o = params.ordina ?? sort.key;
    if (o !== SORTS[0].key) u.set('ordina', o);
    return `/admin/richieste?${u}`;
  };
  const current = unpaidOnly ? { pagamento: 'da-incassare' } : { stato: tab.key };

  const { supabase } = await requireAdmin();

  let query = supabase
    .from('requests')
    .select('id, code, created_at, product_name, quantity, customer_name, status, payment_status, price, due_date, source')
    // Per scadenza: le richieste senza data finiscono in fondo, a parità di data vince la più vecchia.
    .order(sort.column, { ascending: sort.ascending, nullsFirst: false })
    .order('created_at', { ascending: sort.key === 'recenti' ? false : true })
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
  const rows = (data ?? []) as RequestListItem[];
  const countFor = (statuses: RequestStatus[] | null) =>
    (counts ?? []).filter((c) => !statuses || statuses.includes(c.status as RequestStatus)).length;
  const today = romeToday();

  return (
    <Stack>
      <Tabs
        label="Filtra le richieste"
        items={[
          ...TABS.map((t) => ({ label: t.label, href: href({ stato: t.key }), active: t.key === tab.key && !unpaidOnly, count: countFor(t.statuses) })),
          { label: 'Da incassare', href: href({ pagamento: 'da-incassare' }), active: unpaidOnly },
        ]}
      />
      <SearchBar
        label="Cerca tra le richieste"
        placeholder="Nome, codice o creazione"
        defaultValue={q}
        keep={{
          stato: unpaidOnly ? undefined : tab.key,
          pagamento: unpaidOnly ? 'da-incassare' : undefined,
          ordina: sort.key === SORTS[0].key ? undefined : sort.key,
        }}
      />
      <Tabs
        label="Ordina le richieste"
        prefix="Ordina:"
        size="sm"
        items={SORTS.map((o) => ({ label: o.label, href: href({ ...current, ordina: o.key }), active: o.key === sort.key }))}
      />
      {rows.length === 0 ? (
        <EmptyState title="Nessuna richiesta in questa vista">{q && 'Prova con un altro nome o codice.'}</EmptyState>
      ) : (
        <List label="Richieste">
          {rows.map((r) => (
            <RequestListRow key={r.id} r={r} today={today} />
          ))}
        </List>
      )}
    </Stack>
  );
}
