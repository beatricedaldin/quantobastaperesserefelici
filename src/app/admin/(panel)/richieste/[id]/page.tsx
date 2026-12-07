import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import {
  createRecapLink,
  deleteRequest,
  deleteRequestPhotos,
  revokeRecapLink,
  updateCustomer,
  updateRequest,
} from '@/app/admin/actions';
import {
  ActionForm,
  ActionGrid,
  AnchorButton,
  BackLink,
  ButtonRow,
  Card,
  Check,
  Columns,
  ConfirmAction,
  CopyButton,
  Disclosure,
  Field,
  FieldRow,
  Gallery,
  Input,
  KeyValue,
  LoadingState,
  Notice,
  PageHeader,
  Prose,
  Select,
  Stack,
  Textarea,
  Timeline,
} from '@/admin-kit';
import { PaymentChip, StatusChip } from '@/components/admin/chips';
import { requireAdmin } from '@/lib/auth';
import { formatDate, formatDateTime, whatsAppLink } from '@/lib/format';
import { RECAP_DAYS, RECAP_STATUSES, recapState, recapUrl } from '@/lib/recap';
import {
  CONTACT_LABEL,
  CONTACT_PREFS,
  DELIVERY_LABEL,
  DELIVERY_METHODS,
  OCCASIONS,
  PAYMENT_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  REQUEST_SOURCES,
  REQUEST_STATUSES,
  SOURCE_LABEL,
  STATUS_LABEL,
  type RequestRow,
} from '@/lib/types';

export const instant = false;

export default function RequestDetailPage({ params }: PageProps<'/admin/richieste/[id]'>) {
  return (
    <>
      <BackLink href="/admin/richieste" label="Richieste" />
      <Suspense fallback={<LoadingState />}>
        <RequestDetail params={params} />
      </Suspense>
    </>
  );
}

