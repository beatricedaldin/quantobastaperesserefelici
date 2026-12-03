'use server';

import { headers } from 'next/headers';
import { logError } from '@/lib/log';
import { allowAction } from '@/lib/rate-limit';

// Chiamabile da chiunque visiti il sito: input troncato, e il volume è limitato dentro log_error.
export async function reportClientError(report: { message: string; stack?: string; path?: string; digest?: string }) {
  const message = String(report?.message ?? '').slice(0, 1000);
  if (!message) return;
  if (!(await allowAction('errore-client', 20, 600))) return;
  const err = new Error(message);
  err.stack = report.stack ? String(report.stack).slice(0, 6000) : undefined;
  const ua = (await headers()).get('user-agent') ?? undefined;
  await logError({
    source: 'client',
    error: err,
    path: report.path ? String(report.path).slice(0, 500) : null,
    digest: report.digest ? String(report.digest).slice(0, 100) : null,
    context: { userAgent: ua },
  });
}
