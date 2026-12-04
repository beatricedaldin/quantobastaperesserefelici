import { connection } from 'next/server';
import { Suspense } from 'react';
import { AnchorButton, LoadingState, PageHeader } from '@/admin-kit';
import { AgendaView } from '@/components/admin/agenda-view';
import { BASE, fakeEvents, fakeRows } from '../../data';
import { previewOnly } from '../../guard';

export const metadata = { title: 'Agenda' };
export const instant = false;

export default function PreviewAgenda() {
  previewOnly();
  return (
    <>
      <PageHeader
        title="Agenda"
        description="Consegne delle richieste aperte ed eventi, settimana per settimana."
        actions={
          <AnchorButton href="#" size="sm" icon="download">
            Aggiungi al calendario
          </AnchorButton>
        }
      />
      <Suspense fallback={<LoadingState rows={5} />}>
        <Agenda />
      </Suspense>
    </>
  );
}

async function Agenda() {
  await connection();
  const now = new Date();
  return <AgendaView requests={fakeRows(now)} events={fakeEvents(now)} now={now} base={BASE} />;
}
