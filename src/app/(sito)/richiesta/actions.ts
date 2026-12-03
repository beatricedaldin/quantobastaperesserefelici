'use server';

import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { PHOTO_UPLOAD } from '@/lib/features';
import { logError } from '@/lib/log';
import { addDays, formatDate, romeToday } from '@/lib/format';
import { notifyOwner } from '@/lib/notify';
import { allowAction } from '@/lib/rate-limit';
import { createServiceClient } from '@/lib/supabase/service';
import { CONTACT_PREFS, type Answer, type ProductWithQuestions } from '@/lib/types';

export type SubmitState =
  | { status: 'idle' }
  | { status: 'error'; message: string; fieldErrors?: Record<string, string> }
  | { status: 'ok'; code: string };

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// I campi non mostrati (es. Instagram se si sceglie WhatsApp) non arrivano proprio nel FormData: undefined vale come vuoto.
const emptyToNull = (v: unknown) => (v === undefined || (typeof v === 'string' && v.trim() === '') ? null : v);
const optionalText = (max: number) => z.preprocess(emptyToNull, z.string().trim().max(max).nullable());

const baseSchema = z
  .object({
    product_slug: z.string().min(1),
    customer_name: z.string().trim().min(2, 'Scrivi il tuo nome').max(100),
    contact_pref: z.enum(CONTACT_PREFS),
    customer_phone: optionalText(30),
    customer_email: z.preprocess(emptyToNull, z.email('Email non valida').max(200).nullable()),
    customer_instagram: z.preprocess(
      (v) => (typeof v === 'string' ? v.trim().replace(/^@/, '') || null : (v ?? null)),
      z.string().regex(/^[A-Za-z0-9._]{1,30}$/, 'Nome profilo non valido').nullable(),
    ),
    city: optionalText(80),
    occasion: optionalText(80),
    due_date: z.preprocess(emptyToNull, z.iso.date().nullable()),
    quantity: z.coerce.number().int().min(1).max(50),
    customer_notes: optionalText(2000),
    privacy: z.literal('on', { error: 'Serve il consenso per poter trattare la richiesta' }),
    publish_consent: z.preprocess((v) => v === 'on', z.boolean()),
  })
  .superRefine((d, ctx) => {
    const need = { whatsapp: 'customer_phone', telefono: 'customer_phone', email: 'customer_email', instagram: 'customer_instagram' } as const;
    const field = need[d.contact_pref];
    if (!d[field]) ctx.addIssue({ code: 'custom', path: [field], message: 'Serve per poterti ricontattare' });
    if (d.due_date && d.due_date < romeToday()) {
      ctx.addIssue({ code: 'custom', path: ['due_date'], message: 'La data è già passata' });
    }
  });

