import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AnchorButton, LoadingState, PageHeader } from '@/admin-kit';
import { AgendaView, OPEN_STATUSES, type AgendaEvent } from '@/components/admin/agenda-view';
import { requireAdmin } from '@/lib/auth';
import { STATS_COLUMNS, type StatsRow } from '@/lib/data/stats';
import { addDays, romeToday } from '@/lib/format';

export const metadata: Metadata = { title: 'Agenda' };
export const instant = false;

export default function AgendaPage() {
  return (
    <>
      <PageHeader
        title="Agenda"
        description="Consegne delle richieste aperte ed eventi, settimana per settimana."
        actions={
          // <a> e non <Link>: è un download, non una pagina da prefetchare.
          <AnchorButton href="/admin/agenda/calendario" download size="sm" icon="download">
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
  const { supabase } = await requireAdmin();
  const [requests, events] = await Promise.all([
    supabase.from('requests').select(STATS_COLUMNS).in('status', OPEN_STATUSES).order('due_date', { ascending: true }),
    supabase
      .from('events')
      .select('id, title, city, starts_at, published, live_portraits')
      // Margine di un giorno: il filtro preciso sulla data italiana lo fa AgendaView.
      .gte('starts_at', addDays(romeToday(), -1))
      .order('starts_at', { ascending: true }),
  ]);
  if (requests.error) throw requests.error;
  if (events.error) throw events.error;
  return <AgendaView requests={(requests.data ?? []) as StatsRow[]} events={(events.data ?? []) as AgendaEvent[]} now={new Date()} />;
}
