import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Badge, EmptyState, LinkButton, List, ListRow, LoadingState, PageHeader, SectionTitle, Stack } from '@/admin-kit';
import { DayBlock } from '@/components/admin/due-date';
import { requireAdmin } from '@/lib/auth';
import { formatDateTime } from '@/lib/format';
import type { EventItem } from '@/lib/types';

export const metadata: Metadata = { title: 'Eventi' };
export const instant = false;

export default function AdminEventiPage() {
  return (
    <>
      <PageHeader
        title="Eventi e mercatini"
        actions={
          <LinkButton href="/admin/eventi/nuovo" variant="primary" icon="plus">
            Nuovo evento
          </LinkButton>
        }
      />
      <Suspense fallback={<LoadingState />}>
        <EventList />
      </Suspense>
    </>
  );
}

async function EventList() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from('events').select('*').order('starts_at', { ascending: false });
  if (error) throw error;
  const events = (data ?? []) as EventItem[];
  const now = new Date().toISOString();
  const isPast = (e: EventItem) => (e.ends_at ?? e.starts_at) < now;
  const upcoming = events.filter((e) => !isPast(e)).reverse();
  const past = events.filter(isPast);

  return (
    <Stack gap="lg">
      <EventGroup title="In arrivo" events={upcoming} empty="Nessun evento in programma." />
      <EventGroup title="Passati" events={past} empty="Ancora nessun evento passato." muted />
    </Stack>
  );
}

function EventGroup({ title, events, empty, muted }: { title: string; events: EventItem[]; empty: string; muted?: boolean }) {
  return (
    <Stack gap="sm">
      <SectionTitle>{title}</SectionTitle>
      {events.length === 0 ? (
        <EmptyState title={empty} icon="calendar" />
      ) : (
        <List label={title}>
          {events.map((e) => (
            <ListRow
              key={e.id}
              href={`/admin/eventi/${e.id}`}
              dimmed={muted}
              leading={<DayBlock date={e.starts_at} tone={muted ? 'neutral' : 'info'} />}
              title={e.title}
              subtitle={e.city}
              meta={formatDateTime(e.starts_at)}
              badges={
                (e.live_portraits || !e.published) && (
                  <>
                    {e.live_portraits && <Badge tone="primary">Dal vivo</Badge>}
                    {!e.published && <Badge>Bozza</Badge>}
                  </>
                )
              }
            />
          ))}
        </List>
      )}
    </Stack>
  );
}
