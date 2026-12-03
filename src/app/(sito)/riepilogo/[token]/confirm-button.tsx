'use client';

import { useActionState } from 'react';
import { confirmRecap, type ConfirmState } from '../actions';

export function ConfirmButton({ token }: { token: string }) {
  const [state, run, pending] = useActionState<ConfirmState>(() => confirmRecap(token), { status: 'idle' });
  return (
    <form action={run} className="grid gap-2">
      <button type="submit" className="btn-rosa min-h-13 w-full px-8 text-lg sm:w-fit" disabled={pending}>
        {pending ? 'Confermo…' : 'È tutto giusto, confermo'}
      </button>
      {state.status === 'error' && (
        <p role="alert" className="field-error">
          {state.message}
        </p>
      )}
    </form>
  );
}
