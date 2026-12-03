import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Loading, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { formatDateTime } from '@/lib/format';
import type { EventItem } from '@/lib/types';

export const metadata: Metadata = { title: 'Eventi' };
export const instant = false;

export default function AdminEventiPage() {
  return (
    <>
      <PageTitle
        action={
          <Link href="/admin/eventi/nuovo" className="btn-rosa btn-piccolo">
            + Nuovo evento
          </Link>
        }
      >
        Eventi e mercatini
      </PageTitle>
      <Suspense fallback={<Loading />}>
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
    <div className="grid gap-8">
      <EventGroup title="In arrivo" events={upcoming} empty="Nessun evento in programma." />
      <EventGroup title="Passati" events={past} empty="Ancora nessun evento passato." muted />
    </div>
  );
}

function EventGroup({ title, events, empty, muted }: { title: string; events: EventItem[]; empty: string; muted?: boolean }) {
  return (
    <section>
      <h2 className="mb-3 font-display text-xl font-medium">{title}</h2>
      {events.length === 0 ? (
        <p className="text-inchiostro/70">{empty}</p>
      ) : (
        <ul className={`grid gap-3 ${muted ? '[&_a]:bg-transparent' : ''}`}>
          {events.map((e) => (
            <li key={e.id}>
              <Link href={`/admin/eventi/${e.id}`} className="card flex flex-wrap items-center gap-3 p-4 card-link">
                <span className="w-full sm:w-52 font-display text-lg font-medium">{formatDateTime(e.starts_at)}</span>
                <span className="flex-1">
                  {e.title}
                  {e.city && <span className="text-inchiostro/70"> · {e.city}</span>}
                </span>
                {e.live_portraits && <span className="chip bg-rosa-chiaro text-rosa">Dal vivo</span>}
                {!e.published && <span className="chip bg-inchiostro/10">Bozza</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
