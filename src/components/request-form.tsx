'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { submitRequest, type SubmitState } from '@/app/(sito)/richiesta/actions';
import { compressImage } from '@/lib/compress-image';
import { whatsAppLink } from '@/lib/format';
import { CONTACT_LABEL, CONTACT_PREFS, OCCASIONS, type ContactPref, type ProductQuestion, type ProductWithQuestions } from '@/lib/types';

type Photo = { file: File; url: string };

export function RequestForm({
  product,
  whatsappNumber,
}: {
  product: ProductWithQuestions;
  whatsappNumber: string | null;
}) {
  const [state, formAction] = useActionState<SubmitState, FormData>(submitRequest, { status: 'idle' });
  const [isPending, startTransition] = useTransition();
  const [contact, setContact] = useState<ContactPref>('whatsapp');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const errors = state.status === 'error' ? (state.fieldErrors ?? {}) : {};

  useEffect(() => {
    if (state.status !== 'idle') topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    const wa = whatsAppLink(
      whatsappNumber,
      `Ciao! Ho appena inviato la richiesta ${state.code} per: ${product.name} 😊`,
    );
    return (
      <div ref={topRef} className="card bg-menta-chiaro text-center">
        <p className="text-5xl" aria-hidden>
          🎉
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold">Richiesta inviata!</h2>
        <p className="mt-2 text-lg">
          Il tuo codice è <strong className="font-display text-2xl">{state.code}</strong>
        </p>
        <p className="mx-auto mt-3 max-w-md">
          Ti ricontatto io appena posso per confermare i dettagli, il prezzo e i tempi. Tieni il codice a portata di
          mano!
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" className="btn-menta">
              Scrivimi su WhatsApp
            </a>
          )}
          <Link href="/" className="btn-bianco">
            Torna alla home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      <div ref={topRef} />
      {state.status === 'error' && (
        <p role="alert" className="rounded-2xl border-2 border-rosa bg-rosa-chiaro px-4 py-3 font-semibold">
          {state.message}
        </p>
      )}

      <input type="hidden" name="product_slug" value={product.slug} />
      <div className="hidden" aria-hidden>
        <label>
          Non compilare questo campo
          <input type="text" name="sito_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset className="card grid gap-5">
        <legend className="sr-only">Dettagli della creazione</legend>
        <h2 className="font-display text-2xl font-bold">
          {product.emoji} La tua {product.name.toLowerCase()}
        </h2>

        {product.product_questions.map((q) => (
          <QuestionField key={q.id} q={q} error={errors[`q_${q.id}`]} />
        ))}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Per che occasione?" error={errors.occasion}>
            <select name="occasion" className="input" defaultValue="">
              <option value="">—</option>
              {OCCASIONS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field label="Entro quando ti serve?" help="Lascia vuoto se non hai fretta" error={errors.due_date}>
            <input type="date" name="due_date" className="input" />
          </Field>
          <Field label="Quanti pezzi?" error={errors.quantity}>
            <input type="number" name="quantity" min={1} max={50} defaultValue={1} className="input" />
          </Field>
        </div>
      </fieldset>

      {product.max_photos > 0 && (
        <fieldset className="card grid gap-3">
          <legend className="sr-only">Foto</legend>
          <h2 className="font-display text-2xl font-bold">📸 Le foto</h2>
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
                  <img src={p.url} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-2xl border-2 border-inchiostro object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-inchiostro bg-white font-bold"
                    aria-label={`Rimuovi foto ${i + 1}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          {photos.length < product.max_photos && (
            <label className="btn-giallo w-fit cursor-pointer">
              {compressing ? 'Preparo le foto…' : photos.length ? 'Aggiungi altre foto' : 'Scegli le foto'}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={onPickPhotos} disabled={compressing} />
            </label>
          )}
          {(photoError || errors.photos) && <p className="font-semibold text-rosa">{photoError ?? errors.photos}</p>}
        </fieldset>
      )}

      <fieldset className="card grid gap-5">
        <legend className="sr-only">I tuoi dati</legend>
        <h2 className="font-display text-2xl font-bold">💌 Come ti ricontatto?</h2>

        <Field label="Il tuo nome" error={errors.customer_name}>
          <input name="customer_name" autoComplete="name" className="input" required />
        </Field>

        <div>
          <span className="field-label">Preferisci essere contattata/o su…</span>
          <div className="flex flex-wrap gap-2">
            {CONTACT_PREFS.map((c) => (
              <label
                key={c}
                className={`cursor-pointer rounded-full border-2 border-inchiostro px-4 py-1.5 font-semibold ${contact === c ? 'bg-rosa text-white' : 'bg-white'}`}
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
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label={`Telefono${contact === 'whatsapp' || contact === 'telefono' ? '' : ' (facoltativo)'}`}
            error={errors.customer_phone}
          >
            <input name="customer_phone" type="tel" autoComplete="tel" className="input" />
          </Field>
          <Field label={`Email${contact === 'email' ? '' : ' (facoltativa)'}`} error={errors.customer_email}>
            <input name="customer_email" type="email" autoComplete="email" className="input" />
          </Field>
          {contact === 'instagram' && (
            <Field label="Il tuo profilo Instagram" error={errors.customer_instagram}>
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
          <input type="checkbox" name="privacy" className="mt-1 h-5 w-5 accent-rosa" />
          <span>
            Ho letto l&apos;
            <Link href="/privacy" className="underline" target="_blank">
              informativa privacy
            </Link>{' '}
            e acconsento al trattamento dei miei dati e delle foto per realizzare la creazione.
            {errors.privacy && <span className="block font-semibold text-rosa">{errors.privacy}</span>}
          </span>
        </label>
        <label className="flex gap-3">
          <input type="checkbox" name="publish_consent" className="mt-1 h-5 w-5 accent-rosa" />
          <span>Facoltativo: puoi pubblicare la foto della creazione finita sui tuoi social.</span>
        </label>
      </fieldset>

      <button type="submit" className="btn-rosa w-full text-lg sm:w-fit" disabled={isPending || compressing}>
        {isPending ? 'Invio in corso…' : 'Invia la richiesta'}
      </button>
    </form>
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
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      {help && <span className="field-help">{help}</span>}
      {children}
      {error && <span className="mt-1 block text-sm font-semibold text-rosa">{error}</span>}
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
              className="flex cursor-pointer items-center gap-2 rounded-full border-2 border-inchiostro bg-white px-4 py-1.5 has-checked:bg-giallo"
            >
              <input type={type} name={name} value={o} className="accent-rosa" />
              {q.kind === 'boolean' ? (o === 'si' ? 'Sì' : 'No') : o}
            </label>
          ))}
        </div>
        {error && <span className="mt-1 block text-sm font-semibold text-rosa">{error}</span>}
      </fieldset>
    );
  }

  return (
    <Field label={label} help={q.help || undefined} error={error}>
      {q.kind === 'textarea' ? (
        <textarea name={name} rows={3} className="input" />
      ) : q.kind === 'select' ? (
        <select name={name} className="input" defaultValue="">
          <option value="">—</option>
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
