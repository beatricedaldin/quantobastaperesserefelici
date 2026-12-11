import type { Metadata } from 'next';
import Link from 'next/link';
import { EventCard } from '@/components/event-card';
import { getUpcomingEvents } from '@/lib/data/public';

export const metadata: Metadata = {
  title: 'Eventi e mercatini',
  description: 'I prossimi mercatini ed eventi dove trovare le creazioni dipinte a mano di Quanto basta per essere felici.',
};

export default async function EventiPage() {
  const events = await getUpcomingEvents();
  return (
    <>
      <div className="bg-viola text-crema">
        <header className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
          <p className="occhiello text-giallo">Dove trovarmi</p>
          <h1 className="titolo-pagina mt-4">Eventi e mercatini</h1>
          <p className="mt-5 max-w-xl text-lg text-crema/90">
            Vieni a trovarmi. Dove vedi l’indicazione «Ritrattini dal vivo», dipingo anche sul momento.
          </p>
        </header>
      </div>
      <section className="mx-auto grid max-w-4xl gap-4 px-5 py-12 sm:px-8 sm:py-16">
        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-inchiostro/35 p-8 sm:p-12">
            <p className="font-display text-2xl">Nessun evento in programma per ora.</p>
            <p className="mt-2">Torna a trovarmi presto. Nel frattempo puoi richiedere la tua creazione.</p>
            <Link href="/richiesta" className="btn-rosa mt-6">
              Richiedi una creazione
            </Link>
          </div>
        ) : (
          events.map((e, i) => <EventCard key={e.id} event={e} index={i} />)
        )}
      </section>
    </>
  );
}
