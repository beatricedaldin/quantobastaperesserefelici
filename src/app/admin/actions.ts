'use server';

import { randomBytes } from 'node:crypto';
import { refresh, updateTag } from 'next/cache';
import { redirect, unstable_rethrow } from 'next/navigation';
import { z } from 'zod';
import { normalizeAppearance } from '@/admin-kit/appearance';
import { appearanceConfig } from '@/components/admin/appearance';
import { PASSWORD_MIN } from '@/components/admin/account-settings';
import { requireAdmin } from '@/lib/auth';
import { isValidIban, normalizeIban } from '@/lib/payments';
import { backupSchema, planRestore, type Backup, type RestoreSummary } from '@/lib/backup';
import { createPublicClient } from '@/lib/supabase/public';
import { TAG } from '@/lib/data/public';
import { describe, logError } from '@/lib/log';
import { formatDate, formatEuro, romeLocalToIso } from '@/lib/format';
import { describeChanges, historyEntry, RECAP_DAYS, RECAP_STATUSES } from '@/lib/recap';
import {
  CONTACT_LABEL,
  CONTACT_PREFS,
  DELIVERY_LABEL,
  DELIVERY_METHODS,
  PAYMENT_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_METHODS,
  STATUS_LABEL,
  type Answer,
  type HistoryEntry,
  type RequestRow,
  PAYMENT_STATUSES,
  QUESTION_KINDS,
  REQUEST_SOURCES,
  REQUEST_STATUSES,
} from '@/lib/types';

const PHOTO_BUCKET = 'request-photos';

export type ActionResult = { ok: true; at: number } | { ok: false; error: string } | null;

// Gli errori lanciati da una Server Action in produzione arrivano al client senza messaggio:
// li trasformiamo in un risultato da mostrare nel form. redirect()/notFound() vanno rilanciati.
// Errore causato da un dato inserito male: si mostra nel form ma non va nel registro errori.
class UserError extends Error {}

async function run(fn: () => Promise<void>): Promise<ActionResult> {
  try {
    await fn();
    return { ok: true, at: Date.now() };
  } catch (err) {
    unstable_rethrow(err);
    if (err instanceof UserError) return { ok: false, error: err.message };
    await logError({ source: 'action', error: err });
    return { ok: false, error: describe(err).message || 'Qualcosa è andato storto' };
  }
}


const text = (max: number) => z.preprocess((v) => (typeof v === 'string' ? v.trim() : ''), z.string().max(max));
const nullableText = (max: number) =>
  z.preprocess((v) => (typeof v === 'string' && v.trim() ? v.trim() : null), z.string().max(max).nullable());
const nullableMoney = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() ? Number(v.replace(',', '.')) : null),
  z.number().min(0).max(100000).nullable(),
);
const nullableInt = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() ? Number(v) : null),
  z.number().int().min(0).max(1000).nullable(),
);
const nullableDate = z.preprocess((v) => (typeof v === 'string' && v ? v : null), z.iso.date().nullable());
const checkbox = z.preprocess((v) => v === 'on', z.boolean());

function parse<T extends z.ZodType>(schema: T, formData: FormData): z.infer<T> {
  const result = schema.safeParse(Object.fromEntries(formData));
  if (!result.success) {
    const first = result.error.issues[0];
    // I messaggi dei controlli scritti a mano (superRefine) sono già frasi complete per l'utente.
    if (first?.code === 'custom') throw new UserError(first.message.charAt(0).toUpperCase() + first.message.slice(1));
    throw new UserError(`Campo non valido: ${String(first?.path[0] ?? '')} (${first?.message})`);
  }
  return result.data;
}

// Richieste ----------------------------------------------------------------

const requestEditSchema = z.object({
  status: z.enum(REQUEST_STATUSES),
  payment_status: z.enum(PAYMENT_STATUSES),
  payment_method: z.preprocess((v) => (v ? v : null), z.enum(PAYMENT_METHODS).nullable()),
  price: nullableMoney,
  deposit: nullableMoney.transform((v) => v ?? 0),
  delivery: z.enum(DELIVERY_METHODS),
  due_date: nullableDate,
  quantity: z.coerce.number().int().min(1).max(500),
  source: z.enum(REQUEST_SOURCES),
  occasion: nullableText(80),
  shipping_address: nullableText(500),
  admin_notes: nullableText(5000),
});

type Supabase = Awaited<ReturnType<typeof requireAdmin>>['supabase'];

