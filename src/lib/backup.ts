import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

export const BACKUP_FORMAT = 'quantobasta-backup';
const PAGE = 1000;

type Row = Record<string, unknown>;

// PostgREST restituisce al massimo 1000 righe per richiesta: si legge a pagine.
export async function fetchAll(supabase: SupabaseClient, table: string, columns = '*'): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from(table).select(columns).order('id').range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...((data ?? []) as unknown as Row[]));
    if (!data || data.length < PAGE) return rows;
  }
}

export async function buildBackup(supabase: SupabaseClient) {
  const [product_types, product_questions, events, requests, settings] = await Promise.all([
    fetchAll(supabase, 'product_types'),
    fetchAll(supabase, 'product_questions'),
    fetchAll(supabase, 'events'),
    fetchAll(supabase, 'requests'),
    supabase.from('settings').select('*').single(),
  ]);
  if (settings.error) throw settings.error;
  return {
    format: BACKUP_FORMAT,
    version: 1,
    exported_at: new Date().toISOString(),
    tables: { product_types, product_questions, events, requests, settings: settings.data as Row },
  };
}

const row = <T extends z.ZodRawShape>(shape: T) => z.looseObject({ id: z.uuid(), ...shape });

export const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(1),
  exported_at: z.string(),
  tables: z.object({
    product_types: z.array(row({ slug: z.string() })),
    product_questions: z.array(row({ product_type_id: z.uuid() })),
    events: z.array(row({})),
    requests: z.array(row({ code: z.string(), product_type_id: z.uuid().nullable() })),
    settings: z.record(z.string(), z.unknown()).nullable(),
  }),
});

export type Backup = z.infer<typeof backupSchema>;

export type TableSummary = { add: number; present: number; conflict: number };
export type RestoreSummary = {
  exportedAt: string;
  product_types: TableSummary;
  product_questions: TableSummary;
  events: TableSummary;
  requests: TableSummary;
};

/** Decide cosa aggiungere: mai sovrascrivere o cancellare quello che c'è già. */
export async function planRestore(supabase: SupabaseClient, backup: Backup) {
  const [types, questions, events, requests] = await Promise.all([
    fetchAll(supabase, 'product_types', 'id, slug'),
    fetchAll(supabase, 'product_questions', 'id'),
    fetchAll(supabase, 'events', 'id'),
    fetchAll(supabase, 'requests', 'id, code'),
  ]);
  const ids = (rows: Row[]) => new Set(rows.map((r) => r.id as string));
  const typeIds = ids(types);
  const typeBySlug = new Map(types.map((t) => [t.slug as string, t.id as string]));
  const codes = new Set(requests.map((r) => r.code as string));
  const t = backup.tables;

  const newTypes = t.product_types.filter((p) => !typeIds.has(p.id) && !typeBySlug.has(p.slug));
  // Creazione già presente con un altro id (es. quelle di esempio di un database nuovo): si usa quella.
  const typeMap = new Map<string, string>();
  for (const p of t.product_types) {
    if (typeIds.has(p.id)) typeMap.set(p.id, p.id);
    else if (typeBySlug.has(p.slug)) typeMap.set(p.id, typeBySlug.get(p.slug)!);
  }
  const newTypeIds = new Set(newTypes.map((p) => p.id));

  const questionIds = ids(questions);
  // Le domande di una creazione già presente restano quelle attuali, per non duplicarle.
  const newQuestions = t.product_questions.filter((q) => !questionIds.has(q.id) && newTypeIds.has(q.product_type_id));

  const eventIds = ids(events);
  const newEvents = t.events.filter((e) => !eventIds.has(e.id));

  const requestIds = ids(requests);
  const newRequests = t.requests
    .filter((r) => !requestIds.has(r.id) && !codes.has(r.code))
    .map((r) => ({
      ...r,
      product_type_id: r.product_type_id && (newTypeIds.has(r.product_type_id) ? r.product_type_id : (typeMap.get(r.product_type_id) ?? null)),
    }));

  const summary = (all: { id: string }[], present: Set<string>, added: number): TableSummary => {
    const already = all.filter((r) => present.has(r.id)).length;
    return { add: added, present: already, conflict: all.length - already - added };
  };

  return {
    rows: { product_types: newTypes, product_questions: newQuestions, events: newEvents, requests: newRequests },
    summary: {
      exportedAt: backup.exported_at,
      product_types: summary(t.product_types, typeIds, newTypes.length),
      product_questions: summary(t.product_questions, questionIds, newQuestions.length),
      events: summary(t.events, eventIds, newEvents.length),
      requests: summary(t.requests, requestIds, newRequests.length),
    } satisfies RestoreSummary,
  };
}
