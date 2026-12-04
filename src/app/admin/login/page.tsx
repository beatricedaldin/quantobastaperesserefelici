import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { LoginForm, LoginScreen, Notice } from '@/admin-kit';
import { PiattoDipinto } from '@/components/decorazioni';
import { login } from './actions';

export const metadata: Metadata = { title: 'Accesso', robots: { index: false } };
export const instant = false;

export default function LoginPage({ searchParams }: PageProps<'/admin/login'>) {
  return (
    <LoginScreen
      brand={{ name: 'Quanto basta', tagline: 'per essere felici' }}
      eyebrow="Area riservata"
      title="Accedi al pannello"
      description="Richieste, eventi e creazioni in un unico posto."
      aside={<PiattoDipinto />}
      back={
        <Link href="/" className="ak-textlink">
          ← Torna al sito
        </Link>
      }
    >
      <Suspense>
        <AccessNotice searchParams={searchParams} />
      </Suspense>
      <LoginForm action={login} />
    </LoginScreen>
  );
}

async function AccessNotice({ searchParams }: Pick<PageProps<'/admin/login'>, 'searchParams'>) {
  const { errore } = await searchParams;
  if (errore !== 'non-autorizzato') return null;
  return <Notice tone="warning">Questo account non è abilitato al pannello.</Notice>;
}
