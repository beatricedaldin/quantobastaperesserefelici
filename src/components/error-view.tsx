'use client';

import { useEffect } from 'react';
import { sendClientError } from './error-reporter';

export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  const digest =
    typeof error === 'object' && error !== null && 'digest' in error ? String(error.digest) : undefined;

  useEffect(() => {
    // Gli errori dei Server Component li registra già instrumentation.ts (hanno il digest).
    if (!digest) sendClientError(error);
  }, [error, digest]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="titolo-sezione">Qualcosa non ha funzionato</h1>
      <p className="mt-4">
        Riprova tra un attimo. Se il problema continua, scrivimi pure su Instagram o WhatsApp.
      </p>
      {digest && <p className="mt-2 text-xs text-inchiostro/70">Codice errore: {digest}</p>}
      <button onClick={retry} className="btn-rosa mt-6">
        Riprova
      </button>
    </div>
  );
}
