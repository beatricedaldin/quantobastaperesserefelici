'use client';

import { useActionState, type ReactNode } from 'react';
import { buttonClass } from './ui';

export type LoginAction = (previousError: string | null, formData: FormData) => Promise<string | null>;

export type LoginLabels = { email: string; password: string; submit: string; pending: string };

const LABELS: LoginLabels = { email: 'Email', password: 'Password', submit: 'Entra', pending: 'Entro…' };

export function LoginForm({ action, labels }: { action: LoginAction; labels?: Partial<LoginLabels> }) {
  const [error, formAction, pending] = useActionState(action, null);
  const l = { ...LABELS, ...labels };
  return (
    <form action={formAction} className="ak-form">
      <label className="ak-field">
        <span className="ak-label">{l.email}</span>
        <input name="email" type="email" autoComplete="email" className="ak-input" required />
      </label>
      <label className="ak-field">
        <span className="ak-label">{l.password}</span>
        <input name="password" type="password" autoComplete="current-password" className="ak-input" required />
      </label>
      {error && (
        <p role="alert" className="ak-notice ak-tone-danger">
          {error}
        </p>
      )}
      <button type="submit" className={buttonClass({ variant: 'primary', block: true })} disabled={pending}>
        {pending ? l.pending : l.submit}
      </button>
    </form>
  );
}

export function LoginScreen({
  brand,
  eyebrow,
  title,
  description,
  aside,
  back,
  children,
}: {
  brand: { name: string; tagline?: string };
  eyebrow?: string;
  title: string;
  description?: string;
  /** Contenuto decorativo del riquadro di brand, nascosto su telefono. */
  aside?: ReactNode;
  back?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="ak-login">
      <div className="ak-login__brand">
        <div className="ak-login__back">{back}</div>
        {aside && <div className="ak-login__aside">{aside}</div>}
        <p className="ak-login__name">
          {brand.name}
          {brand.tagline && <span>{brand.tagline}</span>}
        </p>
      </div>
      <div className="ak-login__panel">
        <div className="ak-login__box">
          {eyebrow && <p className="ak-eyebrow">{eyebrow}</p>}
          <h1 className="ak-title">{title}</h1>
          {description && <p className="ak-muted">{description}</p>}
          {children}
        </div>
      </div>
    </main>
  );
}
