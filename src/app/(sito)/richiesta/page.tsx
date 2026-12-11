import type { Metadata } from 'next';
import Link from 'next/link';
import { DisegnoCreazione, tinta } from '@/components/disegni';
import { getActiveProducts, getSettings } from '@/lib/data/public';
import { formatEuro } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Richiedi una creazione',
  description: 'Scegli cosa vuoi far dipingere e raccontami la tua idea: ti ricontatto con prezzo e tempi.',
};

export default async function RichiestaPage() {
  const [settings, products] = await Promise.all([getSettings(), getActiveProducts()]);

  return (
    <section className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
      <p className="occhiello text-rosa">Richiedi una creazione</p>
      <h1 className="titolo-pagina mt-4">Cosa ti dipingo?</h1>
      {!settings.accepting_requests ? (
        <p className="mt-8 rounded-2xl bg-giallo-chiaro p-7 text-lg">{settings.closed_message}</p>
      ) : (
        <>
          <p className="mt-5 max-w-xl text-lg">Scegli la creazione: ti faccio solo le domande che servono.</p>
          <ul className="mt-12 border-t border-inchiostro/20">
            {products.map((p, i) => (
              <li key={p.id} className="border-b border-inchiostro/20">
                <Link
                  href={`/richiesta/${p.slug}`}
                  className="group flex items-center gap-4 rounded-lg py-5 transition-colors hover:bg-carta sm:gap-7 sm:px-3"
                >
                  <span
                    className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full sm:h-20 sm:w-20 ${tinta(i)}`}
                  >
                    <DisegnoCreazione slug={p.slug} className="h-9 w-9 sm:h-11 sm:w-11" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-2xl leading-tight font-medium sm:text-3xl">{p.name}</span>
                    <span className="mt-1 block text-sm text-inchiostro/70">
                      {[
                        p.price_from != null && `da ${formatEuro(p.price_from)}`,
                        p.lead_time_days && `circa ${p.lead_time_days} giorni`,
                      ]
                        .filter(Boolean)
                        .join(' · ') || p.description}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-inchiostro/35 text-lg transition-colors group-hover:bg-inchiostro group-hover:text-crema"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
