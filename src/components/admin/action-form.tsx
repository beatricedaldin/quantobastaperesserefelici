'use client';

import { useActionState, useEffect, useRef, useTransition, type FormEvent, type ReactNode } from 'react';
import type { ActionResult } from '@/app/admin/actions';

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  children: ReactNode;
  submitLabel?: string;
  successText?: string;
  resetOnSuccess?: boolean;
  className?: string;
};

// onSubmit + startTransition invece di <form action>: React svuoterebbe i campi anche quando il server
// risponde con un errore, facendo perdere quanto scritto.
export function ActionForm({
  action,
  children,
  submitLabel = 'Salva',
  successText = 'Salvato ✓',
  resetOnSuccess = false,
  className = 'grid gap-4',
}: Props) {
  const [state, formAction] = useActionState<ActionResult, FormData>((_prev, fd) => action(fd), null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok && resetOnSuccess) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => formAction(fd));
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className={className}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-rosa" disabled={pending}>
          {pending ? 'Salvo…' : submitLabel}
        </button>
        {!pending && state?.ok && <span className="font-semibold text-menta">{successText}</span>}
        {!pending && state && !state.ok && (
          <span role="alert" className="font-semibold text-rosa">
            {state.error}
          </span>
        )}
      </div>
    </form>
  );
}

export function ConfirmAction({
  action,
  label,
  confirmText,
  className = 'btn-bianco btn-piccolo',
}: {
  action: () => Promise<ActionResult>;
  label: string;
  confirmText: string;
  className?: string;
}) {
  const [state, run, pending] = useActionState<ActionResult>(() => action(), null);
  return (
    <form
      action={run}
      onSubmit={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
      className="inline-flex items-center gap-2"
    >
      <button type="submit" className={className} disabled={pending}>
        {pending ? '…' : label}
      </button>
      {state && !state.ok && <span className="text-sm font-semibold text-rosa">{state.error}</span>}
    </form>
  );
}
