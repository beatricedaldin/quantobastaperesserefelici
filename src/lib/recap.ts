import type { HistoryEntry, RequestRow, RequestStatus } from './types';

export const RECAP_DAYS = 14;

// Il riepilogo serve prima di iniziare il lavoro: da "in lavorazione" in poi il link non vale più.
export const RECAP_STATUSES: RequestStatus[] = ['nuova', 'in_attesa_info', 'accettata'];

export const RECAP_TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;

type RecapFields = Pick<RequestRow, 'status' | 'recap_token' | 'recap_expires_at' | 'customer_confirmed_at' | 'anonymized_at'>;

export function recapState(r: RecapFields, now = Date.now()) {
  if (r.customer_confirmed_at) return 'confermato' as const;
  if (!r.recap_token || !r.recap_expires_at) return 'nessuno' as const;
  if (r.anonymized_at || !RECAP_STATUSES.includes(r.status) || Date.parse(r.recap_expires_at) <= now) {
    return 'scaduto' as const;
  }
  return 'attivo' as const;
}

export function recapUrl(token: string) {
  return `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/riepilogo/${token}`;
}

export function historyEntry(by: HistoryEntry['by'], text: string): HistoryEntry {
  return { at: new Date().toISOString(), by, text };
}

const show = (v: unknown) => (v == null || v === '' ? '—' : `«${String(v)}»`);

/** Righe leggibili "Campo: «prima» → «dopo»" per i soli campi cambiati. */
export function describeChanges(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  labels: Record<string, string>,
  format: Record<string, (v: unknown) => string> = {},
) {
  const lines: string[] = [];
  for (const [key, label] of Object.entries(labels)) {
    if (!(key in after)) continue;
    const a = before[key] ?? null;
    const b = after[key] ?? null;
    if (String(a ?? '') === String(b ?? '')) continue;
    const f = format[key] ?? show;
    lines.push(`${label}: ${f(a)} → ${f(b)}`);
  }
  return lines;
}
