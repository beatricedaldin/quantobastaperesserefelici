import type { Metadata } from 'next';
import { Suspense } from 'react';
import { deleteResolvedLogs, resolveAllLogs, resolveLog } from '@/app/admin/actions';
import { Badge, ButtonRow, Card, CodeBlock, ConfirmAction, Disclosure, EmptyState, KeyValue, LoadingState, PageHeader, Stack, Tabs, type Tone } from '@/admin-kit';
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

const SOURCE_INFO: Record<string, { label: string; tone: Tone }> = {
  render: { label: 'Pagina', tone: 'info' },
  route: { label: 'API', tone: 'info' },
  action: { label: 'Salvataggio', tone: 'warning' },
  proxy: { label: 'Accesso', tone: 'warning' },
  client: { label: 'Browser', tone: 'success' },
  form: { label: 'Modulo richieste', tone: 'primary' },
  cron: { label: 'Job notturno', tone: 'neutral' },
  email: { label: 'Email', tone: 'neutral' },
};

export default function LogPage({ searchParams }: PageProps<'/admin/log'>) {
  return (
    <>
      <PageHeader
        title="Registro errori"
        back={{ href: '/admin/impostazioni?sezione=sistema', label: 'Impostazioni' }}
        description="Qui finiscono gli errori del sito: pagine che non si caricano, salvataggi falliti, problemi nel browser dei visitatori. Gli errori uguali sono raggruppati. Quando un problema è sistemato, segnalo come risolto."
      />
      <Suspense fallback={<LoadingState />}>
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
    <Stack>
      <Tabs
        label="Vista"
        items={[
          { label: 'Da guardare', href: '/admin/log', active: !showResolved },
          { label: 'Risolti', href: '/admin/log?vista=risolti', active: showResolved },
        ]}
      />
      {logs.length > 0 && (
        <ButtonRow>
          {showResolved ? (
            <ConfirmAction action={deleteResolvedLogs} label="Svuota risolti" variant="danger" confirmText="Eliminare definitivamente gli errori risolti?" />
          ) : (
            <ConfirmAction action={resolveAllLogs} label="Segna tutti risolti" confirmText="Segnare tutti gli errori come risolti?" />
          )}
        </ButtonRow>
      )}

      {logs.length === 0 ? (
        <EmptyState title={showResolved ? 'Nessun errore risolto.' : 'Nessun errore. Tutto in ordine.'} icon="check" />
      ) : (
        logs.map((l) => {
          const info = SOURCE_INFO[l.source] ?? { label: l.source, tone: 'neutral' as const };
          return (
            <Card key={l.id}>
              <Stack gap="sm">
                <ButtonRow>
                  <Badge tone={info.tone}>{info.label}</Badge>
                  {l.occurrences > 1 && (
                    <Badge tone="danger" solid>
                      ×{l.occurrences}
                    </Badge>
                  )}
                  <span className="ak-muted ak-small">ultima volta {formatDateTime(l.last_seen_at)}</span>
                </ButtonRow>
                <p className="ak-mono">{l.message}</p>
                {l.path && <p className="ak-muted ak-small">Pagina: {l.path}</p>}
                <Disclosure summary="Dettagli tecnici">
                  <KeyValue
                    items={[
                      ['Prima volta', formatDateTime(l.first_seen_at)],
                      l.digest && [
                        'Digest',
                        <span key="digest" className="ak-mono">
                          {l.digest}
                        </span>,
                      ],
                      l.resolved_at && ['Risolto', formatDateTime(l.resolved_at)],
                    ]}
                  />
                  {Object.keys(l.context ?? {}).length > 0 && <CodeBlock>{JSON.stringify(l.context, null, 2)}</CodeBlock>}
                  {l.stack && <CodeBlock>{l.stack}</CodeBlock>}
                </Disclosure>
                {!l.resolved_at && (
                  <ConfirmAction action={resolveLog.bind(null, l.id)} label="Segna risolto" confirmText="Segnare questo errore come risolto?" />
                )}
              </Stack>
            </Card>
          );
        })
      )}
    </Stack>
  );
}
