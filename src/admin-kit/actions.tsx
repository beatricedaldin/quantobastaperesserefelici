'use client';

import { useActionState, useEffect, useId, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { cx } from './cx';
import { Icon } from './icon';
import { buttonClass, type ButtonSize, type ButtonVariant } from './ui';

export type ActionResult = { ok: true; at: number } | { ok: false; error: string } | null;

// onSubmit + startTransition invece di <form action>: React svuoterebbe i campi anche quando il server
// risponde con un errore, facendo perdere quanto scritto.
export function ActionForm({
  action,
  children,
  submitLabel = 'Salva',
  pendingLabel = 'Salvo…',
  successText = 'Salvato',
  resetOnSuccess = false,
  stickySubmit = false,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  children: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  successText?: string;
  resetOnSuccess?: boolean;
  /** Tiene il pulsante di salvataggio sempre visibile nei moduli lunghi. */
  stickySubmit?: boolean;
}) {
  const [state, formAction] = useActionState<ActionResult, FormData>((_prev, fd) => action(fd), null);
  const [pending, startTransition] = useTransition();
  // Esito già superato da una modifica successiva del modulo: non va più mostrato.
  const [dismissed, setDismissed] = useState<ActionResult>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok && resetOnSuccess) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setDismissed(null);
    startTransition(() => formAction(fd));
  }

  const visible = !pending && state !== dismissed ? state : null;

  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={() => state?.ok && setDismissed(state)} className="ak-form">
      {children}
      <div className={cx('ak-submitbar', stickySubmit && 'ak-submitbar--sticky')}>
        <button type="submit" className={buttonClass({ variant: 'primary' })} disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </button>
        <span role="status" className="ak-feedback ak-feedback--ok">
          {visible?.ok && (
            <>
              <Icon name="check" size={18} />
              {successText}
            </>
          )}
        </span>
        <span role="alert" className="ak-feedback ak-feedback--error">
          {visible && !visible.ok && visible.error}
        </span>
      </div>
    </form>
  );
}

export function ConfirmAction({
  action,
  label,
  confirmText,
  confirmTitle = 'Confermi?',
  confirmLabel,
  cancelLabel = 'Annulla',
  variant = 'secondary',
  size = 'sm',
}: {
  action: () => Promise<ActionResult>;
  label: string;
  confirmText: string;
  confirmTitle?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  const [state, run, pending] = useActionState<ActionResult>(() => action(), null);
  const [, startTransition] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const textId = useId();

  return (
    <div className="ak-confirm">
      <button type="button" className={buttonClass({ variant, size })} disabled={pending} onClick={() => dialog.current?.showModal()}>
        {pending ? '…' : label}
      </button>
      {state && !state.ok && (
        <span role="alert" className="ak-feedback ak-feedback--error">
          {state.error}
        </span>
      )}
      <dialog ref={dialog} className="ak-dialog" aria-labelledby={titleId} aria-describedby={textId}>
        <p id={titleId} className="ak-h2">
          {confirmTitle}
        </p>
        <p id={textId}>{confirmText}</p>
        <div className="ak-dialog__actions">
          {/* Il focus parte sull'annulla: un Invio distratto non deve confermare. */}
          <button type="button" autoFocus className={buttonClass()} onClick={() => dialog.current?.close()}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={buttonClass({ variant: variant === 'danger' ? 'danger' : 'primary' })}
            onClick={() => {
              dialog.current?.close();
              startTransition(() => run());
            }}
          >
            {confirmLabel ?? label}
          </button>
        </div>
      </dialog>
    </div>
  );
}

export function CopyButton({ text, label = 'Copia link', copiedLabel = 'Copiato' }: { text: string; label?: string; copiedLabel?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={buttonClass({ size: 'sm' })}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      <Icon name={copied ? 'check' : 'copy'} size={18} />
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
