import Link from 'next/link';
import { EventCard } from '@/components/event-card';
import { getActiveProducts, getSettings, getUpcomingEvents } from '@/lib/data/public';
import { formatEuro } from '@/lib/format';

const PRODUCT_BG = ['bg-rosa-chiaro', 'bg-giallo-chiaro', 'bg-menta-chiaro', 'bg-viola-chiaro'];

export default function Home() {
  return (
    <>
      <section className="mx-auto max-w-5xl px-4 pt-12 pb-10 sm:pt-20">
        <p className="mb-3 font-display text-lg font-semibold text-rosa">Creazioni dipinte a mano</p>
        <h1 className="max-w-3xl font-display text-4xl font-bold leading-tight sm:text-6xl">
          Ritratti, scritte e colori <span className="squiggle">su misura per te</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg">
          Tazze, tazzine, fuoriporta, palline di Natale, piatti e ritrattini: ogni pezzo è unico, dipinto a mano con le
          persone (e gli animali!) che ami.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/richiesta" className="btn-rosa text-lg">
            Richiedi la tua creazione
          </Link>
          <Link href="/eventi" className="btn-bianco text-lg">
            Dove trovarmi
          </Link>
        </div>
      </section>

      <About />

      <section className="mx-auto max-w-5xl px-4 py-10">
        <h2 className="mb-6 font-display text-3xl font-bold">Cosa posso dipingere per te</h2>
        <Products />
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10">
        <h2 className="mb-6 font-display text-3xl font-bold">Come funziona</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {[
            ['1', 'Scegli', 'Scegli cosa vuoi e rispondi a qualche domanda veloce.', 'bg-giallo'],
            ['2', 'Mandami le foto', 'Carica le foto delle persone o degli animali da ritrarre.', 'bg-menta'],
            ['3', 'Ti scrivo io', 'Ti ricontatto per confermare dettagli, prezzo e tempi.', 'bg-rosa'],
          ].map(([n, title, text, bg]) => (
            <li key={n} className="card">
              <span
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-inchiostro font-display text-xl font-bold ${bg}`}
              >
                {n}
              </span>
              <h3 className="font-display text-xl font-bold">{title}</h3>
              <p className="mt-1">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-bold">Prossimi mercatini</h2>
          <Link href="/eventi" className="font-semibold underline">
            Tutti gli eventi
          </Link>
        </div>
        <NextEvents />
      </section>
    </>
  );
}

async function About() {
  const s = await getSettings();
  if (!s.about_text) return null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <div className="card bg-giallo-chiaro">
        <h2 className="font-display text-2xl font-bold">{s.about_title}</h2>
        <p className="mt-2 whitespace-pre-line text-lg">{s.about_text}</p>
      </div>
    </section>
  );
}

async function Products() {
  const products = await getActiveProducts();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p, i) => (
        <li key={p.id}>
          <Link
            href={`/richiesta/${p.slug}`}
            className={`card flex h-full flex-col transition hover:-translate-y-1 ${PRODUCT_BG[i % PRODUCT_BG.length]}`}
          >
            <span className="text-4xl" aria-hidden>
              {p.emoji}
            </span>
            <h3 className="mt-2 font-display text-xl font-bold">{p.name}</h3>
            <p className="mt-1 flex-1">{p.description}</p>
            {p.price_from != null && (
              <p className="mt-3 font-display font-semibold">da {formatEuro(p.price_from)}</p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function NextEvents() {
  const events = (await getUpcomingEvents()).slice(0, 3);
  if (events.length === 0) {
    return <p className="card">Nessun evento in programma per ora: seguimi su Instagram per le novità!</p>;
  }
  return (
    <div className="grid gap-4">
      {events.map((e, i) => (
        <EventCard key={e.id} event={e} index={i} />
      ))}
    </div>
  );
}
