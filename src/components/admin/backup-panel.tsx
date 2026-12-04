'use client';

import { useState, useTransition } from 'react';
import { AnchorButton, Button, Check, DataTable, Field, Notice, Stack } from '@/admin-kit';
import type { BackupResult } from '@/app/admin/actions';
import type { RestoreSummary, TableSummary } from '@/lib/backup';
import { formatDateTime } from '@/lib/format';

type Act = (formData: FormData) => Promise<BackupResult>;

const TABLES: [keyof Omit<RestoreSummary, 'exportedAt'>, string][] = [
  ['requests', 'Richieste'],
  ['events', 'Eventi'],
  ['product_types', 'Creazioni'],
  ['product_questions', 'Domande delle creazioni'],
];

// Comprime nel browser: un backup JSON si riduce di circa 10 volte e resta sotto il limite di 4 MB delle Server Action.
async function toFormData(file: File, extra: Record<string, string> = {}) {
  const fd = new FormData();
  if (typeof CompressionStream === 'function') {
    const blob = await new Response(file.stream().pipeThrough(new CompressionStream('gzip'))).blob();
    fd.set('file', new File([blob], `${file.name}.gz`));
    fd.set('gzip', '1');
  } else {
    fd.set('file', file);
  }
  for (const [k, v] of Object.entries(extra)) fd.set(k, v);
  return fd;
}

export function BackupPanel({ downloadHref, analyze, restore }: { downloadHref: string; analyze: Act; restore: Act }) {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<BackupResult | null>(null);
  const [withSettings, setWithSettings] = useState(false);
  const [pending, startTransition] = useTransition();

  const send = (act: Act, extra?: Record<string, string>) => {
    if (!file) return;
    startTransition(async () => setResult(await act(await toFormData(file, extra))));
  };

  const summary = result?.ok ? result.summary : null;
  const toAdd = summary ? TABLES.reduce((n, [key]) => n + summary[key].add, 0) : 0;
  const rows = summary ? TABLES.map(([key, label]) => ({ key, label, ...summary[key] })) : [];

  return (
    <Stack>
      <h2 className="ak-h2">Backup</h2>
      <p className="ak-muted">
        L’Excel delle richieste serve per leggerle. Il backup completo contiene richieste, creazioni, eventi e impostazioni così
        come sono nel database e serve per ripristinarli. Le foto non sono incluse.
      </p>
      <div className="ak-row">
        <AnchorButton href={downloadHref} download icon="download">
          Scarica backup completo
        </AnchorButton>
      </div>

      <h3 className="ak-h2">Ripristina da backup</h3>
      <p className="ak-muted">Aggiunge solo quello che manca: non modifica e non cancella niente di quello che c’è già.</p>
      <Field label="File di backup (.json)">
        <input
          type="file"
          accept=".json,application/json"
          className="ak-input"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setResult(null);
          }}
        />
      </Field>
      <div className="ak-row">
        <Button onClick={() => send(analyze)} disabled={!file || pending}>
          {pending && !summary ? 'Controllo…' : 'Controlla il file'}
        </Button>
      </div>

      {result && !result.ok && (
        <Notice tone="danger" role="alert">
          {result.error}
        </Notice>
      )}

      {summary && result?.ok && (
        <Stack gap="sm">
          {result.restored ? (
            <Notice tone="success" role="status">
              Ripristino completato. Gli elementi aggiunti sono già visibili nel pannello.
            </Notice>
          ) : (
            <p>
              Backup del <strong>{formatDateTime(summary.exportedAt)}</strong>.
            </p>
          )}
          <DataTable<TableSummary & { key: string; label: string }>
            caption="Contenuto del backup rispetto al database"
            rowKey={(r) => r.key}
            rows={rows}
            columns={[
              { header: 'Dati', cell: (r) => r.label },
              { header: result.restored ? 'Aggiunti' : 'Da aggiungere', cell: (r) => r.add, align: 'end' },
              { header: 'Già presenti', cell: (r) => r.present, align: 'end' },
              { header: 'Saltati', cell: (r) => r.conflict, align: 'end' },
            ]}
          />
          {rows.some((r) => r.conflict > 0) && (
            <p className="ak-muted">
              Saltati: richieste con un codice già usato, o creazioni (con le loro domande) che esistono già con lo stesso indirizzo.
              Le richieste vengono collegate alla creazione già presente.
            </p>
          )}
          {!result.restored && (
            <>
              <Check
                name="settings"
                label="Sostituisci anche le impostazioni (contatti, testi, aspetto) con quelle del backup"
                checked={withSettings}
                onChange={(e) => setWithSettings(e.target.checked)}
              />
              <div className="ak-row">
                <Button
                  variant="primary"
                  disabled={pending || (toAdd === 0 && !withSettings)}
                  onClick={() => send(restore, withSettings ? { settings: 'on' } : {})}
                >
                  {pending ? 'Ripristino…' : toAdd > 0 ? `Ripristina ${toAdd} elementi` : 'Ripristina le impostazioni'}
                </Button>
              </div>
              {toAdd === 0 && <p className="ak-muted">Il database contiene già tutto quello che c’è nel backup.</p>}
            </>
          )}
        </Stack>
      )}
    </Stack>
  );
}
