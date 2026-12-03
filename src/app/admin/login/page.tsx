import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { PiattoDipinto } from '@/components/decorazioni';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Accesso', robots: { index: false } };
export const instant = false;

export default function LoginPage({ searchParams }: PageProps<'/admin/login'>) {
  return (
    <main className="grid flex-1 lg:grid-cols-2">
      <div className="su-scuro flex flex-col justify-between gap-5 bg-viola px-6 py-6 text-crema sm:px-12 lg:py-14">
        <Link href="/" className="link w-fit text-sm">
          ← Torna al sito
        </Link>
        <PiattoDipinto className="mx-auto hidden w-full max-w-sm lg:block" />
        <p className="font-display text-3xl leading-none font-medium tracking-tight sm:text-5xl">
          Quanto basta
          <span className="block text-giallo italic">per essere felici</span>
        </p>
      </div>
      <div className="flex items-start justify-center px-5 py-12 lg:items-center">
        <div className="w-full max-w-sm">
          <p className="occhiello text-rosa">Area riservata</p>
          <h1 className="titolo-sezione mt-3">Accedi al pannello</h1>
          <p className="mt-3 mb-8 text-inchiostro/70">Richieste, eventi e creazioni in un unico posto.</p>
          <Suspense>
            <Notice searchParams={searchParams} />
          </Suspense>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}

async function Notice({ searchParams }: Pick<PageProps<'/admin/login'>, 'searchParams'>) {
  const { errore } = await searchParams;
  if (errore !== 'non-autorizzato') return null;
  return (
    <p className="mb-4 rounded-xl bg-giallo-chiaro px-4 py-3 text-sm font-semibold">
      Questo account non è abilitato al pannello.
    </p>
  );
}
