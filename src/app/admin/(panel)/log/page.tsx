import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { deleteResolvedLogs, resolveAllLogs, resolveLog } from '@/app/admin/actions';
import { ConfirmAction } from '@/components/admin/action-form';
import { Loading, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { formatDateTime } from '@/lib/format';

export const metadata: Metadata = { title: 'Registro errori' };
export const instant = false;

type LogRow = {
  id: string;
  source: string;
  message: string;
  stack: string | null;
  path: string | null;
  digest: string | null;
  context: Record<string, unknown>;
  occurrences: number;
  first_seen_at: string;
  last_seen_at: string;
  resolved_at: string | null;
};

const SOURCE_INFO: Record<string, { label: string; color: string }> = {
  render: { label: 'Pagina', color: 'bg-viola-chiaro' },
  route: { label: 'API', color: 'bg-viola-chiaro' },
  action: { label: 'Salvataggio', color: 'bg-giallo-chiaro' },
  proxy: { label: 'Accesso', color: 'bg-giallo-chiaro' },
  client: { label: 'Browser', color: 'bg-menta-chiaro' },
  form: { label: 'Modulo richieste', color: 'bg-rosa-chiaro' },
  cron: { label: 'Job notturno', color: 'bg-inchiostro/10' },
  email: { label: 'Email', color: 'bg-inchiostro/10' },
};

export default function LogPage({ searchParams }: PageProps<'/admin/log'>) {
  return (
    <>
      <PageTitle>Registro errori</PageTitle>
      <p className="-mt-4 mb-6 max-w-2xl text-inchiostro/70">
        Qui finiscono gli errori del sito: pagine che non si caricano, salvataggi falliti, problemi nel browser dei
        visitatori. Gli errori uguali sono raggruppati. Quando un problema è sistemato, segnalo come risolto.
      </p>
      <Suspense fallback={<Loading />}>
        <LogList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function LogList({ searchParams }: Pick<PageProps<'/admin/log'>, 'searchParams'>) {
  const showResolved = (await searchParams).vista === 'risolti';
  const { supabase } = await requireAdmin();

  let query = supabase.from('error_logs').select('*').order('last_seen_at', { ascending: false }).limit(200);
  query = showResolved ? query.not('resolved_at', 'is', null) : query.is('resolved_at', null);
  const { data, error } = await query;
  if (error) throw error;
  const logs = (data ?? []) as LogRow[];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/admin/log"
          className={`rounded-full border-2 border-inchiostro px-4 py-1.5 text-sm font-semibold ${showResolved ? 'bg-white' : 'bg-inchiostro text-white'}`}
        >
          Da guardare
        </Link>
        <Link
          href="/admin/log?vista=risolti"
          className={`rounded-full border-2 border-inchiostro px-4 py-1.5 text-sm font-semibold ${showResolved ? 'bg-inchiostro text-white' : 'bg-white'}`}
        >
          Risolti
        </Link>
        <span className="ml-auto">
          {!showResolved && logs.length > 0 && (
            <ConfirmAction action={resolveAllLogs} label="Segna tutti risolti" confirmText="Segnare tutti gli errori come risolti?" />
          )}
          {showResolved && logs.length > 0 && (
            <ConfirmAction action={deleteResolvedLogs} label="Svuota risolti" confirmText="Eliminare definitivamente gli errori risolti?" />
          )}
        </span>
      </div>

      {logs.length === 0 ? (
        <p className="card text-center text-inchiostro/60">{showResolved ? 'Nessun errore risolto.' : 'Nessun errore. Tutto liscio ✨'}</p>
      ) : (
        <ul className="grid gap-3">
          {logs.map((l) => {
            const info = SOURCE_INFO[l.source] ?? { label: l.source, color: 'bg-inchiostro/10' };
            return (
              <li key={l.id} className="card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`chip ${info.color} text-inchiostro`}>{info.label}</span>
                  {l.occurrences > 1 && <span className="chip bg-rosa text-white">×{l.occurrences}</span>}
                  <span className="text-sm text-inchiostro/60">ultima volta {formatDateTime(l.last_seen_at)}</span>
                  {!l.resolved_at && (
                    <span className="ml-auto">
                      <ConfirmAction action={resolveLog.bind(null, l.id)} label="Risolto" confirmText="Segnare questo errore come risolto?" />
                    </span>
                  )}
                </div>
                <p className="mt-2 font-mono text-sm break-words">{l.message}</p>
                {l.path && <p className="mt-1 text-sm text-inchiostro/70">Pagina: {l.path}</p>}
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer font-semibold">Dettagli tecnici</summary>
                  <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                    <dt className="font-semibold">Prima volta</dt>
                    <dd>{formatDateTime(l.first_seen_at)}</dd>
                    {l.digest && (
                      <>
                        <dt className="font-semibold">Digest</dt>
                        <dd className="font-mono">{l.digest}</dd>
                      </>
                    )}
                    {l.resolved_at && (
                      <>
                        <dt className="font-semibold">Risolto</dt>
                        <dd>{formatDateTime(l.resolved_at)}</dd>
                      </>
                    )}
                  </dl>
                  {Object.keys(l.context ?? {}).length > 0 && (
                    <pre className="mt-2 overflow-x-auto rounded-xl bg-inchiostro/5 p-3 text-xs">{JSON.stringify(l.context, null, 2)}</pre>
                  )}
                  {l.stack && <pre className="mt-2 overflow-x-auto rounded-xl bg-inchiostro/5 p-3 text-xs">{l.stack}</pre>}
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