export async function submitRequest(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  // Campo trappola nascosto: i bot lo compilano, le persone no.
  if (formData.get('sito_web')) return { status: 'ok', code: 'QB-OK' };

  // 5 richieste l'ora per IP; il blocco arriva prima di qualsiasi scrittura su DB o storage.
  if (!(await allowAction('richiesta', 5, 3600))) {
    return { status: 'error', message: 'Hai già inviato diverse richieste. Riprova tra un po\' o scrivimi direttamente.' };
  }

  const parsed = baseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationError(parsed.error);
  const data = parsed.data;

  const db = createServiceClient();

  const { data: settings } = await db.from('settings').select('accepting_requests').single();
  if (!settings?.accepting_requests) {
    return { status: 'error', message: 'In questo momento le richieste sono chiuse. Riprova tra qualche giorno!' };
  }

  const { data: product } = await db
    .from('product_types')
    .select('*, product_questions(*)')
    .eq('slug', data.product_slug)
    .eq('active', true)
    .single<ProductWithQuestions>();
  if (!product) return { status: 'error', message: 'Questa creazione non è più disponibile.' };

  const fieldErrors: Record<string, string> = {};
  const answers = collectAnswers(product, formData, fieldErrors);

  const earliest = earliestDueDate(product.lead_time_days);
  if (data.due_date && earliest && data.due_date < earliest) {
    fieldErrors.due_date = `Servono circa ${product.lead_time_days} giorni: la prima data possibile è il ${formatDate(earliest)}. Se hai urgenza, scrivimi prima di inviare.`;
  }

  const photos = PHOTO_UPLOAD
    ? formData.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0)
    : [];
  if (photos.length > product.max_photos) fieldErrors.photos = `Puoi caricare al massimo ${product.max_photos} foto`;
  if (photos.some((f) => f.size > MAX_PHOTO_BYTES)) fieldErrors.photos = 'Una delle foto è troppo pesante (max 5 MB)';
  if (photos.some((f) => !PHOTO_TYPES.includes(f.type))) fieldErrors.photos = 'Le foto devono essere JPG, PNG o WebP';
  else if (!(await Promise.all(photos.map(matchesDeclaredType))).every(Boolean)) {
    fieldErrors.photos = 'Una delle foto non è un\'immagine valida';
  }

  if (Object.keys(fieldErrors).length) {
    return { status: 'error', message: 'Controlla i campi evidenziati.', fieldErrors };
  }

  const row = {
    product_type_id: product.id,
    product_name: product.name,
    quantity: data.quantity,
    source: 'sito' as const,
    customer_name: data.customer_name,
    customer_email: data.customer_email,
    customer_phone: data.customer_phone,
    customer_instagram: data.customer_instagram,
    contact_pref: data.contact_pref,
    city: data.city,
    occasion: data.occasion,
    due_date: data.due_date,
    answers,
    customer_notes: data.customer_notes,
    privacy_consent: true,
    publish_consent: data.publish_consent,
  };

  const inserted = await insertWithUniqueCode(db, row);
  if (!inserted) return { status: 'error', message: 'Qualcosa è andato storto, riprova tra poco.' };

  const uploadedPaths: string[] = [];
  for (const [i, photo] of photos.entries()) {
    const ext = photo.type === 'image/png' ? 'png' : photo.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${inserted.id}/${i + 1}-${randomUUID()}.${ext}`;
    const { error } = await db.storage.from('request-photos').upload(path, photo, { contentType: photo.type });
    if (error) {
      await logError({ source: 'form', error, path: `/richiesta/${product.slug}`, context: { step: 'upload foto', requestId: inserted.id } });
      if (uploadedPaths.length) await db.storage.from('request-photos').remove(uploadedPaths);
      await db.from('requests').delete().eq('id', inserted.id);
      return { status: 'error', message: 'Non sono riuscita a caricare le foto, riprova tra poco.' };
    }
    uploadedPaths.push(path);
  }
  if (uploadedPaths.length) {
    const { error: photosError } = await db.from('request_photos').insert(uploadedPaths.map((path) => ({ request_id: inserted.id, path })));
    if (photosError) {
      await logError({ source: 'form', error: photosError, context: { step: 'registrazione foto', requestId: inserted.id } });
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';
  await notifyOwner({
    subject: `Nuova richiesta ${inserted.code}: ${product.name} per ${data.customer_name}`,
    replyTo: data.customer_email,
    text: [
      `${data.customer_name} ha chiesto: ${product.name} (x${data.quantity})`,
      data.occasion && `Occasione: ${data.occasion}`,
      data.due_date && `Serve entro: ${data.due_date}`,
      PHOTO_UPLOAD ? `Foto: ${uploadedPaths.length}` : 'Foto: arriveranno su WhatsApp o Instagram con il codice',
      '',
      ...answers.map((a) => `${a.label}: ${a.value}`),
      '',
      `Apri la richiesta: ${siteUrl}/admin/richieste/${inserted.id}`,
    ]
      .filter((l): l is string => typeof l === 'string')
      .join('\n'),
  });

  return { status: 'ok', code: inserted.code };
}

function earliestDueDate(leadTimeDays: number | null) {
  return leadTimeDays && leadTimeDays > 0 ? addDays(romeToday(), leadTimeDays) : null;
}

function collectAnswers(product: ProductWithQuestions, formData: FormData, errors: Record<string, string>): Answer[] {
  const answers: Answer[] = [];
  const questions = [...product.product_questions].sort((a, b) => a.sort - b.sort);

  for (const q of questions) {
    const key = `q_${q.id}`;
    let value: string;

    if (q.kind === 'multiselect') {
      const picked = formData.getAll(key).map(String).filter((v) => q.options.includes(v));
      value = picked.join(', ');
    } else if (q.kind === 'boolean') {
      const v = String(formData.get(key) ?? '');
      value = v === 'si' ? 'Sì' : v === 'no' ? 'No' : '';
    } else {
      value = String(formData.get(key) ?? '').trim().slice(0, 2000);
      if (value && q.kind === 'select' && !q.options.includes(value)) value = '';
      if (value && q.kind === 'number' && Number.isNaN(Number(value))) {
        errors[key] = 'Inserisci un numero';
        continue;
      }
      if (value && q.kind === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        errors[key] = 'Data non valida';
        continue;
      }
    }

    if (q.required && !value) {
      errors[key] = 'Questo campo è obbligatorio';
      continue;
    }
    if (value) answers.push({ label: q.label, value });
  }
  return answers;
}

async function insertWithUniqueCode(db: ReturnType<typeof createServiceClient>, row: Record<string, unknown>) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await db
      .from('requests')
      .insert({ ...row, code: generateCode() })
      .select('id, code')
      .single();
    if (!error) return data as { id: string; code: string };
    if (error.code !== '23505') {
      await logError({ source: 'form', error, context: { step: 'salvataggio richiesta' } });
      return null;
    }
  }
  return null;
}

// Il MIME type arriva dal browser: si confronta con la firma reale nei primi byte del file.
async function matchesDeclaredType(file: File) {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (file.type === 'image/jpeg') return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (file.type === 'image/png') return b[0] === 0x89 && ascii(1, 4) === 'PNG';
  if (file.type === 'image/webp') return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
  return false;
}

function generateCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `QB-${Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('')}`;
}

function validationError(error: z.ZodError): SubmitState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '');
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { status: 'error', message: 'Controlla i campi evidenziati.', fieldErrors };
}
