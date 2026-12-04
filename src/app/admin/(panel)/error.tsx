'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/admin-kit';
import { sendClientError } from '@/components/error-reporter';

export default function PanelError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = typeof error === 'object' && error !== null && 'digest' in error ? String(error.digest) : undefined;

  useEffect(() => {
    // Gli errori dei Server Component li registra già instrumentation.ts (hanno il digest).
    if (!digest) sendClientError(error);
  }, [error, digest]);

  return (
    <ErrorState retry={retry} detail={digest && `Codice errore: ${digest}`}>
      Riprova tra un attimo. Se il problema continua, lo trovi nel registro errori.
    </ErrorState>
  );
}
