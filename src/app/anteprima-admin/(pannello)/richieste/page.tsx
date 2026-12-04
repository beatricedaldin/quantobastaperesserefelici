import { connection } from 'next/server';
import { Suspense } from 'react';
import { AnchorButton, EmptyState, List, LoadingState, PageHeader, SearchBar, Stack, Tabs } from '@/admin-kit';
import { RequestListRow } from '@/components/admin/request-row';
import { romeToday } from '@/lib/format';
import type { RequestStatus } from '@/lib/types';
import { BASE, fakeRows } from '../../data';
import { previewOnly } from '../../guard';

export const metadata = { title: 'Richieste' };
export const instant = false;

const TABS: { key: string; label: string; statuses: RequestStatus[] | null }[] = [
  { key: 'da-gestire', label: 'Da gestire', statuses: ['nuova', 'in_attesa_info'] },
  { key: 'in-corso', label: 'In corso', statuses: ['accettata', 'in_lavorazione', 'pronta'] },
  { key: 'consegnate', label: 'Consegnate', statuses: ['consegnata'] },
  { key: 'tutte', label: 'Tutte', statuses: null },
];

export default function PreviewRequests({ searchParams }: PageProps<'/anteprima-admin/richieste'>) {
  previewOnly();
  return (
    <>
      <PageHeader
        title="Richieste"
        actions={
          <AnchorButton href="#" size="sm" icon="download">
            Scarica tutte (Excel)
          </AnchorButton>
        }
      />
      <Suspense fallback={<LoadingState rows={5} />}>
        <Items searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Items({ searchParams }: Pick<PageProps<'/anteprima-admin/richieste'>, 'searchParams'>) {
  const sp = await searchParams;
  await connection();
  const tab = TABS.find((t) => t.key === sp.stato) ?? TABS[0];
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const all = fakeRows();
  const inTab = (statuses: RequestStatus[] | null) => all.filter((r) => !statuses || statuses.includes(r.status));
  const rows = inTab(tab.statuses).filter((r) => `${r.customer_name} ${r.code} ${r.product_name}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <Stack>
      <Tabs
        label="Filtra le richieste"
        items={TABS.map((t) => ({ label: t.label, href: `${BASE}/richieste?stato=${t.key}`, active: t === tab, count: inTab(t.statuses).length }))}
      />
      <SearchBar label="Cerca tra le richieste" placeholder="Nome, codice o creazione" defaultValue={q} keep={{ stato: tab.key }} />
      {rows.length === 0 ? (
        <EmptyState title="Nessuna richiesta in questa vista">Prova con un altro nome o codice.</EmptyState>
      ) : (
        <List label="Richieste">
          {rows.map((r) => (
            <RequestListRow key={r.id} r={{ ...r, quantity: 1 }} today={romeToday()} base={BASE} />
          ))}
        </List>
      )}
    </Stack>
  );
}
