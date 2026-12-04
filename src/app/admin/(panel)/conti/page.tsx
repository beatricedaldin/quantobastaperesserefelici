import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoadingState, PageHeader } from '@/admin-kit';
import { AccountsView } from '@/components/admin/accounts-view';
import { requireAdmin } from '@/lib/auth';
import { STATS_COLUMNS, type StatsRow } from '@/lib/data/stats';
import { romeToday } from '@/lib/format';

export const metadata: Metadata = { title: 'Conti' };
export const instant = false;

export default function ContiPage({ searchParams }: PageProps<'/admin/conti'>) {
  return (
    <>
      <PageHeader title="Conti" description="Quanto hai incassato e quanto devi ancora ricevere." />
      <Suspense fallback={<LoadingState rows={4} />}>
        <Accounts searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Accounts({ searchParams }: Pick<PageProps<'/admin/conti'>, 'searchParams'>) {
  const { anno } = await searchParams;
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from('requests').select(STATS_COLUMNS).neq('status', 'annullata');
  if (error) throw error;
  const asked = Number(Array.isArray(anno) ? anno[0] : anno);
  const year = Number.isInteger(asked) && asked > 2000 && asked < 3000 ? asked : Number(romeToday().slice(0, 4));
  return <AccountsView rows={(data ?? []) as StatsRow[]} year={year} />;
}
