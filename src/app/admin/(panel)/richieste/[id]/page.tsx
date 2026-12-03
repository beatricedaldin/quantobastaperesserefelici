import Link from 'next/link';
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
import { ActionForm, ConfirmAction } from '@/components/admin/action-form';
import { CopyButton } from '@/components/admin/copy-button';
import { Check, Labeled, Loading, PaymentChip, StatusChip } from '@/components/admin/ui';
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
      <Link href="/admin/richieste" className="mb-4 link inline-block text-sm">
        ← Richieste
      </Link>
      <Suspense fallback={<Loading />}>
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
    <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
      <div className="grid min-w-0 content-start gap-6">
        <section className="card">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">{r.customer_name}</h1>
            <span className="text-inchiostro/70">{r.code}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusChip status={r.status} />
            <PaymentChip status={r.payment_status} />
          </div>
          <p className="mt-3 text-lg">
            <strong>{r.product_name}</strong>
            {r.quantity > 1 && ` ×${r.quantity}`}
            {r.occasion && ` · ${r.occasion}`}
          </p>
          <p className="text-sm text-inchiostro/70">
            Arrivata il {formatDateTime(r.created_at)} da {SOURCE_LABEL[r.source]}
            {r.due_date && (
              <strong className="text-arancio"> · serve entro il {formatDate(r.due_date)}</strong>
            )}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" className="btn-menta btn-piccolo">
                WhatsApp
              </a>
            )}
            {r.customer_phone && (
              <a href={`tel:${r.customer_phone}`} className="btn-bianco btn-piccolo">
                Chiama
              </a>
            )}
            {r.customer_email && (
              <a href={`mailto:${r.customer_email}?subject=${encodeURIComponent(`La tua richiesta ${r.code}`)}`} className="btn-bianco btn-piccolo">
                Email
              </a>
            )}
            {r.customer_instagram && (
              <a href={`https://instagram.com/${encodeURIComponent(r.customer_instagram)}`} target="_blank" rel="noreferrer" className="btn-bianco btn-piccolo">
                Instagram
              </a>
            )}
          </div>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="font-semibold">Preferisce</dt>
            <dd>{CONTACT_LABEL[r.contact_pref]}</dd>
            {r.customer_phone && (
              <>
                <dt className="font-semibold">Telefono</dt>
                <dd>{r.customer_phone}</dd>
              </>
            )}
            {r.customer_email && (
              <>
                <dt className="font-semibold">Email</dt>
                <dd className="break-all">{r.customer_email}</dd>
              </>
            )}
            {r.city && (
              <>
                <dt className="font-semibold">Città</dt>
                <dd>{r.city}</dd>
              </>
            )}
            <dt className="font-semibold">Pubblicazione</dt>
            <dd>{r.publish_consent ? 'Può pubblicare la foto del lavoro finito' : 'Non pubblicare'}</dd>
          </dl>
        </section>

        <section className="card">
          <h2 className="mb-3 font-display text-xl font-medium">Cosa ha chiesto</h2>
          {answers.length === 0 && !r.customer_notes ? (
            <p className="text-inchiostro/70">Nessun dettaglio.</p>
          ) : (
            <dl className="grid gap-3">
              {answers.map((a, i) => (
                <div key={i}>
                  <dt className="text-sm font-semibold text-inchiostro/70">{a.label}</dt>
                  <dd className="whitespace-pre-line text-lg">{a.value}</dd>
                </div>
              ))}
              {r.customer_notes && (
                <div>
                  <dt className="text-sm font-semibold text-inchiostro/70">Note del cliente</dt>
                  <dd className="whitespace-pre-line text-lg">{r.customer_notes}</dd>
                </div>
              )}
            </dl>
          )}

          <details className="mt-5 border-t border-inchiostro/15 pt-4">
            <summary className="cursor-pointer font-semibold">Modifica dati e risposte</summary>
            <p className="mt-2 text-sm text-inchiostro/70">
              Per le modifiche chieste dal cliente in chat. Ogni cambiamento finisce nello storico.
            </p>
            <div className="mt-4">
              <CustomerForm r={r} answers={answers} />
            </div>
          </details>
        </section>

        <History entries={Array.isArray(r.history) ? r.history : []} />

        <section className="card">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-medium">Foto ({photoUrls.length})</h2>
            {photoUrls.length > 0 && (
              <ConfirmAction
                action={deleteRequestPhotos.bind(null, r.id)}
                label="Cancella le foto"
                confirmText="Cancellare definitivamente tutte le foto di questa richiesta?"
              />
            )}
          </div>
          {photoUrls.length === 0 ? (
            <p className="text-inchiostro/70">
              {r.photos_deleted_at ? `Foto cancellate il ${formatDate(r.photos_deleted_at)}.` : 'Nessuna foto.'}
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photoUrls.map((url, i) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- URL firmati e temporanei di Supabase */}
                    <img src={url} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-xl border border-inchiostro/20 object-cover" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <aside className="grid content-start gap-6">
        <RecapCard r={r} />
        <section className="card bg-giallo-chiaro">
          <h2 className="mb-4 font-display text-xl font-medium">Gestione</h2>
          <ActionForm action={updateRequest.bind(null, r.id)}>
            <Labeled label="Stato">
              <select name="status" defaultValue={r.status} className="input">
                {REQUEST_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </Labeled>
            <div className="grid grid-cols-2 gap-3">
              <Labeled label="Prezzo €">
                <input name="price" inputMode="decimal" defaultValue={r.price ?? ''} className="input" />
              </Labeled>
              <Labeled label="Acconto €">
                <input name="deposit" inputMode="decimal" defaultValue={r.deposit || ''} className="input" />
              </Labeled>
            </div>
            <Labeled label="Pagamento">
              <select name="payment_status" defaultValue={r.payment_status} className="input">
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {PAYMENT_LABEL[s]}
                  </option>
                ))}
              </select>
            </Labeled>
            <div className="grid grid-cols-2 gap-3">
              <Labeled label="Pezzi">
                <input name="quantity" type="number" min={1} defaultValue={r.quantity} className="input" />
              </Labeled>
              <Labeled label="Serve entro">
                <input name="due_date" type="date" defaultValue={r.due_date ?? ''} className="input" />
              </Labeled>
            </div>
            <Labeled label="Consegna">
              <select name="delivery" defaultValue={r.delivery} className="input">
                {DELIVERY_METHODS.map((d) => (
                  <option key={d} value={d}>
                    {DELIVERY_LABEL[d]}
                  </option>
                ))}
              </select>
            </Labeled>
            <Labeled label="Indirizzo di spedizione">
              <textarea name="shipping_address" rows={2} defaultValue={r.shipping_address ?? ''} className="input" />
            </Labeled>
            <div className="grid grid-cols-2 gap-3">
              <Labeled label="Arrivata da">
                <select name="source" defaultValue={r.source} className="input">
                  {REQUEST_SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {SOURCE_LABEL[s]}
                    </option>
                  ))}
                </select>
              </Labeled>
              <Labeled label="Occasione">
                <input name="occasion" list="occasioni" defaultValue={r.occasion ?? ''} className="input" />
                <datalist id="occasioni">
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o} />
                  ))}
                </datalist>
              </Labeled>
            </div>
            <Labeled label="Note per te" help="Non le vede il cliente">
              <textarea name="admin_notes" rows={4} defaultValue={r.admin_notes ?? ''} className="input" />
            </Labeled>
          </ActionForm>
        </section>

        <section className="text-sm text-inchiostro/70">
          {r.accepted_at && <p>Accettata il {formatDate(r.accepted_at)}</p>}
          {r.delivered_at && <p>Consegnata il {formatDate(r.delivered_at)}</p>}
          <div className="mt-3">
            <ConfirmAction
              action={deleteRequest.bind(null, r.id)}
              label="Elimina richiesta"
              confirmText="Eliminare definitivamente questa richiesta e le sue foto?"
            />
          </div>
        </section>
      </aside>
    </div>
  );
}

