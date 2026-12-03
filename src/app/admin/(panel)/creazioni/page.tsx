import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Loading, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { formatEuro } from '@/lib/format';

export const metadata: Metadata = { title: 'Creazioni' };
export const instant = false;

export default function CreazioniPage() {
  return (
    <>
      <PageTitle
        action={
          <Link href="/admin/creazioni/nuova" className="btn-rosa btn-piccolo">
            + Nuova creazione
          </Link>
        }
      >
        Creazioni
      </PageTitle>
      <p className="-mt-4 mb-6 max-w-2xl text-inchiostro/70">
        Ogni creazione ha il suo modulo di richiesta: qui decidi cosa chiedere ai clienti, quante foto e il prezzo di
        partenza.
      </p>
      <Suspense fallback={<Loading />}>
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

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {(data ?? []).map((p) => (
        <li key={p.id}>
          <Link href={`/admin/creazioni/${p.id}`} className={`card card-link flex items-center gap-4 p-4! ${p.active ? '' : 'border-dashed bg-transparent'}`}>
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-giallo-chiaro text-2xl" aria-hidden>
              {p.emoji}
            </span>
            <span className="flex-1">
              <span className="block font-display text-xl font-medium">{p.name}</span>
              <span className="text-sm text-inchiostro/70">
                {(p.product_questions as unknown as { count: number }[])[0]?.count ?? 0} domande
                {p.price_from != null && ` · da ${formatEuro(p.price_from)}`}
              </span>
            </span>
            {!p.active && <span className="chip bg-inchiostro/10">Nascosta</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
