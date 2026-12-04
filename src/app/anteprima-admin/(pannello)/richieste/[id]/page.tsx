import { connection } from 'next/server';
import { Suspense } from 'react';
import {
  ActionForm,
  ActionGrid,
  AnchorButton,
  BackLink,
  ButtonRow,
  Card,
  Columns,
  ConfirmAction,
  CopyButton,
  Disclosure,
  Field,
  FieldRow,
  Input,
  KeyValue,
  LoadingState,
  PageHeader,
  Prose,
  Select,
  Stack,
  Textarea,
  Timeline,
} from '@/admin-kit';
import { PaymentChip, StatusChip } from '@/components/admin/chips';
import { formatDate } from '@/lib/format';
import { REQUEST_STATUSES, STATUS_LABEL } from '@/lib/types';
import { fakeConfirm, fakeSave } from '../../../actions';
import { BASE, fakeRows } from '../../../data';
import { previewOnly } from '../../../guard';

export const metadata = { title: 'Dettaglio richiesta' };
export const instant = false;

export default function PreviewDetail({ params }: PageProps<'/anteprima-admin/richieste/[id]'>) {
  previewOnly();
  return (
    <>
      <BackLink href={`${BASE}/richieste`} label="Richieste" />
      <Suspense fallback={<LoadingState />}>
        <Detail params={params} />
      </Suspense>
    </>
  );
}

async function Detail({ params }: Pick<PageProps<'/anteprima-admin/richieste/[id]'>, 'params'>) {
  const { id } = await params;
  await connection();
  const rows = fakeRows();
  const r = rows.find((x) => x.id === id) ?? rows[0];
  const link = 'https://example.com/riepilogo/anteprima';

  return (
    <>
      <PageHeader
        eyebrow={r.code}
        title={r.customer_name}
        description={
          <>
            <strong>{r.product_name}</strong> · {r.occasion}
          </>
        }
        actions={
          <ButtonRow>
            <StatusChip status={r.status} />
            <PaymentChip status={r.payment_status} />
          </ButtonRow>
        }
      />
      <Columns layout="aside">
        <Stack>
          <Card>
            <Stack>
              <p className="ak-muted">
                Arrivata il {formatDate(r.created_at)}
                {r.due_date && (
                  <>
                    {' · '}
                    <span className="ak-urgent">serve entro il {formatDate(r.due_date)}</span>
                  </>
                )}
              </p>
              <ActionGrid>
                <AnchorButton href="#" variant="success" icon="chat">
                  WhatsApp
                </AnchorButton>
                <AnchorButton href="#" icon="phone">
                  Chiama
                </AnchorButton>
                <AnchorButton href="#" icon="mail">
                  Email
                </AnchorButton>
                <AnchorButton href="#gestione" variant="primary" className="ak-until-wide">
                  Aggiorna stato
                </AnchorButton>
              </ActionGrid>
              <KeyValue
                items={[
                  ['Preferisce', 'WhatsApp'],
                  ['Telefono', '+39 000 0000000'],
                  ['Email', 'cliente.di.prova@example.com'],
                  ['Città', r.city],
                ]}
              />
            </Stack>
          </Card>
          <Card title="Cosa ha chiesto">
            <Stack>
              <Prose
                items={[
                  { label: 'Chi ritrarre', value: 'Due persone e un gatto rosso.' },
                  { label: 'Scritta', value: 'Per la nostra casa nuova' },
                ]}
              />
              <Disclosure summary="Modifica dati e risposte">
                <ActionForm action={fakeSave} submitLabel="Salva modifiche">
                  <Field label="Nome" help="Scrivi «errore» per provare il messaggio di errore">
                    <Input name="customer_name" defaultValue={r.customer_name} required />
                  </Field>
                </ActionForm>
              </Disclosure>
            </Stack>
          </Card>
          <Card title="Storico modifiche">
            <Timeline
              entries={[
                { when: formatDate(r.created_at), what: 'Prezzo: — → «28,00 €»' },
                { when: formatDate(r.created_at), what: 'Stato: «Nuova» → «Accettata»' },
              ]}
            />
          </Card>
        </Stack>
        <Stack>
          <Card id="gestione" title="Gestione" tone="highlight">
            <ActionForm action={fakeSave} stickySubmit>
              <Field label="Stato">
                <Select name="status" defaultValue={r.status}>
                  {REQUEST_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </Select>
              </Field>
              <FieldRow fixed>
                <Field label="Prezzo €">
                  <Input name="price" inputMode="decimal" defaultValue={r.price ?? ''} />
                </Field>
                <Field label="Acconto €">
                  <Input name="deposit" inputMode="decimal" defaultValue={r.deposit || ''} />
                </Field>
              </FieldRow>
              <Field label="Serve entro">
                <Input name="due_date" type="date" defaultValue={r.due_date ?? ''} />
              </Field>
              <Field label="Note per te" help="Non le vede il cliente">
                <Textarea name="notes" rows={3} />
              </Field>
            </ActionForm>
          </Card>
          <Card title="Riepilogo per il cliente">
            <Stack>
              <Input readOnly value={link} aria-label="Link di riepilogo" />
              <ButtonRow>
                <CopyButton text={link} />
                <ConfirmAction action={fakeConfirm} label="Disattiva" confirmText="Disattivare il link? Il cliente non potrà più aprirlo." />
              </ButtonRow>
            </Stack>
          </Card>
          <ConfirmAction action={fakeConfirm} label="Elimina richiesta" variant="danger" confirmText="Eliminare definitivamente questa richiesta e le sue foto?" />
        </Stack>
      </Columns>
    </>
  );
}
