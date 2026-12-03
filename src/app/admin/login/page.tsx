import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Accesso', robots: { index: false } };
export const instant = false;

export default function LoginPage({ searchParams }: PageProps<'/admin/login'>) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="card w-full max-w-sm">
        <h1 className="font-display text-3xl font-bold">Ciao! 🎨</h1>
        <p className="mt-1 mb-6 text-inchiostro/70">Entra nel tuo pannello.</p>
        <Suspense>
          <Notice searchParams={searchParams} />
        </Suspense>
        <LoginForm />
      </div>
    </main>
  );
}

async function Notice({ searchParams }: Pick<PageProps<'/admin/login'>, 'searchParams'>) {
  const { errore } = await searchParams;
  if (errore !== 'non-autorizzato') return null;
  return (
    <p className="mb-4 rounded-2xl bg-giallo-chiaro px-4 py-3 text-sm font-semibold">
      Questo account non è abilitato al pannello.
    </p>
  );
}
