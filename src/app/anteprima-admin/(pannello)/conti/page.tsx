import { connection } from 'next/server';
import { Suspense } from 'react';
import { LoadingState, PageHeader } from '@/admin-kit';
import { AccountsView } from '@/components/admin/accounts-view';
import { romeToday } from '@/lib/format';
import { BASE, fakeRows } from '../../data';
import { previewOnly } from '../../guard';

export const metadata = { title: 'Conti' };
export const instant = false;

export default function PreviewAccounts({ searchParams }: PageProps<'/anteprima-admin/conti'>) {
  previewOnly();
  return (
    <>
      <PageHeader title="Conti" description="Quanto hai incassato e quanto devi ancora ricevere." />
      <Suspense fallback={<LoadingState rows={4} />}>
        <Accounts searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Accounts({ searchParams }: Pick<PageProps<'/anteprima-admin/conti'>, 'searchParams'>) {
  const { anno } = await searchParams;
  await connection();
  const year = Number(anno) || Number(romeToday().slice(0, 4));
  return <AccountsView rows={fakeRows()} year={year} base={BASE} />;
}