async function RequestDetail({ params }: Pick<PageProps<'/admin/richieste/[id]'>, 'params'>) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase.from('requests').select('*, request_photos(path)').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data) notFound();
  const r = data as Row;

  const paths = r.request_photos.map((p) => p.path);
  const { data: signed } = paths.length
    ? await supabase.storage.from('request-photos').createSignedUrls(paths, 60 * 60)
    : { data: [] };
  const photoUrls = (signed ?? []).map((s) => s.signedUrl).filter((u): u is string => !!u);

  const wa = whatsAppLink(r.customer_phone, `Ciao ${r.customer_name.split(' ')[0]}! Ti scrivo per la tua richiesta ${r.code} (${r.product_name})`);
  const answers = Array.isArray(r.answers) ? r.answers : [];

  return (
    <>
      <PageHeader
        eyebrow={r.code}
        title={r.customer_name}
        description={
          <>
            <strong>{r.product_name}</strong>
            {r.quantity > 1 && ` ×${r.quantity}`}
            {r.occasion && ` · ${r.occasion}`}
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
                Arrivata il {formatDateTime(r.created_at)} da {SOURCE_LABEL[r.source]}
                {r.due_date && (
                  <>
                    {' · '}
                    <span className="ak-urgent">serve entro il {formatDate(r.due_date)}</span>
                  </>
                )}
              </p>
              <ActionGrid>
                {wa && (
                  <AnchorButton href={wa} target="_blank" rel="noreferrer" variant="success" icon="chat">
                    WhatsApp
                  </AnchorButton>
                )}
                {r.customer_phone && (
                  <AnchorButton href={`tel:${r.customer_phone}`} icon="phone">
                    Chiama
                  </AnchorButton>
                )}
                {r.customer_email && (
                  <AnchorButton href={`mailto:${r.customer_email}?subject=${encodeURIComponent(`La tua richiesta ${r.code}`)}`} icon="mail">
                    Email
                  </AnchorButton>
                )}
                {r.customer_instagram && (
                  <AnchorButton href={`https://instagram.com/${encodeURIComponent(r.customer_instagram)}`} target="_blank" rel="noreferrer" icon="user">
                    Instagram
                  </AnchorButton>
                )}
                <AnchorButton href="#gestione" variant="primary" className="ak-until-wide">
                  Aggiorna stato
                </AnchorButton>
              </ActionGrid>
              <KeyValue
                items={[
                  ['Preferisce', CONTACT_LABEL[r.contact_pref]],
                  r.customer_phone && ['Telefono', r.customer_phone],
                  r.customer_email && ['Email', r.customer_email],
                  r.city && ['Città', r.city],
                  ['Pubblicazione', r.publish_consent ? 'Può pubblicare la foto del lavoro finito' : 'Non pubblicare'],
                ]}
              />
            </Stack>
          </Card>

          <Card title="Cosa ha chiesto">
            <Stack>
              {answers.length === 0 && !r.customer_notes ? (
                <p className="ak-muted">Nessun dettaglio.</p>
              ) : (
                <Prose items={[...answers, ...(r.customer_notes ? [{ label: 'Note del cliente', value: r.customer_notes }] : [])]} />
              )}
              <Disclosure summary="Modifica dati e risposte">
                <p className="ak-muted">Per le modifiche chieste dal cliente in chat. Ogni cambiamento finisce nello storico.</p>
                <CustomerForm r={r} answers={answers} />
              </Disclosure>
            </Stack>
          </Card>

          <History entries={Array.isArray(r.history) ? r.history : []} />

          <Card
            title={`Foto (${photoUrls.length})`}
            actions={
              photoUrls.length > 0 && (
                <ConfirmAction
                  action={deleteRequestPhotos.bind(null, r.id)}
                  label="Cancella le foto"
                  variant="danger"
                  confirmText="Cancellare definitivamente tutte le foto di questa richiesta?"
                />
              )
            }
          >
            {photoUrls.length === 0 ? (
              <p className="ak-muted">{r.photos_deleted_at ? `Foto cancellate il ${formatDate(r.photos_deleted_at)}.` : 'Nessuna foto.'}</p>
            ) : (
              <Gallery images={photoUrls.map((src, i) => ({ src, alt: `Foto ${i + 1}` }))} />
            )}
          </Card>
        </Stack>

        <Stack>
          <Card id="gestione" title="Gestione" tone="highlight">
            <ActionForm action={updateRequest.bind(null, r.id)} stickySubmit>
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
              <FieldRow>
                <Field label="Pagamento">
                  <Select name="payment_status" defaultValue={r.payment_status}>
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {PAYMENT_LABEL[s]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Pagherà con">
                  <Select name="payment_method" defaultValue={r.payment_method ?? ''}>
                    <option value="">Non ancora scelto</option>
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {PAYMENT_METHOD_LABEL[m]}
                      </option>
                    ))}
                  </Select>
                </Field>
              </FieldRow>
              <FieldRow>
                <Field label="Pezzi">
                  <Input name="quantity" type="number" min={1} defaultValue={r.quantity} />
                </Field>
                <Field label="Serve entro">
                  <Input name="due_date" type="date" defaultValue={r.due_date ?? ''} />
                </Field>
              </FieldRow>
              <Field label="Consegna">
                <Select name="delivery" defaultValue={r.delivery}>
                  {DELIVERY_METHODS.map((d) => (
                    <option key={d} value={d}>
                      {DELIVERY_LABEL[d]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Indirizzo di spedizione">
                <Textarea name="shipping_address" rows={2} defaultValue={r.shipping_address ?? ''} />
              </Field>
              <FieldRow>
                <Field label="Arrivata da">
                  <Select name="source" defaultValue={r.source}>
                    {REQUEST_SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {SOURCE_LABEL[s]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Occasione">
                  <Input name="occasion" list="occasioni" defaultValue={r.occasion ?? ''} />
                  <datalist id="occasioni">
                    {OCCASIONS.map((o) => (
                      <option key={o} value={o} />
                    ))}
                  </datalist>
                </Field>
              </FieldRow>
              <Field label="Note per te" help="Non le vede il cliente">
                <Textarea name="admin_notes" rows={4} defaultValue={r.admin_notes ?? ''} />
              </Field>
            </ActionForm>
          </Card>

          <RecapCard r={r} />

          <Stack gap="sm">
            {r.accepted_at && <p className="ak-muted ak-small">Accettata il {formatDate(r.accepted_at)}</p>}
            {r.delivered_at && <p className="ak-muted ak-small">Consegnata il {formatDate(r.delivered_at)}</p>}
            <ConfirmAction
              action={deleteRequest.bind(null, r.id)}
              label="Elimina richiesta"
              variant="danger"
              confirmText="Eliminare definitivamente questa richiesta e le sue foto?"
            />
          </Stack>
        </Stack>
      </Columns>
    </>
  );
}

type Row = RequestRow & { request_photos: { path: string }[] };

function CustomerForm({ r, answers }: { r: Row; answers: { label: string; value: string }[] }) {
  return (
    <ActionForm action={updateCustomer.bind(null, r.id)} submitLabel="Salva modifiche">
      {answers.map((a, i) => (
        <Field key={i} label={a.label} help="Svuota il campo per togliere la risposta">
          <Textarea name={`answer_${i}`} rows={2} defaultValue={a.value} />
        </Field>
      ))}
      <FieldRow>
        <Field label="Nuova voce (facoltativa)">
          <Input name="new_answer_label" placeholder="Es. Colore dello sfondo" />
        </Field>
        <Field label="Valore">
          <Input name="new_answer_value" />
        </Field>
      </FieldRow>
      <Field label="Note del cliente">
        <Textarea name="customer_notes" rows={2} defaultValue={r.customer_notes ?? ''} />
      </Field>
      <FieldRow>
        <Field label="Nome">
          <Input name="customer_name" defaultValue={r.customer_name} required />
        </Field>
        <Field label="Contatto preferito">
          <Select name="contact_pref" defaultValue={r.contact_pref}>
            {CONTACT_PREFS.map((c) => (
              <option key={c} value={c}>
                {CONTACT_LABEL[c]}
              </option>
            ))}
          </Select>
        </Field>
      </FieldRow>
      <FieldRow>
        <Field label="Telefono">
          <Input name="customer_phone" type="tel" defaultValue={r.customer_phone ?? ''} />
        </Field>
        <Field label="Email">
          <Input name="customer_email" type="email" defaultValue={r.customer_email ?? ''} />
        </Field>
      </FieldRow>
      <FieldRow>
        <Field label="Instagram">
          <Input name="customer_instagram" defaultValue={r.customer_instagram ?? ''} />
        </Field>
        <Field label="Città">
          <Input name="city" defaultValue={r.city ?? ''} />
        </Field>
      </FieldRow>
      <Check name="publish_consent" label="Può pubblicare la foto del lavoro finito" defaultChecked={r.publish_consent} />
    </ActionForm>
  );
}

function RecapCard({ r }: { r: Row }) {
  const state = recapState(r);
  const canCreate = RECAP_STATUSES.includes(r.status) && !r.anonymized_at;
  const url = r.recap_token ? recapUrl(r.recap_token) : null;
  const send =
    url &&
    whatsAppLink(
      r.customer_phone,
      `Ciao ${r.customer_name.split(' ')[0]}! Prima di iniziare ricontrolla la tua richiesta ${r.code}: ${url}\nSe è tutto giusto premi "Confermo", altrimenti scrivimi cosa cambiare.`,
    );

  return (
    <Card title="Riepilogo per il cliente">
      <Stack>
        {state === 'confermato' && <Notice tone="success">Confermato dal cliente il {formatDateTime(r.customer_confirmed_at)}</Notice>}
        {state === 'attivo' && url && (
          <>
            <p>Link attivo fino al {formatDate(r.recap_expires_at)}. Non ancora confermato.</p>
            <Input readOnly value={url} aria-label="Link di riepilogo" />
            <ButtonRow>
              {send && (
                <AnchorButton href={send} target="_blank" rel="noreferrer" variant="success" size="sm" icon="chat">
                  Manda su WhatsApp
                </AnchorButton>
              )}
              <CopyButton text={url} />
              <ConfirmAction action={revokeRecapLink.bind(null, r.id)} label="Disattiva" confirmText="Disattivare il link? Il cliente non potrà più aprirlo." />
            </ButtonRow>
          </>
        )}
        {state === 'scaduto' && <p className="ak-muted">Il link è scaduto o non è più valido.</p>}
        {state !== 'attivo' &&
          (canCreate ? (
            <>
              <p className="ak-muted ak-small">
                Il cliente ricontrolla la richiesta prima che tu inizi e la conferma. Il link vale {RECAP_DAYS} giorni e si chiude con la
                conferma o quando metti la richiesta in lavorazione.
              </p>
              <ConfirmAction
                action={createRecapLink.bind(null, r.id)}
                label={state === 'nessuno' ? 'Crea link di riepilogo' : 'Crea un nuovo link'}
                confirmText="Creare il link di riepilogo? Un eventuale link precedente smette di funzionare."
                size="md"
              />
            </>
          ) : (
            state === 'nessuno' && <p className="ak-muted ak-small">Il riepilogo si manda prima di mettere la richiesta in lavorazione.</p>
          ))}
      </Stack>
    </Card>
  );
}

function History({ entries }: { entries: { at: string; by: 'admin' | 'cliente'; text: string }[] }) {
  if (!entries.length) return null;
  return (
    <Card title="Storico modifiche">
      <Timeline entries={[...entries].reverse().map((e) => ({ when: `${formatDateTime(e.at)}${e.by === 'cliente' ? ' · cliente' : ''}`, what: e.text }))} />
    </Card>
  );
}
