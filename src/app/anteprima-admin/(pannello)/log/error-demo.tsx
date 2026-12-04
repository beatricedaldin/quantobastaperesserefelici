'use client';

import { ErrorState } from '@/admin-kit';

export function ErrorDemo() {
  return <ErrorState retry={() => {}} />;
}
