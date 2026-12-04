import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Badge, EmptyState, LinkButton, List, ListRow, LoadingState, PageHeader, Thumb } from '@/admin-kit';
import { requireAdmin } from '@/lib/auth';
import { formatEuro } from '@/lib/format';

export const metadata: Metadata = { title: 'Creazioni' };
export const instant = false;

export default function CreazioniPage() {
  return (
    <>
      <PageHeader
        title="Creazioni"
        description="Ogni creazione ha il suo modulo di richiesta: qui decidi cosa chiedere ai clienti, quante foto e il prezzo di partenza."
        actions={
          <LinkButton href="/admin/creazioni/nuova" variant="primary" icon="plus">
            Nuova creazione
          </LinkButton>
        }
      />
      <Suspense fallback={<LoadingState />}>
        <ProductList />
      </Suspense>
    </>
  );
}

async function ProductList() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from('product_types')
    .select('id, name, emoji, active, price_from, product_questions(count)')
    .order('sort');
  if (error) throw error;

  if (!data?.length) return <EmptyState title="Ancora nessuna creazione" icon="brush" />;

  return (
    <List label="Creazioni">
      {data.map((p) => (
        <ListRow
          key={p.id}
          href={`/admin/creazioni/${p.id}`}
          dimmed={!p.active}
          leading={<Thumb>{p.emoji}</Thumb>}
          title={p.name}
          meta={`${(p.product_questions as unknown as { count: number }[])[0]?.count ?? 0} domande${p.price_from != null ? ` · da ${formatEuro(p.price_from)}` : ''}`}
          badges={!p.active && <Badge>Nascosta</Badge>}
        />
      ))}
    </List>
  );
}
