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
      <p className="text-5xl" aria-hidden>
        🙈
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold">Ops, qualcosa si è rotto</h1>
      <p className="mt-2">
        Riprova tra un attimo. Se il problema continua, scrivimi pure su Instagram o WhatsApp.
      </p>
      {digest && <p className="mt-2 text-xs text-inchiostro/50">Codice errore: {digest}</p>}
      <button onClick={retry} className="btn-rosa mt-6">
        Riprova
      </button>
    </div>
  );
}