type Row = RequestRow & { request_photos: { path: string }[] };

function CustomerForm({ r, answers }: { r: Row; answers: { label: string; value: string }[] }) {
  return (
    <ActionForm action={updateCustomer.bind(null, r.id)} submitLabel="Salva modifiche">
      {answers.map((a, i) => (
        <Labeled key={i} label={a.label} help="Svuota il campo per togliere la risposta">
          <textarea name={`answer_${i}`} rows={2} defaultValue={a.value} className="input" />
        </Labeled>
      ))}
      <div className="grid gap-3 sm:grid-cols-2">
        <Labeled label="Nuova voce (facoltativa)">
          <input name="new_answer_label" placeholder="Es. Colore dello sfondo" className="input" />
        </Labeled>
        <Labeled label="Valore">
          <input name="new_answer_value" className="input" />
        </Labeled>
      </div>
      <Labeled label="Note del cliente">
        <textarea name="customer_notes" rows={2} defaultValue={r.customer_notes ?? ''} className="input" />
      </Labeled>
      <div className="grid gap-3 sm:grid-cols-2">
        <Labeled label="Nome">
          <input name="customer_name" defaultValue={r.customer_name} className="input" required />
        </Labeled>
        <Labeled label="Contatto preferito">
          <select name="contact_pref" defaultValue={r.contact_pref} className="input">
            {CONTACT_PREFS.map((c) => (
              <option key={c} value={c}>
                {CONTACT_LABEL[c]}
              </option>
            ))}
          </select>
        </Labeled>
        <Labeled label="Telefono">
          <input name="customer_phone" type="tel" defaultValue={r.customer_phone ?? ''} className="input" />
        </Labeled>
        <Labeled label="Email">
          <input name="customer_email" type="email" defaultValue={r.customer_email ?? ''} className="input" />
        </Labeled>
        <Labeled label="Instagram">
          <input name="customer_instagram" defaultValue={r.customer_instagram ?? ''} className="input" />
        </Labeled>
        <Labeled label="Città">
          <input name="city" defaultValue={r.city ?? ''} className="input" />
        </Labeled>
      </div>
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
    <section className="card">
      <h2 className="font-display text-xl font-medium">Riepilogo per il cliente</h2>
      {state === 'confermato' && (
        <p className="mt-3 rounded-xl bg-menta-chiaro px-4 py-3 font-semibold">
          Confermato dal cliente il {formatDateTime(r.customer_confirmed_at)}
        </p>
      )}
      {state === 'attivo' && url && (
        <div className="mt-3 grid gap-3">
          <p className="text-sm">Link attivo fino al {formatDate(r.recap_expires_at)}. Non ancora confermato.</p>
          <input readOnly value={url} aria-label="Link di riepilogo" className="input text-sm" />
          <div className="flex flex-wrap gap-2">
            {send && (
              <a href={send} target="_blank" rel="noreferrer" className="btn-menta btn-piccolo">
                Manda su WhatsApp
              </a>
            )}
            <CopyButton text={url} />
            <ConfirmAction action={revokeRecapLink.bind(null, r.id)} label="Disattiva" confirmText="Disattivare il link? Il cliente non potrà più aprirlo." />
          </div>
        </div>
      )}
      {state === 'scaduto' && <p className="mt-3 text-sm text-inchiostro/70">Il link è scaduto o non è più valido.</p>}
      {state !== 'attivo' && (
        <div className="mt-3">
          {canCreate ? (
            <>
              <p className="mb-3 text-sm text-inchiostro/70">
                Il cliente ricontrolla la richiesta prima che tu inizi e la conferma. Il link vale {RECAP_DAYS} giorni e
                si chiude con la conferma o quando metti la richiesta in lavorazione.
              </p>
              <ConfirmAction
                action={createRecapLink.bind(null, r.id)}
                label={state === 'nessuno' ? 'Crea link di riepilogo' : 'Crea un nuovo link'}
                confirmText="Creare il link di riepilogo? Un eventuale link precedente smette di funzionare."
                className="btn-giallo btn-piccolo"
              />
            </>
          ) : (
            state === 'nessuno' && (
              <p className="text-sm text-inchiostro/70">Il riepilogo si manda prima di mettere la richiesta in lavorazione.</p>
            )
          )}
        </div>
      )}
    </section>
  );
}

function History({ entries }: { entries: { at: string; by: 'admin' | 'cliente'; text: string }[] }) {
  if (!entries.length) return null;
  return (
    <section className="card">
      <h2 className="mb-3 font-display text-xl font-medium">Storico modifiche</h2>
      <ol className="grid gap-2 text-sm">
        {[...entries].reverse().map((e, i) => (
          <li key={i} className="grid gap-0.5 border-b border-inchiostro/10 pb-2 last:border-0 sm:grid-cols-[11rem_1fr] sm:gap-3">
            <span className="text-inchiostro/70">
              {formatDateTime(e.at)}
              {e.by === 'cliente' && ' · cliente'}
            </span>
            <span>{e.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