const label = <T extends string>(map: Record<T, string>) => (v: unknown) => (v ? map[v as T] ?? String(v) : '—');
const euroOrDash = (v: unknown) => (v == null || v === '' ? '—' : formatEuro(Number(v)));
const dateOrDash = (v: unknown) => (v ? formatDate(String(v)) : '—');

// Campi che il cliente vede nel riepilogo: se cambiano dopo la sua conferma, la conferma decade.
const MANAGEMENT_LABELS = {
  status: 'Stato',
  price: 'Prezzo',
  deposit: 'Acconto',
  payment_status: 'Pagamento',
  payment_method: 'Pagherà con',
  quantity: 'Pezzi',
  due_date: 'Serve entro',
  delivery: 'Consegna',
  shipping_address: 'Indirizzo di spedizione',
  occasion: 'Occasione',
};
const MANAGEMENT_FORMAT = {
  status: label(STATUS_LABEL),
  payment_status: label(PAYMENT_LABEL),
  payment_method: label(PAYMENT_METHOD_LABEL),
  delivery: label(DELIVERY_LABEL),
  price: euroOrDash,
  deposit: euroOrDash,
  due_date: dateOrDash,
};
const RECAP_VISIBLE = ['price', 'deposit', 'quantity', 'due_date', 'delivery', 'shipping_address', 'occasion'];

async function loadForEdit(supabase: Supabase, id: string) {
  const { data, error } = await supabase.from('requests').select('*').eq('id', id).single();
  if (error) throw error;
  return data as RequestRow;
}

/** Salva le modifiche, aggiunge le righe allo storico e, se serve, annulla la conferma del cliente. */
async function saveWithHistory(
  supabase: Supabase,
  before: RequestRow,
  update: Record<string, unknown>,
  lines: string[],
  touchesRecap: boolean,
) {
  if (!lines.length) return;
  const history: HistoryEntry[] = [...(before.history ?? []), ...lines.map((l) => historyEntry('admin', l))];
  const patch: Record<string, unknown> = { ...update, history };
  if (touchesRecap && before.customer_confirmed_at) {
    patch.customer_confirmed_at = null;
    history.push(historyEntry('admin', 'Conferma del cliente annullata: il riepilogo è cambiato'));
  }
  const { error } = await supabase.from('requests').update(patch).eq('id', before.id);
  if (error) throw error;
}

export async function updateRequest(id: string, formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const parsed = parse(requestEditSchema, formData);
    const before = await loadForEdit(supabase, id);
    // Prima della migrazione dei pagamenti la colonna non esiste: salvarla farebbe fallire tutto il modulo.
    const { payment_method, ...rest } = parsed;
    const data = 'payment_method' in before ? { ...rest, payment_method } : rest;
    const lines = describeChanges(before, data, MANAGEMENT_LABELS, MANAGEMENT_FORMAT);
    const touchesRecap = RECAP_VISIBLE.some((k) => String(before[k as keyof RequestRow] ?? '') !== String(data[k as keyof typeof data] ?? ''));
    if (lines.length) await saveWithHistory(supabase, before, data, lines, touchesRecap);
    else {
      // admin_notes e provenienza non vanno nello storico ma vanno comunque salvati.
      const { error } = await supabase.from('requests').update(data).eq('id', id);
      if (error) throw error;
    }
    refresh();
  });
}

const customerSchema = z.object({
  customer_name: z.string().trim().min(1, 'Il nome è obbligatorio').max(100),
  contact_pref: z.enum(CONTACT_PREFS),
  customer_phone: nullableText(30),
  customer_email: z.preprocess((v) => (typeof v === 'string' && v.trim() ? v.trim() : null), z.email('Email non valida').max(200).nullable()),
  customer_instagram: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() ? v.trim().replace(/^@/, '') : null),
    z.string().regex(/^[A-Za-z0-9._]{1,30}$/, 'Profilo Instagram non valido').nullable(),
  ),
  city: nullableText(80),
  customer_notes: nullableText(2000),
  publish_consent: checkbox,
});

const CUSTOMER_LABELS = {
  customer_name: 'Nome',
  contact_pref: 'Contatto preferito',
  customer_phone: 'Telefono',
  customer_email: 'Email',
  customer_instagram: 'Instagram',
  city: 'Città',
  customer_notes: 'Note del cliente',
  publish_consent: 'Consenso a pubblicare',
};

