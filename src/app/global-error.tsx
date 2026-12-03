'use client';

import { ErrorView } from '@/components/error-view';
import './globals.css';

export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html lang="it">
      <body className="bg-crema font-sans text-inchiostro">
        <ErrorView {...props} />
      </body>
    </html>
  );
}
