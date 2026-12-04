import { connection } from 'next/server';
import { Suspense } from 'react';
import { LoadingState, PageHeader } from '@/admin-kit';
import { Dashboard } from '@/components/admin/dashboard';
import { BASE, fakeRows } from '../data';
import { previewOnly } from '../guard';

export const instant = false;

export default function PreviewHome() {
  previewOnly();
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
  await connection();
  return <Dashboard rows={fakeRows()} base={BASE} />;
}
