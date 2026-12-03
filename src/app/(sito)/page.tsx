import Link from 'next/link';
import { Pennellata, PiattoDipinto } from '@/components/decorazioni';
import { DisegnoCreazione, tinta } from '@/components/disegni';
import { EventCard } from '@/components/event-card';
import { getActiveProducts, getSettings, getUpcomingEvents } from '@/lib/data/public';
import { PHOTO_UPLOAD } from '@/lib/features';
import { formatEuro } from '@/lib/format';

const STEPS = [
  ['Scegli', 'Scegli cosa vuoi e rispondi a qualche domanda veloce.'],
  PHOTO_UPLOAD
    ? ['Mandami le foto', 'Carica le foto delle persone o degli animali da ritrarre.']
    : ['Mandami le foto', 'Ricevi un codice della richiesta: le foto me le mandi in chat, indicando quel codice.'],
  ['Ti scrivo io', 'Ti ricontatto per confermare dettagli, prezzo e tempi.'],
];

const WRAP = 'mx-auto max-w-6xl px-5 sm:px-8';

export default function Home() {
  return (
    <>
      <section className={`${WRAP} grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.35fr_1fr]`}>
        <div>
          <p className="occhiello text-rosa">Creazioni dipinte a mano</p>
          <h1 className="mt-5 font-display text-[2.9rem] leading-[1.02] font-medium tracking-tight sm:text-7xl">
            Ritratti, scritte e colori{' '}
            <span className="relative inline-block text-rosa italic">
              su misura
              <Pennellata className="absolute -bottom-1 left-0 h-3 w-full text-giallo sm:-bottom-2 sm:h-4" />
            </span>{' '}
            per te
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed sm:text-xl">
            Tazze, tazzine, fuoriporta, palline di Natale, piatti e ritrattini: ogni pezzo è unico, dipinto a mano con le
            persone (e gli animali) che ami.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href="/richiesta" className="btn-rosa min-h-13 px-8 text-lg">
              Richiedi la tua creazione
            </Link>
            <Link href="/eventi" className="link">
              Dove trovarmi
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-72 rounded-t-full rounded-b-2xl bg-viola p-6 pb-10 sm:max-w-md sm:p-8 sm:pb-12">
          <PiattoDipinto className="w-full" />
        </div>
      </section>

      <About />

      <section className={`${WRAP} py-14 sm:py-20`}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-inchiostro/20 pb-6">
          <h2 className="titolo-sezione max-w-md">Cosa posso dipingere per te</h2>
          <Link href="/richiesta" className="link">
            Inizia una richiesta
          </Link>
        </div>
        <Products />
      </section>

      <section className="bg-bosco text-crema">
        <div className={`${WRAP} py-16 sm:py-24`}>
          <h2 className="titolo-sezione">Come funziona</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="border-t border-crema/30 pt-5">
                <span className="font-display text-6xl leading-none text-giallo italic" aria-hidden>
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-2xl font-medium">{title}</h3>
                <p className="mt-2 max-w-xs text-crema/85">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${WRAP} grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_2fr]`}>
        <div>
          <h2 className="titolo-sezione">Prossimi mercatini</h2>
          <Link href="/eventi" className="link mt-4 inline-block">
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
    <section className="bg-giallo-chiaro">
      <div className={`${WRAP} grid gap-6 py-14 sm:py-20 lg:grid-cols-[1fr_2fr]`}>
        <h2 className="titolo-sezione">{s.about_title}</h2>
        <p className="max-w-2xl font-display text-xl leading-relaxed whitespace-pre-line sm:text-2xl">{s.about_text}</p>
      </div>
    </section>
  );
}

async function Products() {
  const products = await getActiveProducts();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {products.map((p, i) => (
        <li key={p.id}>
          <Link
            href={`/richiesta/${p.slug}`}
            className={`group card-link flex h-full flex-col rounded-2xl border border-inchiostro/10 p-5 sm:p-6 ${tinta(i)}`}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-carta">
              <DisegnoCreazione slug={p.slug} className="h-9 w-9" />
            </span>
            <h3 className="mt-5 font-display text-2xl leading-tight font-medium">{p.name}</h3>
            <p className="mt-2 flex-1 text-inchiostro/85">{p.description}</p>
            <span className="mt-5 flex items-center justify-between gap-3 border-t border-inchiostro/20 pt-3 text-sm font-semibold">
              <span>
                {[p.price_from != null && `da ${formatEuro(p.price_from)}`, p.lead_time_days && `circa ${p.lead_time_days} giorni`]
                  .filter(Boolean)
                  .join(' · ') || 'Richiedi'}
              </span>
              <span aria-hidden className="text-lg transition-transform group-hover:translate-x-1">
                →
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function NextEvents() {
  const events = (await getUpcomingEvents()).slice(0, 3);
  if (events.length === 0) {
    return (
      <p className="self-start rounded-2xl border border-dashed border-inchiostro/35 p-7 font-display text-xl">
        Nessun evento in programma per ora. Le novità arrivano su Instagram.
      </p>
    );
  }
  return (
    <div className="grid gap-4">
      {events.map((e, i) => (
        <EventCard key={e.id} event={e} index={i} />
      ))}
    </div>
  );
}