export async function updateCustomer(id: string, formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const data = parse(customerSchema, formData);
    const before = await loadForEdit(supabase, id);

    const oldAnswers: Answer[] = Array.isArray(before.answers) ? before.answers : [];
    const answers: Answer[] = [];
    const answerLines: string[] = [];
    oldAnswers.forEach((a, i) => {
      const value = String(formData.get(`answer_${i}`) ?? '').trim().slice(0, 2000);
      if (value) answers.push({ label: a.label, value });
      if (value !== a.value) answerLines.push(`${a.label}: «${a.value}» → ${value ? `«${value}»` : '—'}`);
    });
    const newLabel = String(formData.get('new_answer_label') ?? '').trim().slice(0, 200);
    const newValue = String(formData.get('new_answer_value') ?? '').trim().slice(0, 2000);
    if (newLabel && newValue) {
      answers.push({ label: newLabel, value: newValue });
      answerLines.push(`Aggiunto «${newLabel}»: «${newValue}»`);
    }

    const lines = [
      ...describeChanges(before, data, CUSTOMER_LABELS, {
        contact_pref: label(CONTACT_LABEL),
        publish_consent: (v) => (v ? 'sì' : 'no'),
      }),
      ...answerLines,
    ];
    await saveWithHistory(supabase, before, { ...data, answers }, lines, true);
    refresh();
  });
}

export async function createRecapLink(id: string): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const before = await loadForEdit(supabase, id);
    if (!RECAP_STATUSES.includes(before.status)) {
      throw new UserError('Il riepilogo si può mandare solo prima che la richiesta vada in lavorazione.');
    }
    const expires = new Date(Date.now() + RECAP_DAYS * 86_400_000);
    const { error } = await supabase
      .from('requests')
      .update({
        recap_token: randomBytes(24).toString('base64url'),
        recap_expires_at: expires.toISOString(),
        customer_confirmed_at: null,
        history: [...(before.history ?? []), historyEntry('admin', `Creato link di riepilogo, valido fino al ${formatDate(expires.toISOString())}`)],
      })
      .eq('id', id);
    if (error) throw error;
    refresh();
  });
}

export async function revokeRecapLink(id: string): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const before = await loadForEdit(supabase, id);
    const { error } = await supabase
      .from('requests')
      .update({
        recap_token: null,
        recap_expires_at: null,
        history: [...(before.history ?? []), historyEntry('admin', 'Link di riepilogo disattivato')],
      })
      .eq('id', id);
    if (error) throw error;
    refresh();
  });
}

const manualRequestSchema = z.object({
  product_type_id: z.uuid(),
  customer_name: z.string().trim().min(1).max(100),
  customer_phone: nullableText(30),
  customer_email: nullableText(200),
  customer_instagram: nullableText(60),
  contact_pref: z.enum(CONTACT_PREFS),
  city: nullableText(80),
  source: z.enum(REQUEST_SOURCES),
  occasion: nullableText(80),
  due_date: nullableDate,
  quantity: z.coerce.number().int().min(1).max(500),
  price: nullableMoney,
  description: nullableText(5000),
});

export async function createManualRequest(formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const { description, ...data } = parse(manualRequestSchema, formData);

    const { data: product } = await supabase.from('product_types').select('name').eq('id', data.product_type_id).single();
    if (!product) throw new Error('Creazione non trovata');

    let created: { id: string } | null = null;
    for (let attempt = 0; attempt < 5 && !created; attempt++) {
      const { data: row, error } = await supabase
        .from('requests')
        .insert({
          ...data,
          customer_instagram: data.customer_instagram?.replace(/^@/, '') ?? null,
          product_name: product.name,
          status: 'accettata',
          answers: description ? [{ label: 'Descrizione', value: description }] : [],
          code: generateCode(),
          // Consenso raccolto dalla titolare nella conversazione originale (Instagram, WhatsApp, di persona).
          privacy_consent: true,
        })
        .select('id')
        .single();
      if (row) created = row;
      else if (error?.code !== '23505') throw error;
    }
    if (!created) throw new Error('Impossibile generare un codice univoco');
    redirect(`/admin/richieste/${created.id}`);
  });
}

export async function deleteRequestPhotos(id: string): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    await removePhotos(supabase, id);
    refresh();
  });
}

export async function deleteRequest(id: string): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    await removePhotos(supabase, id);
    const { error } = await supabase.from('requests').delete().eq('id', id);
    if (error) throw error;
    redirect('/admin/richieste');
  });
}

