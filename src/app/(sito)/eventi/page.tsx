import type { Metadata } from 'next';
import { EventCard } from '@/components/event-card';
import { getUpcomingEvents } from '@/lib/data/public';

export const metadata: Metadata = { title: 'Eventi e mercatini' };

export default async function EventiPage() {
  const events = await getUpcomingEvents();
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold">Eventi e mercatini</h1>
      <p className="mt-2 text-lg">Vieni a trovarmi! Ai mercatini con il simbolo ✏️ faccio anche ritrattini dal vivo.</p>
      <div className="mt-8 grid gap-4">
        {events.length === 0 ? (
          <p className="card">Nessun evento in programma per ora: torna a trovarmi presto!</p>
        ) : (
          events.map((e, i) => <EventCard key={e.id} event={e} index={i} />)
        )}
      </div>
    </section>
  );
}
