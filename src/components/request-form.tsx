'use client';

import Link from 'next/link';
import {
  cloneElement,
  isValidElement,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
  type ReactElement,
} from 'react';
import { submitRequest, type SubmitState } from '@/app/(sito)/richiesta/actions';
import { compressImage } from '@/lib/compress-image';
import { PHOTO_UPLOAD } from '@/lib/features';
import { addDays, formatDate, romeToday, whatsAppLink } from '@/lib/format';
import { CONTACT_LABEL, CONTACT_PREFS, OCCASIONS, type ContactPref, type ProductQuestion, type ProductWithQuestions } from '@/lib/types';

type Photo = { file: File; url: string };

const noSubscribe = () => () => {};

export function RequestForm({
  product,
  whatsappNumber,
  instagramHandle,
}: {
  product: ProductWithQuestions;
  whatsappNumber: string | null;
  instagramHandle: string | null;
}) {
  const [state, formAction] = useActionState<SubmitState, FormData>(submitRequest, { status: 'idle' });
  const [isPending, startTransition] = useTransition();
  const [contact, setContact] = useState<ContactPref>('whatsapp');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  // Solo nel browser (null in prerender): una data fissata in build diventerebbe vecchia.
  const lead = product.lead_time_days;
  const earliest = useSyncExternalStore(
    noSubscribe,
    () => (lead && lead > 0 ? addDays(romeToday(), lead) : romeToday()),
    () => null,
  );
  const topRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const errors = state.status === 'error' ? (state.fieldErrors ?? {}) : {};

  useEffect(() => {
    if (state.status === 'idle') return;
    const firstInvalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
    else topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [state]);

  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  async function onPickPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = '';
    setPhotoError(null);
    const room = product.max_photos - photos.length;
    if (picked.length > room) setPhotoError(`Puoi caricare al massimo ${product.max_photos} foto.`);

    setCompressing(true);
    const next: Photo[] = [];
    for (const file of picked.slice(0, Math.max(0, room))) {
      try {
        const small = await compressImage(file);
        next.push({ file: small, url: URL.createObjectURL(small) });
      } catch {
        setPhotoError(`Non riesco a leggere "${file.name}". Prova con una foto JPG o PNG.`);
      }
    }
    setCompressing(false);
    setPhotos((prev) => [...prev, ...next]);
  }

  function removePhoto(i: number) {
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[i].url);
      return prev.filter((_, j) => j !== i);
    });
  }

  // onSubmit invece di <form action>: così il form non viene svuotato se il server risponde con un errore.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    for (const p of photos) fd.append('photos', p.file);
    startTransition(() => formAction(fd));
  }

  if (state.status === 'ok') {
    const sendPhotos = !PHOTO_UPLOAD && product.max_photos > 0;
    const channels = photoChannels(whatsappNumber, instagramHandle);
    const wa = whatsAppLink(
      whatsappNumber,
      sendPhotos
        ? `Ciao! Ti mando le foto per la richiesta ${state.code} (${product.name}).`
        : `Ciao! Ho appena inviato la richiesta ${state.code} per: ${product.name}`,
    );
    return (
      <div ref={topRef} role="status" className="scroll-mt-24 rounded-2xl bg-menta-chiaro px-6 py-12 text-center">
        <h2 className="titolo-sezione">Richiesta inviata, grazie</h2>
        <p className="occhiello mt-8">Il tuo codice</p>
        <p className="mx-auto mt-2 w-fit rounded-xl border border-dashed border-inchiostro/45 bg-carta px-6 py-3 font-display text-3xl">
          {state.code}
        </p>
        {sendPhotos && channels ? (
          <p className="mx-auto mt-6 max-w-md">
            Ora mandami le foto su {channels}, scrivendo il codice nel messaggio. Poi ti ricontatto per confermare
            dettagli, prezzo e tempi.
          </p>
        ) : sendPhotos ? (
          <p className="mx-auto mt-6 max-w-md">
            Ti ricontatto io appena posso per chiederti le foto e confermare dettagli, prezzo e tempi. Tieni il codice
            a portata di mano.
          </p>
        ) : (
          <p className="mx-auto mt-6 max-w-md">
            Ti ricontatto io appena posso per confermare i dettagli, il prezzo e i tempi. Tieni il codice a portata di
            mano.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" className="btn-menta">
              {sendPhotos ? 'Manda le foto su WhatsApp' : 'Scrivimi su WhatsApp'}
            </a>
          )}
          {sendPhotos && instagramHandle && (
            <a href={`https://instagram.com/${instagramHandle}`} target="_blank" rel="noreferrer" className="btn-bianco">
              Scrivimi su Instagram
            </a>
          )}
          <Link href="/" className="btn-bianco">
            Torna alla home
          </Link>
        </div>
        <p className="mx-auto mt-6 max-w-md text-sm text-inchiostro/80">
          Vuoi cambiare qualcosa? Scrivimi indicando il codice {state.code}: prima di iniziare ti mando comunque un
          riepilogo da ricontrollare.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid gap-6" noValidate>
      <div ref={topRef} className="-mb-6 scroll-mt-24" />
      {state.status === 'error' && (
        <p role="alert" className="rounded-xl border-l-4 border-errore bg-errore-chiaro px-4 py-3 font-semibold text-errore">
          {state.message}
        </p>
      )}

      <p className="text-sm text-inchiostro/70">I campi con * sono obbligatori.</p>

      <input type="hidden" name="product_slug" value={product.slug} />
      <div className="hidden" aria-hidden>
        <label>
          Non compilare questo campo
          <input type="text" name="sito_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset className="card grid gap-5">
        <legend className="sr-only">Dettagli della creazione</legend>
        <SectionTitle n={1}>La tua creazione</SectionTitle>

        {product.product_questions.map((q) => (
          <QuestionField key={q.id} q={q} error={errors[`q_${q.id}`]} />
        ))}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Per che occasione?" error={errors.occasion}>
            <select name="occasion" className="input" defaultValue="">
              <option value="">Scegli (facoltativo)</option>
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>
                  {o.replace(' 💛', '')}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Quanti pezzi?" error={errors.quantity}>
            <input type="number" name="quantity" min={1} max={50} defaultValue={1} className="input" />
          </Field>
          <div className="sm:col-span-2">
            <Field
              label="Entro quando ti serve?"
              help={
                product.lead_time_days && earliest
                  ? `Servono circa ${product.lead_time_days} giorni: dal ${formatDate(earliest, { year: undefined })} in poi. Vuoto se non hai fretta.`
                  : 'Lascia vuoto se non hai fretta'
              }
              error={errors.due_date}
            >
              <input type="date" name="due_date" min={earliest ?? undefined} className="input sm:max-w-xs" />
            </Field>
          </div>
        </div>
      </fieldset>

      {product.max_photos > 0 && !PHOTO_UPLOAD && (
        <section className="card grid gap-3" aria-labelledby="titolo-foto">
          <SectionTitle n={2} id="titolo-foto">
            Le foto
          </SectionTitle>
          {product.photo_hint && <p>{product.photo_hint}</p>}
          <p>
            {photoChannels(whatsappNumber, instagramHandle)
              ? `Dopo l'invio ricevi un codice di richiesta: mandami le foto su ${photoChannels(whatsappNumber, instagramHandle)} scrivendo il codice nel messaggio.`
              : "Dopo l'invio ricevi un codice di richiesta: ti ricontatto io per farmi mandare le foto."}{' '}
            Le uso solo per realizzare la tua creazione.
          </p>
        </section>
      )}

      {product.max_photos > 0 && PHOTO_UPLOAD && (
        <fieldset className="card grid gap-3">
          <legend className="sr-only">Foto</legend>
          <SectionTitle n={2}>Le foto</SectionTitle>
          {product.photo_hint && <p>{product.photo_hint}</p>}
          <p className="text-sm text-inchiostro/70">
            Fino a {product.max_photos} foto. Le uso solo per realizzare la tua creazione e le cancello dopo la
            consegna.
          </p>

          {photos.length > 0 && (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {photos.map((p, i) => (
                <li key={p.url} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- anteprima locale da blob: */}
                  <img src={p.url} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-xl border border-inchiostro/20 object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-inchiostro font-bold text-white"
                    aria-label={`Rimuovi foto ${i + 1}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          {photos.length < product.max_photos && (
            <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-inchiostro/45 bg-crema px-4 py-7 text-center font-semibold transition-colors hover:border-inchiostro has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-viola">
              <span aria-hidden className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-giallo text-xl">
                +
              </span>
              {compressing ? 'Preparo le foto…' : photos.length ? 'Aggiungi altre foto' : 'Scegli le foto'}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={onPickPhotos} disabled={compressing} />
            </label>
          )}
          {(photoError || errors.photos) && (
            <p role="alert" className="field-error">
              {photoError ?? errors.photos}
            </p>
          )}
        </fieldset>
      )}

      <fieldset className="card grid gap-5">
        <legend className="sr-only">I tuoi dati</legend>
        <SectionTitle n={product.max_photos > 0 ? 3 : 2}>Come ti ricontatto?</SectionTitle>

        <Field label="Il tuo nome *" error={errors.customer_name}>
          <input name="customer_name" autoComplete="name" className="input" required />
        </Field>

        <fieldset>
          <legend className="field-label">Dove preferisci che ti contatti? *</legend>
          <div className="flex flex-wrap gap-2">
            {CONTACT_PREFS.map((c) => (
              <label
                key={c}
                className="scelta"
              >
                <input
                  type="radio"
                  name="contact_pref"
                  value={c}
                  checked={contact === c}
                  onChange={() => setContact(c)}
                  className="sr-only"
                />
                {CONTACT_LABEL[c]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label={`Telefono${contact === 'whatsapp' || contact === 'telefono' ? ' *' : ' (facoltativo)'}`}
            error={errors.customer_phone}
          >
            <input name="customer_phone" type="tel" autoComplete="tel" className="input" />
          </Field>
          <Field label={`Email${contact === 'email' ? ' *' : ' (facoltativa)'}`} error={errors.customer_email}>
            <input name="customer_email" type="email" autoComplete="email" className="input" />
          </Field>
          {contact === 'instagram' && (
            <Field label="Il tuo profilo Instagram *" error={errors.customer_instagram}>
              <input name="customer_instagram" placeholder="@nomeprofilo" className="input" />
            </Field>
          )}
          <Field label="Città" help="Mi aiuta per la consegna" error={errors.city}>
            <input name="city" autoComplete="address-level2" className="input" />
          </Field>
        </div>

        <Field label="Qualcos'altro da dirmi?" error={errors.customer_notes}>
          <textarea name="customer_notes" rows={3} className="input" />
        </Field>

        <label className="flex gap-3">
          <input
            type="checkbox"
            name="privacy"
            aria-invalid={errors.privacy ? true : undefined}
            aria-describedby={errors.privacy ? 'errore-privacy' : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 accent-rosa"
          />
          <span>
            Ho letto l&apos;
            <Link href="/privacy" className="link" target="_blank">
              informativa privacy
            </Link>{' '}
            e acconsento al trattamento dei miei dati per gestire la richiesta e realizzare la creazione. *
            {errors.privacy && (
              <span id="errore-privacy" className="field-error">
                {errors.privacy}
              </span>
            )}
          </span>
        </label>
        <label className="flex gap-3">
          <input type="checkbox" name="publish_consent" className="mt-0.5 h-5 w-5 shrink-0 accent-rosa" />
          <span>
            Facoltativo: puoi pubblicare la foto della creazione finita sui tuoi social. Se ritrae altre persone, confermo
            di avere il loro consenso.
          </span>
        </label>
      </fieldset>

      <button type="submit" className="btn-rosa min-h-13 w-full px-10 text-lg sm:w-fit" disabled={isPending || compressing}>
        {isPending ? 'Invio in corso…' : 'Invia la richiesta'}
      </button>
    </form>
  );
}

function photoChannels(whatsappNumber: string | null, instagramHandle: string | null) {
  return [whatsappNumber && 'WhatsApp', instagramHandle && 'Instagram'].filter(Boolean).join(' o ');
}

function SectionTitle({ n, id, children }: { n: number; id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="flex items-baseline gap-3 border-b border-inchiostro/15 pb-4 font-display text-2xl font-medium sm:text-3xl">
      <span className="text-rosa italic" aria-hidden>
        {n}.
      </span>
      {children}
    </h2>
  );
}

function Field({
  label,
  help,
  error,
  children,
}: {
  label: string;
  help?: string;
  error?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? id : undefined,
      })
    : children;
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      {help && <span className="field-help">{help}</span>}
      {control}
      {error && (
        <span id={id} className="field-error">
          {error}
        </span>
      )}
    </label>
  );
}

function QuestionField({ q, error }: { q: ProductQuestion; error?: string }) {
  const name = `q_${q.id}`;
  const label = q.required ? `${q.label} *` : q.label;

  if (q.kind === 'multiselect' || q.kind === 'boolean' || (q.kind === 'select' && q.options.length <= 4)) {
    const options = q.kind === 'boolean' ? ['si', 'no'] : q.options;
    const type = q.kind === 'multiselect' ? 'checkbox' : 'radio';
    return (
      <fieldset>
        <legend className="field-label">{label}</legend>
        {q.help && <span className="field-help">{q.help}</span>}
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <label
              key={o}
              className="scelta"
            >
              <input type={type} name={name} value={o} className="accent-rosa" />
              {q.kind === 'boolean' ? (o === 'si' ? 'Sì' : 'No') : o}
            </label>
          ))}
        </div>
        {error && <span className="field-error">{error}</span>}
      </fieldset>
    );
  }

  return (
    <Field label={label} help={q.help || undefined} error={error}>
      {q.kind === 'textarea' ? (
        <textarea name={name} rows={3} className="input" />
      ) : q.kind === 'select' ? (
        <select name={name} className="input" defaultValue="">
          <option value="">{q.required ? 'Scegli' : 'Scegli (facoltativo)'}</option>
          {q.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          name={name}
          type={q.kind === 'number' ? 'number' : q.kind === 'date' ? 'date' : 'text'}
          className="input"
        />
      )}
    </Field>
  );
}