async function removePhotos(supabase: Awaited<ReturnType<typeof requireAdmin>>['supabase'], requestId: string) {
  const { data: photos } = await supabase.from('request_photos').select('path').eq('request_id', requestId);
  if (photos?.length) {
    const { error } = await supabase.storage.from(PHOTO_BUCKET).remove(photos.map((p) => p.path));
    if (error) throw error;
    await supabase.from('request_photos').delete().eq('request_id', requestId);
  }
  await supabase.from('requests').update({ photos_deleted_at: new Date().toISOString() }).eq('id', requestId);
}

function generateCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `QB-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}

// Eventi --------------------------------------------------------------------

const eventSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: text(3000),
  location_name: text(150),
  address: text(300),
  city: text(100),
  starts_at: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, 'Data di inizio obbligatoria'),
  ends_at: z.string().optional(),
  link: z.preprocess((v) => (typeof v === 'string' && v.trim() ? v.trim() : null), z.url({ protocol: /^https?$/, error: 'Il link deve iniziare con https://' }).nullable()),
  live_portraits: checkbox,
  published: checkbox,
});

export async function saveEvent(id: string | null, formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const { starts_at, ends_at, ...rest } = parse(eventSchema, formData);
    const row = {
      ...rest,
      starts_at: romeLocalToIso(starts_at),
      ends_at: ends_at ? romeLocalToIso(ends_at) : null,
    };
    const { error } = id
      ? await supabase.from('events').update(row).eq('id', id)
      : await supabase.from('events').insert(row);
    if (error) throw error;
    updateTag(TAG.events);
    redirect('/admin/eventi');
  });
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw error;
    updateTag(TAG.events);
    redirect('/admin/eventi');
  });
}

// Creazioni e domande ---------------------------------------------------------

const productSchema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Solo lettere minuscole, numeri e trattini'),
  emoji: text(8),
  description: text(1000),
  price_from: nullableMoney,
  lead_time_days: nullableInt,
  max_photos: z.coerce.number().int().min(0).max(10),
  photo_hint: text(500),
  sort: z.coerce.number().int(),
  active: checkbox,
});

export async function saveProduct(id: string | null, formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const row = parse(productSchema, formData);
    const { data, error } = id
      ? await supabase.from('product_types').update(row).eq('id', id).select('id').single()
      : await supabase.from('product_types').insert(row).select('id').single();
    if (error) throw error.code === '23505' ? new UserError('Esiste già una creazione con questo indirizzo (slug)') : error;
    updateTag(TAG.products);
    if (!id) redirect(`/admin/creazioni/${data.id}`);
  });
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('product_types').delete().eq('id', id);
    if (error) throw error;
    updateTag(TAG.products);
    redirect('/admin/creazioni');
  });
}

const questionSchema = z.object({
  label: z.string().trim().min(1).max(200),
  help: text(500),
  kind: z.enum(QUESTION_KINDS),
  options: z.preprocess(
    (v) =>
      typeof v === 'string'
        ? v
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    z.array(z.string().max(100)).max(30),
  ),
  required: checkbox,
  sort: z.coerce.number().int(),
});

export async function saveQuestion(productId: string, questionId: string | null, formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const row = parse(questionSchema, formData);
    if ((row.kind === 'select' || row.kind === 'multiselect') && row.options.length < 2) {
      throw new UserError('Per una domanda a scelta servono almeno due opzioni');
    }
    const { error } = questionId
      ? await supabase.from('product_questions').update(row).eq('id', questionId)
      : await supabase.from('product_questions').insert({ ...row, product_type_id: productId });
    if (error) throw error;
    updateTag(TAG.products);
  });
}

export async function deleteQuestion(questionId: string): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('product_questions').delete().eq('id', questionId);
    if (error) throw error;
    updateTag(TAG.products);
  });
}

// Impostazioni ------------------------------------------------------------------

const settingsSchema = z.object({
  accepting_requests: checkbox,
  closed_message: text(500),
  whatsapp_number: nullableText(30),
  instagram_handle: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() ? v.trim().replace(/^@/, '') : null),
    z.string().max(60).nullable(),
  ),
  contact_email: nullableText(200),
  about_title: text(120),
  about_text: text(3000),
  photo_retention_days: z.coerce.number().int().min(1).max(365),
});

async function updateSettings(row: Record<string, unknown>) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from('settings')
    .update({ ...row, updated_at: new Date().toISOString() })
    .eq('id', true);
  // PGRST204: colonna assente, cioè migrazione non ancora applicata.
  if (error?.code === 'PGRST204') throw new UserError('Manca un aggiornamento del database: esegui le migrazioni');
  if (error) throw error;
  updateTag(TAG.settings);
}

const requestSettingsSchema = settingsSchema.pick({ accepting_requests: true, closed_message: true, photo_retention_days: true });
const contactSettingsSchema = settingsSchema.pick({ whatsapp_number: true, instagram_handle: true, contact_email: true });
const siteSettingsSchema = settingsSchema.pick({ about_title: true, about_text: true });
const ownerSettingsSchema = z.object({
  owner_name: nullableText(120),
  owner_tax_id: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() ? v.replace(/\s+/g, '').toUpperCase() : null),
    z
      .string()
      .refine((v) => /^([A-Z0-9]{16}|\d{11})$/.test(v), 'Il codice fiscale deve avere 16 caratteri, la partita IVA 11 cifre')
      .nullable(),
  ),
  owner_city: nullableText(80),
  owner_legal_address: nullableText(200),
  operating_same: checkbox,
  owner_operating_address: nullableText(200),
});

export async function saveRequestSettings(formData: FormData): Promise<ActionResult> {
  return run(async () => updateSettings(parse(requestSettingsSchema, formData)));
}

export async function saveContactSettings(formData: FormData): Promise<ActionResult> {
  return run(async () => updateSettings(parse(contactSettingsSchema, formData)));
}

export async function saveSiteSettings(formData: FormData): Promise<ActionResult> {
  return run(async () => updateSettings(parse(siteSettingsSchema, formData)));
}

export async function saveOwnerSettings(formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { operating_same, ...row } = parse(ownerSettingsSchema, formData);
    await updateSettings({ ...row, owner_operating_address: operating_same ? null : row.owner_operating_address });
  });
}

export async function saveAppearance(formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const admin_theme = normalizeAppearance(Object.fromEntries(formData), appearanceConfig);
    await updateSettings({ admin_theme });
  });
}

// Pagamenti ----------------------------------------------------------------------

const paymentSettingsSchema = z
  .object({
    cash_enabled: checkbox,
    bank_enabled: checkbox,
    iban: z.preprocess((v) => (typeof v === 'string' && v.trim() ? normalizeIban(v) : null), z.string().nullable()),
    iban_holder: nullableText(70),
    paypal_enabled: checkbox,
    // Accetta anche il link incollato per intero (https://paypal.me/nome).
    paypal_me: z.preprocess(
      (v) => (typeof v === 'string' && v.trim() ? v.trim().replace(/^(https?:\/\/)?(www\.)?paypal\.me\//i, '').replace(/\/.*$/, '') : null),
      z.string().regex(/^[A-Za-z0-9]{1,20}$/, 'nome utente PayPal.me non valido').nullable(),
    ),
  })
  .superRefine((v, ctx) => {
    if (v.iban && !isValidIban(v.iban)) ctx.addIssue({ code: 'custom', path: ['iban'], message: 'IBAN non valido, ricontrollalo' });
    if (v.bank_enabled && (!v.iban || !v.iban_holder)) {
      ctx.addIssue({ code: 'custom', path: ['iban'], message: 'per il bonifico servono IBAN e intestatario' });
    }
    if (v.paypal_enabled && !v.paypal_me) ctx.addIssue({ code: 'custom', path: ['paypal_me'], message: 'per PayPal serve il nome utente' });
  });

export async function savePaymentSettings(formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const data = parse(paymentSettingsSchema, formData);
    const { error } = await supabase
      .from('payment_settings')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', true);
    // PGRST205: tabella assente, cioè migrazione non ancora applicata.
    if (error?.code === 'PGRST205') throw new UserError('Manca un aggiornamento del database: esegui le migrazioni');
    if (error) throw error;
  });
}

// Account ------------------------------------------------------------------------

function readNewPassword(formData: FormData) {
  const next = String(formData.get('new_password') ?? '');
  if (next.length < PASSWORD_MIN) throw new UserError(`La nuova password deve avere almeno ${PASSWORD_MIN} caratteri`);
  // Supabase (bcrypt) considera solo i primi 72 byte.
  if (Buffer.byteLength(next) > 72) throw new UserError('La nuova password è troppo lunga');
  if (next !== String(formData.get('confirm_password') ?? '')) throw new UserError('Le due nuove password non coincidono');
  return next;
}

function passwordError(error: { code?: string; message: string }): never {
  if (error.code === 'same_password') throw new UserError('La nuova password è uguale a quella attuale');
  if (error.code === 'weak_password') throw new UserError('Password troppo debole: allungala o aggiungi numeri e simboli');
  if (error.code === 'reauthentication_needed') {
    throw new UserError('Supabase chiede una conferma via email: disattiva "Secure password change" nelle impostazioni di Authentication');
  }
  throw error;
}

export async function changeOwnPassword(formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { supabase, email } = await requireAdmin();
    const next = readNewPassword(formData);

    // Verifica con un client senza cookie, per non toccare la sessione in uso.
    const check = createPublicClient();
    const { error: wrong } = await check.auth.signInWithPassword({ email, password: String(formData.get('current_password') ?? '') });
    if (wrong) throw new UserError('La password attuale non è corretta');
    await check.auth.signOut({ scope: 'local' });

    const { error } = await supabase.auth.updateUser({ password: next });
    if (error) passwordError(error);
    if (formData.get('sign_out_others') === 'on') await supabase.auth.signOut({ scope: 'others' });
  });
}

// Backup ------------------------------------------------------------------------

export type BackupResult = { ok: true; summary: RestoreSummary; restored: boolean } | { ok: false; error: string };

// Il browser invia il file compresso con gzip (campo "gzip" = "1") per stare sotto il limite del body.
async function readBackup(formData: FormData): Promise<Backup> {
  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) throw new UserError('Scegli il file di backup');
  let parsed: unknown;
  try {
    const stream = formData.get('gzip') === '1' ? file.stream().pipeThrough(new DecompressionStream('gzip')) : file.stream();
    parsed = JSON.parse(await new Response(stream).text());
  } catch {
    throw new UserError('Il file non è un backup del pannello (è forse l’Excel delle richieste?)');
  }
  const result = backupSchema.safeParse(parsed);
  if (!result.success) throw new UserError('Il file non è un backup del pannello valido');
  return result.data;
}

async function backupAction(formData: FormData, restore: boolean): Promise<BackupResult> {
  let summary: RestoreSummary | undefined;
  const result = await run(async () => {
    const { supabase } = await requireAdmin();
    const backup = await readBackup(formData);
    const plan = await planRestore(supabase, backup);
    summary = plan.summary;
    if (!restore) return;

    // In ordine di dipendenza: le domande e le richieste puntano alle creazioni.
    for (const table of ['product_types', 'product_questions', 'events', 'requests'] as const) {
      const rows = plan.rows[table];
      for (let i = 0; i < rows.length; i += 500) {
        const { error } = await supabase.from(table).insert(rows.slice(i, i + 500));
        if (error?.code === 'PGRST204') throw new UserError('Il backup ha colonne che questo database non ha: esegui prima le migrazioni');
        if (error) throw error;
      }
    }
    if (formData.get('settings') === 'on' && backup.tables.settings) {
      const settings = Object.fromEntries(Object.entries(backup.tables.settings).filter(([k]) => k !== 'id' && k !== 'updated_at'));
      await updateSettings(settings);
    }
    updateTag(TAG.products);
    updateTag(TAG.events);
  });
  if (result?.ok && summary) return { ok: true, summary, restored: restore };
  return result && !result.ok ? result : { ok: false, error: 'Qualcosa è andato storto' };
}

export async function analyzeBackup(formData: FormData): Promise<BackupResult> {
  return backupAction(formData, false);
}

export async function restoreBackup(formData: FormData): Promise<BackupResult> {
  return backupAction(formData, true);
}

// Registro errori -------------------------------------------------------------

export async function resolveLog(id: string): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('error_logs').update({ resolved_at: new Date().toISOString() }).eq('id', id);
    if (error) throw error;
    refresh();
  });
}

export async function resolveAllLogs(): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from('error_logs')
      .update({ resolved_at: new Date().toISOString() })
      .is('resolved_at', null);
    if (error) throw error;
    refresh();
  });
}

export async function deleteResolvedLogs(): Promise<ActionResult> {
  return run(async () => {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('error_logs').delete().not('resolved_at', 'is', null);
    if (error) throw error;
    refresh();
  });
}
