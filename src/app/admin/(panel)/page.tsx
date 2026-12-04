import { Suspense } from 'react';
import { LoadingState, PageHeader } from '@/admin-kit';
import { Dashboard } from '@/components/admin/dashboard';
import { requireAdmin } from '@/lib/auth';
import { STATS_COLUMNS, type StatsRow } from '@/lib/data/stats';

export const instant = false;

export default function AdminHome() {
  return (
    <>
      <PageHeader title="Oggi" description="Quello che aspetta te, in ordine di urgenza." />
      <Suspense fallback={<LoadingState />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from('requests').select(STATS_COLUMNS).order('created_at', { ascending: false });
  if (error) throw error;
  return <Dashboard rows={(data ?? []) as StatsRow[]} />;
}
