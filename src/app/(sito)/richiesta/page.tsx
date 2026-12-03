import type { Metadata } from 'next';
import Link from 'next/link';
import { getActiveProducts, getSettings } from '@/lib/data/public';
import { formatEuro } from '@/lib/format';

export const metadata: Metadata = { title: 'Richiedi una creazione' };

export default async function RichiestaPage() {
  const [settings, products] = await Promise.all([getSettings(), getActiveProducts()]);

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold">Cosa ti dipingo?</h1>
      {!settings.accepting_requests ? (
        <p className="card mt-6 bg-giallo-chiaro text-lg">{settings.closed_message}</p>
      ) : (
        <>
          <p className="mt-2 text-lg">Scegli la creazione: ti faccio solo le domande che servono.</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {products.map((p) => (
              <li key={p.id}>
                <Link href={`/richiesta/${p.slug}`} className="card flex items-center gap-4 transition hover:-translate-y-1">
                  <span className="text-4xl" aria-hidden>
                    {p.emoji}
                  </span>
                  <span className="flex-1">
                    <span className="block font-display text-xl font-bold">{p.name}</span>
                    <span className="block text-sm text-inchiostro/70">
                      {[
                        p.price_from != null && `da ${formatEuro(p.price_from)}`,
                        p.lead_time_days && `circa ${p.lead_time_days} giorni`,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </span>
                  <span aria-hidden className="font-display text-2xl">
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
