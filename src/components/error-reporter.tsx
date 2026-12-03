'use client';

import { useEffect } from 'react';
import { reportClientError } from '@/app/log-actions';

const MAX_REPORTS_PER_PAGE = 5;
let sent = 0;

export function sendClientError(error: unknown, digest?: string) {
  if (sent >= MAX_REPORTS_PER_PAGE) return;
  sent++;
  const e = error instanceof Error ? error : new Error(String(error));
  reportClientError({ message: e.message, stack: e.stack, path: location.pathname + location.search, digest }).catch(() => {});
}

// Intercetta gli errori JavaScript non gestiti nel browser dei visitatori.
export function ErrorReporter() {
  useEffect(() => {
    const onError = (ev: ErrorEvent) => {
      // Errori "Script error." senza dettagli arrivano da script di terze parti/estensioni: inutili.
      if (!ev.error && ev.message === 'Script error.') return;
      sendClientError(ev.error ?? ev.message);
    };
    const onRejection = (ev: PromiseRejectionEvent) => sendClientError(ev.reason);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return null;
}
