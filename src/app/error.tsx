'use client';

import { ErrorView } from '@/components/error-view';

// Errori nei layout sotto la radice (header/footer del sito, login del pannello): qui non c'è il layout del sito.
export default function RootError(props: { error: unknown; retry: () => void }) {
  return (
    <main className="flex flex-1 items-center justify-center">
      <ErrorView {...props} />
    </main>
  );
}
