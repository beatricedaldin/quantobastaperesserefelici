import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/site-shell';

export const metadata: Metadata = { title: 'Pagina non trovata' };

export default function NotFound() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-lg px-5 py-20 text-center sm:py-28">
        <p className="occhiello text-rosa">Errore 404 · Segnale perso</p>
        <h1 className="titolo-pagina mt-4">Pagina persa nel cyberspazio</h1>
        <p className="mt-5 text-lg">
          Ho mandato una sonda a cercarla, ma niente: forse è finita in un buco nero, forse non è mai esistita. Il resto
          del sito invece è qui, sano e salvo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-rosa">
            Teletrasportami alla home
          </Link>
          <Link href="/richiesta" className="btn-bianco">
            Richiedi una creazione
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
