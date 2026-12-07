'use client';

import { useActionState } from 'react';
import { PAYMENT_METHOD_LABEL, type PaymentMethod } from '@/lib/types';
import { confirmRecap, type ConfirmState } from '../actions';

export function ConfirmButton({ token, methods }: { token: string; methods: PaymentMethod[] }) {
  const [state, run, pending] = useActionState<ConfirmState, FormData>((_prev, fd) => confirmRecap(token, fd), { status: 'idle' });
  return (
    <form action={run} className="grid gap-4">
      {methods.length > 0 && (
        <fieldset>
          <legend className="field-label">Come pagherai? *</legend>
          <div className="flex flex-wrap gap-2">
            {methods.map((m) => (
              <label key={m} className="scelta">
                <input type="radio" name="payment_method" value={m} required className="accent-rosa" />
                {PAYMENT_METHOD_LABEL[m]}
              </label>
            ))}
          </div>
        </fieldset>
      )}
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
