'use client';

import Link from 'next/link';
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
      <h1 className="titolo-sezione">Houston, abbiamo un problema</h1>
      <p className="mt-4">
        Qualche bit ha preso la strada sbagliata e la pagina è andata in crash. Prova a riavviare: se il problema persiste,
        scrivimi su Instagram o WhatsApp e lancio la diagnostica.
      </p>
      {digest && <p className="mt-2 text-xs text-inchiostro/70">Codice errore per la diagnostica: {digest}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button onClick={retry} className="btn-rosa">
          Riavvia
        </button>
        <Link href="/" className="btn-bianco">
          Torna alla home
        </Link>
      </div>
    </div>
  );
}
